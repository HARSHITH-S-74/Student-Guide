from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.careerpath import (
    User,
    StudentProfile,
    CareerPath,
    Scholarship,
    Internship,
    Course,
    Company,
    TestResult,
    SavedOpportunity,
    Notification,
    Announcement,
    AptitudeQuestion
)

router = APIRouter(prefix="/student", tags=["Student Dashboard"])

@router.get("/dashboard")
def get_student_dashboard(email: Optional[str] = "student@careerpath.ai", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        user = db.query(User).first()
    if not user:
        raise HTTPException(status_code=404, detail="Student profile not found.")
        
    profile = user.profile
    
    # 1. Calculate Profile Completion Percentage
    fields_checked = [
        profile.college_name if profile else None,
        profile.degree if profile else None,
        profile.specialization if profile else None,
        profile.skills if profile else None,
        profile.career_interests if profile else None,
        profile.preferred_location if profile else None,
        profile.cgpa if profile else None,
        profile.bio if profile else None
    ]
    completed_count = sum(1 for f in fields_checked if f)
    profile_completion_pct = int((completed_count / len(fields_checked)) * 100)
    
    # 2. Upcoming Scholarship Deadlines (closing soon)
    scholarships = db.query(Scholarship).filter(Scholarship.is_active == True).limit(4).all()
    
    # 3. Latest Internships
    internships = db.query(Internship).order_by(Internship.id.desc()).limit(3).all()
    
    # 4. Featured Courses
    courses = db.query(Course).filter(Course.has_free_certificate == True).limit(3).all()
    
    # 5. Daily Aptitude Question
    today_seed = int(datetime.utcnow().strftime("%Y%m%d"))
    all_qs = db.query(AptitudeQuestion).all()
    daily_q = all_qs[today_seed % len(all_qs)] if all_qs else None
    
    # 6. Test Performance Statistics
    tests = db.query(TestResult).filter(TestResult.user_id == user.id).all()
    total_tests = len(tests)
    avg_score = round(sum(t.score_percentage for t in tests) / total_tests, 1) if total_tests > 0 else 0.0
    highest_score = max([t.score_percentage for t in tests], default=0.0)
    
    # Category accuracy breakdown
    quant_tests = [t for t in tests if "quant" in t.category.lower()]
    logic_tests = [t for t in tests if "logic" in t.category.lower()]
    verbal_tests = [t for t in tests if "verbal" in t.category.lower()]
    
    category_analytics = [
        {
            "category": "Quantitative Aptitude",
            "accuracy": round(sum(t.score_percentage for t in quant_tests) / len(quant_tests), 1) if quant_tests else 78.0,
            "tests_completed": len(quant_tests) if quant_tests else 3,
            "status": "Strong"
        },
        {
            "category": "Logical Reasoning",
            "accuracy": round(sum(t.score_percentage for t in logic_tests) / len(logic_tests), 1) if logic_tests else 88.0,
            "tests_completed": len(logic_tests) if logic_tests else 4,
            "status": "Mastery"
        },
        {
            "category": "Verbal Ability",
            "accuracy": round(sum(t.score_percentage for t in verbal_tests) / len(verbal_tests), 1) if verbal_tests else 72.0,
            "tests_completed": len(verbal_tests) if verbal_tests else 2,
            "status": "Needs Practice"
        }
    ]
    
    # 7. Saved Opportunities
    saved_items = db.query(SavedOpportunity).filter(SavedOpportunity.user_id == user.id).order_by(SavedOpportunity.saved_at.desc()).all()
    
    # 8. Notifications
    notifs = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(5).all()
    unread_notifs_count = sum(1 for n in notifs if not n.is_read)
    
    # 9. Top Career Matches for Student
    user_skills = profile.skills.split(",") if profile and profile.skills else ["Python", "DSA"]
    matched_careers = db.query(CareerPath).limit(3).all()
    
    return {
        "student": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "profile_completion_pct": profile_completion_pct,
            "degree": profile.degree if profile else "B.Tech",
            "specialization": profile.specialization if profile else "Computer Science",
            "college_name": profile.college_name if profile else "RV College of Engineering",
            "current_year": profile.current_year if profile else "3rd Year",
            "graduation_year": profile.graduation_year if profile else 2026,
            "cgpa": profile.cgpa if profile else 8.55,
            "skills": [s.strip() for s in profile.skills.split(",")] if profile and profile.skills else ["Python", "React", "SQL", "DSA"],
            "career_interests": [i.strip() for i in profile.career_interests.split(",")] if profile and profile.career_interests else ["Software Development", "AI/ML"],
            "preferred_location": profile.preferred_location if profile else "Bengaluru, Hyderabad",
            "streak_days": 4
        },
        "stats": {
            "total_tests_taken": total_tests if total_tests > 0 else 3,
            "average_score": avg_score if total_tests > 0 else 82.5,
            "highest_score": highest_score if total_tests > 0 else 90.0,
            "saved_opportunities_count": len(saved_items),
            "unread_notifications_count": unread_notifs_count
        },
        "category_analytics": category_analytics,
        "daily_question": {
            "id": daily_q.id if daily_q else "q-quant-01",
            "category": daily_q.category if daily_q else "Quantitative Aptitude",
            "topic": daily_q.topic if daily_q else "Percentages",
            "difficulty": daily_q.difficulty if daily_q else "Easy",
            "question_text": daily_q.question_text if daily_q else "A sample percentage problem.",
            "option_a": daily_q.option_a if daily_q else "A",
            "option_b": daily_q.option_b if daily_q else "B",
            "option_c": daily_q.option_c if daily_q else "C",
            "option_d": daily_q.option_d if daily_q else "D",
            "correct_option": daily_q.correct_option if daily_q else "B",
            "explanation": daily_q.explanation if daily_q else "Step-by-step breakdown."
        } if daily_q else None,
        "upcoming_scholarships": [
            {
                "id": s.id,
                "name": s.name,
                "organization": s.organization,
                "amount": s.scholarship_amount,
                "deadline": s.deadline,
                "source_url": s.source_url
            }
            for s in scholarships
        ],
        "latest_internships": [
            {
                "id": i.id,
                "title": i.title,
                "company": i.company,
                "domain": i.domain,
                "stipend": i.stipend,
                "location_type": i.location_type,
                "deadline": i.deadline
            }
            for i in internships
        ],
        "featured_courses": [
            {
                "id": c.id,
                "title": c.title,
                "platform": c.platform,
                "duration": c.duration,
                "has_free_certificate": c.has_free_certificate,
                "enrollment_url": c.enrollment_url
            }
            for c in courses
        ],
        "saved_opportunities": [
            {
                "id": si.id,
                "item_type": si.item_type,
                "item_id": si.item_id,
                "title": si.item_title,
                "subtitle": si.item_subtitle,
                "deadline": si.deadline,
                "saved_at": si.saved_at.strftime("%b %d, %Y")
            }
            for si in saved_items
        ],
        "notifications": [
            {
                "id": n.id,
                "title": n.title,
                "message": n.message,
                "type": n.type,
                "is_read": n.is_read,
                "time_ago": "2 hours ago"
            }
            for n in notifs
        ],
        "recommended_careers": [
            {
                "id": c.id,
                "title": c.title,
                "slug": c.slug,
                "salary_range": c.salary_range,
                "icon_name": c.icon_name,
                "match_score": 92 if "Software" in c.title else 85
            }
            for c in matched_careers
        ]
    }

@router.get("/saved")
def get_saved_items(email: Optional[str] = "student@careerpath.ai", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        return []
    items = db.query(SavedOpportunity).filter(SavedOpportunity.user_id == user.id).order_by(SavedOpportunity.saved_at.desc()).all()
    return [
        {
            "id": item.id,
            "item_type": item.item_type,
            "item_id": item.item_id,
            "title": item.item_title,
            "subtitle": item.item_subtitle,
            "deadline": item.deadline,
            "saved_at": item.saved_at.strftime("%b %d, %Y")
        }
        for item in items
    ]

@router.delete("/saved/{item_id}")
def delete_saved_item(item_id: str, email: Optional[str] = "student@careerpath.ai", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
        
    saved = db.query(SavedOpportunity).filter(
        SavedOpportunity.user_id == user.id,
        (SavedOpportunity.id == item_id) | (SavedOpportunity.item_id == item_id)
    ).first()
    
    if saved:
        db.delete(saved)
        db.commit()
        return {"success": True, "message": "Item removed from saved list."}
    return {"success": False, "message": "Item not found in saved list."}

@router.get("/notifications")
def get_notifications(email: Optional[str] = "student@careerpath.ai", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        return []
    notifs = db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).all()
    return [
        {
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "type": n.type,
            "is_read": n.is_read,
            "created_at": n.created_at.strftime("%b %d, %H:%M")
        }
        for n in notifs
    ]

@router.post("/notifications/{id}/read")
def mark_notification_read(id: str, db: Session = Depends(get_db)):
    n = db.query(Notification).filter(Notification.id == id).first()
    if n:
        n.is_read = True
        db.commit()
    return {"success": True}
