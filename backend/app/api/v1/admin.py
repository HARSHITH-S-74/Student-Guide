import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.careerpath import (
    User,
    Scholarship,
    Course,
    Internship,
    Company,
    AptitudeQuestion,
    Announcement,
    TestResult,
    SavedOpportunity
)

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])

# Request Schemas
class CreateScholarshipRequest(BaseModel):
    name: str
    organization: str
    category: Optional[str] = "Government"
    education_level: Optional[str] = "Undergraduate"
    state: Optional[str] = "All India"
    scholarship_amount: str
    opening_date: str
    deadline: str
    eligibility_criteria: str
    required_documents: str
    source_name: str
    source_url: str

class CreateCourseRequest(BaseModel):
    title: str
    platform: str
    category: str
    duration: str
    level: Optional[str] = "Beginner"
    is_free: Optional[bool] = True
    has_free_certificate: Optional[bool] = True
    skills_covered: str
    enrollment_url: str

class CreateInternshipRequest(BaseModel):
    title: str
    company: str
    domain: str
    location_type: Optional[str] = "Remote"
    location: Optional[str] = "Bengaluru, India"
    stipend: str
    is_paid: Optional[bool] = True
    duration: Optional[str] = "3 Months"
    deadline: str
    eligibility: str
    required_skills: str
    application_url: str
    source_name: Optional[str] = "Official Company Careers"

class CreateQuestionRequest(BaseModel):
    category: str
    topic: str
    difficulty: Optional[str] = "Medium"
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_option: str
    explanation: str

class CreateAnnouncementRequest(BaseModel):
    title: str
    content: str
    category: Optional[str] = "general"

@router.get("/stats")
def get_admin_stats(db: Session = Depends(get_db)):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_scholarships = db.query(func.count(Scholarship.id)).scalar() or 0
    total_courses = db.query(func.count(Course.id)).scalar() or 0
    total_internships = db.query(func.count(Internship.id)).scalar() or 0
    total_companies = db.query(func.count(Company.id)).scalar() or 0
    total_questions = db.query(func.count(AptitudeQuestion.id)).scalar() or 0
    total_tests_taken = db.query(func.count(TestResult.id)).scalar() or 0
    avg_test_score = round(db.query(func.avg(TestResult.score_percentage)).scalar() or 80.0, 1)

    return {
        "total_users": total_users,
        "total_scholarships": total_scholarships,
        "total_courses": total_courses,
        "total_internships": total_internships,
        "total_companies": total_companies,
        "total_questions": total_questions,
        "total_tests_taken": total_tests_taken,
        "average_test_score": avg_test_score,
        "pending_verifications": 1  # approval workflow
    }

@router.get("/users")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "created_at": u.created_at.strftime("%Y-%m-%d"),
            "college": u.profile.college_name if u.profile else "N/A",
            "degree": u.profile.degree if u.profile else "N/A"
        }
        for u in users
    ]

# CRUD Scholarships
@router.post("/scholarships")
def add_scholarship(req: CreateScholarshipRequest, db: Session = Depends(get_db)):
    sc = Scholarship(
        id=f"sch-{uuid.uuid4().hex[:8]}",
        name=req.name,
        organization=req.organization,
        category=req.category or "Government",
        education_level=req.education_level or "Undergraduate",
        state=req.state or "All India",
        scholarship_amount=req.scholarship_amount,
        opening_date=req.opening_date,
        deadline=req.deadline,
        eligibility_criteria=req.eligibility_criteria,
        required_documents=req.required_documents,
        source_name=req.source_name,
        source_url=req.source_url,
        verified_status="Verified",
        verified_date=datetime.utcnow().strftime("%d %b %Y"),
        is_active=True
    )
    db.add(sc)
    db.commit()
    return {"success": True, "message": "Scholarship added successfully!", "scholarship": sc}

@router.delete("/scholarships/{id}")
def delete_scholarship(id: str, db: Session = Depends(get_db)):
    sc = db.query(Scholarship).filter(Scholarship.id == id).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
    db.delete(sc)
    db.commit()
    return {"success": True, "message": "Scholarship removed."}

# CRUD Courses
@router.post("/courses")
def add_course(req: CreateCourseRequest, db: Session = Depends(get_db)):
    c = Course(
        id=f"crs-{uuid.uuid4().hex[:8]}",
        title=req.title,
        platform=req.platform,
        category=req.category,
        duration=req.duration,
        level=req.level or "Beginner",
        is_free=req.is_free if req.is_free is not None else True,
        has_free_certificate=req.has_free_certificate if req.has_free_certificate is not None else True,
        skills_covered=req.skills_covered,
        enrollment_url=req.enrollment_url,
        rating=4.8,
        enrolled_count="1,200+ students"
    )
    db.add(c)
    db.commit()
    return {"success": True, "message": "Course published successfully!", "course": c}

@router.delete("/courses/{id}")
def delete_course(id: str, db: Session = Depends(get_db)):
    c = db.query(Course).filter(Course.id == id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Course not found.")
    db.delete(c)
    db.commit()
    return {"success": True, "message": "Course removed."}

# CRUD Internships
@router.post("/internships")
def add_internship(req: CreateInternshipRequest, db: Session = Depends(get_db)):
    i = Internship(
        id=f"int-{uuid.uuid4().hex[:8]}",
        title=req.title,
        company=req.company,
        domain=req.domain,
        location_type=req.location_type or "Remote",
        location=req.location or "Bengaluru, India",
        stipend=req.stipend,
        is_paid=req.is_paid if req.is_paid is not None else True,
        duration=req.duration or "3 Months",
        deadline=req.deadline,
        eligibility=req.eligibility,
        required_skills=req.required_skills,
        application_url=req.application_url,
        source_name=req.source_name or "Official Portal",
        verified_date=datetime.utcnow().strftime("%d %b %Y"),
        status="Open"
    )
    db.add(i)
    db.commit()
    return {"success": True, "message": "Internship published successfully!", "internship": i}

@router.delete("/internships/{id}")
def delete_internship(id: str, db: Session = Depends(get_db)):
    i = db.query(Internship).filter(Internship.id == id).first()
    if not i:
        raise HTTPException(status_code=404, detail="Internship not found.")
    db.delete(i)
    db.commit()
    return {"success": True, "message": "Internship removed."}

# CRUD Aptitude Questions
@router.post("/aptitude-questions")
def add_question(req: CreateQuestionRequest, db: Session = Depends(get_db)):
    q = AptitudeQuestion(
        id=f"q-{uuid.uuid4().hex[:8]}",
        category=req.category,
        topic=req.topic,
        difficulty=req.difficulty or "Medium",
        question_text=req.question_text,
        option_a=req.option_a,
        option_b=req.option_b,
        option_c=req.option_c,
        option_d=req.option_d,
        correct_option=req.correct_option.upper().strip(),
        explanation=req.explanation,
        is_ai_generated=False
    )
    db.add(q)
    db.commit()
    return {"success": True, "message": "Aptitude question created successfully!", "question_id": q.id}

@router.delete("/aptitude-questions/{id}")
def delete_question(id: str, db: Session = Depends(get_db)):
    q = db.query(AptitudeQuestion).filter(AptitudeQuestion.id == id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found.")
    db.delete(q)
    db.commit()
    return {"success": True, "message": "Question deleted."}

# Announcements
@router.post("/announcements")
def create_announcement(req: CreateAnnouncementRequest, db: Session = Depends(get_db)):
    a = Announcement(
        id=f"ann-{uuid.uuid4().hex[:8]}",
        title=req.title,
        content=req.content,
        category=req.category or "general",
        created_by="Administrator",
        created_at=datetime.utcnow()
    )
    db.add(a)
    db.commit()
    return {"success": True, "message": "Announcement broadcast to all students!", "announcement": a}

@router.get("/announcements")
def get_announcements(db: Session = Depends(get_db)):
    announcements = db.query(Announcement).order_by(Announcement.created_at.desc()).all()
    return [
        {
            "id": a.id,
            "title": a.title,
            "content": a.content,
            "category": a.category,
            "created_by": a.created_by,
            "created_at": a.created_at.strftime("%d %b %Y, %H:%M")
        }
        for a in announcements
    ]
