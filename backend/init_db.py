from app.database import engine, Base
# Import all models to ensure they are registered with the Base's metadata
from app.models import *

def create_tables():
    print("Creating database tables based on SQLAlchemy metadata...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.")

if __name__ == "__main__":
    create_tables()
