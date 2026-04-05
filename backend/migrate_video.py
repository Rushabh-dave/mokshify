from app.database import engine
from sqlalchemy import text

def migrate_videos():
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        print("Commencing videos table migration...")
        try:
            conn.execute(text("ALTER TABLE videos ADD COLUMN public_id VARCHAR(500);"))
            print("Added public_id column.")
        except Exception as e:
            print(f"Note: public_id column might already exist: {e}")
        print("Videos migration completed!")

if __name__ == "__main__":
    migrate_videos()
