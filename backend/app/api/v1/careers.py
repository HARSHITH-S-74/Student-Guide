import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.careerpath import CareerPath, User, StudentProfile

router = APIRouter(prefix="/careers", tags=["Career Guidance"])

class CareerRecommendationRequest(BaseModel):
    skills: List[str]
    interests: List[str]
    degree: Optional[str] = "B.Tech"
    specialization: Optional[str] = "Computer Science"

@router.get("")
def get_all_careers(category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(CareerPath)
    if category:
        query = query.filter(CareerPath.category.ilike(f"%{category}%"))
    careers = query.all()
    
    result = []
    for c in careers:
        result.append({
            "id": c.id,
            "title": c.title,
            "slug": c.slug,
            "category": c.category,
            "description": c.description,
            "required_qualifications": c.required_qualifications,
            "necessary_skills": json.loads(c.necessary_skills) if c.necessary_skills.startswith("[") else [s.strip() for s in c.necessary_skills.split(",")],
            "recommended_courses": json.loads(c.recommended_courses) if c.recommended_courses.startswith("[") else [s.strip() for s in c.recommended_courses.split(",")],
            "learning_roadmap": json.loads(c.learning_roadmap) if c.learning_roadmap.startswith("[") else [],
            "expected_job_roles": json.loads(c.expected_job_roles) if c.expected_job_roles.startswith("[") else [s.strip() for s in c.expected_job_roles.split(",")],
            "relevant_certifications": json.loads(c.relevant_certifications) if c.relevant_certifications.startswith("[") else [s.strip() for s in c.relevant_certifications.split(",")],
            "career_growth": c.career_growth,
            "salary_range": c.salary_range,
            "icon_name": c.icon_name
        })
    return result

@router.get("/{slug}")
def get_career_by_slug(slug: str, db: Session = Depends(get_db)):
    c = db.query(CareerPath).filter(CareerPath.slug == slug).first()
    if not c:
        raise HTTPException(status_code=404, detail="Career path not found.")
    
    return {
        "id": c.id,
        "title": c.title,
        "slug": c.slug,
        "category": c.category,
        "description": c.description,
        "required_qualifications": c.required_qualifications,
        "necessary_skills": json.loads(c.necessary_skills) if c.necessary_skills.startswith("[") else [s.strip() for s in c.necessary_skills.split(",")],
        "recommended_courses": json.loads(c.recommended_courses) if c.recommended_courses.startswith("[") else [s.strip() for s in c.recommended_courses.split(",")],
        "learning_roadmap": json.loads(c.learning_roadmap) if c.learning_roadmap.startswith("[") else [],
        "expected_job_roles": json.loads(c.expected_job_roles) if c.expected_job_roles.startswith("[") else [s.strip() for s in c.expected_job_roles.split(",")],
        "relevant_certifications": json.loads(c.relevant_certifications) if c.relevant_certifications.startswith("[") else [s.strip() for s in c.relevant_certifications.split(",")],
        "career_growth": c.career_growth,
        "salary_range": c.salary_range,
        "icon_name": c.icon_name
    }

@router.post("/recommend")
def recommend_careers(req: CareerRecommendationRequest, db: Session = Depends(get_db)):
    careers = db.query(CareerPath).all()
    user_skills_lower = [s.lower().strip() for s in req.skills if s.strip()]
    user_interests_lower = [i.lower().strip() for i in req.interests if i.strip()]
    
    recommendations = []
    for c in careers:
        c_skills = json.loads(c.necessary_skills) if c.necessary_skills.startswith("[") else [s.strip() for s in c.necessary_skills.split(",")]
        c_skills_lower = [s.lower() for s in c_skills]
        
        # Calculate skill overlap
        matched_skills = [s for s in c_skills if any(us in s.lower() or s.lower() in us for us in user_skills_lower)]
        skill_score = (len(matched_skills) / max(len(c_skills), 1)) * 60
        
        # Calculate interest overlap
        interest_match = 0
        for interest in user_interests_lower:
            if interest in c.title.lower() or interest in c.category.lower() or interest in c.description.lower():
                interest_match += 20
        
        total_match_score = min(98, max(35, int(skill_score + interest_match)))
        
        # Generate custom reasoning
        if total_match_score >= 80:
            fit_reason = f"Excellent match! Your proficiency in {', '.join(matched_skills[:2]) if matched_skills else 'core fundamentals'} aligns directly with industry demand for {c.title}."
        elif total_match_score >= 60:
            fit_reason = f"Strong potential fit. You possess key transferable foundational skills. Bridging next steps with {c_skills[0]} will accelerate your readiness."
        else:
            fit_reason = f"Emerging pathway based on your academic profile. Ideal if you want to diversify into {c.category}."
            
        recommendations.append({
            "career_id": c.id,
            "title": c.title,
            "slug": c.slug,
            "category": c.category,
            "match_score": total_match_score,
            "matched_skills": matched_skills,
            "missing_skills": [s for s in c_skills if s not in matched_skills][:3],
            "fit_reason": fit_reason,
            "salary_range": c.salary_range,
            "icon_name": c.icon_name
        })
        
    recommendations.sort(key=lambda x: x["match_score"], reverse=True)
    return {
        "success": True,
        "recommendations": recommendations,
        "total_analyzed": len(careers),
        "primary_recommendation": recommendations[0] if recommendations else None
    }
