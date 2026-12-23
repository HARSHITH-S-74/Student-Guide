import hashlib
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.careerpath import User, StudentProfile

router = APIRouter(prefix="/auth", tags=["Authentication"])

def hash_pw(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

class RegisterRequest(BaseModel):
    full_name: str
    email: str
    password: str
    role: Optional[str] = "student"
    education_level: Optional[str] = "Undergraduate"
    college_name: Optional[str] = ""
    degree: Optional[str] = "B.Tech"
    specialization: Optional[str] = "Computer Science & Engineering"
    current_year: Optional[str] = "3rd Year"
    graduation_year: Optional[int] = 2026
    career_interests: Optional[str] = "Software Development, AI/ML"
    preferred_location: Optional[str] = "Bengaluru, Hyderabad, Remote"
    skills: Optional[str] = "Python, JavaScript, DSA"
    cgpa: Optional[float] = 8.0

class LoginRequest(BaseModel):
    email: str
    password: str

class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    education_level: Optional[str] = None
    college_name: Optional[str] = None
    degree: Optional[str] = None
    specialization: Optional[str] = None
    current_year: Optional[str] = None
    graduation_year: Optional[int] = None
    career_interests: Optional[str] = None
    preferred_location: Optional[str] = None
    skills: Optional[str] = None
    cgpa: Optional[float] = None
    bio: Optional[str] = None

class SwitchRoleRequest(BaseModel):
    email: str
    role: str

@router.post("/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    new_user = User(
        email=req.email.lower().strip(),
        password_hash=hash_pw(req.password),
        full_name=req.full_name,
        role=req.role or "student"
    )
    db.add(new_user)
    db.flush()

    new_profile = StudentProfile(
        user_id=new_user.id,
        education_level=req.education_level or "Undergraduate",
        college_name=req.college_name or "",
        degree=req.degree or "B.Tech",
        specialization=req.specialization or "Computer Science & Engineering",
        current_year=req.current_year or "3rd Year",
        graduation_year=req.graduation_year or 2026,
        career_interests=req.career_interests or "Software Development",
        preferred_location=req.preferred_location or "Bengaluru, Hyderabad",
        skills=req.skills or "Python, Problem Solving",
        cgpa=req.cgpa or 8.0
    )
    db.add(new_profile)
    db.commit()

    return {
        "success": True,
        "message": "Registration successful!",
        "user": {
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "role": new_user.role,
        },
        "profile": {
            "education_level": new_profile.education_level,
            "college_name": new_profile.college_name,
            "degree": new_profile.degree,
            "specialization": new_profile.specialization,
            "current_year": new_profile.current_year,
            "graduation_year": new_profile.graduation_year,
            "career_interests": new_profile.career_interests,
            "preferred_location": new_profile.preferred_location,
            "skills": new_profile.skills,
            "cgpa": new_profile.cgpa
        },
        "token": f"mock-jwt-token-{new_user.id}"
    }

@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user or user.password_hash != hash_pw(req.password):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    profile = user.profile
    return {
        "success": True,
        "token": f"mock-jwt-token-{user.id}",
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
        },
        "profile": {
            "education_level": profile.education_level if profile else "Undergraduate",
            "college_name": profile.college_name if profile else "",
            "degree": profile.degree if profile else "B.Tech",
            "specialization": profile.specialization if profile else "Computer Science",
            "current_year": profile.current_year if profile else "3rd Year",
            "graduation_year": profile.graduation_year if profile else 2026,
            "career_interests": profile.career_interests if profile else "Software Development",
            "preferred_location": profile.preferred_location if profile else "Bengaluru",
            "skills": profile.skills if profile else "Python, DSA",
            "cgpa": profile.cgpa if profile else 8.2,
            "bio": profile.bio if profile else ""
        } if profile else None
    }

@router.get("/me")
def get_current_user(email: Optional[str] = "student@careerpath.ai", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        user = db.query(User).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    profile = user.profile
    return {
        "user": {
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "role": user.role,
        },
        "profile": {
            "education_level": profile.education_level if profile else "Undergraduate",
            "college_name": profile.college_name if profile else "",
            "degree": profile.degree if profile else "B.Tech",
            "specialization": profile.specialization if profile else "Computer Science",
            "current_year": profile.current_year if profile else "3rd Year",
            "graduation_year": profile.graduation_year if profile else 2026,
            "career_interests": profile.career_interests if profile else "Software Development",
            "preferred_location": profile.preferred_location if profile else "Bengaluru",
            "skills": profile.skills if profile else "Python, Java, React, SQL",
            "cgpa": profile.cgpa if profile else 8.55,
            "bio": profile.bio if profile else ""
        } if profile else None
    }

@router.put("/profile")
def update_profile(req: ProfileUpdateRequest, email: Optional[str] = "student@careerpath.ai", db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    if req.full_name:
        user.full_name = req.full_name

    profile = user.profile
    if not profile:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)

    for field, val in req.model_dump(exclude_unset=True).items():
        if field == "full_name":
            continue
        if hasattr(profile, field):
            setattr(profile, field, val)

    db.commit()
    db.refresh(profile)
    return {"success": True, "message": "Profile updated successfully!", "profile": profile}

@router.post("/switch-role")
def switch_role(req: SwitchRoleRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.lower().strip()).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    
    user.role = req.role
    db.commit()
    return {"success": True, "new_role": user.role, "message": f"Switched role to {user.role}"}

@router.post("/forgot-password")
def forgot_password(email: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == email.lower().strip()).first()
    if not user:
        raise HTTPException(status_code=404, detail="No registered account found with this email.")
    return {
        "success": True,
        "message": f"Password reset instructions and verification link dispatched to {email}. (Demo: your password is Student@123)"
    }
