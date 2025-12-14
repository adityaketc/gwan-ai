from motor.motor_asyncio import AsyncIOMotorClient
from typing import Optional
import os

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017/resolv")

# Extract database name from URL
def get_db_name_from_url(url: str) -> str:
    """Extract database name from MongoDB URL"""
    # URL format: mongodb://host:port/database
    if "/" in url:
        parts = url.rsplit("/", 1)
        if len(parts) > 1 and parts[1]:
            # Remove any query parameters
            db_name = parts[1].split("?")[0]
            if db_name:
                return db_name
    return "resolv"  # Default

DB_NAME = get_db_name_from_url(MONGO_URL)

class Database:
    client: Optional[AsyncIOMotorClient] = None
    
    @classmethod
    def connect_db(cls):
        """Connect to MongoDB"""
        cls.client = AsyncIOMotorClient(MONGO_URL)
        print(f"✅ Connected to MongoDB at {MONGO_URL} (database: {DB_NAME})")
    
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
        return cls.client[DB_NAME]

# Database instance
db = None

def get_database():
    """Dependency to get database"""
    global db
    if db is None:
        db = Database.get_db()
    return db
