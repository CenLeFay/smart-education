from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps

router = APIRouter()

# --- Dashboard Stats ---
@router.get("/stats")
def get_admin_stats(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    user_count = db.query(models.User).count()
    course_count = db.query(models.Course).count()
    enrollment_count = db.query(models.Enrollment).count()
    return {
        "users": user_count,
        "courses": course_count,
        "enrollments": enrollment_count
    }

# --- User Management ---
@router.get("/users", response_model=List[schemas.User])
def read_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    users = crud.get_users(db, skip=skip, limit=limit)
    return users

@router.put("/users/{user_id}", response_model=schemas.User)
def update_user(
    user_id: int,
    user_in: schemas.UserCreate, # Reusing UserCreate for simplicity, though ideally should be UserUpdate
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update allowed fields
    user.full_name = user_in.full_name
    user.email = user_in.email
    # Note: Password update handled separately usually, but simple update here
    if user_in.password:
        user.hashed_password = crud.get_password_hash(user_in.password)
        
    db.commit()
    db.refresh(user)
    return user

@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    is_admin: bool = Body(..., embed=True),
    is_active: bool = Body(..., embed=True),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.is_admin = is_admin
    user.is_active = is_active
    db.commit()
    return {"message": "User role updated"}

@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User deleted"}

# --- Course Management ---
@router.put("/courses/{course_id}", response_model=schemas.Course)
def update_course(
    course_id: int,
    course_in: schemas.CourseCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
        
    course.title = course_in.title
    course.description = course_in.description
    course.category = course_in.category
    course.difficulty = course_in.difficulty
    course.image_url = course_in.image_url
    
    db.commit()
    db.refresh(course)
    return course

@router.delete("/courses/{course_id}")
def delete_course(
    course_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    db.delete(course)
    db.commit()
    return {"message": "Course deleted"}
