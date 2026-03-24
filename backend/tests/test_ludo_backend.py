"""
Backend API tests for Ludo game
Tests: Health check, Auth endpoints, Leaderboard, Match history, Match saving
"""
import pytest
import requests
import os

BASE_URL = "https://ludo-cross-platform.preview.emergentagent.com"
TEST_SESSION_TOKEN = "test_session_1774354377739"
TEST_USER_ID = "test-user-1774354377715"

@pytest.fixture
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session

class TestHealthCheck:
    """Health check endpoint"""
    
    def test_health_check(self, api_client):
        """Test API health check returns status running"""
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "status" in data
        assert data["status"] == "running"
        print("✓ Health check passed")

class TestLeaderboard:
    """Leaderboard endpoint tests"""
    
    def test_leaderboard_returns_data(self, api_client):
        """Test leaderboard endpoint returns list of players"""
        response = api_client.get(f"{BASE_URL}/api/leaderboard")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Leaderboard returned {len(data)} players")
    
    def test_leaderboard_data_structure(self, api_client):
        """Test leaderboard entries have correct structure"""
        response = api_client.get(f"{BASE_URL}/api/leaderboard")
        assert response.status_code == 200
        data = response.json()
        
        if len(data) > 0:
            entry = data[0]
            assert "user_id" in entry
            assert "name" in entry
            assert "wins" in entry
            assert "total_games" in entry
            assert "win_rate" in entry
            assert isinstance(entry["wins"], int)
            assert isinstance(entry["total_games"], int)
            assert isinstance(entry["win_rate"], (int, float))
            print("✓ Leaderboard data structure is correct")
        else:
            print("⚠ Leaderboard is empty, skipping structure validation")

class TestAuth:
    """Authentication endpoint tests"""
    
    def test_auth_me_with_valid_token(self, api_client):
        """Test /api/auth/me with valid session token"""
        response = api_client.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "user_id" in data
        assert "email" in data
        assert "name" in data
        assert data["user_id"] == TEST_USER_ID
        print(f"✓ Auth /me returned user: {data.get('name')}")
    
    def test_auth_me_without_token(self, api_client):
        """Test /api/auth/me without token returns 401"""
        response = api_client.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 401
        print("✓ Auth /me correctly rejects unauthenticated request")
    
    def test_auth_me_with_invalid_token(self, api_client):
        """Test /api/auth/me with invalid token returns 401"""
        response = api_client.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": "Bearer invalid_token_12345"}
        )
        assert response.status_code == 401
        print("✓ Auth /me correctly rejects invalid token")

class TestMatches:
    """Match history and saving tests"""
    
    def test_get_matches_with_auth(self, api_client):
        """Test GET /api/matches with valid auth token"""
        response = api_client.get(
            f"{BASE_URL}/api/matches",
            headers={"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Match history returned {len(data)} matches")
    
    def test_get_matches_without_auth(self, api_client):
        """Test GET /api/matches without auth returns 401"""
        response = api_client.get(f"{BASE_URL}/api/matches")
        assert response.status_code == 401
        print("✓ Match history correctly requires authentication")
    
    def test_save_match_with_auth(self, api_client):
        """Test POST /api/matches saves match and returns match_id"""
        match_data = {
            "players": [
                {
                    "user_id": TEST_USER_ID,
                    "name": "Test User",
                    "color": "red",
                    "is_ai": False,
                    "finished_position": 1
                },
                {
                    "name": "AI Green",
                    "color": "green",
                    "is_ai": True,
                    "finished_position": 2
                }
            ],
            "winner_color": "red",
            "total_moves": 45,
            "duration_seconds": 180
        }
        
        response = api_client.post(
            f"{BASE_URL}/api/matches",
            json=match_data,
            headers={"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "match_id" in data
        assert data["match_id"].startswith("match_")
        print(f"✓ Match saved successfully: {data['match_id']}")
        
        # Verify match appears in history
        history_response = api_client.get(
            f"{BASE_URL}/api/matches",
            headers={"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
        )
        assert history_response.status_code == 200
        history = history_response.json()
        assert len(history) > 0
        
        # Find the match we just created
        saved_match = next((m for m in history if m["match_id"] == data["match_id"]), None)
        assert saved_match is not None
        assert saved_match["winner_color"] == "red"
        assert saved_match["total_moves"] == 45
        print("✓ Match verified in history")
    
    def test_save_match_without_auth_guest(self, api_client):
        """Test POST /api/matches without auth (guest mode) still saves"""
        match_data = {
            "players": [
                {
                    "name": "Guest Player",
                    "color": "red",
                    "is_ai": False,
                    "finished_position": 2
                },
                {
                    "name": "AI Green",
                    "color": "green",
                    "is_ai": True,
                    "finished_position": 1
                }
            ],
            "winner_color": "green",
            "total_moves": 30,
            "duration_seconds": 120
        }
        
        response = api_client.post(f"{BASE_URL}/api/matches", json=match_data)
        assert response.status_code == 200
        data = response.json()
        assert "match_id" in data
        print(f"✓ Guest match saved successfully: {data['match_id']}")

class TestProfile:
    """Profile endpoint tests"""
    
    def test_get_profile_with_auth(self, api_client):
        """Test GET /api/profile with valid auth token"""
        response = api_client.get(
            f"{BASE_URL}/api/profile",
            headers={"Authorization": f"Bearer {TEST_SESSION_TOKEN}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "user_id" in data
        assert "stats" in data
        stats = data["stats"]
        assert "total_games" in stats
        assert "wins" in stats
        assert "losses" in stats
        print(f"✓ Profile returned with stats: {stats['total_games']} games, {stats['wins']} wins")
    
    def test_get_profile_without_auth(self, api_client):
        """Test GET /api/profile without auth returns 401"""
        response = api_client.get(f"{BASE_URL}/api/profile")
        assert response.status_code == 401
        print("✓ Profile correctly requires authentication")
