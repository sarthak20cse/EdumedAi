import httpx
import asyncio
import json

async def test_chat_insertion():
    base_url = "http://localhost:8001/api"
    
    # 1. Register/Login a test user
    test_user = {
        "username": "testuser_unique_1",
        "email": "test_1@example.com",
        "password": "testpassword123"
    }
    
    print("--- 1. Registering/Logging in test user ---")
    async with httpx.AsyncClient() as client:
        # Try to register
        try:
            reg_resp = await client.post(f"{base_url}/auth/register", json=test_user)
            print(f"Register status: {reg_resp.status_code}")
        except Exception as e:
            print(f"Register failed (might already exist): {e}")

        # Login to get token
        login_resp = await client.post(f"{base_url}/auth/login", json={
            "username": test_user["username"],
            "password": test_user["password"]
        })
        
        if login_resp.status_code != 200:
            print(f"Login failed: {login_resp.text}")
            return
            
        token = login_resp.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("Login successful, token obtained.")

        # 2. Perform a medicine search
        print("\n--- 2. Performing medicine search ---")
        search_payload = {"name": "aspirin"}
        search_resp = await client.post(f"{base_url}/medicine", json=search_payload, headers=headers, timeout=30.0)
        
        if search_resp.status_code == 200:
            print("Search successful.")
        else:
            print(f"Search failed: {search_resp.status_code} - {search_resp.text}")
            return

        # 3. Check database for chat sessions
        print("\n--- 3. Checking search history (chat sessions) ---")
        history_resp = await client.get(f"{base_url}/chat/sessions", headers=headers)
        
        if history_resp.status_code == 200:
            sessions = history_resp.json()
            print(f"Found {len(sessions)} chat sessions.")
            for s in sessions:
                print(f"Session ID: {s['id']}, Title: {s['title']}")
        else:
            print(f"Failed to fetch history: {history_resp.status_code}")

if __name__ == "__main__":
    asyncio.run(test_chat_insertion())
