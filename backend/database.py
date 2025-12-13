from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional
import os

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017/gwan_db")

class Database:
    client: Optional[AsyncIOMotorClient] = None
    
    @classmethod
    def connect_db(cls):
        """Connect to MongoDB"""
        cls.client = AsyncIOMotorClient(MONGO_URL)
        print(f"✅ Connected to MongoDB at {MONGO_URL}")
    
    @classmethod
    def close_db(cls):
        """Close MongoDB connection"""
        if cls.client:
            cls.client.close()
            print("✅ Closed MongoDB connection")
    
    @classmethod
    def get_db(cls):
        """Get database instance"""
        if not cls.client:
            cls.connect_db()
        return cls.client.gwan_db

# Database instance
db = None

def get_database():
    """Dependency to get database"""
    global db
    if db is None:
        db = Database.get_db()
    return db
