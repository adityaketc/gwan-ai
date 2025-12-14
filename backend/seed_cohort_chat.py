#!/usr/bin/env python3
"""
Seed script to create test cohort and messages for development/testing.
Run with: python seed_cohort_chat.py
"""
import asyncio
from datetime import datetime, timezone, timedelta
import uuid
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017/resolv")

async def seed_cohort_chat():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client.resolv
    
    # Create a test cohort
    test_cohort_id = "cohort_test_bangalore"
    
    cohort = {
        "cohort_id": test_cohort_id,
        "name": "Bangalore Morning Hustlers",
        "description": "A group of morning routine enthusiasts in Bangalore",
        "locality": "koramangala",
        "center_lat": 12.9352,
        "center_lon": 77.6245,
        "primary_habit": "morning_routine",
        "members": [
            {
                "user_id": "demo_user_1",
                "name": "Priya Sharma",
                "emoji": "🌅",
                "habit": "morning_routine",
                "joined_at": datetime.now(timezone.utc) - timedelta(days=10),
                "streak": 8
            },
            {
                "user_id": "demo_user_2",
                "name": "Rahul Kumar",
                "emoji": "☀️",
                "habit": "morning_routine",
                "joined_at": datetime.now(timezone.utc) - timedelta(days=7),
                "streak": 5
            },
            {
                "user_id": "demo_user_3",
                "name": "Ananya Reddy",
                "emoji": "🏃",
                "habit": "morning_routine",
                "joined_at": datetime.now(timezone.utc) - timedelta(days=5),
                "streak": 12
            }
        ],
        "member_count": 3,
        "max_members": 10,
        "health_score": 85,
        "posts": [],
        "messages": [],
        "created_at": datetime.now(timezone.utc) - timedelta(days=15),
        "is_active": True
    }
    
    # Upsert cohort
    await db.cohorts.update_one(
        {"cohort_id": test_cohort_id},
        {"$set": cohort},
        upsert=True
    )
    print(f"✅ Created/updated cohort: {cohort['name']}")
    
    # Create sample messages
    sample_messages = [
        {
            "message_id": f"msg_{uuid.uuid4().hex[:12]}",
            "cohort_id": test_cohort_id,
            "user_id": "demo_user_1",
            "user_name": "Priya Sharma",
            "content": "Good morning everyone! 🌅 Just completed my morning meditation. How's everyone doing?",
            "message_type": "text",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=5)
        },
        {
            "message_id": f"msg_{uuid.uuid4().hex[:12]}",
            "cohort_id": test_cohort_id,
            "user_id": "demo_user_2",
            "user_name": "Rahul Kumar",
            "content": "Hey Priya! Just finished my 5AM run. Weather was perfect today 🏃‍♂️",
            "message_type": "text",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=4, minutes=45)
        },
        {
            "message_id": f"msg_{uuid.uuid4().hex[:12]}",
            "cohort_id": test_cohort_id,
            "user_id": "demo_user_3",
            "user_name": "Ananya Reddy",
            "content": "Love the energy! I'm on day 12 of my streak. The mornings feel so productive now 💪",
            "message_type": "text",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=4)
        },
        {
            "message_id": f"msg_{uuid.uuid4().hex[:12]}",
            "cohort_id": test_cohort_id,
            "user_id": "demo_user_1",
            "user_name": "Priya Sharma",
            "content": "That's amazing Ananya! What time do you usually wake up?",
            "message_type": "text",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=3, minutes=30)
        },
        {
            "message_id": f"msg_{uuid.uuid4().hex[:12]}",
            "cohort_id": test_cohort_id,
            "user_id": "demo_user_3",
            "user_name": "Ananya Reddy",
            "content": "I try to wake up at 5:30 AM. It was hard at first but now it feels natural!",
            "message_type": "text",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=3)
        },
        {
            "message_id": f"msg_{uuid.uuid4().hex[:12]}",
            "cohort_id": test_cohort_id,
            "user_id": "demo_user_2",
            "user_name": "Rahul Kumar",
            "content": "Anyone up for a group run this weekend? Maybe around Cubbon Park?",
            "message_type": "text",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=2)
        }
    ]
    
    # Delete old messages for this cohort and insert new ones
    await db.cohort_messages.delete_many({"cohort_id": test_cohort_id})
    
    for msg in sample_messages:
        await db.cohort_messages.insert_one(msg)
    
    # Update cohort with message IDs
    message_ids = [m["message_id"] for m in sample_messages]
    await db.cohorts.update_one(
        {"cohort_id": test_cohort_id},
        {"$set": {"messages": message_ids}}
    )
    
    print(f"✅ Created {len(sample_messages)} sample messages")
    
    # Print admin info
    print("\n📌 Admin user for testing: adityak2920@gmail.com")
    print("📌 Test cohort ID: " + test_cohort_id)
    print("\n✅ Seeding complete! Login with Google to test the chat.")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_cohort_chat())
