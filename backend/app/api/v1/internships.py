import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.careerpath import Internship, SavedOpportunity, User

router = APIRouter(prefix="/internships", tags=["Internship Finder"])

class SaveInternshipRequest(BaseModel):
    user_email: Optional[str] = "student@careerpath.ai"

@router.get("")
def get_internships(
    search: Optional[str] = None,
    domain: Optional[str] = None,
    location_type: Optional[str] = None,
    is_paid: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Internship)
    if search:
        s = f"%{search}%"
        query = query.filter((Internship.title.ilike(s)) | (Internship.company.ilike(s)) | (Internship.required_skills.ilike(s)))
    if domain and domain != "All":
        query = query.filter(Internship.domain.ilike(f"%{domain}%"))
    if location_type and location_type != "All":
        query = query.filter(Internship.location_type == location_type)
    if is_paid is not None:
        query = query.filter(Internship.is_paid == is_paid)
        
    internships = query.all()
    return [
        {
            "id": i.id,
            "title": i.title,
            "company": i.company,
            "domain": i.domain,
            "location_type": i.location_type,
            "location": i.location,
            "stipend": i.stipend,
            "is_paid": i.is_paid,
            "duration": i.duration,
            "deadline": i.deadline,
            "eligibility": i.eligibility,
            "required_skills": i.required_skills,
            "application_url": i.application_url,
            "source_name": i.source_name,
            "verified_date": i.verified_date,
            "status": i.status
        }
        for i in internships
    ]

@router.get("/{id}")
def get_internship_by_id(id: str, db: Session = Depends(get_db)):
    i = db.query(Internship).filter(Internship.id == id).first()
    if not i:
        raise HTTPException(status_code=404, detail="Internship not found.")
    return {
        "id": i.id,
        "title": i.title,
        "company": i.company,
        "domain": i.domain,
        "location_type": i.location_type,
        "location": i.location,
        "stipend": i.stipend,
        "is_paid": i.is_paid,
        "duration": i.duration,
        "deadline": i.deadline,
        "eligibility": i.eligibility,
        "required_skills": i.required_skills,
        "application_url": i.application_url,
        "source_name": i.source_name,
        "verified_date": i.verified_date,
        "status": i.status
    }

@router.post("/{id}/save")
def toggle_save_internship(id: str, req: SaveInternshipRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == (req.user_email or "student@careerpath.ai")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
        
    i = db.query(Internship).filter(Internship.id == id).first()
    if not i:
        raise HTTPException(status_code=404, detail="Internship not found.")
        
    existing = db.query(SavedOpportunity).filter(
        SavedOpportunity.user_id == user.id,
        SavedOpportunity.item_id == id,
        SavedOpportunity.item_type == "internship"
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False, "message": "Internship removed from saved list."}
    else:
        saved = SavedOpportunity(
            id=f"save-{uuid.uuid4().hex[:8]}",
            user_id=user.id,
            item_type="internship",
            item_id=id,
            item_title=i.title,
            item_subtitle=f"{i.company} ({i.stipend})",
            deadline=i.deadline,
            saved_at=datetime.utcnow()
        )
        db.add(saved)
        db.commit()
        return {"saved": True, "message": "Internship saved to your dashboard!"}
