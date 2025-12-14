from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime, timezone

# Cohort Models
class CohortMember(BaseModel):
    user_id: str
    name: str
    emoji: str
    habit: str
    joined_at: datetime
    streak: int = 0

class CohortPost(BaseModel):
    """Legacy post model - kept for backward compatibility"""
    post_id: str
    user_id: str
    user_name: str
    content: str
    image_url: Optional[str] = None
    post_type: Literal['text', 'checkin', 'milestone', 'image'] = 'text'
    likes: List[str] = Field(default_factory=list)
    comments: List[dict] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# NEW: Message model for group chat
class CohortMessage(BaseModel):
    """Message model for WhatsApp-style group chat"""
    message_id: str
    cohort_id: str
    user_id: str
    user_name: str
    content: str
    message_type: Literal['text', 'image', 'audio'] = 'text'
    image_url: Optional[str] = None
    audio_url: Optional[str] = None
    audio_duration: Optional[float] = None  # Duration in seconds
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CohortMessageCreate(BaseModel):
    """Create message request model"""
    content: str = ""
    message_type: Literal['text', 'image', 'audio'] = 'text'
    image_url: Optional[str] = None
    audio_url: Optional[str] = None
    audio_duration: Optional[float] = None

class AddMemberRequest(BaseModel):
    """Request model for admin to add member by email"""
    email: str

class Cohort(BaseModel):
    cohort_id: str
    name: str
    description: str
    locality: str  # e.g., "Koramangala", "Indiranagar"
    center_lat: float
    center_lon: float
    primary_habit: str  # Main habit focus
    members: List[CohortMember] = Field(default_factory=list)
    member_count: int = 0
    max_members: int = 10
    health_score: int = 75  # 0-100
    posts: List[str] = Field(default_factory=list)  # legacy post_ids
    messages: List[str] = Field(default_factory=list)  # NEW: message_ids for group chat
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class CohortCreate(BaseModel):
    name: str
    description: str
    locality: str
    center_lat: float
    center_lon: float
    primary_habit: str

# User Location Extension
class UserLocation(BaseModel):
    locality: str
    latitude: float
    longitude: float
    collected_at: datetime = Field(default_factory=datetime.utcnow)

class UserCohortData(BaseModel):
    cohort_id: Optional[str] = None
    joined_at: Optional[datetime] = None
    is_active: bool = True

# Post Models for Cohort Feed
class CohortPostCreate(BaseModel):
    content: str
    image_url: Optional[str] = None
    post_type: Literal['text', 'checkin', 'milestone', 'image'] = 'text'

class PostLike(BaseModel):
    user_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class PostComment(BaseModel):
    comment_id: str
    user_id: str
    user_name: str
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
