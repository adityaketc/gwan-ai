#!/usr/bin/env python3
"""
Seed script to populate MongoDB with dummy data for demo purposes
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta, timezone
import uuid
import random

MONGO_URL = "mongodb://localhost:27017/gwan_db"

async def seed_database():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client.gwan_db
    
    print("🌱 Starting database seeding...")
    
    # Clear existing data
    print("  Clearing existing data...")
    await db.users.delete_many({})
    await db.user_sessions.delete_many({})
    await db.goals.delete_many({})
    await db.checkins.delete_many({})
    await db.posts.delete_many({})
    
    # Create demo users
    users = [
        {
            "user_id": f"user_{uuid.uuid4().hex[:12]}",
            "email": "alex.demo@example.com",
            "name": "Alex Johnson",
            "picture": "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
            "settings": {
                "reminderTime": "19:00",
                "timezone": "America/New_York",
                "notificationsEnabled": True,
                "preferredTone": "encouraging",
                "weekStartsOn": 1,
                "eveningTime": "normal"
            },
            "onboardingComplete": True,
            "created_at": datetime.now(timezone.utc) - timedelta(days=30)
        },
        {
            "user_id": f"user_{uuid.uuid4().hex[:12]}",
            "email": "sarah.demo@example.com",
            "name": "Sarah Chen",
            "picture": "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
            "settings": {
                "reminderTime": "20:00",
                "timezone": "America/Los_Angeles",
                "notificationsEnabled": True,
                "preferredTone": "balanced",
                "weekStartsOn": 0,
                "eveningTime": "late"
            },
            "onboardingComplete": True,
            "created_at": datetime.now(timezone.utc) - timedelta(days=45)
        },
        {
            "user_id": f"user_{uuid.uuid4().hex[:12]}",
            "email": "mike.demo@example.com",
            "name": "Mike Rodriguez",
            "picture": "https://api.dicebear.com/7.x/avataaars/svg?seed=Mike",
            "settings": {
                "reminderTime": "18:00",
                "timezone": "America/Chicago",
                "notificationsEnabled": False,
                "preferredTone": "direct",
                "weekStartsOn": 1,
                "eveningTime": "early"
            },
            "onboardingComplete": True,
            "created_at": datetime.now(timezone.utc) - timedelta(days=60)
        }
    ]
    
    print("  Creating demo users...")
    await db.users.insert_many(users)
    print(f"    Created {len(users)} users")
    
    # Create goals for each user
    all_goals = []
    goal_templates = [
        {"name": "Morning Workout", "emoji": "🏋️", "description": "30 minutes of exercise", "type": "daily"},
        {"name": "Read Books", "emoji": "📚", "description": "Read for 20 minutes", "type": "daily"},
        {"name": "Meditation", "emoji": "🧘", "description": "10 minutes mindfulness", "type": "daily"},
        {"name": "Healthy Eating", "emoji": "🥗", "description": "Cook a healthy meal", "type": "daily"},
        {"name": "Learn Spanish", "emoji": "🇪🇸", "description": "Practice for 15 minutes", "type": "daily"},
        {"name": "Save Money", "emoji": "💰", "description": "Track expenses", "type": "daily"},
        {"name": "Sleep Early", "emoji": "😴", "description": "In bed by 10 PM", "type": "daily"},
        {"name": "Journaling", "emoji": "✍️", "description": "Write daily thoughts", "type": "daily"},
    ]
    
    print("  Creating goals...")
    for user in users:
        user_goals = random.sample(goal_templates, k=random.randint(3, 4))
        
        for template in user_goals:
            goal = {
                "goal_id": f"goal_{uuid.uuid4().hex[:12]}",
                "user_id": user["user_id"],
                "name": template["name"],
                "description": template["description"],
                "emoji": template["emoji"],
                "frequency": {"type": template["type"]},
                "isActive": True,
                "created_at": datetime.now(timezone.utc) - timedelta(days=random.randint(7, 30))
            }
            all_goals.append(goal)
    
    await db.goals.insert_many(all_goals)
    print(f"    Created {len(all_goals)} goals")
    
    # Create check-ins with streaks
    all_checkins = []
    print("  Creating check-ins...")
    
    for goal in all_goals:
        goal_age = (datetime.now(timezone.utc) - goal["created_at"]).days
        streak_length = random.randint(3, min(14, goal_age))
        
        for i in range(streak_length):
            checkin_date = datetime.now(timezone.utc) - timedelta(days=i)
            checkin = {
                "checkin_id": f"checkin_{uuid.uuid4().hex[:12]}",
                "goal_id": goal["goal_id"],
                "user_id": goal["user_id"],
                "date": checkin_date.strftime("%Y-%m-%d"),
                "completed": True,
                "mood": random.randint(3, 5),
                "note": random.choice([
                    "Felt great today!",
                    "Good progress",
                    "Challenging but worth it",
                    "Really proud of myself",
                    "",
                    ""
                ]),
                "created_at": checkin_date
            }
            all_checkins.append(checkin)
        
        if random.random() > 0.5 and goal_age > streak_length + 2:
            skip_date = datetime.now(timezone.utc) - timedelta(days=streak_length + 1)
            skip_checkin = {
                "checkin_id": f"checkin_{uuid.uuid4().hex[:12]}",
                "goal_id": goal["goal_id"],
                "user_id": goal["user_id"],
                "date": skip_date.strftime("%Y-%m-%d"),
                "completed": False,
                "skipReason": random.choice(["life_happened", "forgot", "rest_day"]),
                "note": "Will get back on track tomorrow",
                "created_at": skip_date
            }
            all_checkins.append(skip_checkin)
    
    if all_checkins:
        await db.checkins.insert_many(all_checkins)
    print(f"    Created {len(all_checkins)} check-ins")
    
    # Create achievement posts
    posts = []
    print("  Creating posts...")
    
    for goal in random.sample(all_goals, min(10, len(all_goals))):
        post = {
            "post_id": f"post_{uuid.uuid4().hex[:12]}",
            "user_id": goal["user_id"],
            "goal_id": goal["goal_id"],
            "goal_name": goal["name"],
            "goal_emoji": goal["emoji"],
            "content": random.choice([
                f"Just hit a 7-day streak! Feeling amazing",
                f"Feeling amazing after keeping up with my goal",
                f"Who knew this could be this rewarding?",
                f"Day 10 and going strong! Keep it up!",
                f"Small wins add up! Proud of my progress"
            ]),
            "cheers": random.randint(2, 15),
            "cheeredBy": [u["user_id"] for u in random.sample(users, k=random.randint(1, len(users)))],
            "created_at": datetime.now(timezone.utc) - timedelta(days=random.randint(0, 7))
        }
        posts.append(post)
    
    if posts:
        await db.posts.insert_many(posts)
    print(f"    Created {len(posts)} posts")
    
    print("")
    print("✅ Database seeding completed!")
    print("")
    print("📊 Summary:")
    print(f"   - {len(users)} demo users")
    print(f"   - {len(all_goals)} goals")
    print(f"   - {len(all_checkins)} check-ins")
    print(f"   - {len(posts)} community posts")
    print("")
    print("💡 Demo users:")
    for user in users:
        print(f"   - {user['name']} ({user['email']})")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
