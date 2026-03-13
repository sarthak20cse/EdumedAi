import os
import psycopg2
from dotenv import load_dotenv
from pathlib import Path

# Path to the .env file in the backend directory
env_path = Path(__file__).parent.parent / "backend" / ".env"
load_dotenv(dotenv_path=env_path)

DATABASE_URL = os.getenv("DATABASE_URL")

def fix_database():
    if not DATABASE_URL:
        print(f"DATABASE_URL not found in {env_path}")
        return

    print(f"Connecting to database: {DATABASE_URL.split('@')[-1]}") # Log host only for safety

    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()

        # 1. Add mobile_number to users table
        print("Adding mobile_number column...")
        cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(15);")

        # 2. Create Feedbacks table
        print("Creating feedbacks table...")
        cur.execute("""
            CREATE TABLE IF NOT EXISTS feedbacks (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                rating INTEGER,
                comment TEXT,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );
        """)
        
        conn.commit()
        print("✅ Local database fixed successfully!")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"❌ Error updating database: {e}")

if __name__ == "__main__":
    fix_database()
