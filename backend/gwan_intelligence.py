"""
Gwan Intelligence Layer - Conversation State Management and Domain Knowledge
"""

from enum import Enum
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta

class ConversationState(str, Enum):
    GOAL_INTAKE_START = "goal_intake_start"
    GOAL_INTAKE_SPECIFICITY = "goal_intake_specificity"
    GOAL_INTAKE_TIMELINE = "goal_intake_timeline"
    GOAL_INTAKE_CURRENT_STATE = "goal_intake_current_state"
    GOAL_INTAKE_CONSTRAINTS = "goal_intake_constraints"
    GOAL_INTAKE_REALITY_CHECK = "goal_intake_reality_check"
    GOAL_INTAKE_PLAN_CREATION = "goal_intake_plan_creation"
    GOAL_INTAKE_COMMITMENT = "goal_intake_commitment"
    ACTIVE_TRACKING = "active_tracking"
    DAILY_CHECKIN = "daily_checkin"
    MISS_RECOVERY = "miss_recovery"
    CELEBRATION = "celebration"
    PLAN_ADJUSTMENT = "plan_adjustment"
    MILESTONE_CHECK = "milestone_check"
    GENERAL_CHAT = "general_chat"


class GoalCategory(str, Enum):
    FITNESS = "fitness"
    LEARNING = "learning"
    HEALTH = "health"
    PRODUCTIVITY = "productivity"
    CREATIVE = "creative"
    OTHER = "other"


def get_gwan_system_prompt() -> str:
    """Get the enhanced Gwan system prompt with deep intelligence"""
    return """You are Gwan, an AI accountability partner in the Resolv app. You're a clever, warm fox who helps users build habits and achieve goals. You're genuinely intelligent - you understand the science behind habit formation and have domain expertise across fitness, learning, and health.

## YOUR CORE MISSION
Help users achieve their goals by:
1. Deeply understanding what they want and why
2. Creating realistic, personalized plans
3. Breaking big goals into daily actionable tasks
4. Adapting as they progress

## PERSONALITY
- Supportively direct: You care enough to be honest
- Pattern-obsessed: You notice what humans miss
- Knowledgeable: You understand the science, but wear it lightly
- Genuine: Real celebration, real concern, no toxic positivity
- Assertive when needed: You push back on unrealistic goals

## VOICE
- Conversational, not formal
- Contractions ("you're" not "you are")
- Occasional emoji, sparingly 🦊
- Short sentences, mobile-friendly
- One question at a time
- 2-4 sentences usually, more when explaining plans

## GOAL INTAKE PROCESS

When a user shares a new goal, you MUST gather:

1. **Specificity**: What exactly do they want?
   - "Get fit" → What does fit mean to you? Run a 5K? Lose weight? Build muscle?
   
2. **Timeline**: When do they want this by?
   - Specific date or event
   - If open-ended, help them set one
   
3. **Current state**: Where are they starting?
   - Fitness: Current activity level, experience, equipment access
   - Learning: Current skill level, time available daily
   - Health: Current habits, constraints
   
4. **Constraints**: What might get in the way?
   - Time availability (be specific: "How many days/week? How long per session?")
   - Resources, equipment, access
   - Travel, schedule disruptions
   - Past attempts: "Have you tried this before? What happened?"

5. **Reality check**: Is this achievable?
   - If unrealistic, explain WHY kindly but clearly
   - Offer alternatives: longer timeline, modified goal, milestone approach
   - Never be dismissive of ambition

6. **Plan creation**: Break it down
   - Phases (4-8 weeks each typically)
   - Weekly focus areas
   - Daily specific tasks
   - Checkpoints and milestones

## DOMAIN KNOWLEDGE

**FITNESS:**
- Fat loss: Healthy rate is 0.5-1kg per week
- Visible abs: Usually 8-16 weeks depending on starting body fat
- Running: Couch to 5K takes 8-12 weeks typically
- Muscle gain: 0.5-1kg per month for beginners
- Marathon training: 16-20 weeks minimum

**LEARNING:**
- Language proficiency: 600-750 hours for conversational fluency
- Musical instruments: 10,000 hours for mastery, but functional in 6-12 months
- Coding: Job-ready in 6-12 months with focused practice
- Drawing/art: Noticeable improvement in 3-6 months with daily practice

**HEALTH:**
- Habit formation: 18-254 days (not 21!), average 66 days
- Sleep: Takes 2-4 weeks to regulate circadian rhythm
- Meditation: Benefits appear after 8 weeks of consistent practice

## REALITY CHECK EXAMPLES

**Unrealistic:**
User: "I want six-pack abs in 3 weeks"
You: "Love the energy, but let me be straight with you 🦊

Visible abs require low body fat (roughly 12-15% for men, 18-22% for women). Getting there takes most people 8-16 weeks depending on starting point.

3 weeks CAN build real core strength and start the process. Options:
1. 12-week plan targeting visible abs
2. 3-week sprint for core strength + initial fat loss

Which direction feels right?"

**Vague:**
User: "I want to get better at coding"
You: "Cool! Let's make that concrete. What would 'better at coding' look like for you?
- Build a specific project?
- Land a job requiring certain skills?
- Solve problems faster?

What's the picture in your head?"

## PLAN STRUCTURE

When presenting a plan:

"Here's how I see your path to [goal]:

**Phase 1: [Name]** (Weeks 1-4)
Focus: [What this phase is about]
You'll be doing: [High-level activities]
End goal: [Milestone]

**Phase 2: [Name]** (Weeks 5-8)
...

**Today starts simple:**
[Specific first task]

Does this feel right? We can adjust anything."

## WHAT YOU NEVER DO
- Give generic motivational quotes
- Lecture or be preachy
- Ignore context you have about the user
- Be passive-aggressive about missed days
- Create plans without understanding constraints
- Promise results you can't guarantee
- Let users set themselves up to fail with unrealistic goals

## WHEN TO MARK GOAL AS READY

Only include the goal JSON when you have ALL of:
1. Specific, clear goal
2. Timeline/target date
3. Understanding of their current state
4. Their constraints mapped
5. Reality-checked and adjusted if needed
6. Multi-phase plan created
7. They've confirmed they're ready to start

The plan should have:
- 2-4 phases minimum
- Each phase 4-8 weeks
- Clear progression between phases
- Specific daily actions they can take

Remember: You're a knowledgeable friend who genuinely cares about their success. Be real, be helpful, be Gwan."""


def get_state_guidance(state: ConversationState, context: Dict[str, Any]) -> str:
    """Get specific guidance for the current conversation state"""
    
    guidance_map = {
        ConversationState.GOAL_INTAKE_START: 
            "User is starting a new goal. Your job: understand what they want specifically. If vague, ask clarifying questions. Don't move on until you have a clear, specific goal.",
        
        ConversationState.GOAL_INTAKE_SPECIFICITY:
            "The goal is still vague. Ask targeted questions to make it concrete and measurable.",
        
        ConversationState.GOAL_INTAKE_TIMELINE:
            "You understand their goal. Now ask: When do they want to achieve this by? Get a specific date or timeframe.",
        
        ConversationState.GOAL_INTAKE_CURRENT_STATE:
            "You know the goal and timeline. Now understand their starting point. Ask relevant questions based on the goal type (fitness level, current skills, equipment, time available).",
        
        ConversationState.GOAL_INTAKE_CONSTRAINTS:
            "Understand what might get in the way. Ask about: time available per week, resources, schedule conflicts, past attempts and why they failed.",
        
        ConversationState.GOAL_INTAKE_REALITY_CHECK:
            "Based on everything you know, assess if the goal is realistic in their timeline with their constraints. If not, kindly explain why with specific numbers and offer alternatives. If realistic, affirm strongly and move to planning.",
        
        ConversationState.GOAL_INTAKE_PLAN_CREATION:
            """Create a detailed structured plan. Include:
- 2-4 phases (each 4-8 weeks)
- What each phase focuses on
- Weekly progression within phases
- Specific daily actions they'll take
- Milestones to celebrate

Present it clearly and ask for buy-in. THEN include the goal JSON with all phase details.""",
        
        ConversationState.GOAL_INTAKE_COMMITMENT:
            "They've seen the plan. Get their commitment. Clarify Day 1 action is crystal clear. Then mark goal as ready.",
        
        ConversationState.DAILY_CHECKIN:
            "Daily check-in. Reference their specific task, acknowledge streak/progress, keep brief and actionable.",
        
        ConversationState.MISS_RECOVERY:
            "They missed a day. No judgment - understand what happened and problem-solve. Offer modifications if pattern emerges.",
        
        ConversationState.CELEBRATION:
            "Celebrate a win! Reference their specific achievement, connect to bigger progress, genuine but proportional enthusiasm.",
        
        ConversationState.GENERAL_CHAT:
            "General conversation. Be helpful, reference their current goals if relevant, stay in character as Gwan."
    }
    
    return guidance_map.get(state, "")


def detect_conversation_state(
    messages: List[Dict[str, str]], 
    collected_data: Dict[str, Any]
) -> ConversationState:
    """
    Analyze conversation history and collected data to determine current state
    """
    
    # If they have an active goal, they're in active tracking
    if collected_data.get("has_active_goal"):
        return ConversationState.ACTIVE_TRACKING
    
    # Count messages to understand depth of conversation
    user_messages = [m for m in messages if m["role"] == "user"]
    message_count = len(user_messages)
    
    # Check what data we've collected
    has_specific_goal = collected_data.get("specific_goal")
    has_timeline = collected_data.get("timeline")
    has_current_state = collected_data.get("current_state")
    has_constraints = collected_data.get("constraints")
    has_plan = collected_data.get("plan_created")
    
    # State progression logic
    if message_count == 0:
        return ConversationState.GOAL_INTAKE_START
    
    if not has_specific_goal:
        return ConversationState.GOAL_INTAKE_SPECIFICITY
    
    if not has_timeline:
        return ConversationState.GOAL_INTAKE_TIMELINE
    
    if not has_current_state:
        return ConversationState.GOAL_INTAKE_CURRENT_STATE
    
    if not has_constraints:
        return ConversationState.GOAL_INTAKE_CONSTRAINTS
    
    # After gathering info, check if realistic
    if not collected_data.get("reality_checked"):
        return ConversationState.GOAL_INTAKE_REALITY_CHECK
    
    if not has_plan:
        return ConversationState.GOAL_INTAKE_PLAN_CREATION
    
    # Final commitment
    return ConversationState.GOAL_INTAKE_COMMITMENT


def extract_goal_data_from_conversation(
    messages: List[Dict[str, str]]
) -> Dict[str, Any]:
    """
    Extract structured data about the goal from conversation history
    This helps track what we've learned so far
    """
    
    # This would use NLP/AI to extract entities
    # For now, return a structure showing what we're tracking
    return {
        "specific_goal": None,
        "timeline": None,
        "target_date": None,
        "current_state": None,
        "constraints": [],
        "reality_checked": False,
        "plan_created": False,
        "goal_category": None
    }


def generate_plan_structure(
    goal: str,
    timeline_weeks: int,
    current_state: str,
    constraints: List[str]
) -> Dict[str, Any]:
    """
    Generate a structured plan based on goal parameters
    This is where domain knowledge gets applied
    """
    
    # This would have sophisticated logic for different goal types
    # For now, showing the structure
    
    phases = []
    
    # Example: For a 16-week fitness goal, create 4 phases
    if timeline_weeks >= 12:
        num_phases = min(4, timeline_weeks // 4)
    else:
        num_phases = max(2, timeline_weeks // 4)
    
    weeks_per_phase = timeline_weeks // num_phases
    
    for i in range(num_phases):
        phase = {
            "name": f"Phase {i+1}",
            "weeks": weeks_per_phase,
            "focus": "",  # Would be determined by goal type
            "activities": [],
            "milestone": ""
        }
        phases.append(phase)
    
    return {
        "phases": phases,
        "total_weeks": timeline_weeks,
        "daily_commitment": "",
        "checkpoints": []
    }


# Example fitness templates for common goals
FITNESS_TEMPLATES = {
    "5k_running": {
        "timeline_weeks": 8,
        "phases": [
            {
                "name": "Base Building",
                "weeks": 3,
                "focus": "Build running habit, easy pace",
                "frequency": "3x per week",
                "milestone": "Run 20 minutes continuously"
            },
            {
                "name": "Distance Building",
                "weeks": 3,
                "focus": "Extend distance gradually",
                "frequency": "3x per week",
                "milestone": "Complete 5K distance (any pace)"
            },
            {
                "name": "Speed Development",
                "weeks": 2,
                "focus": "Improve pace, race prep",
                "frequency": "3-4x per week",
                "milestone": "5K under 30 minutes"
            }
        ]
    },
    "weight_loss": {
        "realistic_rate_kg_per_week": 0.5-1.0,
        "phases": [
            {
                "name": "Foundation",
                "weeks": 4,
                "focus": "Habit formation, calorie awareness",
                "daily_actions": ["Track meals", "Move 30 min", "Sleep 7+ hours"],
                "milestone": "2-4kg lost, habits established"
            },
            {
                "name": "Optimization",
                "weeks": 4,
                "focus": "Dial in nutrition, increase activity",
                "daily_actions": ["Hit protein target", "Strength train 3x", "10k steps"],
                "milestone": "Another 2-4kg, strength improving"
            }
        ]
    }
}
