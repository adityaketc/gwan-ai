"""
Generate dummy cohorts for demonstration purposes
"""
import random
from datetime import datetime, timezone, timedelta
import uuid

# Habits list
HABITS = [
    "morning_running", "yoga", "meditation", "gym_workout",
    "reading", "journaling", "cycling", "swimming",
    "healthy_eating", "walking", "stretching", "mindfulness"
]

# Bangalore localities
LOCALITIES = {
    "koramangala": {"lat": 12.9352, "lon": 77.6245, "name": "Koramangala"},
    "indiranagar": {"lat": 12.9716, "lon": 77.6412, "name": "Indiranagar"},
    "whitefield": {"lat": 12.9698, "lon": 77.7499, "name": "Whitefield"},
    "marathahalli": {"lat": 12.9591, "lon": 77.7021, "name": "Marathahalli"},
    "hsr_layout": {"lat": 12.9121, "lon": 77.6446, "name": "HSR Layout"},
    "bellandur": {"lat": 12.9256, "lon": 77.6766, "name": "Bellandur"},
}

# Indian names
FIRST_NAMES = [
    "Priya", "Rahul", "Ananya", "Arjun", "Sneha", "Vikram", "Pooja", "Aditya",
    "Divya", "Karthik", "Meera", "Rohan", "Kavya", "Siddharth", "Neha", "Amit"
]

LAST_NAMES = [
    "Sharma", "Kumar", "Patel", "Singh", "Reddy", "Nair", "Iyer", "Gupta",
    "Verma", "Rao", "Mehta", "Malhotra", "Kapoor", "Joshi", "Bhat", "Menon"
]

def generate_dummy_member(habit: str):
    """Generate a dummy cohort member"""
    name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
    return {
        "user_id": f"dummy_{uuid.uuid4().hex[:8]}",
        "name": name,
        "emoji": random.choice(["🏃", "🧘", "💪", "📚", "🚴", "🏊", "🥗", "🚶"]),
        "habit": habit,
        "joined_at": datetime.now(timezone.utc) - timedelta(days=random.randint(1, 30)),
        "streak": random.randint(0, 15)
    }

def generate_dummy_post(member, cohort_id: str):
    """Generate a dummy post"""
    post_templates = [
        "Completed my {} today! Feeling great 💪",
        "Day {} of my {} journey! 🎯",
        "Morning {} done! Who else is crushing it?",
        "Just finished an amazing {} session 🔥",
        "Loving the consistency! {} complete for today",
    ]
    
    content = random.choice(post_templates).format(
        member["habit"].replace("_", " "),
        member["streak"]
    )
    
    return {
        "post_id": f"post_{uuid.uuid4().hex[:12]}",
        "cohort_id": cohort_id,
        "user_id": member["user_id"],
        "user_name": member["name"],
        "content": content,
        "image_url": None,
        "post_type": "checkin",
        "likes": [],
        "comments": [],
        "created_at": datetime.now(timezone.utc) - timedelta(hours=random.randint(1, 48))
    }

async def generate_dummy_cohorts(db, count_per_locality: int = 2):
    """Generate dummy cohorts for all localities"""
    generated_cohorts = []
    
    for locality_key, locality_data in LOCALITIES.items():
        for i in range(count_per_locality):
            # Pick a random habit for this cohort
            habit = random.choice(HABITS)
            habit_name = habit.replace("_", " ").title()
            
            cohort_names = [
                f"{locality_data['name']} {habit_name} Squad",
                f"{locality_data['name']} {habit_name} Warriors",
                f"{locality_data['name']} {habit_name} Circle",
                f"{locality_data['name']} {habit_name} Crew"
            ]
            
            # Add small random offset to coordinates (within ~500m)
            lat_offset = random.uniform(-0.003, 0.003)
            lon_offset = random.uniform(-0.003, 0.003)
            
            cohort = {
                "cohort_id": f"cohort_{uuid.uuid4().hex[:12]}",
                "name": random.choice(cohort_names),
                "description": f"A group of {habit_name.lower()} enthusiasts in {locality_data['name']}",
                "locality": locality_key,
                "center_lat": locality_data["lat"] + lat_offset,
                "center_lon": locality_data["lon"] + lon_offset,
                "primary_habit": habit,
                "members": [],
                "member_count": 0,
                "max_members": 10,
                "health_score": random.randint(70, 95),
                "posts": [],
                "created_at": datetime.now(timezone.utc) - timedelta(days=random.randint(5, 60)),
                "is_active": True
            }
            
            # Generate 4-8 dummy members
            member_count = random.randint(4, 8)
            for _ in range(member_count):
                member = generate_dummy_member(habit)
                cohort["members"].append(member)
            
            cohort["member_count"] = len(cohort["members"])
            
            # Insert cohort
            await db.cohorts.insert_one(cohort)
            
            # Generate 2-5 posts for this cohort
            post_count = random.randint(2, 5)
            for _ in range(post_count):
                member = random.choice(cohort["members"])
                post = generate_dummy_post(member, cohort["cohort_id"])
                await db.cohort_posts.insert_one(post)
                cohort["posts"].append(post["post_id"])
            
            # Update cohort with post IDs
            await db.cohorts.update_one(
                {"cohort_id": cohort["cohort_id"]},
                {"$set": {"posts": cohort["posts"]}}
            )
            
            generated_cohorts.append(cohort["cohort_id"])
    
    return generated_cohorts

async def initialize_dummy_data(db):
    """Initialize dummy data if no cohorts exist"""
    # Check if cohorts already exist
    existing_count = await db.cohorts.count_documents({})
    
    if existing_count == 0:
        print("🎭 Generating dummy cohorts...")
        cohort_ids = await generate_dummy_cohorts(db, count_per_locality=2)
        print(f"✅ Generated {len(cohort_ids)} dummy cohorts")
        return cohort_ids
    else:
        print(f"ℹ️  {existing_count} cohorts already exist")
        return []
