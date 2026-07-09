from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import models

# Use the same connection string as the app
SQLALCHEMY_DATABASE_URL = "mysql+pymysql://root:root@localhost:3307/smart_education"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def verify():
    db = SessionLocal()
    try:
        # Check tables
        print("--- Checking Tables ---")
        with engine.connect() as conn:
            result = conn.execute(text("SHOW TABLES"))
            tables = [row[0] for row in result]
            print(f"Tables found: {tables}")
            
        # Check Users
        print("\n--- Checking Users ---")
        users = db.query(models.User).all()
        print(f"Total Users: {len(users)}")
        for u in users:
            print(f"ID: {u.id}, Email: {u.email}, Role: {'Admin' if u.is_admin else 'Student'}")
            
        # Check Courses
        print("\n--- Checking Courses ---")
        courses = db.query(models.Course).all()
        print(f"Total Courses: {len(courses)}")
        for c in courses:
            print(f"ID: {c.id}, Title: {c.title}")

    except Exception as e:
        print(f"Error verifying data: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    verify()
