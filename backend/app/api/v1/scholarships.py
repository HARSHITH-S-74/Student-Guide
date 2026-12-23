import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.careerpath import Scholarship, SavedOpportunity, User

router = APIRouter(prefix="/scholarships", tags=["Scholarship Alerts"])

class EligibilityCheckRequest(BaseModel):
    scholarship_id: str
    education_level: str
    family_income_lakhs: float
    percentage_or_cgpa: float
    gender: str
    state: str

class SaveScholarshipRequest(BaseModel):
    user_email: Optional[str] = "student@careerpath.ai"

@router.get("")
def get_scholarships(
    search: Optional[str] = None,
    education_level: Optional[str] = None,
    category: Optional[str] = None,
    state: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Scholarship).filter(Scholarship.is_active == True)
    
    if search:
        s = f"%{search}%"
        query = query.filter((Scholarship.name.ilike(s)) | (Scholarship.organization.ilike(s)) | (Scholarship.eligibility_criteria.ilike(s)))
    if education_level and education_level != "All":
        query = query.filter(Scholarship.education_level.ilike(f"%{education_level}%"))
    if category and category != "All":
        query = query.filter(Scholarship.category == category)
    if state and state != "All":
        query = query.filter((Scholarship.state == "All India") | (Scholarship.state.ilike(f"%{state}%")))
        
    scholarships = query.all()
    return [
        {
            "id": sc.id,
            "name": sc.name,
            "organization": sc.organization,
            "category": sc.category,
            "education_level": sc.education_level,
            "state": sc.state,
            "scholarship_amount": sc.scholarship_amount,
            "opening_date": sc.opening_date,
            "deadline": sc.deadline,
            "eligibility_criteria": sc.eligibility_criteria,
            "required_documents": sc.required_documents,
            "source_name": sc.source_name,
            "source_url": sc.source_url,
            "verified_status": sc.verified_status,
            "verified_date": sc.verified_date
        }
        for sc in scholarships
    ]

@router.get("/{id}")
def get_scholarship_by_id(id: str, db: Session = Depends(get_db)):
    sc = db.query(Scholarship).filter(Scholarship.id == id).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
    return {
        "id": sc.id,
        "name": sc.name,
        "organization": sc.organization,
        "category": sc.category,
        "education_level": sc.education_level,
        "state": sc.state,
        "scholarship_amount": sc.scholarship_amount,
        "opening_date": sc.opening_date,
        "deadline": sc.deadline,
        "eligibility_criteria": sc.eligibility_criteria,
        "required_documents": sc.required_documents,
        "source_name": sc.source_name,
        "source_url": sc.source_url,
        "verified_status": sc.verified_status,
        "verified_date": sc.verified_date
    }

@router.post("/check-eligibility")
def check_eligibility(req: EligibilityCheckRequest, db: Session = Depends(get_db)):
    sc = db.query(Scholarship).filter(Scholarship.id == req.scholarship_id).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
        
    eligibility_checks = []
    is_eligible = True
    
    # 1. Gender check
    name_lower = sc.name.lower()
    if "girl" in name_lower or "kanya" in name_lower or "women" in name_lower:
        passed = (req.gender.lower() == "female")
        eligibility_checks.append({
            "criterion": "Gender Requirement",
            "required": "Female candidates only",
            "applicant": req.gender,
            "passed": passed
        })
        if not passed:
            is_eligible = False
    else:
        eligibility_checks.append({
            "criterion": "Gender Requirement",
            "required": "Open to all genders",
            "applicant": req.gender,
            "passed": True
        })
        
    # 2. Income check
    income_passed = True
    if "2.5 Lakhs" in sc.eligibility_criteria or "2 Lakhs" in sc.eligibility_criteria:
        income_passed = (req.family_income_lakhs <= 2.5)
        max_income = "₹2.5 LPA"
    elif "4.5 Lakhs" in sc.eligibility_criteria:
        income_passed = (req.family_income_lakhs <= 4.5)
        max_income = "₹4.5 LPA"
    elif "6 Lakhs" in sc.eligibility_criteria:
        income_passed = (req.family_income_lakhs <= 6.0)
        max_income = "₹6.0 LPA"
    elif "8 Lakhs" in sc.eligibility_criteria or "8.0 Lakhs" in sc.eligibility_criteria:
        income_passed = (req.family_income_lakhs <= 8.0)
        max_income = "₹8.0 LPA"
    else:
        max_income = "No strict income ceiling"
        
    eligibility_checks.append({
        "criterion": "Family Annual Income",
        "required": f"Under {max_income}",
        "applicant": f"₹{req.family_income_lakhs} LPA",
        "passed": income_passed
    })
    if not income_passed:
        is_eligible = False
        
    # 3. Marks check
    marks_passed = (req.percentage_or_cgpa >= 60.0 or req.percentage_or_cgpa >= 6.0)
    eligibility_checks.append({
        "criterion": "Academic Merit",
        "required": "Minimum 60% / 6.0 CGPA",
        "applicant": f"{req.percentage_or_cgpa}",
        "passed": marks_passed
    })
    if not marks_passed:
        is_eligible = False

    return {
        "scholarship_name": sc.name,
        "is_eligible": is_eligible,
        "checks": eligibility_checks,
        "recommendation": "You qualify for this scholarship! Proceed to the official portal to begin your application." if is_eligible else "You do not meet one or more primary criteria. Review the specific unmet checks above or explore other merit/need-based options."
    }

@router.post("/{id}/save")
def toggle_save_scholarship(id: str, req: SaveScholarshipRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == (req.user_email or "student@careerpath.ai")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
        
    sc = db.query(Scholarship).filter(Scholarship.id == id).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Scholarship not found.")
        
    existing = db.query(SavedOpportunity).filter(
        SavedOpportunity.user_id == user.id,
        SavedOpportunity.item_id == id,
        SavedOpportunity.item_type == "scholarship"
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False, "message": "Scholarship removed from saved list."}
    else:
        saved = SavedOpportunity(
            id=f"save-{uuid.uuid4().hex[:8]}",
            user_id=user.id,
            item_type="scholarship",
            item_id=id,
            item_title=sc.name,
            item_subtitle=f"{sc.organization} - {sc.scholarship_amount}",
            deadline=sc.deadline,
            saved_at=datetime.utcnow()
        )
        db.add(saved)
        db.commit()
        return {"saved": True, "message": "Scholarship saved to your dashboard!"}
