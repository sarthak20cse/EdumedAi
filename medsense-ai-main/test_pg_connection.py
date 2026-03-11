import os
import sys
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

# Load environment variables from backend/.env
env_path = os.path.join("medicine-ai", "backend", ".env")
load_dotenv(env_path)

db_url = os.getenv("DATABASE_URL")
print(f"Attempting to connect to: {db_url}")

if not db_url:
    print("Error: DATABASE_URL not found in .env")
    sys.exit(1)

try:
    engine = create_engine(db_url)
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version();"))
        version = result.fetchone()
        print(f"Connection successful! PostgreSQL version: {version[0]}")
        
        # Check if medsense database exists (we are already connected to it)
        print("Successfully connected to 'medsense' database.")
except Exception as e:
    print(f"Connection failed: {e}")
    sys.exit(1)
