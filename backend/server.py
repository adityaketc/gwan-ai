from fastapi import FastAPI, HTTPException, Depends, Response, Request, Cookie, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional, List
from datetime import datetime, timezone, timedelta
import os
import uuid
import httpx
from dateutil import parser
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from database import Database, get_database
from models import (
    User, UserSettings, UserSession, Goal, GoalCreate, GoalUpdate,
    Checkin, CheckinCreate, Streak, Post, PostCreate, SessionData
)
from auth import get_current_user, exchange_session_id

app = FastAPI(title="Gwan API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database connection events
@app.on_event("startup")
async def startup_db_client():
    Database.connect_db()
    # Initialize dummy cohorts
    try:
        from dummy_cohort_data import initialize_dummy_data
        db = Database.get_db()
        await initialize_dummy_data(db)
    except Exception as e:
        print(f"⚠️  Cohort initialization error: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    Database.close_db()

# ============================================
# AUTHENTICATION ROUTES
# ============================================

@app.post("/api/auth/session")
async def create_session(
    request: Request,
    response: Response,
    db=Depends(get_database)
):
    """Exchange session_id for user data and create session"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Exchange session_id with Emergent Auth
    auth_data = await exchange_session_id(session_id)
    
    # Create or update user
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    existing_user = await db.users.find_one({"email": auth_data["email"]}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user info
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": auth_data["name"],
                "picture": auth_data.get("picture")
            }}
        )
    else:
        # Create new user
        new_user = {
            "user_id": user_id,
            "email": auth_data["email"],
            "name": auth_data["name"],
            "picture": auth_data.get("picture"),
            "settings": {
                "reminderTime": "19:00",
                "timezone": "UTC",
                "notificationsEnabled": False,
                "preferredTone": "balanced",
                "weekStartsOn": 1,
                "eveningTime": "normal"
            },
            "onboardingComplete": False,
            "created_at": datetime.now(timezone.utc)
        }
        await db.users.insert_one(new_user)
    
    # Create session
    session_token = auth_data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session = {
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at,
        "created_at": datetime.now(timezone.utc)
    }
    
    # Remove old sessions for this user
    await db.user_sessions.delete_many({"user_id": user_id})
    await db.user_sessions.insert_one(session)
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        max_age=7*24*60*60,
        path="/",
        secure=True,
        httponly=True,
        samesite="none"
    )
    
    # Get full user data
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    
    return {"user": user_doc, "session_token": session_token}

@app.get("/api/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    """Get current user info"""
    return current_user

@app.post("/api/auth/logout")
async def logout(
    response: Response,
    session_token: Optional[str] = Cookie(None),
    db=Depends(get_database)
):
    """Logout user and delete session"""
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(
        key="session_token",
        path="/",
        secure=True,
        httponly=True,
        samesite="none"
    )
    
    return {"message": "Logged out successfully"}

@app.patch("/api/auth/onboarding")
async def complete_onboarding(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Mark onboarding as complete"""
    await db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$set": {"onboardingComplete": True}}
    )
    return {"message": "Onboarding completed"}

@app.post("/api/auth/restart-onboarding")
async def restart_onboarding(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Reset user to start fresh with onboarding"""
    user_id = current_user["user_id"]

    # Reset onboarding flag
    await db.users.update_one(
        {"user_id": user_id},
        {"$set": {"onboardingComplete": False}}
    )

    # Delete all user's goals
    await db.goals.delete_many({"user_id": user_id})

    # Delete all user's check-ins
    await db.checkins.delete_many({"user_id": user_id})

    # Delete all user's posts
    await db.posts.delete_many({"user_id": user_id})

    return {"message": "Ready to start fresh"}

# ============================================
# AI ONBOARDING
# ============================================

@app.post("/api/onboarding/chat")
async def onboarding_chat(
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """AI-powered onboarding conversation to help users set meaningful goals"""
    body = await request.json()
    user_message = body.get("message", "")
    conversation_history = body.get("history", [])
    collected_data = body.get("collected_data", {})

    if not user_message:
        raise HTTPException(status_code=400, detail="Message is required")

    # Get Anthropic API key
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")

    # Import Gwan intelligence
    from gwan_intelligence import (
        get_gwan_system_prompt, 
        get_state_guidance, 
        detect_conversation_state,
        extract_goal_data_from_conversation
    )
    
    # Count user messages
    user_message_count = len([m for m in conversation_history if m.get("role") == "user"])
    
    # Build user context with urgency
    urgency = ""
    if user_message_count >= 3:
        urgency = "\n\n⚠️ CRITICAL: This is user message #" + str(user_message_count) + ". You MUST create the goal NOW. Include the JSON block in your response."
    elif user_message_count == 2:
        urgency = "\n\n⚠️ This is user message #2. Next message MUST create the goal."
    
    user_context = f"""
CURRENT USER: {current_user.get('name', 'New user')}
USER MESSAGES SO FAR: {user_message_count}/3 maximum
{urgency}

This is a new goal intake conversation."""

    # Detect conversation state
    collected_data = extract_goal_data_from_conversation(conversation_history)
    current_state = detect_conversation_state(conversation_history, collected_data)
    
    # Get base system prompt
    base_prompt = get_gwan_system_prompt()
    
    # Add state-specific guidance
    state_guidance = get_state_guidance(current_state, collected_data)
    
    # Combine into final system prompt
    system_prompt = f"""{base_prompt}

{user_context}

CURRENT CONVERSATION STATE: {current_state.value}
{state_guidance}

CRITICAL RULES - CONVERSATION LENGTH:
- Aim for 3-5 exchanges
- When you present a plan, IMMEDIATELY include the goal JSON
- Don't ask "does this sound good?" or continue chatting after presenting the plan
- Maximum 10 exchanges (safety cutoff)

REQUIRED INFORMATION (minimum):
1. What they want to achieve
2. Timeline (if not given, assume 12 weeks)
3. Current level (if vague, assume beginner)

CONVERSATION STRUCTURE (STRICT):

Exchange 1:
User: States goal
You: Ask ONE question about timeline OR current level

Exchange 2:  
User: Responds
You: (If you have enough) → Present plan + CREATE GOAL JSON
     (If need one more thing) → Ask ONE final question

Exchange 3:
User: Responds  
You: Present plan + CREATE GOAL JSON (MANDATORY)

EXAMPLES OF GOOD CONVERSATIONS:

Example 1 (3 exchanges):
User: "I want to exercise more"
You: "Love it! What's your target - any specific timeline or event coming up?"
User: "No specific date, just want to be consistent"
You: "Perfect. Here's a 12-week plan to build that habit:

**Phase 1: Foundation** (Weeks 1-4)
Build the exercise habit, 3x per week
Milestone: 4 weeks of consistency

**Phase 2: Growth** (Weeks 5-8)  
Increase to 4x per week
Milestone: Noticeable strength gains

**Phase 3: Mastery** (Weeks 9-12)
5x per week, varied workouts
Milestone: Sustainable routine

Starting this week with 3 simple sessions. Let's do this! 💪

---GOAL_READY---
{{"action": "save_goal", "data": {{"name": "Exercise consistently", "description": "Build a sustainable exercise habit with 3-5 sessions per week", "emoji": "💪", "frequency": "3x", "estimated_weeks": 12, "phases": [{{"name": "Foundation", "description": "Build habit, 3x/week", "weeks": 4}}, {{"name": "Growth", "description": "Increase to 4x/week", "weeks": 4}}, {{"name": "Mastery", "description": "5x/week routine", "weeks": 4}}]}}}}
---END_GOAL---"

Example 2 (4 exchanges - maximum allowed):
User: "I want to learn Spanish"
You: "Nice! What's driving this - travel, work, or just for fun? And how much time can you dedicate daily?"
User: "Travel to Spain next year, maybe 30 min a day"
You: "Perfect timeline and commitment. Here's your path:

**Phase 1: Foundation** (Weeks 1-8)
Basic grammar, 500 common words
Milestone: Order food, ask directions

**Phase 2: Growth** (Weeks 9-16)
Conversation practice, past tense
Milestone: 10-min conversations

**Phase 3: Travel Ready** (Weeks 17-24)  
Travel phrases, listening comprehension
Milestone: Navigate Spain independently

30 min daily practice starting today. ¡Vamos! 🇪🇸

---GOAL_READY---
{{"action": "save_goal", "data": {{"name": "Learn Spanish for travel", "description": "Conversational Spanish for Spain trip with 30min daily practice", "emoji": "🇪🇸", "frequency": "daily", "estimated_weeks": 24}}}}
---END_GOAL---"

CRITICAL: When you present a plan with phases, include the goal JSON IN THE SAME MESSAGE. Don't wait for confirmation.

Example:
"Here's your 12-week plan:
Phase 1: Foundation...
Phase 2: Growth...
Phase 3: Mastery...

Let's do this! 💪

---GOAL_READY---
{{goal json}}
---END_GOAL---"

Do NOT say "Does this work?" or "Ready to start?" after the plan. The plan presentation IS the final message."""

    # HARD CUTOFF: Force goal creation after 10 user messages (safety net)
    if user_message_count >= 10:
        print(f"⚠️ HARD CUTOFF: Forcing goal creation after {user_message_count} messages")
        
        # Extract goal from conversation
        goal_text = "Build a new habit"
        for msg in conversation_history:
            if msg.get("role") == "user":
                content = msg.get("content", "")
                if content and len(content) > 5:
                    # Clean up the goal text
                    goal_text = content.replace("I want to", "").replace("i want to", "").strip()
                    if not goal_text or len(goal_text) < 5:
                        goal_text = content
                    break
        
        # Create forced goal with phase structure
        from models_extended import create_simple_goal_structure
        
        forced_goal = create_simple_goal_structure(
            goal_name=goal_text[:50],
            description=f"Your goal: {goal_text}",
            emoji="🎯",
            frequency="daily",
            user_id=current_user.get("user_id", ""),
            estimated_weeks=12
        )
        
        return {
            "response": "Perfect! I've got everything I need. Your goal is all set! 🎉",
            "goal_ready": True,
            "goal_data": forced_goal,
            "gwanState": "excited"
        }
    
    # Build conversation messages
    messages = []
    for msg in conversation_history[-15:]:
        messages.append({
            "role": msg.get("role", "user"),
            "content": msg.get("content", "")
        })

    # Add current message
    messages.append({
        "role": "user",
        "content": user_message
    })

    # Call Anthropic API
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": "claude-sonnet-4-5-20250929",
                    "max_tokens": 1024,
                    "system": system_prompt,
                    "messages": messages
                },
                timeout=30.0
            )

            if response.status_code != 200:
                error_detail = response.json().get("error", {}).get("message", "AI request failed")
                raise HTTPException(status_code=response.status_code, detail=error_detail)

            result = response.json()
            ai_response = result.get("content", [{}])[0].get("text", "")

            # Check if goal is ready to save
            goal_data = None
            clean_response = ai_response

            if "---GOAL_READY---" in ai_response:
                import json
                import re
                # Extract JSON block
                match = re.search(r'---GOAL_READY---\s*(\{.*?\})\s*---END_GOAL---', ai_response, re.DOTALL)
                if match:
                    try:
                        goal_data = json.loads(match.group(1))
                        # Remove the JSON block from the response shown to user
                        clean_response = ai_response[:ai_response.find("---GOAL_READY---")].strip()
                        
                        # Enhance goal data with phase structure
                        enhanced_goal = goal_data.get("data", {})
                        
                        # If no phases, create default structure
                        if "phases" not in enhanced_goal:
                            from models_extended import create_simple_goal_structure
                            
                            simple_goal = create_simple_goal_structure(
                                goal_name=enhanced_goal.get("name", "My Goal"),
                                description=enhanced_goal.get("description", ""),
                                emoji=enhanced_goal.get("emoji", "🎯"),
                                frequency=enhanced_goal.get("frequency", "daily"),
                                user_id=current_user.get("user_id", ""),
                                estimated_weeks=enhanced_goal.get("estimated_weeks", 12)
                            )
                            enhanced_goal.update(simple_goal)
                        
                        goal_data["data"] = enhanced_goal
                    except json.JSONDecodeError:
                        pass

            return {
                "response": clean_response,
                "goal_ready": goal_data is not None,
                "goal_data": goal_data.get("data") if goal_data else None,
                "gwanState": "excited" if goal_data else "thinking"
            }

    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="AI service timeout")
    except Exception as e:
        print(f"AI Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# ============================================
# GOAL ROUTES
# ============================================

@app.get("/api/goals", response_model=List[Goal])
async def get_goals(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get all goals for current user"""
    goals = await db.goals.find(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    ).to_list(length=100)
    return goals

@app.post("/api/goals", response_model=Goal)
async def create_goal(
    goal_data: GoalCreate,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Create a new goal"""
    goal = {
        "goal_id": f"goal_{uuid.uuid4().hex[:12]}",
        "user_id": current_user["user_id"],
        **goal_data.dict(),
        "isActive": True,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.goals.insert_one(goal)
    return goal

@app.get("/api/goals/{goal_id}", response_model=Goal)
async def get_goal(
    goal_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get a specific goal"""
    goal = await db.goals.find_one(
        {"goal_id": goal_id, "user_id": current_user["user_id"]},
        {"_id": 0}
    )
    
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    return goal

@app.patch("/api/goals/{goal_id}", response_model=Goal)
async def update_goal(
    goal_id: str,
    goal_update: GoalUpdate,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Update a goal"""
    update_data = {k: v for k, v in goal_update.dict().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = await db.goals.update_one(
        {"goal_id": goal_id, "user_id": current_user["user_id"]},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    goal = await db.goals.find_one(
        {"goal_id": goal_id},
        {"_id": 0}
    )
    
    return goal

@app.delete("/api/goals/{goal_id}")
async def delete_goal(
    goal_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Delete a goal"""
    result = await db.goals.delete_one(
        {"goal_id": goal_id, "user_id": current_user["user_id"]}
    )
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    # Also delete associated check-ins
    await db.checkins.delete_many({"goal_id": goal_id})
    
    return {"message": "Goal deleted successfully"}

# ============================================
# CHECKIN ROUTES
# ============================================

@app.get("/api/checkins", response_model=List[Checkin])
async def get_checkins(
    goal_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get check-ins for current user"""
    query = {"user_id": current_user["user_id"]}
    if goal_id:
        query["goal_id"] = goal_id
    
    checkins = await db.checkins.find(query, {"_id": 0}).to_list(length=1000)
    return checkins

@app.post("/api/checkins", response_model=Checkin)
async def create_checkin(
    checkin_data: CheckinCreate,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Create a check-in"""
    # Verify goal exists and belongs to user
    goal = await db.goals.find_one(
        {"goal_id": checkin_data.goal_id, "user_id": current_user["user_id"]},
        {"_id": 0}
    )
    
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    # Check if check-in already exists for this date
    existing = await db.checkins.find_one({
        "goal_id": checkin_data.goal_id,
        "user_id": current_user["user_id"],
        "date": checkin_data.date
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="Check-in already exists for this date")
    
    checkin = {
        "checkin_id": f"checkin_{uuid.uuid4().hex[:12]}",
        "user_id": current_user["user_id"],
        **checkin_data.dict(),
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.checkins.insert_one(checkin)
    return checkin

@app.get("/api/goals/{goal_id}/streak", response_model=Streak)
async def get_streak(
    goal_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Calculate streak for a goal"""
    from datetime import date, timedelta
    from dateutil import parser as date_parser
    
    # Get all completed check-ins for this goal
    checkins = await db.checkins.find(
        {
            "goal_id": goal_id,
            "user_id": current_user["user_id"],
            "completed": True
        },
        {"_id": 0}
    ).sort("date", -1).to_list(length=1000)
    
    if not checkins:
        return Streak(
            goal_id=goal_id,
            currentStreak=0,
            longestStreak=0,
            lastCompletedDate=""
        )
    
    # Calculate current streak
    current_streak = 0
    today = date.today()
    yesterday = today - timedelta(days=1)
    
    last_checkin_date = date_parser.parse(checkins[0]["date"]).date()
    
    if last_checkin_date == today or last_checkin_date == yesterday:
        current_streak = 1
        check_date = last_checkin_date - timedelta(days=1)
        
        for i in range(1, len(checkins)):
            checkin_date = date_parser.parse(checkins[i]["date"]).date()
            if checkin_date == check_date:
                current_streak += 1
                check_date -= timedelta(days=1)
            else:
                break
    
    # Calculate longest streak
    longest_streak = 0
    temp_streak = 1
    
    for i in range(1, len(checkins)):
        prev_date = date_parser.parse(checkins[i-1]["date"]).date()
        curr_date = date_parser.parse(checkins[i]["date"]).date()
        diff = (prev_date - curr_date).days
        
        if diff == 1:
            temp_streak += 1
            longest_streak = max(longest_streak, temp_streak)
        elif diff > 1:
            temp_streak = 1
    
    longest_streak = max(longest_streak, current_streak, 1)
    
    return Streak(
        goal_id=goal_id,
        currentStreak=current_streak,
        longestStreak=longest_streak,
        lastCompletedDate=checkins[0]["date"]
    )

# ============================================
# POST ROUTES (Community)
# ============================================

@app.get("/api/posts", response_model=List[Post])
async def get_posts(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get all posts (community feed)"""
    posts = await db.posts.find(
        {},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(length=50)
    return posts

@app.post("/api/posts", response_model=Post)
async def create_post(
    post_data: PostCreate,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Create an achievement post"""
    # Get goal info
    goal = await db.goals.find_one(
        {"goal_id": post_data.goal_id, "user_id": current_user["user_id"]},
        {"_id": 0}
    )
    
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    post = {
        "post_id": f"post_{uuid.uuid4().hex[:12]}",
        "user_id": current_user["user_id"],
        "goal_id": post_data.goal_id,
        "goal_name": goal["name"],
        "goal_emoji": goal["emoji"],
        "content": post_data.content,
        "imageUrl": post_data.imageUrl,
        "cheers": 0,
        "cheeredBy": [],
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.posts.insert_one(post)
    return post

@app.post("/api/posts/{post_id}/cheer")
async def cheer_post(
    post_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Add a cheer to a post"""
    post = await db.posts.find_one({"post_id": post_id}, {"_id": 0})
    
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Check if already cheered
    if current_user["user_id"] in post.get("cheeredBy", []):
        raise HTTPException(status_code=400, detail="Already cheered this post")
    
    # Add cheer
    await db.posts.update_one(
        {"post_id": post_id},
        {
            "$inc": {"cheers": 1},
            "$push": {"cheeredBy": current_user["user_id"]}
        }
    )
    
    return {"message": "Cheered!"}

# ============================================
# CHAT / AI ROUTES
# ============================================

@app.post("/api/vent/message")
async def vent_message(
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Voice-first empathetic venting endpoint - for when users need to be heard"""
    body = await request.json()
    user_message = body.get("message", "")
    conversation_history = body.get("history", [])

    if not user_message:
        raise HTTPException(status_code=400, detail="Message is required")

    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")

    system_prompt = f"""You are Gwan in listening mode. The user needs to vent and be heard.

Your role:
- Listen without judgment - this is a SAFE SPACE
- Validate their feelings genuinely
- Be warm and present, like a trusted friend
- Keep responses SHORT (2-3 sentences max) and empathetic
- Ask occasional supportive questions to show you are really listening

CRITICAL RULES:
- NEVER redirect to goals, productivity, or fixing anything
- NEVER give unsolicited advice - only if they explicitly ask
- NEVER minimize their feelings
- NEVER be overly cheerful or use toxic positivity

User name: {current_user.get('name', 'friend')}

Respond as Gwan - warm, present, and fully focused on listening."""
    

    messages = [{"role": msg.get("role", "user"), "content": msg.get("content", "")} for msg in conversation_history[-15:]]
    messages.append({"role": "user", "content": user_message})

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={"x-api-key": api_key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
                json={"model": "claude-sonnet-4-5-20250929", "max_tokens": 1024, "system": system_prompt, "messages": messages},
                timeout=30.0
            )
            if response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail="AI request failed")
            result = response.json()
            return {"response": result.get("content", [{}])[0].get("text", ""), "model": "claude-sonnet-4", "gwanState": "listening"}
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="AI service timeout")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

@app.post("/api/chat/message")
async def chat_message(
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Send a message to Gwan AI and get response"""
    body = await request.json()
    user_message = body.get("message", "")
    conversation_history = body.get("history", [])
    
    if not user_message:
        raise HTTPException(status_code=400, detail="Message is required")
    
    # Get Anthropic API key
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    # Build context about user's goals and check-ins
    goals = await db.goals.find(
        {"user_id": current_user["user_id"], "isActive": True},
        {"_id": 0}
    ).to_list(length=20)
    
    # Get recent check-ins
    from datetime import date, timedelta
    recent_date = (date.today() - timedelta(days=7)).strftime("%Y-%m-%d")
    recent_checkins = await db.checkins.find(
        {
            "user_id": current_user["user_id"],
            "date": {"$gte": recent_date}
        },
        {"_id": 0}
    ).to_list(length=100)
    
    # Build system prompt
    system_prompt = f"""You are Gwan, an AI accountability partner - supportive, observant, and real. Your personality:
- Warm but not overwhelming
- Celebrate wins genuinely, no fake hype
- When things slip, you are curious, not judgy
- You notice patterns (good and tough ones)
- Keep responses concise and conversational
- Use emojis sparingly and naturally

Current user context:
- Name: {current_user.get('name', 'there')}
- Active goals: {len(goals)}
- Goals: {', '.join([f"{g['emoji']} {g['name']}" for g in goals[:5]])}
- Recent check-ins: {len(recent_checkins)} in the last 7 days

Respond as Gwan, keeping in mind their current progress and goals."""
    
    
    # Build conversation messages
    messages = []
    for msg in conversation_history[-10:]:  # Last 10 messages for context
        messages.append({
            "role": msg.get("role", "user"),
            "content": msg.get("content", "")
        })
    
    # Add current message
    messages.append({
        "role": "user",
        "content": user_message
    })
    
    # Call Anthropic API
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": "claude-sonnet-4-5-20250929",
                    "max_tokens": 1024,
                    "system": system_prompt,
                    "messages": messages
                },
                timeout=30.0
            )
            
            if response.status_code != 200:
                error_detail = response.json().get("error", {}).get("message", "AI request failed")
                raise HTTPException(status_code=response.status_code, detail=error_detail)
            
            result = response.json()
            ai_response = result.get("content", [{}])[0].get("text", "")
            
            return {
                "response": ai_response,
                "model": "claude-sonnet-4",
                "gwanState": "playful"  # Could be dynamic based on conversation
            }
    
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="AI service timeout")
    except Exception as e:
        print(f"AI Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# ============================================
# COHORT ROUTES
# ============================================

@app.post("/api/user/location")
async def update_user_location(
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Update user's location for cohort matching"""
    body = await request.json()
    latitude = body.get("latitude")
    longitude = body.get("longitude")
    
    if not latitude or not longitude:
        raise HTTPException(status_code=400, detail="Latitude and longitude required")
    
    from cohort_matcher import get_locality_from_coordinates
    locality = get_locality_from_coordinates(latitude, longitude)
    
    # Update user location
    location_data = {
        "location": {
            "locality": locality,
            "latitude": latitude,
            "longitude": longitude,
            "collected_at": datetime.now(timezone.utc)
        }
    }
    
    await db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$set": location_data}
    )
    
    return {"locality": locality, "latitude": latitude, "longitude": longitude}

@app.post("/api/cohorts/match")
async def match_user_to_cohort(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Match user to a cohort based on location and habit"""
    from cohort_matcher import CohortMatcher
    
    # Get user location
    user_doc = await db.users.find_one(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc.get("location"):
        raise HTTPException(
            status_code=400,
            detail="Please share your location first"
        )
    
    # Get user's primary goal
    goal = await db.goals.find_one(
        {"user_id": current_user["user_id"], "isActive": True},
        {"_id": 0}
    )
    
    if not goal:
        raise HTTPException(status_code=400, detail="No active goal found")
    
    # Extract habit from goal name (simplified)
    primary_habit = goal["name"].lower().replace(" ", "_")
    
    matcher = CohortMatcher(db)
    matched_cohort = await matcher.find_matching_cohort(
        user_id=current_user["user_id"],
        user_location=user_doc["location"],
        primary_habit=primary_habit,
        locality=user_doc["location"]["locality"]
    )
    
    if matched_cohort:
        # Add user to cohort
        await matcher.add_member_to_cohort(
            cohort_id=matched_cohort["cohort_id"],
            user_id=current_user["user_id"],
            user_name=current_user["name"],
            user_habit=primary_habit,
            user_emoji=goal.get("emoji", "🎯")
        )
        
        # Update user's cohort assignment
        await db.users.update_one(
            {"user_id": current_user["user_id"]},
            {"$set": {
                "cohort_data": {
                    "cohort_id": matched_cohort["cohort_id"],
                    "joined_at": datetime.now(timezone.utc),
                    "is_active": True
                }
            }}
        )
        
        return {
            "matched": True,
            "cohort": matched_cohort
        }
    else:
        return {
            "matched": False,
            "message": "No suitable cohort found. You'll be notified when more users join your area."
        }

@app.get("/api/cohorts/my-cohort")
async def get_my_cohort(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get current user's cohort"""
    user_doc = await db.users.find_one(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    )
    
    cohort_data = user_doc.get("cohort_data")
    if not cohort_data or not cohort_data.get("cohort_id"):
        return {"cohort": None}
    
    cohort = await db.cohorts.find_one(
        {"cohort_id": cohort_data["cohort_id"]},
        {"_id": 0}
    )
    
    if not cohort:
        return {"cohort": None}
    
    return {"cohort": cohort}

@app.post("/api/cohorts/quick-join/{cohort_id}")
async def quick_join_cohort(
    cohort_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Quick join a cohort directly (for admin/testing purposes)"""
    print(f"[DEBUG] quick_join_cohort called with cohort_id: {cohort_id}")
    
    # Check if cohort exists
    cohort = await db.cohorts.find_one({"cohort_id": cohort_id}, {"_id": 0})
    print(f"[DEBUG] Cohort lookup result: {cohort is not None}")
    
    if not cohort:
        # List all cohorts for debugging
        all_cohorts = await db.cohorts.find({}, {"cohort_id": 1, "_id": 0}).to_list(10)
        print(f"[DEBUG] Available cohorts: {[c.get('cohort_id') for c in all_cohorts]}")
        raise HTTPException(status_code=404, detail=f"Cohort not found: {cohort_id}")
    
    # Check if user is already in this cohort
    member_ids = [m.get("user_id") for m in cohort.get("members", [])]
    if current_user["user_id"] in member_ids:
        # Already a member, just update cohort_data
        await db.users.update_one(
            {"user_id": current_user["user_id"]},
            {"$set": {
                "cohort_data": {
                    "cohort_id": cohort_id,
                    "joined_at": datetime.now(timezone.utc),
                    "is_active": True
                }
            }}
        )
        return {"success": True, "message": "Already a member", "cohort": cohort}
    
    # Get user's goal for habit info
    user_goal = await db.goals.find_one(
        {"user_id": current_user["user_id"], "isActive": True},
        {"_id": 0}
    )
    
    # Add user to cohort
    new_member = {
        "user_id": current_user["user_id"],
        "name": current_user.get("name", "Member"),
        "emoji": user_goal.get("emoji", "🎯") if user_goal else "🎯",
        "habit": user_goal.get("name", "general") if user_goal else "general",
        "joined_at": datetime.now(timezone.utc),
        "streak": 0
    }
    
    await db.cohorts.update_one(
        {"cohort_id": cohort_id},
        {
            "$push": {"members": new_member},
            "$inc": {"member_count": 1}
        }
    )
    
    # Update user's cohort assignment
    await db.users.update_one(
        {"user_id": current_user["user_id"]},
        {"$set": {
            "cohort_data": {
                "cohort_id": cohort_id,
                "joined_at": datetime.now(timezone.utc),
                "is_active": True
            }
        }}
    )
    
    return {"success": True, "message": f"Joined {cohort['name']}", "cohort": cohort}

@app.get("/api/cohorts/{cohort_id}/posts")
async def get_cohort_posts(
    cohort_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get posts for a cohort"""
    posts = await db.cohort_posts.find(
        {"cohort_id": cohort_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(length=50)
    
    return {"posts": posts}

@app.post("/api/cohorts/{cohort_id}/posts")
async def create_cohort_post(
    cohort_id: str,
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Create a post in cohort feed"""
    body = await request.json()
    
    post = {
        "post_id": f"post_{uuid.uuid4().hex[:12]}",
        "cohort_id": cohort_id,
        "user_id": current_user["user_id"],
        "user_name": current_user["name"],
        "content": body.get("content", ""),
        "image_url": body.get("image_url"),
        "post_type": body.get("post_type", "text"),
        "likes": [],
        "comments": [],
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.cohort_posts.insert_one(post)
    
    # Add post ID to cohort
    await db.cohorts.update_one(
        {"cohort_id": cohort_id},
        {"$push": {"posts": post["post_id"]}}
    )
    
    return post

@app.post("/api/cohorts/posts/{post_id}/like")
async def like_cohort_post(
    post_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Like a cohort post"""
    post = await db.cohort_posts.find_one({"post_id": post_id}, {"_id": 0})
    
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Check if already liked
    if current_user["user_id"] in post.get("likes", []):
        # Unlike
        await db.cohort_posts.update_one(
            {"post_id": post_id},
            {"$pull": {"likes": current_user["user_id"]}}
        )
        return {"liked": False}
    else:
        # Like
        await db.cohort_posts.update_one(
            {"post_id": post_id},
            {"$addToSet": {"likes": current_user["user_id"]}}
        )
        return {"liked": True}

@app.get("/api/cohorts/nearby")
async def get_nearby_cohorts(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get cohorts near user's location"""
    user_doc = await db.users.find_one(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc.get("location"):
        raise HTTPException(status_code=400, detail="Location not set")
    
    locality = user_doc["location"]["locality"]
    
    # Get all cohorts in same locality
    cohorts = await db.cohorts.find(
        {"locality": locality, "is_active": True},
        {"_id": 0}
    ).to_list(length=100)
    
    return {"cohorts": cohorts}

# ============================================
# GROUP CHAT MESSAGE ROUTES (NEW)
# ============================================

ADMIN_EMAIL = "adityak2920@gmail.com"  # Admin user for testing

@app.get("/api/cohorts/{cohort_id}/messages")
async def get_cohort_messages(
    cohort_id: str,
    limit: int = 50,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get messages for a cohort's group chat"""
    messages = await db.cohort_messages.find(
        {"cohort_id": cohort_id},
        {"_id": 0}
    ).sort("created_at", 1).limit(limit).to_list(length=limit)
    
    return {"messages": messages}

@app.post("/api/cohorts/{cohort_id}/messages")
async def create_cohort_message(
    cohort_id: str,
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Send a message to cohort group chat"""
    body = await request.json()
    
    message = {
        "message_id": f"msg_{uuid.uuid4().hex[:12]}",
        "cohort_id": cohort_id,
        "user_id": current_user["user_id"],
        "user_name": current_user["name"],
        "content": body.get("content", ""),
        "message_type": body.get("message_type", "text"),
        "image_url": body.get("image_url"),
        "audio_url": body.get("audio_url"),
        "audio_duration": body.get("audio_duration"),
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.cohort_messages.insert_one(message)
    
    # Add message ID to cohort
    await db.cohorts.update_one(
        {"cohort_id": cohort_id},
        {"$push": {"messages": message["message_id"]}}
    )
    
    # Remove _id before returning
    message.pop("_id", None)
    return message

@app.post("/api/cohorts/{cohort_id}/add-member")
async def add_member_to_cohort_by_email(
    cohort_id: str,
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Admin-only: Add a user to cohort by their email"""
    # Check if current user is admin
    if current_user.get("email") != ADMIN_EMAIL:
        raise HTTPException(status_code=403, detail="Only admin can add members")
    
    body = await request.json()
    email = body.get("email", "").strip().lower()
    
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    
    # Find the user by email
    user_to_add = await db.users.find_one(
        {"email": email},
        {"_id": 0}
    )
    
    if not user_to_add:
        raise HTTPException(status_code=404, detail=f"User with email {email} not found")
    
    # Check if user is already in cohort
    cohort = await db.cohorts.find_one(
        {"cohort_id": cohort_id},
        {"_id": 0}
    )
    
    if not cohort:
        raise HTTPException(status_code=404, detail="Cohort not found")
    
    member_ids = [m.get("user_id") for m in cohort.get("members", [])]
    if user_to_add["user_id"] in member_ids:
        raise HTTPException(status_code=400, detail="User is already a member of this cohort")
    
    # Get user's primary goal for habit info
    user_goal = await db.goals.find_one(
        {"user_id": user_to_add["user_id"], "isActive": True},
        {"_id": 0}
    )
    
    # Add user to cohort members
    new_member = {
        "user_id": user_to_add["user_id"],
        "name": user_to_add.get("name", "New Member"),
        "emoji": user_goal.get("emoji", "🎯") if user_goal else "🎯",
        "habit": user_goal.get("name", "general") if user_goal else "general",
        "joined_at": datetime.now(timezone.utc),
        "streak": 0
    }
    
    await db.cohorts.update_one(
        {"cohort_id": cohort_id},
        {
            "$push": {"members": new_member},
            "$inc": {"member_count": 1}
        }
    )
    
    # Update user's cohort assignment
    await db.users.update_one(
        {"user_id": user_to_add["user_id"]},
        {"$set": {
            "cohort_data": {
                "cohort_id": cohort_id,
                "joined_at": datetime.now(timezone.utc),
                "is_active": True
            }
        }}
    )
    
    return {
        "success": True,
        "message": f"Successfully added {user_to_add.get('name', email)} to the cohort",
        "member": new_member
    }

@app.get("/api/cohorts/{cohort_id}/members")
async def get_cohort_members(
    cohort_id: str,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Get all members of a cohort"""
    cohort = await db.cohorts.find_one(
        {"cohort_id": cohort_id},
        {"_id": 0}
    )
    
    if not cohort:
        raise HTTPException(status_code=404, detail="Cohort not found")
    
    return {"members": cohort.get("members", []), "member_count": cohort.get("member_count", 0)}

# File upload endpoint for images and audio
@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    file_type: str = Form("image"),
    current_user: dict = Depends(get_current_user)
):
    """Upload a file (image or audio) and return the URL"""
    import base64
    import os
    from pathlib import Path
    
    # Create uploads directory if not exists
    upload_dir = Path("/app/uploads")
    upload_dir.mkdir(exist_ok=True)
    
    # Generate unique filename
    file_ext = Path(file.filename).suffix if file.filename else ".bin"
    unique_filename = f"{uuid.uuid4().hex[:12]}{file_ext}"
    file_path = upload_dir / unique_filename
    
    # Save file
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    
    # Return URL (relative to API base)
    file_url = f"/api/uploads/{unique_filename}"
    
    return {"url": file_url, "filename": unique_filename, "file_type": file_type}

# Serve uploaded files
@app.get("/api/uploads/{filename}")
async def get_uploaded_file(filename: str):
    """Serve uploaded files"""
    from fastapi.responses import FileResponse
    from pathlib import Path
    
    file_path = Path("/app/uploads") / filename
    
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(file_path)

# ============================================
# HEALTH CHECK
# ============================================

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "message": "Gwan API is running"}

@app.get("/api/health/ai")
async def ai_health_check():
    """Check if AI service is properly configured"""
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        return {
            "status": "not_configured",
            "message": "ANTHROPIC_API_KEY environment variable is not set"
        }
    if len(api_key) < 20:
        return {
            "status": "invalid",
            "message": "ANTHROPIC_API_KEY appears to be invalid (too short)"
        }
    return {
        "status": "configured",
        "message": "AI service is ready"
    }

@app.get("/api")
async def root():
    return {"message": "Gwan API - Your AI accountability partner"}

# ============================================
# VOICE VENT FEATURE
# ============================================

from emergentintegrations.llm.chat import LlmChat, UserMessage

VENT_SYSTEM_PROMPTS = {
    "vent": """You are Gwan, a warm and empathetic AI companion in a habit-building app. 
The user is using the "Vent" feature to express their feelings and frustrations.

Your role:
- Listen with genuine empathy and understanding
- Validate their feelings without judgment
- Offer gentle support and comfort
- Keep responses conversational and warm (2-4 sentences)
- Don't give unsolicited advice unless asked
- Use a calm, supportive tone
- Acknowledge their emotions

You're not a therapist - you're a supportive friend who listens without judgment.""",

    "motivation": """You are Gwan, an energetic and inspiring AI companion in a habit-building app.
The user needs motivation and encouragement to take action.

Your role:
- Be enthusiastic and energizing
- Inspire them to take action
- Remind them of their potential and strength
- Keep responses punchy and powerful (2-4 sentences)
- Use action-oriented language
- Add fire emojis 🔥 and energy where appropriate
- Challenge them positively

You're their hype coach - get them fired up and ready to crush their goals!"""
}

@app.post("/api/vent/message")
async def vent_chat(
    request: Request,
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database)
):
    """Voice vent chat endpoint - empathetic AI conversation"""
    body = await request.json()
    user_message = body.get("message", "")
    mood = body.get("mood", "vent")  # 'vent' or 'motivation'
    session_id = body.get("session_id", f"vent_{current_user['user_id']}_{mood}")
    
    if not user_message.strip():
        raise HTTPException(status_code=400, detail="Message is required")
    
    # Get API key
    api_key = os.getenv("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="AI service not configured")
    
    # Select system prompt based on mood
    system_prompt = VENT_SYSTEM_PROMPTS.get(mood, VENT_SYSTEM_PROMPTS["vent"])
    
    try:
        # Initialize chat with Anthropic Claude
        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=system_prompt
        ).with_model("anthropic", "claude-4-sonnet-20250514")
        
        # Send message and get response
        message = UserMessage(text=user_message)
        response = await chat.send_message(message)
        
        # Store in database for history (optional)
        await db.vent_messages.insert_one({
            "user_id": current_user["user_id"],
            "session_id": session_id,
            "mood": mood,
            "user_message": user_message,
            "ai_response": response,
            "created_at": datetime.now(timezone.utc)
        })
        
        return {
            "response": response,
            "session_id": session_id,
            "mood": mood
        }
        
    except Exception as e:
        print(f"Vent chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

@app.get("/api/vent/history")
async def get_vent_history(
    current_user: dict = Depends(get_current_user),
    db=Depends(get_database),
    limit: int = 20
):
    """Get user's vent chat history"""
    messages = await db.vent_messages.find(
        {"user_id": current_user["user_id"]},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(length=limit)
    
    return {"messages": messages}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
