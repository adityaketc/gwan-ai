import math
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timezone
import uuid

# Haversine distance calculation
def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two coordinates in kilometers"""
    R = 6371  # Earth's radius in km
    
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi/2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    return R * c

class CohortMatcher:
    """Matches users to cohorts based on location, habit, and compatibility"""
    
    MAX_DISTANCE_KM = 1.0  # 1km radius
    MIN_COHORT_SIZE = 3
    MAX_COHORT_SIZE = 10
    
    def __init__(self, db):
        self.db = db
    
    async def find_matching_cohort(
        self,
        user_id: str,
        user_location: Dict[str, float],
        primary_habit: str,
        locality: str
    ) -> Optional[Dict]:
        """Find the best matching cohort for a user"""
        
        # Get all active cohorts in the same locality
        cohorts = await self.db.cohorts.find({
            "locality": locality,
            "is_active": True,
            "member_count": {"$lt": self.MAX_COHORT_SIZE}
        }, {"_id": 0}).to_list(length=100)
        
        if not cohorts:
            return None
        
        # Filter by habit match first (exact match preferred)
        habit_matched = [c for c in cohorts if c["primary_habit"] == primary_habit]
        
        # If no exact habit match, use all cohorts
        candidates = habit_matched if habit_matched else cohorts
        
        # Calculate compatibility for each cohort
        scored_cohorts = []
        for cohort in candidates:
            # Check distance
            distance = haversine_distance(
                user_location["latitude"],
                user_location["longitude"],
                cohort["center_lat"],
                cohort["center_lon"]
            )
            
            if distance <= self.MAX_DISTANCE_KM:
                # Calculate compatibility score
                score = self._calculate_compatibility(
                    cohort,
                    primary_habit,
                    distance
                )
                scored_cohorts.append((cohort, score, distance))
        
        if not scored_cohorts:
            return None
        
        # Sort by score (descending) and return best match
        scored_cohorts.sort(key=lambda x: x[1], reverse=True)
        best_cohort, score, distance = scored_cohorts[0]
        
        # Only return if score is above threshold
        if score >= 60:
            return {
                **best_cohort,
                "match_score": score,
                "distance_km": round(distance, 2)
            }
        
        return None
    
    def _calculate_compatibility(
        self,
        cohort: Dict,
        user_habit: str,
        distance: float
    ) -> int:
        """Calculate compatibility score (0-100)"""
        score = 0
        
        # Habit match (40 points)
        if cohort["primary_habit"] == user_habit:
            score += 40
        else:
            score += 10  # Some points for being in same area
        
        # Distance bonus (30 points)
        # Closer = better
        distance_score = max(0, 30 * (1 - distance / self.MAX_DISTANCE_KM))
        score += int(distance_score)
        
        # Cohort health (20 points)
        health_score = (cohort.get("health_score", 75) / 100) * 20
        score += int(health_score)
        
        # Member count (10 points)
        # Prefer cohorts that aren't too small or too full
        member_count = cohort.get("member_count", 0)
        if 5 <= member_count <= 8:
            score += 10
        elif 3 <= member_count < 5 or member_count == 9:
            score += 5
        
        return min(score, 100)
    
    async def create_cohort(
        self,
        name: str,
        description: str,
        locality: str,
        center_lat: float,
        center_lon: float,
        primary_habit: str,
        initial_member_id: str
    ) -> Dict:
        """Create a new cohort"""
        cohort = {
            "cohort_id": f"cohort_{uuid.uuid4().hex[:12]}",
            "name": name,
            "description": description,
            "locality": locality,
            "center_lat": center_lat,
            "center_lon": center_lon,
            "primary_habit": primary_habit,
            "members": [],
            "member_count": 0,
            "max_members": self.MAX_COHORT_SIZE,
            "health_score": 80,
            "posts": [],
            "created_at": datetime.now(timezone.utc),
            "is_active": True
        }
        
        await self.db.cohorts.insert_one(cohort)
        return cohort
    
    async def add_member_to_cohort(
        self,
        cohort_id: str,
        user_id: str,
        user_name: str,
        user_habit: str,
        user_emoji: str = "🎯"
    ) -> bool:
        """Add a user to a cohort"""
        member = {
            "user_id": user_id,
            "name": user_name,
            "emoji": user_emoji,
            "habit": user_habit,
            "joined_at": datetime.now(timezone.utc),
            "streak": 0
        }
        
        result = await self.db.cohorts.update_one(
            {"cohort_id": cohort_id},
            {
                "$push": {"members": member},
                "$inc": {"member_count": 1}
            }
        )
        
        return result.modified_count > 0
    
    async def remove_member_from_cohort(
        self,
        cohort_id: str,
        user_id: str
    ) -> bool:
        """Remove a user from a cohort"""
        result = await self.db.cohorts.update_one(
            {"cohort_id": cohort_id},
            {
                "$pull": {"members": {"user_id": user_id}},
                "$inc": {"member_count": -1}
            }
        )
        
        return result.modified_count > 0

# Bangalore localities with coordinates
BANGALORE_LOCALITIES = {
    "koramangala": {"lat": 12.9352, "lon": 77.6245},
    "indiranagar": {"lat": 12.9716, "lon": 77.6412},
    "whitefield": {"lat": 12.9698, "lon": 77.7499},
    "marathahalli": {"lat": 12.9591, "lon": 77.7021},
    "hsr_layout": {"lat": 12.9121, "lon": 77.6446},
    "bellandur": {"lat": 12.9256, "lon": 77.6766},
    "electronic_city": {"lat": 12.8456, "lon": 77.6603},
    "jp_nagar": {"lat": 12.9082, "lon": 77.5855},
    "jayanagar": {"lat": 12.9250, "lon": 77.5938},
}

def get_locality_from_coordinates(lat: float, lon: float) -> str:
    """Find nearest Bangalore locality for given coordinates"""
    min_distance = float('inf')
    nearest_locality = "koramangala"  # default
    
    for locality, coords in BANGALORE_LOCALITIES.items():
        distance = haversine_distance(lat, lon, coords["lat"], coords["lon"])
        if distance < min_distance:
            min_distance = distance
            nearest_locality = locality
    
    return nearest_locality
