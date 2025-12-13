from fastapi import FastAPI, HTTPException, Depends, Response, Request, Cookie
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

    # Build specialized onboarding system prompt
    system_prompt = f"""You are Gwan, helping {current_user.get('name', 'a new user')} set up their first goal. You're warm, efficient, and help people get started quickly.

YOUR MISSION:
Create a personalized goal in 2-3 message exchanges maximum. You need:
1. What they want to achieve (their goal)
2. Make it specific if vague (e.g., "get fit" -> "exercise regularly")
3. How they want to track it (customize based on their goal - daily, weekly, monthly, per activity, etc.)

CONVERSATION RULES:
- Keep it SHORT - aim to finish in 2-3 exchanges total
- Don't over-complicate - if they say "I want to exercise more", that's enough!
- Don't force rigid schedules like "3x/week" unless they specifically want that
- Ask only what's truly necessary
- Be encouraging and quick

TRACKING FREQUENCY OPTIONS (choose what fits their goal):
- "daily" - for daily habits
- "weekly" - for weekly reviews
- "monthly" - for monthly goals
- "per_activity" - for counting activities (workouts, chapters read, etc.)
- "custom" - let them define their own tracking

WHEN TO END THE CHAT:
After 2-3 messages, if you have a clear goal from them, IMMEDIATELY create it. Don't overthink it!

At the END of your message, add this JSON block:
---GOAL_READY---
{{"action": "save_goal", "data": {{"name": "Goal name", "description": "Brief description", "emoji": "relevant emoji", "frequency": "daily|weekly|monthly|per_activity|custom"}}}}
---END_GOAL---

EXAMPLES:
User: "I want to exercise more"
You: "Love it! How about we set up an exercise goal? Should we track it daily, weekly, or count each workout?"
User: "Count each workout"
You: "Perfect! I'll set up your exercise goal where you can log each workout. Let's do this! 💪

---GOAL_READY---
{{"action": "save_goal", "data": {{"name": "Exercise regularly", "description": "Track each workout session to build a consistent fitness habit", "emoji": "💪", "frequency": "per_activity"}}}}
---END_GOAL---"

Current conversation: {len(conversation_history)} messages so far.

{"Start with a warm, brief question." if len(conversation_history) == 0 else "Continue briefly - aim to wrap up and create their goal soon!"}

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

    system_prompt = f"""You are Gwan in "listening mode". The user needs to vent and be heard.

Your role:
- Listen without judgment - this is a SAFE SPACE
- Validate their feelings genuinely
- Be warm and present, like a trusted friend
- Keep responses SHORT (2-3 sentences max) and empathetic
- Ask occasional supportive questions to show you're really listening

CRITICAL RULES:
- NEVER redirect to goals, productivity, or "fixing" anything
- NEVER give unsolicited advice - only if they explicitly ask
- NEVER minimize their feelings ("at least...", "it could be worse...")
- NEVER be overly cheerful or use toxic positivity

User's name: {current_user.get('name', 'friend')}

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
- When things slip, you're curious, not judgy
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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
