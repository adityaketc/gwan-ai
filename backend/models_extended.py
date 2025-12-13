"""
Extended data models for phase-based goals with journey structure
"""
from typing import List, Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel, Field

class DailyTask(BaseModel):
    """A specific task for a single day"""
    title: str
    description: str
    duration_minutes: Optional[int] = None
    difficulty: str = "medium"  # easy, medium, hard
    alternatives: List[str] = []

class Day(BaseModel):
    """Single day in the journey"""
    day_number: int  # 1-7 within week
    date: Optional[datetime] = None
    task: DailyTask
    status: str = "pending"  # pending, completed, modified, skipped
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None

class Week(BaseModel):
    """A week within a phase"""
    week_number: int  # Within phase
    theme: str
    days: List[Day] = []
    is_locked: bool = True
    completion_rate: float = 0.0

class Milestone(BaseModel):
    """End-of-phase milestone/checkpoint"""
    title: str
    description: str
    target_metric: Optional[str] = None
    is_completed: bool = False
    completed_at: Optional[datetime] = None
    result: Optional[str] = None

class Phase(BaseModel):
    """A phase in the goal journey (e.g., 4-8 weeks)"""
    phase_id: str
    name: str
    description: str
    week_count: int
    weeks: List[Week] = []
    milestone: Milestone
    is_locked: bool = True
    is_completed: bool = False
    order: int  # 1, 2, 3, 4...

class GoalPlan(BaseModel):
    """Complete goal with phase-based structure"""
    goal_id: str
    user_id: str
    
    # Core definition
    title: str
    description: str
    category: str  # fitness, learning, health, productivity, creative
    emoji: str = "🎯"
    
    # Timeline
    target_date: Optional[datetime] = None
    start_date: datetime = Field(default_factory=datetime.utcnow)
    estimated_weeks: int
    
    # Context from intake conversation
    user_context: Dict[str, Any] = {
        "starting_level": None,
        "constraints": [],
        "time_availability": None,
        "motivation": None
    }
    
    # Phase structure
    phases: List[Phase] = []
    current_phase_index: int = 0
    current_week_index: int = 0
    
    # Progress tracking
    overall_progress: float = 0.0
    current_streak: int = 0
    longest_streak: int = 0
    total_days_completed: int = 0
    
    # Meta
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    status: str = "active"  # active, paused, completed, abandoned


def create_simple_goal_structure(
    goal_name: str,
    description: str,
    emoji: str,
    frequency: str,
    user_id: str,
    estimated_weeks: int = 12
) -> Dict[str, Any]:
    """
    Create a simplified goal structure for quick onboarding
    Can be expanded to full phase structure later
    """
    
    # For now, create a simple 3-phase structure as default
    phases = []
    
    weeks_per_phase = estimated_weeks // 3
    
    phase_templates = [
        {
            "name": "Foundation",
            "description": "Building the base and establishing consistency",
            "milestone_title": "Habit Established"
        },
        {
            "name": "Growth",
            "description": "Increasing intensity and deepening practice",
            "milestone_title": "Clear Progress"
        },
        {
            "name": "Mastery",
            "description": "Refining skills and pushing boundaries",
            "milestone_title": "Goal Achievement"
        }
    ]
    
    for idx, template in enumerate(phase_templates):
        phase = {
            "phase_id": f"phase_{idx+1}",
            "name": template["name"],
            "description": template["description"],
            "week_count": weeks_per_phase,
            "weeks": [],
            "milestone": {
                "title": template["milestone_title"],
                "description": f"Complete {template['name']} phase",
                "is_completed": False,
                "target_metric": None,
                "completed_at": None,
                "result": None
            },
            "is_locked": idx > 0,  # Only first phase unlocked
            "is_completed": False,
            "order": idx + 1
        }
        
        # Create weeks within phase
        for week_num in range(1, weeks_per_phase + 1):
            week = {
                "week_number": week_num,
                "theme": f"Week {week_num}: Building momentum",
                "days": [],
                "is_locked": week_num > 1,  # Only first week unlocked
                "completion_rate": 0.0
            }
            phase["weeks"].append(week)
        
        phases.append(phase)
    
    return {
        "title": goal_name,
        "description": description,
        "category": "general",
        "emoji": emoji,
        "estimated_weeks": estimated_weeks,
        "user_context": {},
        "phases": phases,
        "current_phase_index": 0,
        "current_week_index": 0,
        "overall_progress": 0.0,
        "current_streak": 0,
        "status": "active"
    }
