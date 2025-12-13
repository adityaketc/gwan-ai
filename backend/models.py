from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime

# User Models
class UserSettings(BaseModel):
    reminderTime: str = "19:00"
    timezone: str = "UTC"
    notificationsEnabled: bool = False
    preferredTone: Literal['encouraging', 'direct', 'balanced'] = 'balanced'
    weekStartsOn: Literal[0, 1] = 1
    eveningTime: Literal['early', 'normal', 'late'] = 'normal'

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    settings: UserSettings = Field(default_factory=UserSettings)
    onboardingComplete: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)

# Goal Models
class GoalFrequency(BaseModel):
    type: Literal['daily', 'weekly', 'custom']
    timesPerWeek: Optional[int] = None
    specificDays: Optional[List[int]] = None

class Goal(BaseModel):
    goal_id: str
    user_id: str
    name: str
    description: str
    emoji: str
    frequency: GoalFrequency
    backupPlan: Optional[str] = None
    isActive: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Phase-based journey structure
    phases: Optional[List[dict]] = None
    current_phase_index: Optional[int] = 0
    current_week_index: Optional[int] = 0
    overall_progress: Optional[float] = 0.0
    estimated_weeks: Optional[int] = None

class GoalCreate(BaseModel):
    name: str
    description: str
    emoji: str
    frequency: GoalFrequency
    backupPlan: Optional[str] = None
    
    # Phase-based journey structure
    phases: Optional[List[dict]] = None
    current_phase_index: Optional[int] = 0
    current_week_index: Optional[int] = 0
    overall_progress: Optional[float] = 0.0
    estimated_weeks: Optional[int] = None

class GoalUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    emoji: Optional[str] = None
    frequency: Optional[GoalFrequency] = None
    backupPlan: Optional[str] = None
    isActive: Optional[bool] = None

# Checkin Models
class Checkin(BaseModel):
    checkin_id: str
    goal_id: str
    user_id: str
    date: str  # YYYY-MM-DD format
    completed: bool
    note: Optional[str] = None
    mood: Optional[Literal[1, 2, 3, 4, 5]] = None
    skipReason: Optional[Literal['life_happened', 'forgot', 'not_feeling_it', 'rest_day', 'other']] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class CheckinCreate(BaseModel):
    goal_id: str
    date: str
    completed: bool
    note: Optional[str] = None
    mood: Optional[Literal[1, 2, 3, 4, 5]] = None
    skipReason: Optional[Literal['life_happened', 'forgot', 'not_feeling_it', 'rest_day', 'other']] = None

# Streak Model
class Streak(BaseModel):
    goal_id: str
    currentStreak: int
    longestStreak: int
    lastCompletedDate: str

# Post Models
class Post(BaseModel):
    post_id: str
    user_id: str
    goal_id: str
    goal_name: str
    goal_emoji: str
    content: str
    imageUrl: Optional[str] = None
    cheers: int = 0
    cheeredBy: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PostCreate(BaseModel):
    goal_id: str
    content: str
    imageUrl: Optional[str] = None

# Auth Models
class SessionData(BaseModel):
    id: str
    email: str
    name: str
    picture: Optional[str]
    session_token: str
