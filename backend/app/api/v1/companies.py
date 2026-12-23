import json
import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.careerpath import Company, SavedOpportunity, User

router = APIRouter(prefix="/companies", tags=["Placement and Company Information"])

class SaveCompanyRequest(BaseModel):
    user_email: Optional[str] = "student@careerpath.ai"

@router.get("")
def get_companies(search: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Company)
    if search:
        s = f"%{search}%"
        query = query.filter((Company.name.ilike(s)) | (Company.job_roles.ilike(s)) | (Company.overview.ilike(s)))
        
    companies = query.all()
    result = []
    for comp in companies:
        result.append({
            "id": comp.id,
            "name": comp.name,
            "slug": comp.slug,
            "logo_initials": comp.logo_initials,
            "brand_color": comp.brand_color,
            "overview": comp.overview,
            "current_hiring": comp.current_hiring,
            "job_roles": json.loads(comp.job_roles) if comp.job_roles.startswith("[") else [r.strip() for r in comp.job_roles.split(",")],
            "eligibility": comp.eligibility,
            "required_skills": json.loads(comp.required_skills) if comp.required_skills.startswith("[") else [s.strip() for s in comp.required_skills.split(",")],
            "selection_process": json.loads(comp.selection_process) if comp.selection_process.startswith("[") else [p.strip() for p in comp.selection_process.split("\n")],
            "test_pattern": json.loads(comp.test_pattern) if comp.test_pattern.startswith("{") else comp.test_pattern,
            "interview_prep_tips": comp.interview_prep_tips,
            "salary_info": comp.salary_info,
            "official_career_url": comp.official_career_url,
            "is_verified": comp.is_verified
        })
    return result

@router.get("/{slug}")
def get_company_by_slug(slug: str, db: Session = Depends(get_db)):
    comp = db.query(Company).filter(Company.slug == slug).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Company not found.")
        
    return {
        "id": comp.id,
        "name": comp.name,
        "slug": comp.slug,
        "logo_initials": comp.logo_initials,
        "brand_color": comp.brand_color,
        "overview": comp.overview,
        "current_hiring": comp.current_hiring,
        "job_roles": json.loads(comp.job_roles) if comp.job_roles.startswith("[") else [r.strip() for r in comp.job_roles.split(",")],
        "eligibility": comp.eligibility,
        "required_skills": json.loads(comp.required_skills) if comp.required_skills.startswith("[") else [s.strip() for s in comp.required_skills.split(",")],
        "selection_process": json.loads(comp.selection_process) if comp.selection_process.startswith("[") else [p.strip() for p in comp.selection_process.split("\n")],
        "test_pattern": json.loads(comp.test_pattern) if comp.test_pattern.startswith("{") else comp.test_pattern,
        "interview_prep_tips": comp.interview_prep_tips,
        "salary_info": comp.salary_info,
        "official_career_url": comp.official_career_url,
        "is_verified": comp.is_verified
    }

@router.post("/{slug}/save")
def toggle_save_company(slug: str, req: SaveCompanyRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == (req.user_email or "student@careerpath.ai")).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
        
    comp = db.query(Company).filter(Company.slug == slug).first()
    if not comp:
        raise HTTPException(status_code=404, detail="Company not found.")
        
    existing = db.query(SavedOpportunity).filter(
        SavedOpportunity.user_id == user.id,
        SavedOpportunity.item_id == comp.id,
        SavedOpportunity.item_type == "company"
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False, "message": "Company removed from saved list."}
    else:
        saved = SavedOpportunity(
            id=f"save-{uuid.uuid4().hex[:8]}",
            user_id=user.id,
            item_type="company",
            item_id=comp.id,
            item_title=comp.name,
            item_subtitle=f"Placement Guide & Hiring Process",
            deadline="2026-27 Drives",
            saved_at=datetime.utcnow()
        )
        db.add(saved)
        db.commit()
        return {"saved": True, "message": "Company added to your placement tracker!"}
