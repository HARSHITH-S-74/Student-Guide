"""
CareerPath AI – Career Guidance and Information Portal (Streamlit Edition)
Directly powered by the shared FastAPI/SQLAlchemy database & business logic in backend/app.
"""
from __future__ import annotations

import os
import sys
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Dict, List, Optional

import altair as alt
import httpx
import pandas as pd
import streamlit as st

# ---------------------------------------------------------------------------
# Ensure backend package is importable both locally & on Streamlit Cloud
# ---------------------------------------------------------------------------
ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.fixtures.seed_data import seed_database
from app.models.careerpath import (
    Announcement,
    AptitudeQuestion,
    CareerPath,
    Company,
    Course,
    Internship,
    SavedOpportunity,
    Scholarship,
    TestResult,
    User,
)
from app.api.v1 import (
    admin as admin_api,
    ai_assistant as ai_api,
    aptitude as aptitude_api,
    auth as auth_api,
    careers as careers_api,
    companies as companies_api,
    courses as courses_api,
    internships as internships_api,
    scholarships as scholarships_api,
    student as student_api,
)

# ---------------------------------------------------------------------------
# Page Configuration & Styling
# ---------------------------------------------------------------------------
st.set_page_config(
    page_title="CareerPath AI – Career Guidance Portal",
    page_icon="🎓",
    layout="wide",
    initial_sidebar_state="expanded",
)

CUSTOM_CSS = """
<style>
    .block-container { padding-top: 1.5rem; padding-bottom: 3rem; max-width: 1280px; }
    .hero-banner {
        background: linear-gradient(135deg, #2563EB 0%, #4F46E5 55%, #7C3AED 100%);
        color: #FFFFFF;
        padding: 2.2rem 2.4rem;
        border-radius: 18px;
        margin-bottom: 1.5rem;
        box-shadow: 0 12px 30px rgba(79, 70, 229, 0.22);
    }
    .hero-banner h1 { color: #FFFFFF !important; margin: 0 0 0.5rem 0; font-size: 2.2rem; font-weight: 800; }
    .hero-banner p { color: #E0E7FF !important; font-size: 1.05rem; margin: 0; }
    .hero-badge {
        display: inline-block;
        background: rgba(255,255,255,0.18);
        border: 1px solid rgba(255,255,255,0.3);
        padding: 0.25rem 0.75rem;
        border-radius: 999px;
        font-size: 0.78rem;
        font-weight: 600;
        margin-bottom: 0.75rem;
    }
    .cp-card {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 14px;
        padding: 1.15rem 1.25rem;
        margin-bottom: 0.9rem;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    }
    .cp-card h4 { margin: 0 0 0.35rem 0; color: #0F172A; }
    .cp-muted { color: #64748B; font-size: 0.88rem; }
    .cp-pill {
        display: inline-block;
        background: #EEF2FF;
        color: #4338CA;
        border: 1px solid #C7D2FE;
        border-radius: 999px;
        padding: 0.16rem 0.6rem;
        font-size: 0.75rem;
        font-weight: 600;
        margin: 0.15rem 0.25rem 0.15rem 0;
    }
    .cp-pill-green { background: #ECFDF5; color: #047857; border-color: #A7F3D0; }
    .cp-pill-amber { background: #FFFBEB; color: #B45309; border-color: #FDE68A; }
    .cp-pill-purple { background: #F5F3FF; color: #6D28D9; border-color: #DDD6FE; }
    div[data-testid="stMetric"] {
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 14px;
        padding: 0.9rem 1.1rem;
        box-shadow: 0 2px 6px rgba(15, 23, 42, 0.03);
    }
    section[data-testid="stSidebar"] {
        background: #FFFFFF;
        border-right: 1px solid #E2E8F0;
    }
</style>
"""
st.markdown(CUSTOM_CSS, unsafe_allow_html=True)


# ---------------------------------------------------------------------------
# Database Init & Session Helpers
# ---------------------------------------------------------------------------
@st.cache_resource
def init_db() -> bool:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    return True


@contextmanager
def get_db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


init_db()


# ---------------------------------------------------------------------------
# Session State Defaults
# ---------------------------------------------------------------------------
def ensure_state() -> None:
    defaults = {
        "user_email": "student@careerpath.ai",
        "user_role": "student",
        "user_name": "Harshith",
        "authenticated": True,
        "nav_page": "🏠 Home",
        "chat_history": [
            {
                "role": "assistant",
                "content": (
                    "Hello! I'm **CareerPath AI**, your Indian career, placement, scholarship, "
                    "and certification mentor. Ask me anything about roadmaps, TCS NQT, "
                    "free certificates, or engineering scholarships."
                ),
                "source": "CareerPath AI Grounded Intelligence",
                "source_links": [],
            }
        ],
        "gemini_api_key": os.getenv("GEMINI_API_KEY", ""),
        "active_quiz": None,
        "quiz_start_time": None,
        "quiz_result": None,
        "daily_checked": False,
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


ensure_state()


def get_saved_ids(email: str, item_type: str) -> set[str]:
    with get_db_session() as db:
        items = student_api.get_saved_items(email=email, db=db)
        return {it["item_id"] for it in items if it["item_type"] == item_type}


def render_pills(items: List[str], variant: str = "") -> str:
    cls = f"cp-pill {variant}".strip()
    return " ".join(f'<span class="{cls}">{item}</span>' for item in items if item)


def call_ai_counselor(message: str, history: List[Dict], api_key: str) -> Dict:
    key = (api_key or settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")).strip()
    if key:
        try:
            contents = []
            for h in history[-6:]:
                role = "user" if h.get("role") == "user" else "model"
                contents.append({"role": role, "parts": [{"text": h.get("content", "")}]})
            contents.append({"role": "user", "parts": [{"text": message}]})
            payload = {
                "system_instruction": {"parts": [{"text": ai_api.SYSTEM_INSTRUCTION}]},
                "contents": contents,
                "generationConfig": {"temperature": 0.4, "maxOutputTokens": 1024},
            }
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={key}"
            res = httpx.post(url, json=payload, timeout=12.0)
            if res.status_code == 200:
                data = res.json()
                candidates = data.get("candidates", [])
                if candidates and "content" in candidates[0]:
                    parts = candidates[0]["content"].get("parts", [])
                    text = "".join(p.get("text", "") for p in parts)
                    return {
                        "response": text,
                        "source": "Gemini 1.5 Flash (Live AI)",
                        "source_links": [
                            {"title": "National Scholarship Portal", "url": "https://scholarships.gov.in"},
                            {"title": "AICTE Official", "url": "https://www.aicte-india.org"},
                            {"title": "SWAYAM", "url": "https://swayam.gov.in"},
                        ],
                    }
        except Exception:
            pass

    with get_db_session() as db:
        fb = ai_api.generate_knowledge_grounded_fallback(message, db)
    return {
        "response": fb["answer"],
        "source": "CareerPath AI Grounded Intelligence (Verified Indian Career Engine)",
        "source_links": fb.get("source_links", []),
    }


def sync_current_user() -> Dict:
    with get_db_session() as db:
        data = auth_api.get_current_user(email=st.session_state["user_email"], db=db)
        st.session_state["user_name"] = data["user"]["full_name"]
        st.session_state["user_role"] = data["user"]["role"]
        return data


# ---------------------------------------------------------------------------
# Sidebar Navigation
# ---------------------------------------------------------------------------
NAV_PAGES = [
    "🏠 Home",
    "📊 Student Dashboard",
    "🧭 Career Guidance",
    "📝 Aptitude Prep",
    "🎓 Scholarships",
    "📚 Free Courses",
    "🏢 Placement Guides",
    "💼 Internships",
    "🤖 AI Career Assistant",
    "👤 Profile & Auth",
    "🛡️ Admin Dashboard",
]

with st.sidebar:
    st.markdown(
        """
        <div style="padding: 0.4rem 0 0.8rem 0;">
            <h2 style="margin:0; background: linear-gradient(90deg, #2563EB, #7C3AED);
                       -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
                🎓 CareerPath AI
            </h2>
            <p style="margin:0.15rem 0 0 0; color:#64748B; font-size:0.82rem;">
                Career Guidance & Info Portal
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    page = st.radio(
        "Navigation",
        NAV_PAGES,
        index=NAV_PAGES.index(st.session_state["nav_page"]) if st.session_state["nav_page"] in NAV_PAGES else 0,
        label_visibility="collapsed",
    )
    st.session_state["nav_page"] = page

    st.divider()

    # Active User & 1-Click Role Switcher
    user_info = sync_current_user()
    role_label = "Administrator" if st.session_state["user_role"] == "admin" else "Student"
    st.markdown(f"**{user_info['user']['full_name']}**")
    st.caption(f"{user_info['user']['email']} • `{role_label}`")

    next_role = "student" if st.session_state["user_role"] == "admin" else "admin"
    if st.button(f"Switch to {next_role.capitalize()}", width="stretch"):
        with get_db_session() as db:
            auth_api.switch_role(
                auth_api.SwitchRoleRequest(email=st.session_state["user_email"], role=next_role),
                db=db,
            )
        st.session_state["user_role"] = next_role
        st.toast(f"Switched role to {next_role.capitalize()}!")
        st.rerun()

    st.divider()
    with st.expander("⚙️ Gemini API Key (Optional)"):
        key_val = st.text_input(
            "Google Gemini API Key",
            value=st.session_state["gemini_api_key"],
            type="password",
            placeholder="AIzaSy...",
            help="Optional. Without a key, the built-in grounded Indian career engine answers.",
        )
        st.session_state["gemini_api_key"] = key_val


# ---------------------------------------------------------------------------
# PAGE 1: HOME
# ---------------------------------------------------------------------------
def render_home() -> None:
    st.markdown(
        """
        <div class="hero-banner">
            <span class="hero-badge">✨ AI-Powered Career Hub for Indian Students</span>
            <h1>Your Career Journey Starts Here</h1>
            <p>
                Explore 10 verified career roadmaps, practice campus placement aptitude tests,
                discover authentic Indian scholarships (NSP, AICTE, Reliance, Tata), free certified
                courses, company hiring guides, and internships — all in one centralized portal.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    with get_db_session() as db:
        stats = admin_api.get_admin_stats(db=db)
        careers = careers_api.get_all_careers(db=db)
        scholarships = scholarships_api.get_scholarships(db=db)
        courses = courses_api.get_courses(free_certificate_only=True, db=db)
        internships = internships_api.get_internships(db=db)
        companies = companies_api.get_companies(db=db)
        announcements = admin_api.get_announcements(db=db)
        daily_q = aptitude_api.get_daily_challenge(db=db)

    # Stats Row
    c1, c2, c3, c4, c5 = st.columns(5)
    c1.metric("Career Roadmaps", len(careers))
    c2.metric("Verified Scholarships", stats["total_scholarships"])
    c3.metric("Courses Listed", stats["total_courses"])
    c4.metric("Active Internships", stats["total_internships"])
    c5.metric("Aptitude Questions", stats["total_questions"])

    st.write("")

    # Universal Search Bar
    q = st.text_input(
        "🔍 Universal Search",
        placeholder="Search courses, scholarships, internships, careers, or companies (e.g. TCS, Python, AICTE)...",
    )
    if q.strip():
        ql = q.strip().lower()
        st.subheader(f"Search Results for “{q.strip()}”")
        hits = 0
        matched_c = [c for c in careers if ql in c["title"].lower() or ql in c["description"].lower()]
        matched_s = [s for s in scholarships if ql in s["name"].lower() or ql in s["organization"].lower()]
        matched_crs = [c for c in courses if ql in c["title"].lower() or ql in c["platform"].lower() or ql in c["skills_covered"].lower()]
        matched_i = [i for i in internships if ql in i["title"].lower() or ql in i["company"].lower() or ql in i["domain"].lower()]
        matched_co = [co for co in companies if ql in co["name"].lower() or ql in co["overview"].lower()]

        for label, items, key_name in [
            ("Career Roadmaps", matched_c, "title"),
            ("Scholarships", matched_s, "name"),
            ("Free Certified Courses", matched_crs, "title"),
            ("Internships", matched_i, "title"),
            ("Placement Companies", matched_co, "name"),
        ]:
            if items:
                hits += len(items)
                st.markdown(f"**{label} ({len(items)})**")
                for item in items:
                    st.write(f"- {item[key_name]}")
        if hits == 0:
            st.info("No exact matches found. Try searching for `TCS`, `Python`, `AICTE`, `AI`, or `Reliance`.")
        st.divider()

    # Main 2-column content: Quick Modules + Daily Challenge
    left, right = st.columns([1.45, 1])

    with left:
        st.subheader("🚀 Quick Launch Modules")
        m1, m2, m3 = st.columns(3)
        with m1:
            if st.button("🧭 Explore 10 Careers", width="stretch"):
                st.session_state["nav_page"] = "🧭 Career Guidance"
                st.rerun()
            if st.button("📚 Free Certificates", width="stretch"):
                st.session_state["nav_page"] = "📚 Free Courses"
                st.rerun()
        with m2:
            if st.button("📝 Take Mock Test", width="stretch"):
                st.session_state["nav_page"] = "📝 Aptitude Prep"
                st.rerun()
            if st.button("🏢 Placement Guides", width="stretch"):
                st.session_state["nav_page"] = "🏢 Placement Guides"
                st.rerun()
        with m3:
            if st.button("🎓 Check Scholarships", width="stretch"):
                st.session_state["nav_page"] = "🎓 Scholarships"
                st.rerun()
            if st.button("🤖 Ask AI Counselor", width="stretch"):
                st.session_state["nav_page"] = "🤖 AI Career Assistant"
                st.rerun()

        st.write("")
        st.subheader("📢 Latest Career & Portal Updates")
        if announcements:
            for ann in announcements[:4]:
                st.markdown(
                    f"""
                    <div class="cp-card">
                        <span class="cp-pill cp-pill-purple">{ann['category'].upper()}</span>
                        <span class="cp-muted" style="float:right;">{ann['created_at']}</span>
                        <h4>{ann['title']}</h4>
                        <p class="cp-muted" style="margin:0;">{ann['content']}</p>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )
        else:
            st.info("No announcements yet.")

    with right:
        st.subheader("⚡ Daily Aptitude Challenge")
        st.markdown(
            f"""
            <div class="cp-card">
                <span class="cp-pill">{daily_q['category']}</span>
                <span class="cp-pill cp-pill-amber">{daily_q['difficulty']}</span>
                <h4 style="margin-top:0.5rem;">{daily_q['topic']}</h4>
                <p style="margin:0.4rem 0 0 0;">{daily_q['question_text']}</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
        opts = {
            "A": daily_q["option_a"],
            "B": daily_q["option_b"],
            "C": daily_q["option_c"],
            "D": daily_q["option_d"],
        }
        choice = st.radio(
            "Select your answer:",
            options=list(opts.keys()),
            format_func=lambda k: f"{k}) {opts[k]}",
            key="home_daily_q_choice",
        )
        if st.button("Check Answer", type="primary", width="stretch"):
            if choice == daily_q["correct_option"]:
                st.success(f"Correct! **{choice}) {opts[choice]}**")
            else:
                st.error(f"Not quite. Correct answer is **{daily_q['correct_option']}) {opts[daily_q['correct_option']]}**")
            st.info(f"**Explanation:** {daily_q['explanation']}")

    st.divider()
    st.subheader("🌟 Featured Opportunities")
    fc1, fc2, fc3 = st.columns(3)
    with fc1:
        st.markdown("**Top Scholarships**")
        for s in scholarships[:3]:
            st.markdown(f"- **[{s['name']}]({s['source_url']})** — {s['scholarship_amount']} *(Due: {s['deadline']})*")
    with fc2:
        st.markdown("**Free Certified Courses**")
        for c in courses[:3]:
            st.markdown(f"- **[{c['title']}]({c['enrollment_url']})** — {c['platform']} *({c['duration']})*")
    with fc3:
        st.markdown("**Latest Internships**")
        for i in internships[:3]:
            st.markdown(f"- **[{i['title']}]({i['application_url']})** — {i['company']} *({i['stipend']})*")


# ---------------------------------------------------------------------------
# PAGE 2: STUDENT DASHBOARD
# ---------------------------------------------------------------------------
def render_dashboard() -> None:
    with get_db_session() as db:
        dash = student_api.get_student_dashboard(email=st.session_state["user_email"], db=db)

    stu = dash["student"]
    stats = dash["stats"]

    st.markdown(
        f"""
        <div class="hero-banner">
            <span class="hero-badge">🔥 {stu['streak_days']}-day preparation streak</span>
            <h1>Welcome back, {stu['full_name']}!</h1>
            <p>{stu['degree']} • {stu['specialization']} • {stu['college_name']} • Class of {stu['graduation_year']} (CGPA: {stu['cgpa']})</p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    k1, k2, k3, k4, k5 = st.columns(5)
    k1.metric("Profile Readiness", f"{stu['profile_completion_pct']}%")
    k2.metric("Mock Tests Taken", stats["total_tests_taken"])
    k3.metric("Average Score", f"{stats['average_score']}%")
    k4.metric("Highest Score", f"{stats['highest_score']}%")
    k5.metric("Saved Items", stats["saved_opportunities_count"])

    st.progress(stu["profile_completion_pct"] / 100.0, text=f"Profile Completion: {stu['profile_completion_pct']}%")

    col_l, col_r = st.columns([1.2, 1])
    with col_l:
        st.subheader("📈 Category Accuracy Breakdown")
        cat_df = pd.DataFrame(dash["category_analytics"])
        chart = (
            alt.Chart(cat_df)
            .mark_bar(cornerRadiusTopLeft=8, cornerRadiusTopRight=8)
            .encode(
                x=alt.X("category:N", title="Category", axis=alt.Axis(labelAngle=0)),
                y=alt.Y("accuracy:Q", title="Accuracy (%)", scale=alt.Scale(domain=[0, 100])),
                color=alt.Color(
                    "category:N",
                    scale=alt.Scale(range=["#2563EB", "#4F46E5", "#7C3AED"]),
                    legend=None,
                ),
                tooltip=["category", "accuracy", "tests_completed", "status"],
            )
            .properties(height=280)
        )
        st.altair_chart(chart, width="stretch")

        st.subheader("🎯 Recommended Career Tracks")
        for rec in dash["recommended_careers"]:
            st.markdown(
                f"""
                <div class="cp-card">
                    <span class="cp-pill cp-pill-green">{rec['match_score']}% Match</span>
                    <h4 style="margin-top:0.35rem;">{rec['title']}</h4>
                    <p class="cp-muted" style="margin:0;">Estimated Salary: {rec['salary_range']}</p>
                </div>
                """,
                unsafe_allow_html=True,
            )

    with col_r:
        st.subheader("🔖 Saved Opportunities Tracker")
        saved = dash["saved_opportunities"]
        if saved:
            for item in saved:
                c_txt, c_btn = st.columns([4, 1])
                with c_txt:
                    st.markdown(
                        f"**{item['title']}**  \n"
                        f"<span class='cp-pill'>{item['item_type'].title()}</span> "
                        f"<span class='cp-muted'>{item['subtitle']} • Due: {item['deadline']}</span>",
                        unsafe_allow_html=True,
                    )
                with c_btn:
                    if st.button("🗑️", key=f"del_saved_{item['id']}", help="Remove saved item"):
                        with get_db_session() as db:
                            student_api.delete_saved_item(item_id=item["id"], email=stu["email"], db=db)
                        st.rerun()
        else:
            st.info("Bookmark scholarships, courses, internships, or companies to track them here.")

        st.subheader("🔔 Personalized Notifications")
        for n in dash["notifications"]:
            st.markdown(
                f"""
                <div class="cp-card">
                    <span class="cp-pill cp-pill-amber">{n['type'].upper()}</span>
                    <span class="cp-muted" style="float:right;">{n['time_ago']}</span>
                    <h4 style="margin-top:0.3rem;">{n['title']}</h4>
                    <p class="cp-muted" style="margin:0;">{n['message']}</p>
                </div>
                """,
                unsafe_allow_html=True,
            )


# ---------------------------------------------------------------------------
# PAGE 3: CAREER GUIDANCE
# ---------------------------------------------------------------------------
def render_careers() -> None:
    st.title("🧭 Career Guidance & Learning Roadmaps")
    st.caption("10 curated Indian & global career tracks with 4-phase roadmaps, skills, certifications, and AI recommendations.")

    tab_explore, tab_ai = st.tabs(["🗺️ Explore All Career Paths", "✨ AI Career Recommender"])

    with tab_explore:
        with get_db_session() as db:
            all_careers = careers_api.get_all_careers(db=db)

        categories = ["All"] + sorted({c["category"] for c in all_careers})
        sel_cat = st.selectbox("Filter by Category", categories)
        filtered = all_careers if sel_cat == "All" else [c for c in all_careers if c["category"] == sel_cat]

        for c in filtered:
            with st.expander(f"**{c['title']}**  •  {c['category']}  •  {c['salary_range']}", expanded=False):
                st.write(c["description"])
                col1, col2 = st.columns(2)
                with col1:
                    st.markdown("**Required Qualifications**")
                    st.write(c["required_qualifications"])
                    st.markdown("**Necessary Technical Skills**")
                    st.markdown(render_pills(c["necessary_skills"]), unsafe_allow_html=True)
                    st.markdown("**Expected Job Roles**")
                    st.markdown(render_pills(c["expected_job_roles"], "cp-pill-purple"), unsafe_allow_html=True)
                with col2:
                    st.markdown("**Recommended Courses**")
                    for course in c["recommended_courses"]:
                        st.write(f"- {course}")
                    st.markdown("**Relevant Certifications**")
                    st.markdown(render_pills(c["relevant_certifications"], "cp-pill-green"), unsafe_allow_html=True)
                    st.markdown("**Career Growth**")
                    st.write(c["career_growth"])

                st.markdown("**🛣️ 4-Phase Learning Roadmap**")
                phases = c.get("learning_roadmap", [])
                if phases:
                    pcols = st.columns(min(4, len(phases)))
                    for idx, phase in enumerate(phases):
                        with pcols[idx % len(pcols)]:
                            st.markdown(
                                f"""
                                <div class="cp-card" style="min-height:145px;">
                                    <span class="cp-pill">{phase.get('duration', '')}</span>
                                    <h4 style="margin-top:0.35rem; font-size:0.95rem;">{phase.get('phase', '')}</h4>
                                    <p class="cp-muted" style="margin:0; font-size:0.82rem;">{phase.get('focus', '')}</p>
                                </div>
                                """,
                                unsafe_allow_html=True,
                            )

    with tab_ai:
        st.subheader("Get Personalized AI Career Recommendations")
        profile = sync_current_user().get("profile") or {}
        with st.form("career_rec_form"):
            skills_in = st.text_input("Your Current Skills (comma-separated)", value=profile.get("skills", "Python, Java, SQL, React"))
            interests_in = st.text_input("Your Career Interests (comma-separated)", value=profile.get("career_interests", "Software Development, AI/ML"))
            col_a, col_b = st.columns(2)
            degree_in = col_a.text_input("Degree", value=profile.get("degree", "B.Tech"))
            spec_in = col_b.text_input("Specialization", value=profile.get("specialization", "Computer Science"))
            submitted = st.form_submit_button("Analyze My Best Career Matches", type="primary")

        if submitted:
            with get_db_session() as db:
                rec = careers_api.recommend_careers(
                    careers_api.CareerRecommendationRequest(
                        skills=[s.strip() for s in skills_in.split(",") if s.strip()],
                        interests=[i.strip() for i in interests_in.split(",") if i.strip()],
                        degree=degree_in,
                        specialization=spec_in,
                    ),
                    db=db,
                )
            top = rec["primary_recommendation"]
            if top:
                st.success(f"🏆 **Top Match: {top['title']}** ({top['match_score']}% Fit) — {top['fit_reason']}")
            for r in rec["recommendations"][:5]:
                st.markdown(
                    f"""
                    <div class="cp-card">
                        <span class="cp-pill cp-pill-green">{r['match_score']}% Match</span>
                        <span class="cp-pill">{r['category']}</span>
                        <h4 style="margin-top:0.3rem;">{r['title']}</h4>
                        <p class="cp-muted" style="margin:0.2rem 0;">{r['fit_reason']}</p>
                        <p style="margin:0.2rem 0; font-size:0.84rem;">
                            <strong>Matched:</strong> {', '.join(r['matched_skills']) or 'Foundational skills'} &nbsp;|&nbsp;
                            <strong>Next to Learn:</strong> {', '.join(r['missing_skills']) or 'Advanced specialization'}
                        </p>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )


# ---------------------------------------------------------------------------
# PAGE 4: APTITUDE TEST PREPARATION
# ---------------------------------------------------------------------------
def render_aptitude() -> None:
    st.title("📝 Aptitude Test Preparation Hub")
    st.caption("Practice Quantitative Aptitude, Logical Reasoning, and Verbal Ability with instant explanations, history & leaderboard.")

    tab_mock, tab_gen, tab_hist, tab_lb = st.tabs([
        "⏱️ Mock Exam Simulator",
        "✨ AI Question Generator",
        "📊 Test History",
        "🏆 Leaderboard",
    ])

    with get_db_session() as db:
        topics_tree = aptitude_api.get_categories_and_topics(db=db)

    with tab_mock:
        c1, c2, c3, c4 = st.columns(4)
        cat_options = ["All"] + [t["category"] for t in topics_tree]
        sel_cat = c1.selectbox("Category", cat_options)
        if sel_cat == "All":
            topic_options = ["All"] + sorted({tp["name"] for t in topics_tree for tp in t["topics"]})
        else:
            matched_t = next((t for t in topics_tree if t["category"] == sel_cat), {"topics": []})
            topic_options = ["All"] + [tp["name"] for tp in matched_t["topics"]]
        sel_topic = c2.selectbox("Topic", topic_options)
        sel_diff = c3.selectbox("Difficulty", ["All", "Easy", "Medium", "Hard"])
        sel_limit = c4.selectbox("Questions", [5, 10, 15], index=0)

        if st.button("🚀 Start New Mock Test", type="primary"):
            with get_db_session() as db:
                qs = aptitude_api.get_questions(
                    category=sel_cat,
                    topic=sel_topic,
                    difficulty=sel_diff,
                    limit=sel_limit,
                    db=db,
                )
            if not qs:
                st.warning("No questions match that exact filter. Try setting Topic or Difficulty to 'All'.")
            else:
                st.session_state["active_quiz"] = {
                    "category": sel_cat,
                    "topic": sel_topic,
                    "difficulty": sel_diff,
                    "questions": qs,
                }
                st.session_state["quiz_start_time"] = time.time()
                st.session_state["quiz_result"] = None
                st.rerun()

        quiz = st.session_state.get("active_quiz")
        if quiz and not st.session_state.get("quiz_result"):
            st.divider()
            elapsed = int(time.time() - (st.session_state["quiz_start_time"] or time.time()))
            st.info(
                f"Active Test: **{quiz['category']}** • **{quiz['topic']}** • "
                f"**{len(quiz['questions'])} Questions** • Elapsed: **{elapsed}s**"
            )
            with st.form("mock_test_form"):
                selections = {}
                for idx, q in enumerate(quiz["questions"], start=1):
                    st.markdown(f"**Q{idx}. [{q['topic']} • {q['difficulty']}]** {q['question_text']}")
                    opts = {"A": q["option_a"], "B": q["option_b"], "C": q["option_c"], "D": q["option_d"]}
                    selections[q["id"]] = st.radio(
                        f"Answer for Q{idx}",
                        options=list(opts.keys()),
                        format_func=lambda k, o=opts: f"{k}) {o[k]}",
                        key=f"quiz_q_{q['id']}",
                        label_visibility="collapsed",
                    )
                    st.write("")
                submit_btn = st.form_submit_button("✅ Submit & Grade Test", type="primary")

            if submit_btn:
                time_taken = max(1, int(time.time() - (st.session_state["quiz_start_time"] or time.time())))
                answers = [
                    aptitude_api.SubmitAnswerItem(question_id=qid, selected_option=opt)
                    for qid, opt in selections.items()
                ]
                with get_db_session() as db:
                    res = aptitude_api.submit_test(
                        aptitude_api.SubmitTestRequest(
                            user_email=st.session_state["user_email"],
                            category=quiz["category"] if quiz["category"] != "All" else "Comprehensive Mock",
                            topic=quiz["topic"],
                            difficulty=quiz["difficulty"],
                            time_taken_seconds=time_taken,
                            answers=answers,
                        ),
                        db=db,
                    )
                st.session_state["quiz_result"] = res
                st.rerun()

        result = st.session_state.get("quiz_result")
        if result:
            st.divider()
            r1, r2, r3, r4 = st.columns(4)
            r1.metric("Score", f"{result['score_percentage']}%")
            r2.metric("Correct", f"{result['correct_answers']} / {result['total_questions']}")
            r3.metric("Time Taken", f"{result['time_taken_seconds']}s")
            r4.metric("Status", "PASS ✅" if result["passed"] else "Keep Practicing")

            st.subheader("Detailed Step-by-Step Explanations")
            for idx, d in enumerate(result["results_detail"], start=1):
                icon = "✅" if d["is_correct"] else "❌"
                with st.expander(f"{icon} Q{idx}: {d['question_text'][:90]}...", expanded=not d["is_correct"]):
                    st.write(d["question_text"])
                    st.write(f"- Your Answer: **{d['selected_option']}) {d['options'].get(d['selected_option'], '')}**")
                    st.write(f"- Correct Answer: **{d['correct_option']}) {d['options'].get(d['correct_option'], '')}**")
                    st.info(f"**Explanation:** {d['explanation']}")

    with tab_gen:
        st.subheader("Generate a New Practice Question")
        with st.form("ai_q_gen"):
            g_cat = st.selectbox("Category", ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"])
            g_topic = st.text_input("Topic", value="Percentages")
            g_diff = st.selectbox("Difficulty", ["Easy", "Medium", "Hard"], index=1)
            gen_submit = st.form_submit_button("✨ Generate & Save to Question Bank", type="primary")
        if gen_submit:
            with get_db_session() as db:
                gen = aptitude_api.generate_ai_question(
                    aptitude_api.GenerateQuestionRequest(category=g_cat, topic=g_topic, difficulty=g_diff),
                    db=db,
                )
            gq = gen["question"]
            st.success(gen["message"])
            st.markdown(
                f"""
                <div class="cp-card">
                    <span class="cp-pill">{gq['category']}</span>
                    <span class="cp-pill cp-pill-amber">{gq['difficulty']}</span>
                    <h4 style="margin-top:0.4rem;">{gq['question_text']}</h4>
                    <p style="margin:0.3rem 0;">A) {gq['option_a']} &nbsp;|&nbsp; B) {gq['option_b']} &nbsp;|&nbsp; C) {gq['option_c']} &nbsp;|&nbsp; D) {gq['option_d']}</p>
                    <p class="cp-muted"><strong>Answer:</strong> {gq['correct_option']} — {gq['explanation']}</p>
                </div>
                """,
                unsafe_allow_html=True,
            )

    with tab_hist:
        st.subheader("Your Recent Test History")
        with get_db_session() as db:
            hist = aptitude_api.get_test_history(email=st.session_state["user_email"], db=db)
        if hist:
            df = pd.DataFrame(hist)
            st.dataframe(df, width="stretch", hide_index=True)
            if len(df) >= 2:
                trend = alt.Chart(df.sort_values("taken_at")).mark_line(point=True, color="#4F46E5").encode(
                    x=alt.X("taken_at:N", title="Date"),
                    y=alt.Y("score_percentage:Q", title="Score (%)", scale=alt.Scale(domain=[0, 100])),
                    tooltip=["category", "topic", "score_percentage", "taken_at"],
                ).properties(height=250)
                st.altair_chart(trend, width="stretch")
        else:
            st.info("No tests completed yet. Take a mock test to track your progress!")

    with tab_lb:
        st.subheader("Campus Placement Leaderboard")
        with get_db_session() as db:
            lb = aptitude_api.get_leaderboard(db=db)
        st.dataframe(pd.DataFrame(lb), width="stretch", hide_index=True)


# ---------------------------------------------------------------------------
# PAGE 5: SCHOLARSHIPS
# ---------------------------------------------------------------------------
def render_scholarships() -> None:
    st.title("🎓 Authentic Scholarship Alerts & Eligibility Checker")
    st.caption("Verified Indian government and foundation scholarships sourced from NSP, AICTE, Reliance, Tata Trusts, and Kotak.")

    tab_browse, tab_elig = st.tabs(["🔎 Browse & Bookmark", "✅ Live Eligibility Checker"])

    with get_db_session() as db:
        all_sch = scholarships_api.get_scholarships(db=db)

    with tab_browse:
        c1, c2, c3, c4 = st.columns([2, 1, 1, 1])
        s_query = c1.text_input("Search scholarships", placeholder="e.g. Pragati, NSP, Reliance...")
        s_cat = c2.selectbox("Category", ["All", "Government", "Private", "Merit-based", "Need-based"])
        s_edu = c3.selectbox("Education Level", ["All", "Undergraduate", "Engineering", "Postgraduate"])
        s_state = c4.text_input("State Filter", value="All")

        with get_db_session() as db:
            filtered = scholarships_api.get_scholarships(
                search=s_query or None,
                education_level=s_edu,
                category=s_cat,
                state=s_state,
                db=db,
            )

        saved_ids = get_saved_ids(st.session_state["user_email"], "scholarship")
        st.caption(f"Showing {len(filtered)} verified scholarships")

        for sc in filtered:
            is_saved = sc["id"] in saved_ids
            with st.container(border=True):
                top_l, top_r = st.columns([4, 1])
                with top_l:
                    st.markdown(f"### {sc['name']}")
                    st.markdown(
                        render_pills([sc["category"], sc["education_level"], sc["state"], sc["verified_status"]], "cp-pill-green"),
                        unsafe_allow_html=True,
                    )
                    st.write(f"**Organization:** {sc['organization']}  |  **Amount:** {sc['scholarship_amount']}")
                    st.write(f"**Opening:** {sc['opening_date']}  |  **Deadline:** {sc['deadline']}  |  **Last Verified:** {sc['verified_date']}")
                    st.write(f"**Eligibility:** {sc['eligibility_criteria']}")
                    st.write(f"**Required Documents:** {sc['required_documents']}")
                    st.markdown(f"🔗 Official Source: [{sc['source_name']}]({sc['source_url']})")
                with top_r:
                    lbl = "🔖 Saved" if is_saved else "Save"
                    if st.button(lbl, key=f"save_sch_{sc['id']}", width="stretch"):
                        with get_db_session() as db:
                            scholarships_api.toggle_save_scholarship(
                                id=sc["id"],
                                req=scholarships_api.SaveScholarshipRequest(user_email=st.session_state["user_email"]),
                                db=db,
                            )
                        st.rerun()

    with tab_elig:
        st.subheader("Check Your Eligibility in Real Time")
        if not all_sch:
            st.info("No scholarships available.")
            return
        sch_map = {s["name"]: s["id"] for s in all_sch}
        with st.form("elig_form"):
            sel_name = st.selectbox("Select Scholarship", list(sch_map.keys()))
            e1, e2 = st.columns(2)
            e_edu = e1.selectbox("Education Level", ["Undergraduate", "Engineering", "Postgraduate"])
            e_gender = e2.selectbox("Gender", ["Female", "Male", "Other"])
            e3, e4, e5 = st.columns(3)
            e_income = e3.number_input("Family Annual Income (₹ Lakhs)", min_value=0.0, max_value=50.0, value=3.5, step=0.5)
            e_marks = e4.number_input("Marks (%) or CGPA", min_value=0.0, max_value=100.0, value=82.0, step=0.5)
            e_state = e5.text_input("Domicile State", value="Karnataka")
            check_btn = st.form_submit_button("Check Eligibility", type="primary")

        if check_btn:
            with get_db_session() as db:
                res = scholarships_api.check_eligibility(
                    scholarships_api.EligibilityCheckRequest(
                        scholarship_id=sch_map[sel_name],
                        education_level=e_edu,
                        family_income_lakhs=e_income,
                        percentage_or_cgpa=e_marks,
                        gender=e_gender,
                        state=e_state,
                    ),
                    db=db,
                )
            if res["is_eligible"]:
                st.success(f"🎉 Eligible for **{res['scholarship_name']}**! {res['recommendation']}")
            else:
                st.warning(f"⚠️ Not fully eligible for **{res['scholarship_name']}**. {res['recommendation']}")
            for chk in res["checks"]:
                mark = "✅" if chk["passed"] else "❌"
                st.write(f"{mark} **{chk['criterion']}**: Required *{chk['required']}* • Yours: *{chk['applicant']}*")


# ---------------------------------------------------------------------------
# PAGE 6: COURSES & CERTIFICATIONS
# ---------------------------------------------------------------------------
def render_courses() -> None:
    st.title("📚 Course & Certification Explorer")
    st.caption("Prioritizing free, verified courses with certificates from SWAYAM, NPTEL, Harvard CS50, Microsoft Learn, Cisco & Infosys Springboard.")

    c1, c2, c3, c4 = st.columns([2, 1, 1, 1])
    q = c1.text_input("Search courses or skills", placeholder="Python, Cloud, AI, CS50...")
    cat = c2.selectbox("Category", ["All", "Programming", "Artificial Intelligence", "Machine Learning", "Data Science", "Web Development", "Cybersecurity", "Cloud Computing", "Communication Skills", "Aptitude"])
    plat = c3.selectbox("Platform", ["All", "SWAYAM", "NPTEL", "Harvard CS50", "Microsoft Learn", "Cisco Networking Academy", "Infosys Springboard"])
    lvl = c4.selectbox("Level", ["All", "Beginner", "Intermediate", "Advanced"])
    free_cert = st.checkbox("Free Certificate Only", value=True)

    with get_db_session() as db:
        courses = courses_api.get_courses(
            search=q or None,
            category=cat,
            platform=plat,
            level=lvl,
            free_certificate_only=free_cert,
            db=db,
        )
    saved_ids = get_saved_ids(st.session_state["user_email"], "course")
    st.caption(f"Showing {len(courses)} courses")

    for crs in courses:
        is_saved = crs["id"] in saved_ids
        with st.container(border=True):
            l, r = st.columns([4, 1])
            with l:
                st.markdown(f"### {crs['title']}")
                badges = [crs["platform"], crs["category"], crs["level"], crs["duration"]]
                if crs["has_free_certificate"]:
                    badges.append("Free Certificate")
                st.markdown(render_pills(badges, "cp-pill-green" if crs["has_free_certificate"] else ""), unsafe_allow_html=True)
                st.write(f"**Skills Covered:** {crs['skills_covered']}  |  **Rating:** ⭐ {crs['rating']} ({crs['enrolled_count']})")
                st.markdown(f"🔗 [Enroll on {crs['platform']}]({crs['enrollment_url']})")
            with r:
                if st.button("🔖 Saved" if is_saved else "Save", key=f"save_crs_{crs['id']}", width="stretch"):
                    with get_db_session() as db:
                        courses_api.toggle_save_course(
                            id=crs["id"],
                            req=courses_api.SaveCourseRequest(user_email=st.session_state["user_email"]),
                            db=db,
                        )
                    st.rerun()


# ---------------------------------------------------------------------------
# PAGE 7: PLACEMENT & COMPANY GUIDES
# ---------------------------------------------------------------------------
def render_companies() -> None:
    st.title("🏢 Placement & Company Information")
    st.caption("Hiring patterns, selection stages, test syllabi, and salary breakdowns distinguishing confirmed figures from estimates.")

    q = st.text_input("Search companies or roles", placeholder="TCS, Infosys, Amazon, Google, SDE...")
    with get_db_session() as db:
        companies = companies_api.get_companies(search=q or None, db=db)
    saved_ids = get_saved_ids(st.session_state["user_email"], "company")

    for comp in companies:
        is_saved = comp["id"] in saved_ids
        with st.expander(f"**{comp['name']}**  •  {comp['current_hiring']}", expanded=False):
            c1, c2 = st.columns([4, 1])
            with c1:
                st.write(comp["overview"])
                st.markdown("**Job Roles**")
                st.markdown(render_pills(comp["job_roles"]), unsafe_allow_html=True)
                st.markdown("**Required Skills**")
                st.markdown(render_pills(comp["required_skills"], "cp-pill-purple"), unsafe_allow_html=True)
                st.write(f"**Eligibility:** {comp['eligibility']}")
                st.write(f"**Salary Info (Confirmed vs Estimated):** {comp['salary_info']}")
                st.write(f"**Interview Prep Tips:** {comp['interview_prep_tips']}")

                st.markdown("**Selection Process**")
                for step in comp["selection_process"]:
                    st.write(f"- {step}")

                tp = comp["test_pattern"]
                if isinstance(tp, dict):
                    st.markdown(f"**Test Pattern:** {tp.get('mode', '')} ({tp.get('total_duration_minutes', '')} mins)")
                    if tp.get("sections"):
                        st.dataframe(pd.DataFrame(tp["sections"]), width="stretch", hide_index=True)
                else:
                    st.write(f"**Test Pattern:** {tp}")

                st.markdown(f"🔗 [Official Career Portal]({comp['official_career_url']})")
            with c2:
                if st.button("🔖 Tracked" if is_saved else "Track", key=f"save_co_{comp['slug']}", width="stretch"):
                    with get_db_session() as db:
                        companies_api.toggle_save_company(
                            slug=comp["slug"],
                            req=companies_api.SaveCompanyRequest(user_email=st.session_state["user_email"]),
                            db=db,
                        )
                    st.rerun()


# ---------------------------------------------------------------------------
# PAGE 8: INTERNSHIPS
# ---------------------------------------------------------------------------
def render_internships() -> None:
    st.title("💼 Internship Finder")
    st.caption("Curated Indian and global internships with domain, work mode, and paid/unpaid filters.")

    c1, c2, c3, c4 = st.columns([2, 1, 1, 1])
    q = c1.text_input("Search internships", placeholder="GSoC, Swiggy, AI, Web...")
    domain = c2.selectbox("Domain", ["All", "Software", "AI", "Data", "Cloud", "Web", "Research", "Cybersecurity"])
    loc = c3.selectbox("Work Mode", ["All", "Remote", "On-site", "Hybrid"])
    paid_filter = c4.selectbox("Compensation", ["All", "Paid", "Unpaid"])

    is_paid = True if paid_filter == "Paid" else (False if paid_filter == "Unpaid" else None)
    with get_db_session() as db:
        items = internships_api.get_internships(
            search=q or None,
            domain=domain,
            location_type=loc,
            is_paid=is_paid,
            db=db,
        )
    saved_ids = get_saved_ids(st.session_state["user_email"], "internship")
    st.caption(f"Showing {len(items)} internships")

    for i in items:
        is_saved = i["id"] in saved_ids
        with st.container(border=True):
            l, r = st.columns([4, 1])
            with l:
                st.markdown(f"### {i['title']} — {i['company']}")
                st.markdown(
                    render_pills([i["domain"], i["location_type"], i["stipend"], i["duration"], i["status"]], "cp-pill-green" if i["is_paid"] else "cp-pill-amber"),
                    unsafe_allow_html=True,
                )
                st.write(f"**Location:** {i['location']}  |  **Deadline:** {i['deadline']}  |  **Source:** {i['source_name']} (Verified: {i['verified_date']})")
                st.write(f"**Eligibility:** {i['eligibility']}")
                st.write(f"**Required Skills:** {i['required_skills']}")
                st.markdown(f"🔗 [Apply on Official Portal]({i['application_url']})")
            with r:
                if st.button("🔖 Saved" if is_saved else "Save", key=f"save_int_{i['id']}", width="stretch"):
                    with get_db_session() as db:
                        internships_api.toggle_save_internship(
                            id=i["id"],
                            req=internships_api.SaveInternshipRequest(user_email=st.session_state["user_email"]),
                            db=db,
                        )
                    st.rerun()


# ---------------------------------------------------------------------------
# PAGE 9: AI CAREER ASSISTANT
# ---------------------------------------------------------------------------
def render_ai_chat() -> None:
    st.title("🤖 AI Career Assistant")
    st.caption("Ask about software developer roadmaps, engineering scholarships, TCS NQT prep, or free certified courses.")

    mode_label = "Gemini 1.5 Flash (Live AI)" if st.session_state["gemini_api_key"] else "Grounded Indian Career Knowledge Engine (No API Key Needed)"
    st.info(f"Active Engine: **{mode_label}**")

    # Quick Prompt Chips
    prompts = [
        "What skills should I learn to become a software developer?",
        "Which scholarships are available for engineering students?",
        "How should I prepare for TCS placement examinations?",
        "Which free courses provide certificates?",
    ]
    pcols = st.columns(2)
    queued_prompt = None
    for idx, p in enumerate(prompts):
        if pcols[idx % 2].button(p, key=f"qp_{idx}", width="stretch"):
            queued_prompt = p

    for msg in st.session_state["chat_history"]:
        with st.chat_message(msg["role"]):
            st.markdown(msg["content"])
            if msg["role"] == "assistant" and msg.get("source_links"):
                links = " • ".join(f"[{lk['title']}]({lk['url']})" for lk in msg["source_links"])
                st.caption(f"Verified Sources: {links}")

    user_input = st.chat_input("Ask CareerPath AI anything about your career...")
    active_prompt = queued_prompt or user_input
    if active_prompt:
        st.session_state["chat_history"].append({"role": "user", "content": active_prompt})
        with st.chat_message("user"):
            st.markdown(active_prompt)
        with st.chat_message("assistant"):
            with st.spinner("Thinking..."):
                reply = call_ai_counselor(
                    active_prompt,
                    st.session_state["chat_history"],
                    st.session_state["gemini_api_key"],
                )
            st.markdown(reply["response"])
            st.caption(f"Source: {reply['source']}")
            if reply.get("source_links"):
                links = " • ".join(f"[{lk['title']}]({lk['url']})" for lk in reply["source_links"])
                st.caption(f"Verified Sources: {links}")
        st.session_state["chat_history"].append(
            {
                "role": "assistant",
                "content": reply["response"],
                "source": reply["source"],
                "source_links": reply.get("source_links", []),
            }
        )


# ---------------------------------------------------------------------------
# PAGE 10: PROFILE & AUTH
# ---------------------------------------------------------------------------
def render_profile_auth() -> None:
    st.title("👤 Student Profile & Authentication")

    tab_prof, tab_login, tab_reg = st.tabs(["📝 Manage Profile", "🔑 Sign In", "🆕 Register New Student"])

    with tab_prof:
        data = sync_current_user()
        u = data["user"]
        p = data["profile"] or {}
        with st.form("profile_update_form"):
            c1, c2 = st.columns(2)
            full_name = c1.text_input("Full Name", value=u.get("full_name", ""))
            edu_level = c2.selectbox(
                "Education Level",
                ["Undergraduate", "Postgraduate", "Diploma", "Fresh Graduate"],
                index=["Undergraduate", "Postgraduate", "Diploma", "Fresh Graduate"].index(p.get("education_level", "Undergraduate"))
                if p.get("education_level", "Undergraduate") in ["Undergraduate", "Postgraduate", "Diploma", "Fresh Graduate"]
                else 0,
            )
            c3, c4 = st.columns(2)
            college = c3.text_input("College Name", value=p.get("college_name", ""))
            degree = c4.text_input("Degree", value=p.get("degree", "B.Tech"))
            c5, c6, c7 = st.columns(3)
            spec = c5.text_input("Specialization", value=p.get("specialization", ""))
            year = c6.text_input("Current Academic Year", value=p.get("current_year", "3rd Year"))
            grad_yr = c7.number_input("Graduation Year", min_value=2024, max_value=2032, value=int(p.get("graduation_year", 2026)))
            c8, c9 = st.columns(2)
            cgpa = c8.number_input("CGPA", min_value=0.0, max_value=10.0, value=float(p.get("cgpa", 8.5)), step=0.05)
            location = c9.text_input("Preferred Job Location", value=p.get("preferred_location", ""))
            interests = st.text_input("Career Interests (comma-separated)", value=p.get("career_interests", ""))
            skills = st.text_input("Skills (comma-separated)", value=p.get("skills", ""))
            bio = st.text_area("Short Bio", value=p.get("bio", ""))
            save_btn = st.form_submit_button("Save Profile Changes", type="primary")

        if save_btn:
            with get_db_session() as db:
                auth_api.update_profile(
                    auth_api.ProfileUpdateRequest(
                        full_name=full_name,
                        education_level=edu_level,
                        college_name=college,
                        degree=degree,
                        specialization=spec,
                        current_year=year,
                        graduation_year=int(grad_yr),
                        cgpa=float(cgpa),
                        preferred_location=location,
                        career_interests=interests,
                        skills=skills,
                        bio=bio,
                    ),
                    email=st.session_state["user_email"],
                    db=db,
                )
            st.success("Profile updated and saved to database!")
            st.rerun()

    with tab_login:
        st.caption("Demo Accounts: `student@careerpath.ai` / `Student@123`  •  `admin@careerpath.ai` / `Admin@123`")
        with st.form("login_form"):
            l_email = st.text_input("Email", value="student@careerpath.ai")
            l_pw = st.text_input("Password", type="password", value="Student@123")
            l_btn = st.form_submit_button("Sign In", type="primary")
        if l_btn:
            try:
                with get_db_session() as db:
                    res = auth_api.login(auth_api.LoginRequest(email=l_email, password=l_pw), db=db)
                st.session_state["user_email"] = res["user"]["email"]
                st.session_state["user_name"] = res["user"]["full_name"]
                st.session_state["user_role"] = res["user"]["role"]
                st.success(f"Signed in as **{res['user']['full_name']}** ({res['user']['role']})")
                st.rerun()
            except Exception as exc:
                st.error(f"Login failed: {exc}")

    with tab_reg:
        with st.form("register_form"):
            r_name = st.text_input("Full Name")
            r_email = st.text_input("Email Address")
            r_pw = st.text_input("Password", type="password")
            rc1, rc2 = st.columns(2)
            r_edu = rc1.selectbox("Education Level", ["Undergraduate", "Postgraduate", "Diploma", "Fresh Graduate"])
            r_college = rc2.text_input("College Name")
            rc3, rc4 = st.columns(2)
            r_deg = rc3.text_input("Degree", value="B.Tech")
            r_spec = rc4.text_input("Specialization", value="Computer Science & Engineering")
            rc5, rc6, rc7 = st.columns(3)
            r_yr = rc5.text_input("Current Year", value="3rd Year")
            r_gy = rc6.number_input("Graduation Year", 2024, 2032, 2027)
            r_cgpa = rc7.number_input("CGPA", 0.0, 10.0, 8.0, 0.1)
            r_int = st.text_input("Career Interests", value="Software Development, AI/ML")
            r_loc = st.text_input("Preferred Job Location", value="Bengaluru, Hyderabad, Remote")
            r_skills = st.text_input("Skills", value="Python, SQL, React")
            reg_btn = st.form_submit_button("Create Student Account", type="primary")
        if reg_btn:
            if not r_name or not r_email or not r_pw:
                st.error("Full Name, Email, and Password are required.")
            else:
                try:
                    with get_db_session() as db:
                        res = auth_api.register(
                            auth_api.RegisterRequest(
                                full_name=r_name,
                                email=r_email,
                                password=r_pw,
                                education_level=r_edu,
                                college_name=r_college,
                                degree=r_deg,
                                specialization=r_spec,
                                current_year=r_yr,
                                graduation_year=int(r_gy),
                                cgpa=float(r_cgpa),
                                career_interests=r_int,
                                preferred_location=r_loc,
                                skills=r_skills,
                            ),
                            db=db,
                        )
                    st.session_state["user_email"] = res["user"]["email"]
                    st.session_state["user_name"] = res["user"]["full_name"]
                    st.session_state["user_role"] = res["user"]["role"]
                    st.success("Account created and signed in!")
                    st.rerun()
                except Exception as exc:
                    st.error(f"Registration failed: {exc}")


# ---------------------------------------------------------------------------
# PAGE 11: ADMIN DASHBOARD
# ---------------------------------------------------------------------------
def render_admin() -> None:
    st.title("🛡️ Administrator Control Center")
    if st.session_state["user_role"] != "admin":
        st.warning("You are currently in **Student** mode. Click **Switch to Admin** in the sidebar to manage records.")
        if st.button("Switch to Admin Now", type="primary"):
            with get_db_session() as db:
                auth_api.switch_role(
                    auth_api.SwitchRoleRequest(email=st.session_state["user_email"], role="admin"),
                    db=db,
                )
            st.session_state["user_role"] = "admin"
            st.rerun()
        return

    with get_db_session() as db:
        stats = admin_api.get_admin_stats(db=db)
        users = admin_api.get_all_users(db=db)

    a1, a2, a3, a4 = st.columns(4)
    a1.metric("Registered Users", stats["total_users"])
    a2.metric("Scholarships", stats["total_scholarships"])
    a3.metric("Courses", stats["total_courses"])
    a4.metric("Internships", stats["total_internships"])
    b1, b2, b3, b4 = st.columns(4)
    b1.metric("Companies", stats["total_companies"])
    b2.metric("Aptitude Questions", stats["total_questions"])
    b3.metric("Tests Taken", stats["total_tests_taken"])
    b4.metric("Avg Test Score", f"{stats['average_test_score']}%")

    t_ann, t_sch, t_crs, t_int, t_q, t_users = st.tabs([
        "📢 Announcements",
        "🎓 Add Scholarship",
        "📚 Add Course",
        "💼 Add Internship",
        "❓ Add Question",
        "👥 Users",
    ])

    with t_ann:
        with st.form("admin_ann_form"):
            title = st.text_input("Announcement Title")
            content = st.text_area("Message Content")
            cat = st.selectbox("Category", ["general", "urgent", "placement", "scholarship"])
            if st.form_submit_button("Broadcast Announcement", type="primary") and title and content:
                with get_db_session() as db:
                    admin_api.create_announcement(
                        admin_api.CreateAnnouncementRequest(title=title, content=content, category=cat),
                        db=db,
                    )
                st.success("Announcement broadcast to all students!")
                st.rerun()
        with get_db_session() as db:
            anns = admin_api.get_announcements(db=db)
        st.dataframe(pd.DataFrame(anns), width="stretch", hide_index=True)

    with t_sch:
        with st.form("admin_sch_form"):
            s_name = st.text_input("Scholarship Name")
            s_org = st.text_input("Organization")
            sc1, sc2, sc3 = st.columns(3)
            s_cat = sc1.selectbox("Category", ["Government", "Private", "Merit-based", "Need-based"])
            s_edu = sc2.text_input("Education Level", "Undergraduate")
            s_state = sc3.text_input("State", "All India")
            sc4, sc5, sc6 = st.columns(3)
            s_amt = sc4.text_input("Amount", "₹50,000 / year")
            s_open = sc5.text_input("Opening Date", "01 Jan 2027")
            s_dead = sc6.text_input("Deadline", "31 Mar 2027")
            s_elig = st.text_area("Eligibility Criteria")
            s_docs = st.text_input("Required Documents", "Aadhaar, Income Certificate, Bonafide Certificate")
            s_src = st.text_input("Source Name", "National Scholarship Portal")
            s_url = st.text_input("Official Source URL", "https://scholarships.gov.in")
            if st.form_submit_button("Publish Scholarship", type="primary") and s_name and s_org:
                with get_db_session() as db:
                    admin_api.add_scholarship(
                        admin_api.CreateScholarshipRequest(
                            name=s_name,
                            organization=s_org,
                            category=s_cat,
                            education_level=s_edu,
                            state=s_state,
                            scholarship_amount=s_amt,
                            opening_date=s_open,
                            deadline=s_dead,
                            eligibility_criteria=s_elig,
                            required_documents=s_docs,
                            source_name=s_src,
                            source_url=s_url,
                        ),
                        db=db,
                    )
                st.success("Scholarship published!")

    with t_crs:
        with st.form("admin_crs_form"):
            ct = st.text_input("Course Title")
            cc1, cc2, cc3 = st.columns(3)
            cp = cc1.text_input("Platform", "NPTEL")
            ccat = cc2.text_input("Category", "Programming")
            cdur = cc3.text_input("Duration", "8 Weeks")
            clvl = st.selectbox("Level", ["Beginner", "Intermediate", "Advanced"])
            cfree = st.checkbox("Free Course", value=True)
            ccert = st.checkbox("Free Certificate", value=True)
            cskills = st.text_input("Skills Covered", "Python, DSA")
            curl = st.text_input("Enrollment URL", "https://nptel.ac.in")
            if st.form_submit_button("Publish Course", type="primary") and ct:
                with get_db_session() as db:
                    admin_api.add_course(
                        admin_api.CreateCourseRequest(
                            title=ct,
                            platform=cp,
                            category=ccat,
                            duration=cdur,
                            level=clvl,
                            is_free=cfree,
                            has_free_certificate=ccert,
                            skills_covered=cskills,
                            enrollment_url=curl,
                        ),
                        db=db,
                    )
                st.success("Course published!")

    with t_int:
        with st.form("admin_int_form"):
            it = st.text_input("Internship Role Title")
            ic1, ic2, ic3 = st.columns(3)
            ico = ic1.text_input("Company")
            idom = ic2.text_input("Domain", "Software Development")
            iloc_t = ic3.selectbox("Work Mode", ["Remote", "On-site", "Hybrid"])
            ic4, ic5, ic6 = st.columns(3)
            iloc = ic4.text_input("Location", "Bengaluru, India")
            istip = ic5.text_input("Stipend", "₹25,000 / month")
            idead = ic6.text_input("Deadline", "30 Apr 2027")
            ielig = st.text_area("Eligibility")
            iskills = st.text_input("Required Skills", "Python, React, Git")
            iurl = st.text_input("Application URL", "https://internship.aicte-india.org")
            if st.form_submit_button("Publish Internship", type="primary") and it and ico:
                with get_db_session() as db:
                    admin_api.add_internship(
                        admin_api.CreateInternshipRequest(
                            title=it,
                            company=ico,
                            domain=idom,
                            location_type=iloc_t,
                            location=iloc,
                            stipend=istip,
                            is_paid=True,
                            deadline=idead,
                            eligibility=ielig,
                            required_skills=iskills,
                            application_url=iurl,
                        ),
                        db=db,
                    )
                st.success("Internship published!")

    with t_q:
        with st.form("admin_q_form"):
            qc1, qc2, qc3 = st.columns(3)
            qcat = qc1.selectbox("Category", ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"])
            qtop = qc2.text_input("Topic", "Percentages")
            qdiff = qc3.selectbox("Difficulty", ["Easy", "Medium", "Hard"], index=1)
            qtext = st.text_area("Question Text")
            qa, qb = st.columns(2)
            oa = qa.text_input("Option A")
            ob = qb.text_input("Option B")
            qc_col, qd_col = st.columns(2)
            oc = qc_col.text_input("Option C")
            od = qd_col.text_input("Option D")
            qans = st.selectbox("Correct Option", ["A", "B", "C", "D"])
            qexp = st.text_area("Explanation")
            if st.form_submit_button("Create Question", type="primary") and qtext and oa and ob:
                with get_db_session() as db:
                    admin_api.add_question(
                        admin_api.CreateQuestionRequest(
                            category=qcat,
                            topic=qtop,
                            difficulty=qdiff,
                            question_text=qtext,
                            option_a=oa,
                            option_b=ob,
                            option_c=oc,
                            option_d=od,
                            correct_option=qans,
                            explanation=qexp,
                        ),
                        db=db,
                    )
                st.success("Aptitude question added to question bank!")

    with t_users:
        st.subheader("Registered Users Directory")
        st.dataframe(pd.DataFrame(users), width="stretch", hide_index=True)


# ---------------------------------------------------------------------------
# Router Dispatch
# ---------------------------------------------------------------------------
ROUTES = {
    "🏠 Home": render_home,
    "📊 Student Dashboard": render_dashboard,
    "🧭 Career Guidance": render_careers,
    "📝 Aptitude Prep": render_aptitude,
    "🎓 Scholarships": render_scholarships,
    "📚 Free Courses": render_courses,
    "🏢 Placement Guides": render_companies,
    "💼 Internships": render_internships,
    "🤖 AI Career Assistant": render_ai_chat,
    "👤 Profile & Auth": render_profile_auth,
    "🛡️ Admin Dashboard": render_admin,
}

ROUTES.get(st.session_state["nav_page"], render_home)()
