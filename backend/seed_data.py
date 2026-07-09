import datetime
import random
from app.db.session import engine, SessionLocal, Base
from app import models
from app.core.security import get_password_hash

def init_db():
    db = SessionLocal()
    
    # Drop all tables
    print("Dropping all tables...")
    Base.metadata.drop_all(bind=engine)
    
    # Create all tables
    print("Creating all tables...")
    Base.metadata.create_all(bind=engine)
    
    # Create Test User
    print("Creating test user...")
    test_user = models.User(
        email="test@example.com",
        hashed_password=get_password_hash("password123"),
        full_name="Test Student",
        is_active=True
    )
    db.add(test_user)
    db.commit()
    db.refresh(test_user)
    
    # Create Courses
    print("Creating courses...")
    courses_data = [
        {
            "title": "Python 编程入门",
            "description": "零基础学习 Python 编程，掌握基础语法和核心概念。",
            "category": "编程开发",
            "difficulty": "Beginner",
            "image_url": "https://placehold.co/600x400/2563eb/white?text=Python"
        },
        {
            "title": "数据科学基础",
            "description": "学习如何处理和分析数据，使用 Pandas 和 NumPy。",
            "category": "数据科学",
            "difficulty": "Intermediate",
            "image_url": "https://placehold.co/600x400/059669/white?text=Data+Science"
        },
        {
            "title": "机器学习实战",
            "description": "深入理解机器学习算法，并动手实现经典模型。",
            "category": "人工智能",
            "difficulty": "Advanced",
            "image_url": "https://placehold.co/600x400/7c3aed/white?text=Machine+Learning"
        },
         {
            "title": "Web 前端开发",
            "description": "学习 HTML, CSS, JavaScript，构建现代网页。",
            "category": "前端开发",
            "difficulty": "Beginner",
            "image_url": "https://placehold.co/600x400/db2777/white?text=Web+Frontend"
        }
    ]
    
    courses = []
    for c_data in courses_data:
        course = models.Course(**c_data)
        db.add(course)
        courses.append(course)
    db.commit()
    
    # Refresh courses to get IDs
    for c in courses:
        db.refresh(c)
    
    # Create Enrollments (simulate user progress)
    print("Creating enrollments...")
    
    # Enrollment 1: Python (Completed, Advanced Level)
    e1 = models.Enrollment(
        user_id=test_user.id,
        course_id=courses[0].id,
        progress=100,
        completed=True,
        current_level="Advanced",
        enrolled_at=datetime.datetime.utcnow() - datetime.timedelta(days=30)
    )
    db.add(e1)
    
    # Enrollment 2: Data Science (In Progress, Intermediate Level)
    e2 = models.Enrollment(
        user_id=test_user.id,
        course_id=courses[1].id,
        progress=45,
        completed=False,
        current_level="Intermediate",
        enrolled_at=datetime.datetime.utcnow() - datetime.timedelta(days=10)
    )
    db.add(e2)

    db.commit()
    
    # Create Learning Logs (Simulate activity for the last 7 days)
    print("Creating learning logs...")
    today = datetime.datetime.utcnow().date()
    
    # Generate some random activity
    for i in range(7):
        day = today - datetime.timedelta(days=i)
        # Random minutes between 0 and 120
        minutes = random.randint(0, 120)
        if minutes > 0:
            log = models.LearningLog(
                user_id=test_user.id,
                course_id=random.choice(courses).id,
                date=datetime.datetime.combine(day, datetime.datetime.min.time()) + datetime.timedelta(hours=10),
                duration_minutes=minutes
            )
            db.add(log)
            
    db.commit()
    print("Database seeded successfully!")
    db.close()

if __name__ == "__main__":
    init_db()
