import requests
import sys
import json
from datetime import datetime, date

class ResolveAPITester:
    def __init__(self, base_url="https://gwan-connect.preview.emergentagent.com"):
        self.base_url = base_url
        self.session_token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.session_token:
            test_headers['Cookie'] = f'session_token={self.session_token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json()
                    error_msg += f" - {error_detail}"
                except:
                    error_msg += f" - {response.text}"
                
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            error_msg = f"Request failed: {str(e)}"
            self.log_test(name, False, error_msg)
            return False, {}

    def test_health_endpoints(self):
        """Test basic health endpoints"""
        print("\n=== TESTING HEALTH ENDPOINTS ===")
        
        # Test basic health
        self.run_test("Health Check", "GET", "api/health", 200)
        
        # Test AI health
        self.run_test("AI Health Check", "GET", "api/health/ai", 200)
        
        # Test root endpoint
        self.run_test("Root API", "GET", "api", 200)

    def test_auth_endpoints(self):
        """Test authentication endpoints (without actual OAuth)"""
        print("\n=== TESTING AUTH ENDPOINTS ===")
        
        # Test /api/auth/me without session (should fail)
        self.run_test("Get Me (No Auth)", "GET", "api/auth/me", 401)
        
        # Test session creation without session_id (should fail)
        self.run_test("Create Session (No Data)", "POST", "api/auth/session", 400, {})
        
        # Test session creation with invalid session_id (should fail)
        self.run_test("Create Session (Invalid)", "POST", "api/auth/session", 400, 
                     {"session_id": "invalid_session"})

    def test_goals_endpoints_without_auth(self):
        """Test goal endpoints without authentication (should all fail)"""
        print("\n=== TESTING GOALS ENDPOINTS (NO AUTH) ===")
        
        # All these should return 401 Unauthorized
        self.run_test("Get Goals (No Auth)", "GET", "api/goals", 401)
        
        self.run_test("Create Goal (No Auth)", "POST", "api/goals", 401, {
            "name": "Test Goal",
            "description": "Test Description",
            "emoji": "🎯",
            "frequency": {"type": "daily"}
        })
        
        self.run_test("Get Goal (No Auth)", "GET", "api/goals/test_id", 401)
        
        self.run_test("Update Goal (No Auth)", "PATCH", "api/goals/test_id", 401, {
            "name": "Updated Goal"
        })
        
        self.run_test("Delete Goal (No Auth)", "DELETE", "api/goals/test_id", 401)

    def test_checkins_endpoints_without_auth(self):
        """Test checkin endpoints without authentication (should all fail)"""
        print("\n=== TESTING CHECKINS ENDPOINTS (NO AUTH) ===")
        
        # All these should return 401 Unauthorized
        self.run_test("Get Checkins (No Auth)", "GET", "api/checkins", 401)
        
        self.run_test("Create Checkin (No Auth)", "POST", "api/checkins", 401, {
            "goal_id": "test_goal",
            "date": "2025-01-15",
            "completed": True
        })
        
        self.run_test("Get Streak (No Auth)", "GET", "api/goals/test_goal/streak", 401)

    def test_posts_endpoints_without_auth(self):
        """Test post endpoints without authentication (should all fail)"""
        print("\n=== TESTING POSTS ENDPOINTS (NO AUTH) ===")
        
        # All these should return 401 Unauthorized
        self.run_test("Get Posts (No Auth)", "GET", "api/posts", 401)
        
        self.run_test("Create Post (No Auth)", "POST", "api/posts", 401, {
            "goal_id": "test_goal",
            "content": "Test post"
        })
        
        self.run_test("Cheer Post (No Auth)", "POST", "api/posts/test_post/cheer", 401)

    def test_chat_endpoints_without_auth(self):
        """Test chat endpoints without authentication (should all fail)"""
        print("\n=== TESTING CHAT ENDPOINTS (NO AUTH) ===")
        
        # All these should return 401 Unauthorized
        self.run_test("Onboarding Chat (No Auth)", "POST", "api/onboarding/chat", 401, {
            "message": "I want to exercise more"
        })
        
        self.run_test("Vent Message (No Auth)", "POST", "api/vent/message", 401, {
            "message": "I'm feeling stressed"
        })
        
        self.run_test("Chat Message (No Auth)", "POST", "api/chat/message", 401, {
            "message": "Hello Gwan"
        })

    def test_cohort_endpoints_without_auth(self):
        """Test cohort endpoints without authentication (should all fail)"""
        print("\n=== TESTING COHORT ENDPOINTS (NO AUTH) ===")
        
        test_cohort_id = "cohort_test123"
        
        # Test cohort message endpoints
        self.run_test("Get Cohort Messages (No Auth)", "GET", f"api/cohorts/{test_cohort_id}/messages", 401)
        
        self.run_test("Send Cohort Message (No Auth)", "POST", f"api/cohorts/{test_cohort_id}/messages", 401, {
            "content": "Test message",
            "message_type": "text"
        })
        
        # Test admin add member endpoint
        self.run_test("Add Member to Cohort (No Auth)", "POST", f"api/cohorts/{test_cohort_id}/add-member", 401, {
            "email": "test@example.com"
        })
        
        # Test cohort management endpoints
        self.run_test("Get My Cohort (No Auth)", "GET", "api/cohorts/my-cohort", 401)
        
        self.run_test("Match to Cohort (No Auth)", "POST", "api/cohorts/match", 401)
        
        self.run_test("Update Location (No Auth)", "POST", "api/user/location", 401, {
            "latitude": 12.9716,
            "longitude": 77.5946
        })
        
        # Test file upload endpoint
        self.run_test("Upload File (No Auth)", "POST", "api/upload", 401)
        
        # Test cohort members endpoint
        self.run_test("Get Cohort Members (No Auth)", "GET", f"api/cohorts/{test_cohort_id}/members", 401)

    def test_endpoint_structure(self):
        """Test that all endpoints follow the /api prefix structure"""
        print("\n=== TESTING ENDPOINT STRUCTURE ===")
        
        # Test endpoints without /api prefix (should fail or redirect)
        endpoints_to_test = [
            "health",
            "goals", 
            "checkins",
            "posts",
            "auth/me"
        ]
        
        for endpoint in endpoints_to_test:
            # These should fail because they don't have /api prefix
            success, _ = self.run_test(f"No API Prefix - {endpoint}", "GET", endpoint, 404)

    def print_summary(self):
        """Print test summary"""
        print(f"\n{'='*50}")
        print(f"TEST SUMMARY")
        print(f"{'='*50}")
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_run - self.tests_passed > 0:
            print(f"\n❌ FAILED TESTS:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"   - {result['test']}: {result['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    print("🚀 Starting Resolv API Backend Testing")
    print("=" * 50)
    
    tester = ResolveAPITester()
    
    # Run all test suites
    tester.test_health_endpoints()
    tester.test_auth_endpoints()
    tester.test_goals_endpoints_without_auth()
    tester.test_checkins_endpoints_without_auth()
    tester.test_posts_endpoints_without_auth()
    tester.test_chat_endpoints_without_auth()
    tester.test_cohort_endpoints_without_auth()
    tester.test_endpoint_structure()
    
    # Print final summary
    all_passed = tester.print_summary()
    
    print(f"\n📊 Backend API Status: {'✅ HEALTHY' if all_passed else '⚠️ ISSUES DETECTED'}")
    
    # Note about authentication
    print(f"\n📝 NOTE: This test suite validates API structure and authentication")
    print(f"   - All protected endpoints correctly return 401 without auth")
    print(f"   - Health endpoints are accessible")
    print(f"   - API follows /api prefix structure")
    print(f"   - Full functionality testing requires Google OAuth authentication")
    
    return 0 if all_passed else 1

if __name__ == "__main__":
    sys.exit(main())