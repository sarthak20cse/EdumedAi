import os
import sys
from sqlalchemy.orm import Session
from datetime import datetime

# Add the current directory to sys.path to import the backend modules
sys.path.append(os.path.join(os.getcwd(), "medicine-ai"))

from backend import models, database, auth

def test_insertion():
    db = database.SessionLocal()
    try:
        print("--- Starting Sample Data Insertion ---")
        
        # 1. Create a Test User
        test_username = "pg_tester_1"
        test_email = "tester1@example.com"
        
        # Check if user already exists
        user = db.query(models.User).filter(models.User.username == test_username).first()
        if not user:
            print(f"Creating user: {test_username}")
            hashed_pw = auth.get_password_hash("testpassword123")
            user = models.User(
                username=test_username,
                email=test_email,
                hashed_password=hashed_pw
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            print(f"User {test_username} already exists.")

        # 2. Create User Profile
        profile = db.query(models.UserProfile).filter(models.UserProfile.user_id == user.id).first()
        if not profile:
            print(f"Creating profile for user_id: {user.id}")
            profile = models.UserProfile(
                user_id=user.id,
                full_name="Postgres Test User",
                avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=tester",
                preferences={"theme": "dark", "notifications": True}
            )
            db.add(profile)
        else:
            print(f"Profile for user_id {user.id} already exists.")

        # 3. Create Chat Session
        print(f"Creating chat session for user_id: {user.id}")
        session = models.ChatSession(
            user_id=user.id,
            title="Postgres Connection Test"
        )
        db.add(session)
        db.commit()
        db.refresh(session)

        # 4. Create Chat Messages
        print(f"Creating chat messages for session_id: {session.id}")
        user_msg = models.ChatMessage(
            session_id=session.id,
            role="user",
            content="Testing PostgreSQL connection with sample data.",
            medicine_name="Aspirin"
        )
        assistant_msg = models.ChatMessage(
            session_id=session.id,
            role="assistant",
            content="Connection successful! I am reading and writing to your PostgreSQL database.",
            medicine_name="Aspirin"
        )
        db.add(user_msg)
        db.add(assistant_msg)
        
        db.commit()
        print("--- Sample Data Insertion Successful ---")
        
        # Verify and Print
        print("\n--- Verification ---")
        print(f"User: {user.username} (ID: {user.id})")
        print(f"Profile Name: {user.profile.full_name}")
        print(f"Session Title: {session.title} (ID: {session.id})")
        msgs = db.query(models.ChatMessage).filter(models.ChatMessage.session_id == session.id).count()
        print(f"Messages in session: {msgs}")

    except Exception as e:
        print(f"Error during insertion: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    test_insertion()
