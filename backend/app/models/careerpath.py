import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=generate_uuid)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="student")  # "student" or "admin"
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    test_results = relationship("TestResult", back_populates="user", cascade="all, delete-orphan")
    saved_items = relationship("SavedOpportunity", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    education_level = Column(String, default="Undergraduate")
    college_name = Column(String, default="")
    degree = Column(String, default="B.Tech")
    specialization = Column(String, default="Computer Science & Engineering")
    current_year = Column(String, default="3rd Year")
    graduation_year = Column(Integer, default=2026)
    career_interests = Column(Text, default="Software Development, Artificial Intelligence")  # comma separated
    preferred_location = Column(String, default="Bengaluru, Hyderabad, Remote")
    skills = Column(Text, default="Python, JavaScript, Data Structures, SQL")  # comma separated
    cgpa = Column(Float, default=8.2)
    bio = Column(Text, default="")
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="profile")


class CareerPath(Base):
    __tablename__ = "career_paths"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    slug = Column(String, unique=True, index=True, nullable=False)
    category = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    required_qualifications = Column(Text, nullable=False)
    necessary_skills = Column(Text, nullable=False)  # JSON or comma-separated
    recommended_courses = Column(Text, nullable=False)  # JSON array
    learning_roadmap = Column(Text, nullable=False)  # JSON array of phases
    expected_job_roles = Column(Text, nullable=False)  # JSON array
    relevant_certifications = Column(Text, nullable=False)  # JSON array
    career_growth = Column(Text, nullable=False)
    salary_range = Column(String, nullable=False)
    icon_name = Column(String, default="Code")


class AptitudeQuestion(Base):
    __tablename__ = "aptitude_questions"

    id = Column(String, primary_key=True, default=generate_uuid)
    category = Column(String, nullable=False)  # Quantitative Aptitude, Logical Reasoning, Verbal Ability
    topic = Column(String, nullable=False)
    difficulty = Column(String, default="Medium")  # Easy, Medium, Hard
    question_text = Column(Text, nullable=False)
    option_a = Column(String, nullable=False)
    option_b = Column(String, nullable=False)
    option_c = Column(String, nullable=False)
    option_d = Column(String, nullable=False)
    correct_option = Column(String, nullable=False)  # A, B, C, D
    explanation = Column(Text, nullable=False)
    is_ai_generated = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class TestResult(Base):
    __tablename__ = "test_results"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    user_name = Column(String, default="Student")
    category = Column(String, nullable=False)
    topic = Column(String, default="Comprehensive Mock")
    difficulty = Column(String, default="Medium")
    total_questions = Column(Integer, default=10)
    correct_answers = Column(Integer, default=0)
    score_percentage = Column(Float, default=0.0)
    time_taken_seconds = Column(Integer, default=0)
    taken_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="test_results")


class Scholarship(Base):
    __tablename__ = "scholarships"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)
    organization = Column(String, nullable=False)
    category = Column(String, default="Government")  # Government, Private, Merit-based, Need-based
    education_level = Column(String, default="Undergraduate")  # Undergraduate, Engineering, Postgraduate, All
    state = Column(String, default="All India")
    scholarship_amount = Column(String, nullable=False)
    opening_date = Column(String, nullable=False)
    deadline = Column(String, nullable=False)
    eligibility_criteria = Column(Text, nullable=False)
    required_documents = Column(Text, nullable=False)
    source_name = Column(String, nullable=False)
    source_url = Column(String, nullable=False)
    verified_status = Column(String, default="Verified")  # Verified, Pending Review
    verified_date = Column(String, default="Nov 2026")
    is_active = Column(Boolean, default=True)


class Course(Base):
    __tablename__ = "courses"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    platform = Column(String, nullable=False)  # SWAYAM, NPTEL, Harvard CS50, Microsoft Learn, Cisco Networking Academy, Infosys Springboard, Coursera
    category = Column(String, nullable=False)  # Programming, AI, ML, Data Science, Web Development, Cybersecurity, Cloud Computing, Communication Skills, Aptitude
    duration = Column(String, nullable=False)
    level = Column(String, default="Beginner")  # Beginner, Intermediate, Advanced
    is_free = Column(Boolean, default=True)
    has_free_certificate = Column(Boolean, default=True)
    skills_covered = Column(String, nullable=False)
    enrollment_url = Column(String, nullable=False)
    rating = Column(Float, default=4.8)
    enrolled_count = Column(String, default="15,000+ students")


class Company(Base):
    __tablename__ = "companies"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, nullable=False)  # TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini, Amazon, Microsoft, Google, Deloitte
    slug = Column(String, unique=True, nullable=False)
    logo_initials = Column(String, default="CO")
    brand_color = Column(String, default="#3b82f6")
    overview = Column(Text, nullable=False)
    current_hiring = Column(Text, nullable=False)
    job_roles = Column(Text, nullable=False)  # JSON string array
    eligibility = Column(Text, nullable=False)
    required_skills = Column(Text, nullable=False)  # JSON string array
    selection_process = Column(Text, nullable=False)  # JSON string array
    test_pattern = Column(Text, nullable=False)  # Detailed JSON/Text syllabus and round structure
    interview_prep_tips = Column(Text, nullable=False)
    salary_info = Column(Text, nullable=False)  # Labeled Confirmed vs Estimated
    official_career_url = Column(String, nullable=False)
    is_verified = Column(Boolean, default=True)


class Internship(Base):
    __tablename__ = "internships"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    company = Column(String, nullable=False)
    domain = Column(String, nullable=False)
    location_type = Column(String, default="Remote")  # Remote, On-site, Hybrid
    location = Column(String, default="Bengaluru, India")
    stipend = Column(String, nullable=False)
    is_paid = Column(Boolean, default=True)
    duration = Column(String, default="3 Months")
    deadline = Column(String, nullable=False)
    eligibility = Column(Text, nullable=False)
    required_skills = Column(String, nullable=False)
    application_url = Column(String, nullable=False)
    source_name = Column(String, default="Official Portal")
    verified_date = Column(String, default="Nov 2026")
    status = Column(String, default="Open")  # Open, Closing Soon, Under Review


class SavedOpportunity(Base):
    __tablename__ = "saved_opportunities"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    item_type = Column(String, nullable=False)  # scholarship, internship, course, company
    item_id = Column(String, nullable=False)
    item_title = Column(String, nullable=False)
    item_subtitle = Column(String, default="")
    deadline = Column(String, default="")
    saved_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="saved_items")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, default=generate_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String, default="general")  # deadline, scholarship, course, test, announcement
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")


class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    category = Column(String, default="general")  # urgent, general, placement, scholarship
    created_by = Column(String, default="Portal Administrator")
    created_at = Column(DateTime, default=datetime.utcnow)
