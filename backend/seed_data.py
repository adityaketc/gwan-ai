#!/usr/bin/env python3
"""
Seed script to populate MongoDB with dummy data for demo purposes
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta, timezone
import uuid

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
    ]\n    \n    print(\"  Creating demo users...\")\n    await db.users.insert_many(users)\n    print(f\"    ✓ Created {len(users)} users\")\n    \n    # Create goals for each user\n    all_goals = []\n    goal_templates = [\n        {\"name\": \"Morning Workout\", \"emoji\": \"🏋️\", \"description\": \"30 minutes of exercise\", \"type\": \"daily\"},\n        {\"name\": \"Read Books\", \"emoji\": \"📚\", \"description\": \"Read for 20 minutes\", \"type\": \"daily\"},\n        {\"name\": \"Meditation\", \"emoji\": \"🧘\", \"description\": \"10 minutes mindfulness\", \"type\": \"daily\"},\n        {\"name\": \"Healthy Eating\", \"emoji\": \"🥗\", \"description\": \"Cook a healthy meal\", \"type\": \"daily\"},\n        {\"name\": \"Learn Spanish\", \"emoji\": \"🇪🇸\", \"description\": \"Practice for 15 minutes\", \"type\": \"daily\"},\n        {\"name\": \"Save Money\", \"emoji\": \"💰\", \"description\": \"Track expenses\", \"type\": \"daily\"},\n        {\"name\": \"Sleep Early\", \"emoji\": \"😴\", \"description\": \"In bed by 10 PM\", \"type\": \"daily\"},\n        {\"name\": \"Journaling\", \"emoji\": \"✍️\", \"description\": \"Write daily thoughts\", \"type\": \"daily\"},\n    ]\n    \n    print(\"  Creating goals...\")\n    for user in users:\n        # Each user gets 3-4 random goals\n        import random\n        user_goals = random.sample(goal_templates, k=random.randint(3, 4))\n        \n        for template in user_goals:\n            goal = {\n                \"goal_id\": f\"goal_{uuid.uuid4().hex[:12]}\",\n                \"user_id\": user[\"user_id\"],\n                \"name\": template[\"name\"],\n                \"description\": template[\"description\"],\n                \"emoji\": template[\"emoji\"],\n                \"frequency\": {\"type\": template[\"type\"]},\n                \"isActive\": True,\n                \"created_at\": datetime.now(timezone.utc) - timedelta(days=random.randint(7, 30))\n            }\n            all_goals.append(goal)\n    \n    await db.goals.insert_many(all_goals)\n    print(f\"    ✓ Created {len(all_goals)} goals\")\n    \n    # Create check-ins with streaks\n    all_checkins = []\n    print(\"  Creating check-ins...\")\n    \n    for goal in all_goals:\n        # Create various streak patterns\n        goal_age = (datetime.now(timezone.utc) - goal[\"created_at\"]).days\n        \n        # Random streak pattern\n        import random\n        streak_length = random.randint(3, min(14, goal_age))\n        \n        for i in range(streak_length):\n            checkin_date = datetime.now(timezone.utc) - timedelta(days=i)\n            checkin = {\n                \"checkin_id\": f\"checkin_{uuid.uuid4().hex[:12]}\",\n                \"goal_id\": goal[\"goal_id\"],\n                \"user_id\": goal[\"user_id\"],\n                \"date\": checkin_date.strftime(\"%Y-%m-%d\"),\n                \"completed\": True,\n                \"mood\": random.randint(3, 5),\n                \"note\": random.choice([\n                    \"Felt great today!\",\n                    \"Good progress\",\n                    \"Challenging but worth it\",\n                    \"Really proud of myself\",\n                    \"\",\n                    \"\"\n                ]),\n                \"created_at\": checkin_date\n            }\n            all_checkins.append(checkin)\n        \n        # Add some skipped days\n        if random.random() > 0.5 and goal_age > streak_length + 2:\n            skip_date = datetime.now(timezone.utc) - timedelta(days=streak_length + 1)\n            skip_checkin = {\n                \"checkin_id\": f\"checkin_{uuid.uuid4().hex[:12]}\",\n                \"goal_id\": goal[\"goal_id\"],\n                \"user_id\": goal[\"user_id\"],\n                \"date\": skip_date.strftime(\"%Y-%m-%d\"),\n                \"completed\": False,\n                \"skipReason\": random.choice([\"life_happened\", \"forgot\", \"rest_day\"]),\n                \"note\": \"Will get back on track tomorrow\",\n                \"created_at\": skip_date\n            }\n            all_checkins.append(skip_checkin)\n    \n    if all_checkins:\n        await db.checkins.insert_many(all_checkins)\n    print(f\"    ✓ Created {len(all_checkins)} check-ins\")\n    \n    # Create achievement posts\n    posts = []\n    print(\"  Creating posts...\")\n    \n    for i, goal in enumerate(random.sample(all_goals, min(10, len(all_goals)))):\n        post = {\n            \"post_id\": f\"post_{uuid.uuid4().hex[:12]}\",\n            \"user_id\": goal[\"user_id\"],\n            \"goal_id\": goal[\"goal_id\"],\n            \"goal_name\": goal[\"name\"],\n            \"goal_emoji\": goal[\"emoji\"],\n            \"content\": random.choice([\n                f\"Just hit a 7-day streak on {goal['name']}! 🎉\",\n                f\"Feeling amazing after keeping up with {goal['name']}\",\n                f\"Who knew {goal['name']} could be this rewarding?\",\n                f\"Day 10 of {goal['name']} and going strong! 💪\",\n                f\"Small wins add up! Proud of my {goal['name']} progress\"\n            ]),\n            \"cheers\": random.randint(2, 15),\n            \"cheeredBy\": [u[\"user_id\"] for u in random.sample(users, k=random.randint(1, len(users)))],\n            \"created_at\": datetime.now(timezone.utc) - timedelta(days=random.randint(0, 7))\n        }\n        posts.append(post)\n    \n    if posts:\n        await db.posts.insert_many(posts)\n    print(f\"    ✓ Created {len(posts)} posts\")\n    \n    print(\"\\n✅ Database seeding completed!\\n\")\n    print(\"📊 Summary:\")\n    print(f\"   - {len(users)} demo users\")\n    print(f\"   - {len(all_goals)} goals\")\n    print(f\"   - {len(all_checkins)} check-ins\")\n    print(f\"   - {len(posts)} community posts\")\n    print(\"\\n💡 Demo users:\")\n    for user in users:\n        print(f\"   - {user['name']} ({user['email']})\")\n    \n    client.close()\n\nif __name__ == \"__main__\":\n    asyncio.run(seed_database())\n"}