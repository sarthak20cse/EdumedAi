import os
import psycopg2
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), 'medicine-ai', 'backend', '.env'))

DATABASE_URL = os.getenv("DATABASE_URL")

def update_database():
    if not DATABASE_URL:
        print("DATABASE_URL not found in .env file.")
        return

    try:
        conn = psycopg2.connect(DATABASE_URL)
        cur = conn.cursor()

        # Add columns if they don't exist
        cur.execute("""
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS search_count INTEGER DEFAULT 0,
            ADD COLUMN IF NOT EXISTS max_searches INTEGER DEFAULT 10,
            ADD COLUMN IF NOT EXISTS total_paid INTEGER DEFAULT 0;
        """)
        
        conn.commit()
        print("Database updated successfully: Added search_count, max_searches, and total_paid to users table.")
        
        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error updating database: {e}")

if __name__ == "__main__":
    update_database()
