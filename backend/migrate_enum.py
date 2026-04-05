from app.database import engine
from sqlalchemy import text

def alter_enum():
    with engine.connect() as conn:
        print("Commencing EventStatus enum migration...")
        
        # 1. Drop existing default from column to avoid dependency issues during type switch
        conn.execute(text("ALTER TABLE events ALTER COLUMN status DROP DEFAULT;"))
        
        # 2. Rename existing type to prevent conflict
        conn.execute(text("ALTER TYPE event_status RENAME TO event_status_old;"))
        
        # 3. Create the new enum type based on the new python enum
        conn.execute(text("CREATE TYPE event_status AS ENUM ('UPCOMING', 'ONGOING', 'COMPLETED');"))
        
        # 4. Alter the column type, casting any old 'PUBLISHED', 'DRAFT', or 'CANCELLED' rows into a safe default ('UPCOMING') so it doesn't crash on invalid cast
        conn.execute(text("""
            ALTER TABLE events 
            ALTER COLUMN status TYPE event_status 
            USING (CASE status::text 
                   WHEN 'PUBLISHED' THEN 'UPCOMING'
                   WHEN 'DRAFT' THEN 'UPCOMING'
                   WHEN 'CANCELLED' THEN 'COMPLETED' -- fallback mapping for any existing tests
                   ELSE status::text 
                   END)::event_status;
        """))
        
        # 5. Drop the old type
        conn.execute(text("DROP TYPE event_status_old;"))
        
        # 6. Apply new default from models.py
        conn.execute(text("ALTER TABLE events ALTER COLUMN status SET DEFAULT 'UPCOMING'::event_status;"))
        
        conn.commit()
        print("Enum migration successful!")

if __name__ == "__main__":
    alter_enum()
