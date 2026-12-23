import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.core.logging import setup_logging, logger
from app.api.v1 import (
    auth,
    careers,
    aptitude,
    scholarships,
    courses,
    companies,
    internships,
    ai_assistant,
    student,
    admin
)
from app.fixtures.seed_data import seed_database

setup_logging()

# Direct database initialization & seeding
try:
    logger.info("Initializing CareerPath AI Database...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_database(db)
    db.close()
    logger.info("CareerPath AI dataset initialized successfully.")
except Exception as e:
    logger.error(f"Database initialization note: {e}")

app = FastAPI(
    title="CareerPath AI – Career Guidance and Information Portal API",
    version="1.0.0",
    description="Full-stack AI-powered portal for career roadmaps, aptitude examinations, scholarships, courses, placements, and internship discovery."
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register All API Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(careers.router, prefix=settings.API_V1_STR)
app.include_router(aptitude.router, prefix=settings.API_V1_STR)
app.include_router(scholarships.router, prefix=settings.API_V1_STR)
app.include_router(courses.router, prefix=settings.API_V1_STR)
app.include_router(companies.router, prefix=settings.API_V1_STR)
app.include_router(internships.router, prefix=settings.API_V1_STR)
app.include_router(ai_assistant.router, prefix=settings.API_V1_STR)
app.include_router(student.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "portal": "CareerPath AI",
        "status": "Operational",
        "docs_url": "/docs",
        "version": "1.0.0"
    }

@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "app": "CareerPath AI API"}
