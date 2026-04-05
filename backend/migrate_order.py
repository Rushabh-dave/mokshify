from app.database import engine
from sqlalchemy import text

def migrate_orders():
    # AUTOCOMMIT ensures each statement is its own transaction,
    # avoiding "current transaction is aborted" errors if one block fails (e.g., column already exists).
    with engine.connect().execution_options(isolation_level="AUTOCOMMIT") as conn:
        print("Commencing order table migration...")
        
        try:
            conn.execute(text("CREATE TYPE puja_type AS ENUM ('SATYANARAYANA PUJA', 'VISHNU PUJAN', 'SANKALP');"))
            print("Created puja_type ENUM.")
        except Exception as e:
            print("Note: puja_type enum might already exist:")
            
        try:
            conn.execute(text("ALTER TABLE orders ADD COLUMN gotra VARCHAR(100);"))
            print("Added gotra column.")
        except Exception as e:
            print("Note: gotra column might already exist.")
            
        try:
            conn.execute(text("ALTER TABLE orders ADD COLUMN puja_type puja_type;"))
            print("Added puja_type column.")
        except Exception as e:
            print("Note: puja_type column might already exist.")
            
        print("Order migration completed successfully!")

if __name__ == "__main__":
    migrate_orders()
