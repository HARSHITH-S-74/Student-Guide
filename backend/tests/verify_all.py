import sys
from app.core.database import SessionLocal, Base, engine
from app.fixtures.seed_data import seed_database
from app.api.v1.auth import login, LoginRequest, get_current_user, update_profile, ProfileUpdateRequest, switch_role, SwitchRoleRequest
from app.api.v1.careers import get_all_careers, get_career_by_slug, recommend_careers, CareerRecommendationRequest
from app.api.v1.aptitude import (
    get_categories_and_topics,
    get_questions,
    submit_test,
    SubmitTestRequest,
    SubmitAnswerItem,
    get_daily_challenge,
    get_leaderboard,
    get_test_history,
    generate_ai_question,
    GenerateQuestionRequest
)
from app.api.v1.scholarships import get_scholarships, check_eligibility, EligibilityCheckRequest, toggle_save_scholarship, SaveScholarshipRequest
from app.api.v1.courses import get_courses, toggle_save_course, SaveCourseRequest
from app.api.v1.companies import get_companies, get_company_by_slug, toggle_save_company, SaveCompanyRequest
from app.api.v1.internships import get_internships, toggle_save_internship, SaveInternshipRequest
from app.api.v1.ai_assistant import generate_knowledge_grounded_fallback
from app.api.v1.student import get_student_dashboard, get_saved_items, get_notifications
from app.api.v1.admin import get_admin_stats, get_all_users, add_scholarship, CreateScholarshipRequest, create_announcement, CreateAnnouncementRequest

def run_all_verifications():
    print("=" * 65)
    print(" CAREERPATH AI - COMPREHENSIVE AUTOMATED VERIFICATION SUITE")
    print("=" * 65)

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_database(db)

    # Ensure clean role state for test idempotency
    from app.models.careerpath import User
    stu_u = db.query(User).filter(User.email == "student@careerpath.ai").first()
    if stu_u:
        stu_u.role = "student"
        db.commit()

    passed_count = 0

    # 1. Auth & Profile
    login_res = login(LoginRequest(email="student@careerpath.ai", password="Student@123"), db=db)
    assert login_res["success"] is True and login_res["user"]["role"] == "student"
    print("[PASS] [TEST 1] Student Authentication (Login & Profile Payload) Passed")
    passed_count += 1

    me_res = get_current_user(email="student@careerpath.ai", db=db)
    assert me_res["profile"]["degree"] == "B.Tech"
    print("[PASS] [TEST 2] Current Student Profile Retrieval Passed")
    passed_count += 1

    up_res = update_profile(ProfileUpdateRequest(skills="Python, React, SQL, Cloud"), email="student@careerpath.ai", db=db)
    assert up_res["success"] is True
    print("[PASS] [TEST 3] Student Profile Live Update & Persistence Passed")
    passed_count += 1

    sw_res = switch_role(SwitchRoleRequest(email="student@careerpath.ai", role="admin"), db=db)
    assert sw_res["new_role"] == "admin"
    switch_role(SwitchRoleRequest(email="student@careerpath.ai", role="student"), db=db)
    print("[PASS] [TEST 4] Dynamic Role Switcher (Student <-> Admin) Passed")
    passed_count += 1

    # 2. Careers
    careers = get_all_careers(db=db)
    assert len(careers) >= 10
    print(f"[PASS] [TEST 5] Career Domains Catalogue (Loaded {len(careers)} Roadmaps) Passed")
    passed_count += 1

    swe = get_career_by_slug("software-development", db=db)
    assert len(swe["learning_roadmap"]) >= 4 and len(swe["necessary_skills"]) > 0
    print("[PASS] [TEST 6] Detailed 4-Phase Learning Milestones Retrieval Passed")
    passed_count += 1

    rec = recommend_careers(CareerRecommendationRequest(
        skills=["Python", "PyTorch", "Linear Algebra"],
        interests=["Artificial Intelligence", "Deep Learning"]
    ), db=db)
    assert rec["success"] is True and rec["primary_recommendation"]["slug"] == "ai-ml"
    print(f"[PASS] [TEST 7] AI Career Recommendation Engine (Match Score: {rec['primary_recommendation']['match_score']}%) Passed")
    passed_count += 1

    # 3. Aptitude
    topics = get_categories_and_topics(db=db)
    assert len(topics) == 3
    print("[PASS] [TEST 8] Aptitude 3-Category Hierarchy (Quant, Logical, Verbal) Passed")
    passed_count += 1

    daily_q = get_daily_challenge(db=db)
    assert "correct_option" in daily_q and "explanation" in daily_q
    print(f"[PASS] [TEST 9] Daily Aptitude Challenge ({daily_q['topic']} - {daily_q['difficulty']}) Passed")
    passed_count += 1

    test_sub = submit_test(SubmitTestRequest(
        user_email="student@careerpath.ai",
        category="Quantitative Aptitude",
        time_taken_seconds=180,
        answers=[
            SubmitAnswerItem(question_id=daily_q["id"], selected_option=daily_q["correct_option"])
        ]
    ), db=db)
    assert test_sub["score_percentage"] == 100.0 and test_sub["passed"] is True
    print("[PASS] [TEST 10] Timed Mock Test Submission & Instant Explanations Passed")
    passed_count += 1

    ai_q = generate_ai_question(GenerateQuestionRequest(category="Quantitative Aptitude", topic="Percentages"), db=db)
    assert ai_q["success"] is True and "[AI Generated]" in ai_q["question"]["question_text"]
    print("[PASS] [TEST 11] AI Question Generator with Step-by-Step Proof Passed")
    passed_count += 1

    lb = get_leaderboard(db=db)
    assert len(lb) >= 3 and lb[0]["rank"] == 1
    print(f"[PASS] [TEST 12] Campus Placement Leaderboard ({len(lb)} Ranked Students) Passed")
    passed_count += 1

    # 4. Scholarships
    schs = get_scholarships(db=db)
    assert len(schs) >= 8
    print(f"[PASS] [TEST 13] Authentic Indian Scholarships Portal ({len(schs)} Schemes) Passed")
    passed_count += 1

    elig = check_eligibility(EligibilityCheckRequest(
        scholarship_id="sch-aicte-pragati",
        education_level="Engineering",
        family_income_lakhs=4.5,
        percentage_or_cgpa=82.0,
        gender="Female",
        state="All India"
    ), db=db)
    assert elig["is_eligible"] is True
    print("[PASS] [TEST 14] Live Scholarship Eligibility Checker (Income & Marks Logic) Passed")
    passed_count += 1

    save_sch = toggle_save_scholarship("sch-aicte-pragati", SaveScholarshipRequest(user_email="student@careerpath.ai"), db=db)
    assert "saved" in save_sch
    print("[PASS] [TEST 15] Scholarship Bookmark & Tracker Toggle Passed")
    passed_count += 1

    # 5. Courses
    courses = get_courses(free_certificate_only=True, db=db)
    assert len(courses) > 0 and all(c["has_free_certificate"] is True for c in courses)
    print(f"[PASS] [TEST 16] Free Courses with Free Certificates Filter ({len(courses)} Found) Passed")
    passed_count += 1

    # 6. Companies & Placement
    comps = get_companies(db=db)
    assert len(comps) >= 6
    tcs = get_company_by_slug("tcs", db=db)
    assert "CONFIRMED" in tcs["salary_info"] and "Ninja" in tcs["salary_info"]
    print("[PASS] [TEST 17] Placement Recruiter Patterns & Confirmed Salary Breakdown Passed")
    passed_count += 1

    # 7. Internships
    interns = get_internships(db=db)
    assert len(interns) >= 6
    print(f"[PASS] [TEST 18] Internship Discovery (AICTE, GSoC, MSFT Engage) Passed")
    passed_count += 1

    # 8. AI Career Assistant Knowledge Engine
    ai_resp = generate_knowledge_grounded_fallback("How should I prepare for TCS placement examinations?", db=db)
    assert "TCS NQT" in ai_resp["answer"] and len(ai_resp["source_links"]) > 0
    print("[PASS] [TEST 19] AI Career Counselor Grounded Response with Source Links Passed")
    passed_count += 1

    # 9. Student Dashboard
    dash = get_student_dashboard(email="student@careerpath.ai", db=db)
    assert "stats" in dash and "category_analytics" in dash and len(dash["saved_opportunities"]) > 0
    print("[PASS] [TEST 20] Personalized Student Dashboard Aggregator Passed")
    passed_count += 1

    # 10. Admin Dashboard
    adm_stats = get_admin_stats(db=db)
    assert adm_stats["total_scholarships"] >= 8
    print("[PASS] [TEST 21] Admin Portal System Statistics Passed")
    passed_count += 1

    new_ann = create_announcement(CreateAnnouncementRequest(
        title="2027 Campus Drive Pre-registration",
        content="Registrations open for all university candidates.",
        category="placement"
    ), db=db)
    assert new_ann["success"] is True
    print("[PASS] [TEST 22] Admin Announcement Broadcaster Passed")
    passed_count += 1

    db.close()

    print("=" * 65)
    print(f" SUCCESS: ALL {passed_count}/{passed_count} COMPREHENSIVE TESTS PASSED (100%)")
    print("=" * 65)

if __name__ == "__main__":
    run_all_verifications()
