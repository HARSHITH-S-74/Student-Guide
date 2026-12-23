import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.careerpath import Course, SavedOpportunity, User

router = APIRouter(prefix="/courses", tags=["Course and Certification Explorer"])

class SaveCourseRequest(BaseModel):
    user_email: Optional[str] = "student@careerpath.ai"

@router.get("")
def get_courses(
    search: Optional[str] = None,
    category: Optional[str] = None,
    platform: Optional[str] = None,
    level: Optional[str] = None,
    free_certificate_only: Optional[bool] = False,
    free_only: Optional[bool] = False,
    db: Session = Depends(get_db)
):
    query = db.query(Course)
    
    if search:
        s = f"%{search}%"
        query = query.filter((Course.title.ilike(s)) | (Course.skills_covered.ilike(s)) | (Course.platform.ilike(s)))
    if category and category != "All":
        query = query.filter(Course.category.ilike(f"%{category}%"))
    if platform and platform != "All":
        query = query.filter(Course.platform.ilike(f"%{platform}%"))
    if level and level != "All":
        query = query.filter(Course.level == level)
    if free_certificate_only:
        query = query.filter(Course.has_free_certificate == True)
    if free_only:
        query = query.filter(Course.is_free == True)
        
    courses = query.all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "platform": c.platform,
            "category": c.category,
            "duration": c.duration,
            "level": c.level,
            "is_free": c.is_free,
            "has_free_certificate": c.has_free_certificate,
            "skills_covered": c.skills_covered,
            "enrollment_url": c.enrollment_url,
            "rating": c.rating,
            "enrolled_count": c.enrolled_count
        }
        for c in courses
    ]

@router.get("/{id}")
def get_course_by_id(id: str, db: Session = Depends(get_db)):
    c = db.query(Course).filter(Course.id == id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Course not found.")
    return {
        "id": c.id,
        "title": c.title,
        "platform": c.platform,
        "category": c.category,
        "duration": c.duration,
        "level": c.level,
        "is_free": c.is_free,
        "has_free_certificate": c.has_free_certificate,
        "skills_covered": c.skills_covered,
        "enrollment_url": c.enrollment_url,
        "rating": c.rating,
        "enrolled_count": c.enrolled_count
    }

@router.post("/{id}/save")
def toggle_save_course(id: str, req: SaveCourseRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == (req.user_email or "student@careerpath.ai")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
        
    c = db.query(Course).filter(Course.id == id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Course not found.")
        
    existing = db.query(SavedOpportunity).filter(
        SavedOpportunity.user_id == user.id,
        SavedOpportunity.item_id == id,
        SavedOpportunity.item_type == "course"
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False, "message": "Course removed from saved list."}
    else:
        saved = SavedOpportunity(
            id=f"save-{uuid.uuid4().hex[:8]}",
            user_id=user.id,
            item_type="course",
            item_id=id,
            item_title=c.title,
            item_subtitle=f"{c.platform} ({c.level})",
            deadline="Self-paced",
            saved_at=datetime.utcnow()
        )
        db.add(saved)
        db.commit()
        return {"saved": True, "message": "Course saved to your dashboard!"}
