# CareerPath AI – Career Guidance and Information Portal

**CareerPath AI** is a complete, modern, responsive, AI-powered web platform designed specifically for college students, engineering undergraduates, and fresh job seekers in India. It serves as a centralized hub uniting career roadmaps, campus placement examination preparation, authentic government and private scholarships, free certified courses, and verified internships.

---

## 🌟 Key Features & Core Modules

### 1. Module 1: Career Guidance & Roadmaps
- **10 Core In-Demand Domains**:
  1. Software Development (SDE-1 to Architect)
  2. Artificial Intelligence & Machine Learning
  3. Data Science & Big Data Analytics
  4. Cybersecurity & Defense Ops
  5. Cloud Computing & DevOps
  6. Full-Stack Web Development
  7. UI/UX Design & Product Experience
  8. Government Jobs & PSUs (UPSC, SSC, GATE, ISRO, DRDO)
  9. Core Engineering (VLSI, Embedded Systems, Robotics)
  10. Tech Entrepreneurship & Startups
- **Roadmap Architecture**: Step-by-step 4-phase learning milestones (Foundations, Core Skills, Portfolio Projects, Interview Prep).
- **AI Career Recommendation Engine**: Heuristic and skill-overlap matching algorithm that calculates match percentages, identifies missing skills, and suggests tailored career directions based on student profile.

### 2. Module 2: Aptitude Test Preparation
- **3 Categories**: Quantitative Aptitude, Logical Reasoning, Verbal Ability.
- **Topic Coverage**: Percentages, Profit and Loss, Time and Work, Probability, Permutations & Combinations, Number Systems, Blood Relations, Coding & Decoding, Seating Arrangements, Puzzles, Grammar, and Reading Comprehension.
- **Timed Mock Examination Simulator**: 5, 10, or 20 questions with live countdown timer, question palette, difficulty tiers (Easy/Medium/Hard), and instant mathematical/logical solutions with step-by-step proofs.
- **AI Question Generator**: Integrated with Google Gemini API to dynamically generate new, unreleased placement practice questions with complete solutions.
- **Daily Challenge & Streak**: Daily aptitude challenge question with streak counter.
- **Campus Placement Leaderboard**: Real-time ranking of students across Indian engineering colleges.

### 3. Module 3: Authentic Scholarship Alerts & Eligibility Checker
- **Verified Sources**: National Scholarship Portal (NSP Central Sector, Post-Matric), AICTE Pragati & Saksham, Reliance Foundation, Tata Trusts, PMSSS (J&K and Ladakh), Kotak Kanya Scholarship, ONGC Foundation.
- **Interactive Eligibility Checker**: Evaluates student eligibility in real-time against income ceilings, gender prerequisites, minimum marks/CGPA, and domicile states.
- **Deadline Reminders & Save Feature**: Bookmark scholarships to student dashboard with urgency countdown badges.

### 4. Module 4: Course and Certification Explorer
- **Free Learning with Recognized Certifications**: Curated programs from SWAYAM (credit-transferable), NPTEL (IIT Madras, IIT Kharagpur), Harvard CS50, Microsoft Learn, Cisco Networking Academy, and Infosys Springboard.
- **Filter Matrix**: 1-click filter for free certificates, platform providers, difficulty tiers, and technical skills.

### 5. Module 5: Placement & Company Information
- **Top Indian Recruiters**: Tata Consultancy Services (TCS), Infosys, Wipro, Accenture, Cognizant, Capgemini, Amazon, Microsoft, Google, and Deloitte.
- **Recruitment Intelligence**: Full cognitive and technical test patterns, syllabus, duration, negative marking policies, and selection rounds.
- **Transparent Compensation**: Clear, verified distinction between confirmed base figures and CTC estimates with stock grants.

### 6. Module 6: Internship Finder
- **Verified Openings**: AICTE Smart City Tech Internships, Google Summer of Code (GSoC), Microsoft Engage, Swiggy, and research traineeships at ISRO and DRDO.
- **Filters**: Domain, remote/on-site/hybrid, paid stipend vs. unpaid government certificate.

### 7. Module 7: AI Career Assistant (Chatbot)
- **Grounded AI Counseling**: Answers career questions, placement roadmaps, scholarship criteria, and free course certifications with verified source links.
- **Dual Engine**: Direct Google Gemini API connectivity with fallback to internal verified knowledge base ensuring zero hallucination.

### 8. Module 8: Personalized Student Dashboard
- **Profile Readiness**: Real-time completion gauge and personalized welcome banner.
- **Performance Analytics**: SVG-based category accuracy radar/bar charts and score progression trend lines.
- **Saved Opportunity Tracker**: Unified list of bookmarked scholarships, courses, internships, and companies.

### 9. Admin Control Center
- Full CRUD management for scholarships, courses, internships, and aptitude questions.
- Broadcast announcements to all student feeds.
- System-wide metrics (total students, tests completed, average scores).

---

## 🛠️ Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS |
| **Icons & UI** | Lucide React, Custom Responsive SVG Data Visualizations |
| **Backend** | FastAPI, Uvicorn, Pydantic, SQLAlchemy |
| **Database** | SQLite / PostgreSQL (Relational schema with migrations) |
| **AI Engine** | Google Gemini API + Grounded Verification Engine |
| **Runtimes** | Node.js v20 (Portable in `tools/node`), Python 3.11 (Portable in `tools/python`) |

---

## 🚀 Quick Start Guide

### 1. Launch Backend API (Port 8000)
Run either script from the project root:
```powershell
.\run_backend.ps1
```
or on Windows Command Prompt:
```cmd
run_backend.bat
```
*API will start at `http://127.0.0.1:8000`. Interactive OpenAPI documentation is available at `http://127.0.0.1:8000/docs`.*

### 2. Launch Frontend Application (Port 3000)
In a separate terminal, run:
```powershell
.\run_frontend.ps1
```
or on Windows Command Prompt:
```cmd
run_frontend.bat
```
*Open your browser and navigate to `http://localhost:3000`.*

### 3. Run Automated Verification Test Suite
Execute the comprehensive end-to-end test suite covering all 22 integration points:
```powershell
.\run_tests.ps1
```
or on Windows Command Prompt:
```cmd
run_tests.bat
```

---

## 🔑 Demo Credentials

| Role | Email | Password | Access Highlights |
| :--- | :--- | :--- | :--- |
| **Student** | `student@careerpath.ai` | `Student@123` | Full dashboard, aptitude mocks, scholarship eligibility checker, saved tracker |
| **Admin** | `admin@careerpath.ai` | `Admin@123` | Content CRUD, announcements broadcasting, platform analytics, user directory |

*Note: You can also switch between Student and Admin mode at any time using the 1-click role switcher pill in the top navigation bar.*

---

## 🛡️ Authenticity & Compliance
- **Zero Hallucination Policy**: All scholarships link to verified government and foundation portals (`scholarships.gov.in`, `aicte-india.org`, `reliancefoundation.org`, `tatatrusts.org`).
- **Placement Reliability**: Salary ranges are labeled with confirmed base figures separated from broad CTC estimates.

---

## 🌐 Publishing & Production Deployment

For complete, step-by-step production publishing guides, see [PUBLISHING.md](file:///c:/Users/Harshith%20S/OneDrive/Documents/CareerPathGuide/PUBLISHING.md):
- **Docker Compose**: `docker compose up --build -d` (Unified 1-command deployment)
- **Vercel + Render**: Instant serverless cloud hosting with [render.yaml](file:///c:/Users/Harshith%20S/OneDrive/Documents/CareerPathGuide/render.yaml) & [vercel.json](file:///c:/Users/Harshith%20S/OneDrive/Documents/CareerPathGuide/frontend/vercel.json)
- **Linux VPS / EC2**: Systemd services + Nginx reverse proxy configuration
- **GitHub**: Initializing git and pushing to a remote repository with preconfigured `.gitignore`

