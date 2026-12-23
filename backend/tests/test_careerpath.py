import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import Base, engine, SessionLocal
from app.fixtures.seed_data import seed_database

# CareerPath AI Comprehensive Test Suite

# 1. Health & Root Tests
def test_root_and_health(client):
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["portal"] == "CareerPath AI"

    res_health = client.get("/api/v1/health")
    assert res_health.status_code == 200
    assert res_health.json()["status"] == "ok"

# 2. Authentication & User Profile Tests
def test_auth_login(client):
    res = client.post("/api/v1/auth/login", json={
        "email": "student@careerpath.ai",
        "password": "Student@123"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["user"]["role"] == "student"

def test_auth_me(client):
    res = client.get("/api/v1/auth/me?email=student@careerpath.ai")
    assert res.status_code == 200
    data = res.json()
    assert data["user"]["email"] == "student@careerpath.ai"
    assert data["profile"]["degree"] == "B.Tech"

def test_auth_profile_update(client):
    res = client.put("/api/v1/auth/profile?email=student@careerpath.ai", json={
        "cgpa": 8.75,
        "skills": "Python, Java, React, Docker, Kubernetes, DSA"
    })
    assert res.status_code == 200
    assert res.json()["success"] is True

def test_auth_switch_role(client):
    res = client.post("/api/v1/auth/switch-role", json={
        "email": "student@careerpath.ai",
        "role": "admin"
    })
    assert res.status_code == 200
    assert res.json()["new_role"] == "admin"
    # Switch back
    client.post("/api/v1/auth/switch-role", json={
        "email": "student@careerpath.ai",
        "role": "student"
    })

# 3. Career Guidance Tests
def test_get_all_careers(client):
    res = client.get("/api/v1/careers")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 10
    slugs = [c["slug"] for c in data]
    assert "software-development" in slugs
    assert "ai-ml" in slugs
    assert "cybersecurity" in slugs

def test_get_career_by_slug(client):
    res = client.get("/api/v1/careers/software-development")
    assert res.status_code == 200
    data = res.json()
    assert data["title"] == "Software Development"
    assert len(data["learning_roadmap"]) >= 4
    assert len(data["necessary_skills"]) > 0

def test_recommend_careers(client):
    res = client.post("/api/v1/careers/recommend", json={
        "skills": ["Python", "Machine Learning", "Linear Algebra"],
        "interests": ["Artificial Intelligence", "Deep Learning"],
        "degree": "B.Tech"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["primary_recommendation"]["slug"] == "ai-ml"
    assert data["primary_recommendation"]["match_score"] >= 80

# 4. Aptitude Tests
def test_get_aptitude_topics(client):
    res = client.get("/api/v1/aptitude/topics")
    assert res.status_code == 200
    data = res.json()
    categories = [cat["category"] for cat in data]
    assert "Quantitative Aptitude" in categories
    assert "Logical Reasoning" in categories
    assert "Verbal Ability" in categories

def test_get_aptitude_questions(client):
    res = client.get("/api/v1/aptitude/questions?category=Quantitative Aptitude&limit=5")
    assert res.status_code == 200
    data = res.json()
    assert len(data) <= 5
    assert "option_a" in data[0]

def test_submit_aptitude_test(client):
    # Fetch questions
    qs = client.get("/api/v1/aptitude/questions?limit=2").json()
    answers = [
        {"question_id": qs[0]["id"], "selected_option": "B"},
        {"question_id": qs[1]["id"], "selected_option": "A"}
    ]
    res = client.post("/api/v1/aptitude/submit", json={
        "user_email": "student@careerpath.ai",
        "category": "Quantitative Aptitude",
        "time_taken_seconds": 120,
        "answers": answers
    })
    assert res.status_code == 200
    data = res.json()
    assert data["total_questions"] == 2
    assert "score_percentage" in data
    assert len(data["results_detail"]) == 2

def test_daily_challenge(client):
    res = client.get("/api/v1/aptitude/daily-challenge")
    assert res.status_code == 200
    data = res.json()
    assert "correct_option" in data
    assert "explanation" in data

def test_generate_ai_question(client):
    res = client.post("/api/v1/aptitude/generate-ai-question", json={
        "category": "Quantitative Aptitude",
        "topic": "Percentages",
        "difficulty": "Medium"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "[AI Generated]" in data["question"]["question_text"]

def test_leaderboard(client):
    res = client.get("/api/v1/aptitude/leaderboard")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 3
    assert data[0]["rank"] == 1

# 5. Scholarship Alerts Tests
def test_get_scholarships(client):
    res = client.get("/api/v1/scholarships")
    assert res.status_code == 200
    data = res.json()
    assert len(data) >= 8
    names = [s["name"] for s in data]
    assert any("Pragati" in n for n in names)
    assert any("Reliance" in n for n in names)

def test_check_eligibility(client):
    res = client.post("/api/v1/scholarships/check-eligibility", json={
        "scholarship_id": "sch-aicte-pragati",
        "education_level": "Engineering",
        "family_income_lakhs": 4.5,
        "percentage_or_cgpa": 82.0,
        "gender": "Female",
        "state": "All India"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["is_eligible"] is True

def test_save_scholarship(client):
    res = client.post("/api/v1/scholarships/sch-aicte-pragati/save", json={
        "user_email": "student@careerpath.ai"
    })
    assert res.status_code == 200
    assert "saved" in res.json()

# 6. Course Explorer Tests
def test_get_courses(client):
    res = client.get("/api/v1/courses?free_certificate_only=true")
    assert res.status_code == 200
    data = res.json()
    assert all(c["has_free_certificate"] is True for c in data)

# 7. Companies & Placement Tests
def test_get_companies(client):
    res = client.get("/api/v1/companies")
    assert res.status_code == 200
    data = res.json()
    slugs = [c["slug"] for c in data]
    assert "tcs" in slugs
    assert "infosys" in slugs
    assert "amazon" in slugs

def test_get_company_by_slug(client):
    res = client.get("/api/v1/companies/tcs")
    assert res.status_code == 200
    data = res.json()
    assert "Ninja" in data["salary_info"] or "CONFIRMED" in data["salary_info"]
    assert "test_pattern" in data

# 8. Internships Tests
def test_get_internships(client):
    res = client.get("/api/v1/internships?location_type=Remote")
    assert res.status_code == 200
    data = res.json()
    assert all(i["location_type"] == "Remote" for i in data)

# 9. AI Assistant Tests
def test_ai_assistant_chat(client):
    res = client.post("/api/v1/ai-assistant/chat", json={
        "message": "What skills should I learn to become a software developer?"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "Software Development" in data["response"] or "DSA" in data["response"]
    assert len(data["source_links"]) > 0

# 10. Student Dashboard Tests
def test_student_dashboard(client):
    res = client.get("/api/v1/student/dashboard?email=student@careerpath.ai")
    assert res.status_code == 200
    data = res.json()
    assert data["student"]["email"] == "student@careerpath.ai"
    assert "stats" in data
    assert "category_analytics" in data
    assert "daily_question" in data
    assert "upcoming_scholarships" in data

# 11. Admin Endpoints Tests
def test_admin_stats(client):
    res = client.get("/api/v1/admin/stats")
    assert res.status_code == 200
    data = res.json()
    assert data["total_scholarships"] >= 8
    assert data["total_courses"] >= 8

def test_admin_announcements(client):
    res = client.post("/api/v1/admin/announcements", json={
        "title": "National Hackathon 2027 Registration",
        "content": "Registrations open for all Indian engineering campuses.",
        "category": "placement"
    })
    assert res.status_code == 200
    assert res.json()["success"] is True
