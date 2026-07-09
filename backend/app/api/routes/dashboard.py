from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import models
from app.api import deps

router = APIRouter()

from datetime import timedelta, datetime
from collections import defaultdict

@router.get("/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    # Calculate stats from DB
    enrollments = db.query(models.Enrollment).filter(models.Enrollment.user_id == current_user.id).all()
    completed = sum(1 for e in enrollments if e.completed)
    total_progress = sum(e.progress for e in enrollments) / len(enrollments) if enrollments else 0
    
    # 1. Calculate Learning Hours (Total)
    logs = db.query(models.LearningLog).filter(models.LearningLog.user_id == current_user.id).all()
    total_minutes = sum(log.duration_minutes for log in logs)
    learning_hours = total_minutes / 60

    # 2. Calculate Weekly Activity (Last 7 days)
    today = datetime.utcnow().date()
    start_of_week = today - timedelta(days=6) # 7 days including today
    
    weekly_data = defaultdict(int)
    # Initialize all 7 days with 0
    for i in range(7):
        day_date = start_of_week + timedelta(days=i)
        day_name = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"][day_date.weekday()]
        # We use a key that preserves order for now, or just build the list at the end
        weekly_data[day_date] = 0

    for log in logs:
        log_date = log.date.date()
        if log_date >= start_of_week and log_date <= today:
            weekly_data[log_date] += log.duration_minutes

    weekly_activity = []
    for i in range(7):
        day_date = start_of_week + timedelta(days=i)
        day_name = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"][day_date.weekday()]
        hours = round(weekly_data[day_date] / 60, 1)
        weekly_activity.append({"day": day_name, "hours": hours})

    # 3. Dynamic Skills Radar based on Level and Progress
    # Map levels to base scores
    level_scores = {"Beginner": 60, "Intermediate": 80, "Advanced": 95}
    
    total_score = 0
    count = 0
    
    if not enrollments:
        base_score = 50 # Default starting score
    else:
        for e in enrollments:
            lvl = e.current_level if e.current_level else "Beginner"
            score = level_scores.get(lvl, 60)
            # Adjust by progress: 100% progress adds up to 10 points, 0% adds 0
            adjusted_score = score + (e.progress / 10)
            total_score += adjusted_score
            count += 1
        base_score = total_score / count

    # Cap at 100
    base_score = min(base_score, 100)

    # Generate radar dimensions based on this base_score
    # We add some variety so it's not a perfect polygon
    skills_radar = [
        {"subject": "理论基础", "A": min(int(base_score * 1.0), 100), "fullMark": 100},
        {"subject": "实战应用", "A": min(int(base_score * 0.9 + (total_progress/10)), 100), "fullMark": 100}, # Progress affects Practice
        {"subject": "创新思维", "A": min(int(base_score * 0.95), 100), "fullMark": 100},
        {"subject": "逻辑分析", "A": min(int(base_score * 1.05), 100), "fullMark": 100}, # Slightly higher usually
        {"subject": "团队协作", "A": min(int(base_score * 0.85), 100), "fullMark": 100}, # Harder to measure
        {"subject": "自我管理", "A": min(int(base_score * 0.9 + (completed * 5)), 100), "fullMark": 100} # Completed courses boost self-management
    ]
    
    return {
        "progress": int(total_progress),
        "completed_courses": completed,
        "enrolled_courses": len(enrollments),
        "learning_hours": int(learning_hours),
        "skills_radar": skills_radar,
        "weekly_activity": weekly_activity
    }

@router.get("/knowledge-graph")
def get_knowledge_graph(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_user),
) -> Any:
    # Build graph based on user's enrolled courses
    enrollments = db.query(models.Enrollment).filter(models.Enrollment.user_id == current_user.id).all()
    
    nodes = [{"id": "Root", "group": 0, "label": "我的知识体系"}]
    links = []
    
    # If no enrollments, show general graph
    if not enrollments:
        courses = db.query(models.Course).limit(5).all()
        for course in courses:
            nodes.append({"id": f"Course_{course.id}", "group": 1, "label": course.title})
            links.append({"source": "Root", "target": f"Course_{course.id}"})
            # Add dummy category node
            nodes.append({"id": f"Cat_{course.category}", "group": 2, "label": course.category})
            links.append({"source": f"Course_{course.id}", "target": f"Cat_{course.category}"})
    else:
        for enrollment in enrollments:
            course = enrollment.course
            course_node_id = f"Course_{course.id}"
            nodes.append({"id": course_node_id, "group": 1, "label": course.title})
            links.append({"source": "Root", "target": course_node_id})
            
            # Add category
            cat_id = f"Cat_{course.category}"
            if not any(n['id'] == cat_id for n in nodes):
                nodes.append({"id": cat_id, "group": 2, "label": course.category})
            links.append({"source": course_node_id, "target": cat_id})

    return {"nodes": nodes, "links": links}
