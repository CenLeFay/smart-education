from typing import Any, List, Optional, Dict
from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from datetime import datetime
import json

from app import crud, models, schemas
from app.api import deps
from app.services.ai_service import ai_service

router = APIRouter()

@router.get("/", response_model=List[schemas.Course])
def read_courses(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    courses = crud.get_courses(db, skip=skip, limit=limit)
    return courses

@router.post("/", response_model=schemas.Course)
def create_course(
    *,
    db: Session = Depends(deps.get_db),
    course_in: schemas.CourseCreate,
    current_user: models.User = Depends(deps.get_current_admin),
) -> Any:
    return crud.create_course(db=db, course=course_in)

@router.get("/{course_id}", response_model=schemas.Course)
def read_course(
    course_id: int,
    db: Session = Depends(deps.get_db),
) -> Any:
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

@router.post("/{course_id}/enroll")
def enroll_course(
    course_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    existing_enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if existing_enrollment:
        return {"message": "Already enrolled", "enrolled": True}
        
    enrollment = models.Enrollment(user_id=current_user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    return {"message": "Successfully enrolled", "enrolled": True}

@router.post("/{course_id}/assessment/start")
def start_assessment(
    course_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()

    if not enrollment:
        raise HTTPException(status_code=400, detail="Not enrolled")

    # Check for saved progress
    if enrollment.assessment_progress:
        return enrollment.assessment_progress

    # Generate questions
    try:
        questions_json = ai_service.generate_assessment_questions(course.title)
        try:
            questions = json.loads(questions_json)
        except json.JSONDecodeError:
            questions = []
        
        # Return initial state structure
        return {
            "questions": questions,
            "answers": {},
            "current_index": 0
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{course_id}/assessment/save")
def save_assessment_progress(
    course_id: int,
    progress: schemas.AssessmentSave,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if not enrollment:
        raise HTTPException(status_code=400, detail="Not enrolled")
        
    enrollment.assessment_progress = progress.dict()
    db.commit()
    
    return {"message": "Progress saved"}

@router.post("/{course_id}/assessment/submit")
def submit_assessment(
    course_id: int,
    answers: List[Dict[str, Any]] = Body(...),
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    """
    answers: List of {question, user_answer, correct_answer} (Frontend needs to pass these back)
    In a real app, we would store the questions in DB and only accept answer IDs.
    For this prototype, we trust the client to send back the context.
    """
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
        
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if not enrollment:
        raise HTTPException(status_code=400, detail="Not enrolled")

    try:
        result_json = ai_service.evaluate_assessment(course.title, answers)
        try:
            result = json.loads(result_json)
        except json.JSONDecodeError:
            result = {"level": "Beginner", "plan": []}
            
        # Update enrollment
        enrollment.current_level = result.get("level", "Beginner")
        enrollment.assessment_result = answers
        enrollment.personalized_plan = result.get("plan", [])
        enrollment.assessment_progress = None # Clear saved progress
        db.commit()
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{course_id}/my-plan")
def get_my_plan(
    course_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if not enrollment or not enrollment.personalized_plan:
        return {"has_plan": False}
        
    return {
        "has_plan": True,
        "level": enrollment.current_level,
        "plan": enrollment.personalized_plan
    }

@router.post("/{course_id}/generate-materials")
def generate_course_materials(
    course_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
        
    try:
        materials_json = ai_service.generate_course_guide(course.title, course.description)
        try:
            materials = json.loads(materials_json)
        except json.JSONDecodeError:
            materials = {"error": "Failed to parse AI response", "raw": materials_json}
        
        # Save to enrollment
        enrollment = db.query(models.Enrollment).filter(
            models.Enrollment.user_id == current_user.id,
            models.Enrollment.course_id == course_id
        ).first()
        
        if enrollment:
            enrollment.generated_materials = materials
            db.commit()
            
        return materials
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{course_id}/my-progress")
def get_my_progress(
    course_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if not enrollment:
        return {"enrolled": False}
        
    return {
        "enrolled": True,
        "progress": enrollment.progress,
        "completed": enrollment.completed,
        "level": enrollment.current_level,
        "assessment_result": enrollment.assessment_result,
        "personalized_plan": enrollment.personalized_plan,
        "generated_materials": enrollment.generated_materials
    }

@router.post("/{course_id}/topics/content")
def get_topic_content(
    course_id: int,
    topic_req: schemas.TopicRequest,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    # Check if exists
    topic_content = db.query(models.TopicContent).filter(
        models.TopicContent.course_id == course_id,
        models.TopicContent.topic == topic_req.topic
    ).first()
    
    if topic_content:
        return {"content": topic_content.content, "source": "cache"}
        
    # Generate
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    try:
        content = ai_service.generate_topic_content(course.title, topic_req.topic)
        
        # Save
        new_content = models.TopicContent(
            course_id=course_id,
            topic=topic_req.topic,
            content=content
        )
        db.add(new_content)
        db.commit()
        
        return {"content": content, "source": "ai"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{course_id}/chapters/{chapter_id}/note", response_model=Optional[schemas.Note])
def get_chapter_note(
    course_id: int,
    chapter_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    note = db.query(models.Note).filter(
        models.Note.user_id == current_user.id,
        models.Note.chapter_id == chapter_id
    ).first()
    return note

@router.post("/{course_id}/chapters/{chapter_id}/note", response_model=schemas.Note)
def create_or_update_note(
    course_id: int,
    chapter_id: int,
    note_in: schemas.NoteCreate,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    note = db.query(models.Note).filter(
        models.Note.user_id == current_user.id,
        models.Note.chapter_id == chapter_id
    ).first()
    
    if note:
        note.content = note_in.content
        note.created_at = datetime.utcnow()
    else:
        note = models.Note(
            user_id=current_user.id,
            chapter_id=chapter_id,
            content=note_in.content
        )
        db.add(note)
    
    db.commit()
    db.refresh(note)
    return note

@router.post("/{course_id}/chapters/{chapter_id}/complete")
def complete_chapter(
    course_id: int,
    chapter_id: int,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.user_id == current_user.id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if not enrollment:
        raise HTTPException(status_code=400, detail="Not enrolled")
    
    total_chapters = db.query(models.Chapter).filter(models.Chapter.course_id == course_id).count()
    if total_chapters == 0:
        return {"progress": 100}
        
    current_progress = enrollment.progress
    increment = 100 / total_chapters
    new_progress = min(100, current_progress + increment)
    
    enrollment.progress = int(new_progress)
    if enrollment.progress >= 100:
        enrollment.completed = True
    
    # Log learning time (simulated 15 mins per chapter)
    log = models.LearningLog(
        user_id=current_user.id,
        course_id=course_id,
        duration_minutes=15,
        date=datetime.utcnow()
    )
    db.add(log)
        
    db.commit()
    return {"progress": enrollment.progress, "completed": enrollment.completed}
