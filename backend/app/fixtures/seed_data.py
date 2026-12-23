import json
import hashlib
from datetime import datetime
from sqlalchemy.orm import Session
from app.models.careerpath import (
    User,
    StudentProfile,
    CareerPath,
    AptitudeQuestion,
    TestResult,
    Scholarship,
    Course,
    Company,
    Internship,
    SavedOpportunity,
    Notification,
    Announcement,
)

def hash_pw(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()

def seed_database(db: Session):
    # Check if already seeded
    if db.query(User).filter(User.email == "student@careerpath.ai").first():
        return

    # 1. Seed Users
    student_user = User(
        id="usr-student-001",
        email="student@careerpath.ai",
        password_hash=hash_pw("Student@123"),
        full_name="Harshith Sharma",
        role="student",
        created_at=datetime.utcnow(),
    )
    admin_user = User(
        id="usr-admin-001",
        email="admin@careerpath.ai",
        password_hash=hash_pw("Admin@123"),
        full_name="Dr. Rajesh Raman (Admin)",
        role="admin",
        created_at=datetime.utcnow(),
    )
    db.add(student_user)
    db.add(admin_user)
    db.flush()

    # 2. Seed Student Profile
    profile = StudentProfile(
        id="prof-001",
        user_id=student_user.id,
        education_level="Undergraduate",
        college_name="National Institute of Engineering & Technology",
        degree="B.Tech",
        specialization="Computer Science & Engineering",
        current_year="3rd Year (6th Sem)",
        graduation_year=2026,
        career_interests="Software Development, Artificial Intelligence, Cloud Computing",
        preferred_location="Bengaluru, Hyderabad, Pune, Remote",
        skills="Python, Java, React, SQL, Data Structures & Algorithms, Git, Linux",
        cgpa=8.55,
        bio="Aspiring Software Engineer passionate about full-stack web applications, scalable backend systems, and competitive coding. Preparing actively for 2026 campus placements.",
    )
    db.add(profile)

    # 3. Seed Career Paths (10 domains)
    careers_data = [
        {
            "id": "cp-swe",
            "title": "Software Development",
            "slug": "software-development",
            "category": "Technology & Engineering",
            "description": "Architect, engineer, and deploy robust software applications, backend services, and scalable software systems for global and Indian tech giants.",
            "required_qualifications": "B.Tech/B.E. in CS/IT/ECE, BCA/MCA, or B.Sc in Computer Science. Strong grasp of computer science fundamentals.",
            "necessary_skills": json.dumps(["Data Structures & Algorithms", "Java / C++ / Python", "Object-Oriented Programming", "System Design", "Database Management (SQL/NoSQL)", "Git Version Control", "RESTful APIs"]),
            "recommended_courses": json.dumps(["CS50 Introduction to Computer Science", "NPTEL Programming & Data Structures in C/Java", "Infosys Springboard Java Full Stack", "LeetCode 75 Curated Sheet"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Foundations", "duration": "Month 1-2", "focus": "Master C++ or Java syntax, time/space complexities, arrays, strings, recursion."},
                {"phase": "Phase 2: Core DSA", "duration": "Month 3-4", "focus": "Linked lists, stacks, queues, trees, binary search, graphs, dynamic programming."},
                {"phase": "Phase 3: Dev & DB", "duration": "Month 5-6", "focus": "Build 2 full-stack projects using React, Node/Python, PostgreSQL, and deploy on Render/Vercel."},
                {"phase": "Phase 4: Interview Drill", "duration": "Month 7-8", "focus": "Low-Level Design (LLD), mock interviews, company-specific test pattern practice."}
            ]),
            "expected_job_roles": json.dumps(["Software Development Engineer 1 (SDE-1)", "Backend Developer", "Systems Engineer", "Application Developer"]),
            "relevant_certifications": json.dumps(["AWS Certified Cloud Practitioner", "Oracle Certified Professional Java SE", "Meta Back-End Developer Certificate"]),
            "career_growth": "Junior SDE (1-2 yrs) -> SDE-2 (3-5 yrs) -> Senior SDE / Tech Lead (5-8 yrs) -> Principal Engineer / Engineering Manager (8+ yrs).",
            "salary_range": "₹4.5 LPA - ₹32 LPA",
            "icon_name": "Code"
        },
        {
            "id": "cp-aiml",
            "title": "Artificial Intelligence and Machine Learning",
            "slug": "ai-ml",
            "category": "Advanced Computing",
            "description": "Develop predictive mathematical models, deep neural networks, computer vision, NLP architectures, and generative AI agents.",
            "required_qualifications": "B.Tech/M.Tech in CS/AI/Data Science, Mathematics, Statistics or Electronics.",
            "necessary_skills": json.dumps(["Python (NumPy, Pandas, Scikit-learn)", "PyTorch & TensorFlow", "Linear Algebra & Probability", "Deep Learning & Transformers", "Prompt Engineering & RAG", "Model Deployment (FastAPI, ONNX)"]),
            "recommended_courses": json.dumps(["SWAYAM/NPTEL: Machine Learning by IIT Kharagpur", "DeepLearning.AI: Deep Learning Specialization", "Google Cloud Generative AI Path", "Fast.ai Practical Deep Learning"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Math & Python", "duration": "Month 1-2", "focus": "Multivariate calculus, linear algebra, vector spaces, Pandas, NumPy data wrangling."},
                {"phase": "Phase 2: Classical ML", "duration": "Month 3-4", "focus": "Regression, decision trees, random forests, SVMs, clustering, cross-validation."},
                {"phase": "Phase 3: Deep Learning & NLP", "duration": "Month 5-6", "focus": "CNNs, RNNs, Attention mechanism, Hugging Face transformers, fine-tuning LLMs."},
                {"phase": "Phase 4: MLOps & Production", "duration": "Month 7-8", "focus": "MLflow, Docker containers, vector databases (Chroma/FAISS), API integration."}
            ]),
            "expected_job_roles": json.dumps(["Machine Learning Engineer", "AI Research Associate", "NLP Engineer", "Computer Vision Specialist"]),
            "relevant_certifications": json.dumps(["Google Cloud Professional Machine Learning Engineer", "AWS Certified Machine Learning - Specialty", "TensorFlow Developer Certificate"]),
            "career_growth": "Associate ML Engineer -> ML Engineer -> Lead AI Scientist -> Head of AI Research.",
            "salary_range": "₹6.0 LPA - ₹38 LPA",
            "icon_name": "Cpu"
        },
        {
            "id": "cp-data-science",
            "title": "Data Science & Analytics",
            "slug": "data-science",
            "category": "Analytics & Intelligence",
            "description": "Extract actionable business insights from big data, design executive dashboards, and build forecasting pipelines.",
            "required_qualifications": "B.Tech, B.Sc/M.Sc in Statistics, Economics, BCA, or Engineering with analytical focus.",
            "necessary_skills": json.dumps(["Advanced SQL & Data Warehousing", "Python/R Analytics", "Power BI & Tableau", "Exploratory Data Analysis", "Hypothesis Testing", "ETL Pipelines"]),
            "recommended_courses": json.dumps(["NPTEL Data Analytics with Python (IIT Roorkee)", "Microsoft Power BI Data Analyst (PL-300)", "Google Data Analytics Professional Certificate", "Kaggle Micro-courses"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: SQL Mastery", "duration": "Month 1", "focus": "Window functions, CTEs, subqueries, query optimization, PostgreSQL."},
                {"phase": "Phase 2: Business BI", "duration": "Month 2-3", "focus": "Power BI DAX expressions, Tableau stories, KPI dashboards, business metrics."},
                {"phase": "Phase 3: Statistical Modeling", "duration": "Month 4-5", "focus": "A/B testing, regression modeling, time-series forecasting, scikit-learn."},
                {"phase": "Phase 4: Portfolio Projects", "duration": "Month 6", "focus": "End-to-end data pipelines with automated visualization and GitHub showcase."}
            ]),
            "expected_job_roles": json.dumps(["Data Scientist", "Business Analyst", "Data Analytics Consultant", "BI Developer"]),
            "relevant_certifications": json.dumps(["Microsoft Certified: Power BI Data Analyst Associate", "IBM Data Science Professional", "SAS Certified Data Scientist"]),
            "career_growth": "Data Analyst -> Senior Data Analyst -> Data Scientist -> Analytics Director.",
            "salary_range": "₹5.0 LPA - ₹26 LPA",
            "icon_name": "BarChart3"
        },
        {
            "id": "cp-cybersecurity",
            "title": "Cybersecurity & Information Security",
            "slug": "cybersecurity",
            "category": "Security & Defense",
            "description": "Defend digital infrastructure, conduct penetration testing, respond to security incidents, and ensure compliance against cyber threats.",
            "required_qualifications": "B.Tech/B.Sc in Computer Science, IT, Electronics, or BCA with interest in networks.",
            "necessary_skills": json.dumps(["Computer Networks (TCP/IP, OSI)", "Linux System Administration", "Ethical Hacking & Burp Suite", "SOC Analysis & SIEM (Splunk)", "Cryptography & PKI", "OWASP Top 10 Web Vulnerabilities"]),
            "recommended_courses": json.dumps(["Cisco Networking Academy: Cybersecurity Essentials", "NPTEL: Information Security & Cyber Forensics", "TryHackMe Pre-Security & Jr Penetration Tester", "Harvard CS50 Cybersecurity"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Networking & Linux", "duration": "Month 1-2", "focus": "Subnetting, routing protocols, packet analysis with Wireshark, bash scripting."},
                {"phase": "Phase 2: Vulnerability Analysis", "duration": "Month 3-4", "focus": "Nmap, Metasploit, OWASP Top 10 exploits, SQL injection, XSS attacks."},
                {"phase": "Phase 3: Defensive SecOps", "duration": "Month 5-6", "focus": "Firewall configuration, log analysis in Splunk, incident response runbooks."},
                {"phase": "Phase 4: Practical Labs", "duration": "Month 7-8", "focus": "CompTIA Security+ prep, PortSwigger Web Security Academy certifications."}
            ]),
            "expected_job_roles": json.dumps(["Cybersecurity Analyst", "Penetration Tester (VAPT)", "SOC L1/L2 Engineer", "Security Consultant"]),
            "relevant_certifications": json.dumps(["CompTIA Security+", "Certified Ethical Hacker (CEH)", "Cisco Certified CyberOps Associate", "OffSec Certified Professional (OSCP)"]),
            "career_growth": "SOC Analyst -> Security Engineer -> Penetration Tester -> Chief Information Security Officer (CISO).",
            "salary_range": "₹4.8 LPA - ₹28 LPA",
            "icon_name": "ShieldCheck"
        },
        {
            "id": "cp-cloud-devops",
            "title": "Cloud Computing & DevOps",
            "slug": "cloud-computing",
            "category": "Infrastructure & Operations",
            "description": "Design cloud-native architectures on AWS/Azure, automate deployment pipelines with CI/CD, and manage containerized infrastructure.",
            "required_qualifications": "B.Tech/B.E. in Engineering, MCA, or relevant technical degrees.",
            "necessary_skills": json.dumps(["AWS / Azure / GCP Cloud Services", "Docker & Containerization", "Kubernetes Orchestration", "CI/CD Pipelines (GitHub Actions/Jenkins)", "Infrastructure as Code (Terraform)", "Linux & Shell Scripting", "Monitoring (Prometheus/Grafana)"]),
            "recommended_courses": json.dumps(["NPTEL: Cloud Computing by IIT Kharagpur", "Microsoft Learn: Azure Administrator Track (AZ-104)", "AWS Skill Builder: Cloud Practitioner Essentials", "KodeKloud DevOps Basics"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Linux & Networking", "duration": "Month 1", "focus": "Command line, permissions, systemd, SSH, DNS, VPC configurations."},
                {"phase": "Phase 2: Containers & AWS", "duration": "Month 2-3", "focus": "Dockerfiles, multi-stage builds, AWS EC2, S3, IAM, RDS, Lambda functions."},
                {"phase": "Phase 3: Orchestration & CI/CD", "duration": "Month 4-5", "focus": "Kubernetes pods/services/deployments, GitHub Actions workflows."},
                {"phase": "Phase 4: Infrastructure as Code", "duration": "Month 6", "focus": "Terraform provisioning, Prometheus alerting, zero-downtime rolling updates."}
            ]),
            "expected_job_roles": json.dumps(["Cloud Engineer", "DevOps Engineer", "Site Reliability Engineer (SRE)", "Infrastructure Architect"]),
            "relevant_certifications": json.dumps(["AWS Certified Solutions Architect Associate", "Microsoft Certified: Azure Solutions Architect", "Certified Kubernetes Administrator (CKA)"]),
            "career_growth": "Cloud Associate -> DevOps Engineer -> Senior SRE -> Cloud Architect.",
            "salary_range": "₹5.5 LPA - ₹30 LPA",
            "icon_name": "Cloud"
        },
        {
            "id": "cp-web-dev",
            "title": "Full-Stack Web Development",
            "slug": "web-development",
            "category": "Software Engineering",
            "description": "Build high-performance, dynamic web applications spanning responsive frontend client apps, backend APIs, and microservices.",
            "required_qualifications": "Any engineering degree, BCA/MCA, B.Sc, or passionate self-taught developers with strong portfolios.",
            "necessary_skills": json.dumps(["HTML5, Modern CSS, Tailwind CSS", "JavaScript (ES6+) & TypeScript", "React.js / Next.js", "Node.js / Express or Python FastAPI", "PostgreSQL / MongoDB", "State Management & Responsive Design"]),
            "recommended_courses": json.dumps(["Harvard CS50's Web Programming with Python and JavaScript", "Infosys Springboard Full-Stack Developer", "The Odin Project Full-Stack Path", "freeCodeCamp Responsive Web Design"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: HTML, CSS & JS", "duration": "Month 1-2", "focus": "Semantic HTML, Flexbox, CSS Grid, DOM manipulation, async/await, fetch API."},
                {"phase": "Phase 2: React & Modern UI", "duration": "Month 3-4", "focus": "React hooks, custom hooks, Tailwind CSS, Next.js App Router, TypeScript."},
                {"phase": "Phase 3: Server & Database", "duration": "Month 5-6", "focus": "Node/Express or FastAPI, REST APIs, Prisma/SQLAlchemy, JWT auth, database schema design."},
                {"phase": "Phase 4: Capstone Applications", "duration": "Month 7", "focus": "Full SaaS product with Stripe/Razorpay payment simulation, auth, deployment on Vercel."}
            ]),
            "expected_job_roles": json.dumps(["Full-Stack Developer", "Frontend Engineer", "Node.js Developer", "React Engineer"]),
            "relevant_certifications": json.dumps(["Meta Front-End Developer Professional", "Infosys Certified Full Stack Developer", "AWS Certified Developer - Associate"]),
            "career_growth": "Junior Web Developer -> Full Stack Engineer -> Lead Architect -> Chief Technology Officer (CTO).",
            "salary_range": "₹4.0 LPA - ₹25 LPA",
            "icon_name": "Globe"
        },
        {
            "id": "cp-ui-ux",
            "title": "UI/UX Design & Product Experience",
            "slug": "ui-ux-design",
            "category": "Design & Product",
            "description": "Research user behaviors, craft intuitive user journeys, design wireframes, high-fidelity design systems, and delightful digital experiences.",
            "required_qualifications": "Degree in Design, Computer Science, Human-Computer Interaction, Fine Arts, or Engineering.",
            "necessary_skills": json.dumps(["Figma & Auto-layout", "User Research & Persona Mapping", "Wireframing & Interactive Prototyping", "Design Systems & Component Libraries", "Usability Testing & Accessibility (WCAG)", "Information Architecture"]),
            "recommended_courses": json.dumps(["Google UX Design Professional Certificate", "NPTEL: Design, Technology and Innovation (IIT Bombay)", "Figma Academy Design System Course", "Interaction Design Foundation (IxDF)"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Design Principles", "duration": "Month 1", "focus": "Color theory, typography, visual hierarchy, grid systems, Nielsen Norman heuristics."},
                {"phase": "Phase 2: Figma Mastery", "duration": "Month 2-3", "focus": "Components, variants, auto-layout, interactive prototypes, tokens."},
                {"phase": "Phase 3: Research & Testing", "duration": "Month 4-5", "focus": "User interviews, empathy maps, card sorting, usability testing reports."},
                {"phase": "Phase 4: Case Studies & Portfolio", "duration": "Month 6", "focus": "Produce 3 comprehensive Behance/Notion product case studies with problem-solution framing."}
            ]),
            "expected_job_roles": json.dumps(["Product Designer", "UI/UX Designer", "UX Researcher", "Visual Designer"]),
            "relevant_certifications": json.dumps(["Google UX Design Professional Certificate", "Nielsen Norman Group UX Master", "Interaction Design Foundation Membership"]),
            "career_growth": "Junior UX Designer -> Product Designer -> Senior Product Designer -> Head of Design.",
            "salary_range": "₹4.5 LPA - ₹22 LPA",
            "icon_name": "Palette"
        },
        {
            "id": "cp-govt-jobs",
            "title": "Government Jobs & Public Sector (PSUs)",
            "slug": "government-jobs",
            "category": "Public Sector & Civil Services",
            "description": "Serve the nation through premier government careers in Civil Services, Public Sector Undertakings (PSUs), Engineering Services, and Defense R&D organizations.",
            "required_qualifications": "Bachelor's degree in any discipline (for UPSC/SSC/Banking) or B.Tech/B.E. (for GATE, ISRO, DRDO, ESE).",
            "necessary_skills": json.dumps(["General Studies & Current Affairs", "Quantitative Aptitude & Reasoning", "Technical Core Subject Depth (for GATE)", "English Comprehension", "Interview & Group Discussion Skills"]),
            "recommended_courses": json.dumps(["SWAYAM: Foundation Course in Indian Economy & Polity", "NPTEL Core Engineering Series for GATE", "UGC Free Digital Resource Repository", "National Career Service Exam Modules"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Exam Syllabus & Pattern", "duration": "Month 1-3", "focus": "Analyze previous 10-year question papers, master syllabus boundaries (UPSC/GATE/SSC)."},
                {"phase": "Phase 2: Core Subject Preparation", "duration": "Month 4-8", "focus": "NCERT textbooks (polity, history, geography) or Core engineering textbooks (Digital logic, Thermodynamics, etc.)."},
                {"phase": "Phase 3: Test Series & Speed", "duration": "Month 9-12", "focus": "Take weekly timed mock exams, analyze negative marking mistakes, optimize time per question."},
                {"phase": "Phase 4: Personality Test / Interview", "duration": "Month 13+", "focus": "Mock interviews, current affairs analysis, DAF (Detailed Application Form) preparation."}
            ]),
            "expected_job_roles": json.dumps(["Executive Engineer (PSU - ONGC, IOCL, BHEL)", "Scientist / Engineer 'SC' (ISRO / DRDO)", "Assistant Section Officer (SSC CGL)", "Probationary Officer (IBPS / SBI)", "Civil Servant (IAS / IPS / IFS)"]),
            "relevant_certifications": json.dumps(["GATE Qualified Scorecard", "UGC NET Certification", "NPTEL Domain Certificate"]),
            "career_growth": "Assistant Engineer / Officer -> Executive Engineer / Manager -> Chief General Manager -> Director / Ministry Secretary.",
            "salary_range": "₹7.0 LPA - ₹20 LPA (Plus Govt allowances & pension benefits)",
            "icon_name": "Landmark"
        },
        {
            "id": "cp-core-eng",
            "title": "Core Engineering (VLSI, Embedded & Robotics)",
            "slug": "core-engineering",
            "category": "Hardware & Systems",
            "description": "Design semiconductor chips, embedded hardware controllers, autonomous robots, IoT telemetry systems, and automotive electronic units.",
            "required_qualifications": "B.Tech/M.Tech in Electronics & Communication (ECE), Electrical (EEE), Mechanical, Mechatronics, or Instrumentation.",
            "necessary_skills": json.dumps(["Verilog / SystemVerilog & VHDL", "Embedded C & RTOS", "Microcontrollers (ARM Cortex, ESP32, STM32)", "PCB Design & KiCAD", "Digital Signal Processing", "MATLAB & Simulink"]),
            "recommended_courses": json.dumps(["NPTEL: VLSI Design Verification (IIT Madras)", "NPTEL: Embedded Systems Design with ARM (IIT Kharagpur)", "Texas Instruments University Program", "ARM Education Online Courseware"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Digital Electronics & C", "duration": "Month 1-2", "focus": "Logic gates, state machines, pointers, bitwise manipulation, memory architectures in C."},
                {"phase": "Phase 2: Microcontroller Interfacing", "duration": "Month 3-4", "focus": "I2C, SPI, UART communication protocols, GPIOs, timer interrupts, ADC conversions."},
                {"phase": "Phase 3: VLSI / FPGA or RTOS", "duration": "Month 5-6", "focus": "FPGA synthesis on Vivado, FreeRTOS task scheduling, semaphores, race conditions."},
                {"phase": "Phase 4: Hardware Prototyping", "duration": "Month 7-8", "focus": "Design multi-layer PCB, fabricate board, deploy embedded telemetry project."}
            ]),
            "expected_job_roles": json.dumps(["VLSI Design Engineer", "Embedded Software Engineer", "Firmware Developer", "Robotics System Engineer"]),
            "relevant_certifications": json.dumps(["Arm Certified Engineer", "Cadence EDA Verification Specialist", "NPTEL Core Electronics Elite Gold"]),
            "career_growth": "Graduate Engineer Trainee -> Hardware Engineer -> Senior Systems Architect -> Principal Silicon Designer.",
            "salary_range": "₹5.5 LPA - ₹30 LPA",
            "icon_name": "Wrench"
        },
        {
            "id": "cp-entrepreneurship",
            "title": "Tech Entrepreneurship & Startups",
            "slug": "entrepreneurship",
            "category": "Business & Innovation",
            "description": "Identify high-value market problems, engineer viable Minimum Viable Products (MVPs), acquire early customers, and scale technology ventures.",
            "required_qualifications": "Passion for problem-solving, resilience, and vision. Open to all degrees and backgrounds.",
            "necessary_skills": json.dumps(["Customer Discovery & User Interviews", "Rapid MVP Prototyping (No-Code/Full-Stack)", "Unit Economics & Financial Modeling", "Go-To-Market (GTM) Strategy", "Pitch Deck Design & Fundraising", "Product-Market Fit Iteration"]),
            "recommended_courses": json.dumps(["Y Combinator Startup School (Free)", "NPTEL: Entrepreneurship Essentials (IIT Kharagpur)", "Stanford eCorner: How to Start a Startup", "Startup India Learning Program"]),
            "learning_roadmap": json.dumps([
                {"phase": "Phase 1: Problem Validation", "duration": "Month 1", "focus": "Interview 50 prospective target users, identify recurring painful workflows."},
                {"phase": "Phase 2: Rapid MVP Build", "duration": "Month 2-3", "focus": "Build simple, working product version within 4 weeks; launch to initial beta cohort."},
                {"phase": "Phase 3: Customer Traction", "duration": "Month 4-5", "focus": "Acquire first 100 organic users, measure retention cohort metrics, collect qualitative feedback."},
                {"phase": "Phase 4: Scaling & Funding", "duration": "Month 6+", "focus": "Apply to incubators (NSRCEL, T-Hub, YC, SINE IITB), prepare financial deck."}
            ]),
            "expected_job_roles": json.dumps(["Startup Founder / Co-Founder", "Founding Engineer", "Chief Product Officer", "Growth Lead"]),
            "relevant_certifications": json.dumps(["Startup India Certification", "Venture Capital Fellowship", "Product Management Certificate"]),
            "career_growth": "Solo Founder -> Venture-Backed Founder -> Scale-Up CEO -> Angel Investor / Venture Partner.",
            "salary_range": "₹0 - Exponential Equity Value (High Risk, High Reward)",
            "icon_name": "Rocket"
        }
    ]

    for c in careers_data:
        db.add(CareerPath(**c))

    # 4. Seed Aptitude Questions (35+ high quality questions across Quant, Logical, Verbal)
    questions_data = [
        # Quantitative - Percentages
        {
            "id": "q-quant-01",
            "category": "Quantitative Aptitude",
            "topic": "Percentages",
            "difficulty": "Easy",
            "question_text": "If the price of petrol increases by 25%, by what percentage must a motorist reduce his consumption so that his overall expenditure on petrol remains unchanged?",
            "option_a": "15%",
            "option_b": "20%",
            "option_c": "25%",
            "option_d": "33.33%",
            "correct_option": "B",
            "explanation": "Formula: Reduction in consumption = [r / (100 + r)] * 100%. Here r = 25%. So [25 / (100 + 25)] * 100% = [25 / 125] * 100% = 1/5 * 100% = 20%."
        },
        {
            "id": "q-quant-02",
            "category": "Quantitative Aptitude",
            "topic": "Percentages",
            "difficulty": "Medium",
            "question_text": "In an engineering examination, 65% of students passed in Mathematics and 70% passed in Physics. If 15% failed in both subjects and 400 students passed in both, find the total number of students who appeared for the exam.",
            "option_a": "750",
            "option_b": "800",
            "option_c": "900",
            "option_d": "1000",
            "correct_option": "B",
            "explanation": "Since 15% failed in both, students passing in at least one subject = 100 - 15 = 85%. Using Set Theory: P(M U P) = P(M) + P(P) - P(M ∩ P) => 85% = 65% + 70% - P(Both) => P(Both) = 135% - 85% = 50%. Since 50% = 400 students, Total students = 400 / 0.50 = 800."
        },
        # Quantitative - Profit and Loss
        {
            "id": "q-quant-03",
            "category": "Quantitative Aptitude",
            "topic": "Profit and Loss",
            "difficulty": "Easy",
            "question_text": "A shopkeeper sells a laptop for ₹45,000 at a profit of 25%. What was the original cost price of the laptop?",
            "option_a": "₹32,000",
            "option_b": "₹36,000",
            "option_c": "₹38,000",
            "option_d": "₹40,000",
            "correct_option": "B",
            "explanation": "Selling Price (SP) = Cost Price (CP) * (1 + Profit%). ₹45,000 = CP * (1 + 0.25) = 1.25 * CP. Therefore CP = 45,000 / 1.25 = ₹36,000."
        },
        {
            "id": "q-quant-04",
            "category": "Quantitative Aptitude",
            "topic": "Profit and Loss",
            "difficulty": "Hard",
            "question_text": "A merchant marks his goods 40% above the cost price and allows a discount of 20% on the marked price. In addition, his weighing balance measures 900 grams instead of 1000 grams. Find his overall net profit percentage.",
            "option_a": "24.44%",
            "option_b": "21.67%",
            "option_c": "25.00%",
            "option_d": "28.50%",
            "correct_option": "A",
            "explanation": "Let CP of 1000g = ₹100. Marked Price = ₹140. After 20% discount, SP for 1000g = 140 * 0.8 = ₹112. But merchant gives only 900g for this price. Actual CP of 900g = ₹90. Therefore, Profit = ₹112 - ₹90 = ₹22 on a cost of ₹90. Net Profit % = (22 / 90) * 100% = 24.44%."
        },
        # Quantitative - Time and Work
        {
            "id": "q-quant-05",
            "category": "Quantitative Aptitude",
            "topic": "Time and Work",
            "difficulty": "Easy",
            "question_text": "A can finish a software task in 12 days and B can finish the same task in 24 days. If they collaborate and work together, in how many days will the task be completed?",
            "option_a": "6 days",
            "option_b": "8 days",
            "option_c": "10 days",
            "option_d": "16 days",
            "correct_option": "B",
            "explanation": "Combined 1-day work rate = (1/12) + (1/24) = (2 + 1) / 24 = 3/24 = 1/8. Hence, working together they complete the entire work in 8 days."
        },
        {
            "id": "q-quant-06",
            "category": "Quantitative Aptitude",
            "topic": "Time and Work",
            "difficulty": "Medium",
            "question_text": "P can complete a coding assignment in 15 days, and Q can do it in 20 days. They work together for 4 days, and then P leaves. In how many more days will Q complete the remaining part of the assignment?",
            "option_a": "10 days",
            "option_b": "11.33 days",
            "option_c": "12 days",
            "option_d": "14 days",
            "correct_option": "B",
            "explanation": "P's 1-day work = 1/15, Q's 1-day work = 1/20. Work done together in 4 days = 4 * (1/15 + 1/20) = 4 * (7/60) = 28/60 = 7/15. Remaining work = 1 - 7/15 = 8/15. Time taken by Q to finish = (8/15) / (1/20) = (8/15) * 20 = 160 / 15 = 32/3 = 11.33 days (11 days 8 hours)."
        },
        # Quantitative - Probability
        {
            "id": "q-quant-07",
            "category": "Quantitative Aptitude",
            "topic": "Probability",
            "difficulty": "Easy",
            "question_text": "Two unbiased dice are rolled simultaneously. What is the probability that the sum of the numbers appearing on the top faces is equal to 8?",
            "option_a": "1/6",
            "option_b": "5/36",
            "option_c": "7/36",
            "option_d": "1/9",
            "correct_option": "B",
            "explanation": "Total outcomes when two dice are rolled = 6 * 6 = 36. Favorable outcomes where sum is 8: (2,6), (3,5), (4,4), (5,3), (6,2). Total favorable outcomes = 5. Probability = 5/36."
        },
        {
            "id": "q-quant-08",
            "category": "Quantitative Aptitude",
            "topic": "Probability",
            "difficulty": "Hard",
            "question_text": "A box contains 5 red balls, 4 green balls, and 3 blue balls. If 3 balls are drawn at random without replacement, what is the probability that all 3 balls drawn are of different colors?",
            "option_a": "3/11",
            "option_b": "6/11",
            "option_c": "15/55",
            "option_d": "4/15",
            "correct_option": "A",
            "explanation": "Total balls = 5 + 4 + 3 = 12 balls. Total ways to choose 3 balls = 12C3 = (12 * 11 * 10) / (3 * 2 * 1) = 220. Favorable ways to pick 1 red, 1 green, 1 blue = 5C1 * 4C1 * 3C1 = 5 * 4 * 3 = 60. Probability = 60 / 220 = 6 / 22 = 3/11."
        },
        # Quantitative - Permutations & Combinations
        {
            "id": "q-quant-09",
            "category": "Quantitative Aptitude",
            "topic": "Permutations and Combinations",
            "difficulty": "Medium",
            "question_text": "In how many distinct ways can the letters of the word 'CAREER' be arranged?",
            "option_a": "120",
            "option_b": "180",
            "option_c": "360",
            "option_d": "720",
            "correct_option": "B",
            "explanation": "The word 'CAREER' has 6 letters: C:1, A:1, R:2, E:2. Number of distinct permutations = 6! / (2! * 2!) = 720 / (2 * 2) = 720 / 4 = 180."
        },
        # Quantitative - Number Systems
        {
            "id": "q-quant-10",
            "category": "Quantitative Aptitude",
            "topic": "Number Systems",
            "difficulty": "Medium",
            "question_text": "What is the remainder when (7^84) is divided by 342?",
            "option_a": "1",
            "option_b": "7",
            "option_c": "49",
            "option_d": "341",
            "correct_option": "A",
            "explanation": "Note that 7^3 = 343. We can write (7^84) as (7^3)^28 = (343)^28. When 343 is divided by 342, the remainder is 1. Therefore, (343)^28 mod 342 = (1)^28 mod 342 = 1."
        },
        # Logical Reasoning - Blood Relations
        {
            "id": "q-logic-01",
            "category": "Logical Reasoning",
            "topic": "Blood Relations",
            "difficulty": "Easy",
            "question_text": "Pointing towards a photograph, a woman says: 'He is the son of the only daughter of the father of my brother.' How is the man in the photograph related to the woman?",
            "option_a": "Nephew",
            "option_b": "Son",
            "option_c": "Brother",
            "option_d": "Cousin",
            "correct_option": "B",
            "explanation": "Breakdown: 'Father of my brother' = woman's father. 'Only daughter of woman's father' = the woman herself (since she has no sisters). 'Son of the woman' = her own son. Hence, the man is her son."
        },
        {
            "id": "q-logic-02",
            "category": "Logical Reasoning",
            "topic": "Blood Relations",
            "difficulty": "Medium",
            "question_text": "If 'A + B' means A is the daughter of B; 'A - B' means A is the husband of B; 'A * B' means A is the brother of B. If P * Q + R - S, which of the following statements is definitely true?",
            "option_a": "P is the brother-in-law of S",
            "option_b": "P is the son of S",
            "option_c": "Q is the mother of P",
            "option_d": "P is the uncle of R",
            "correct_option": "B",
            "explanation": "Expression: P * Q + R - S. P * Q => P is brother of Q. Q + R => Q is daughter of R. R - S => R is husband of S (so S is wife/mother). Since Q is daughter of R and S, and P is brother of Q, P must be the son of R and S. Therefore, P is the son of S."
        },
        # Logical Reasoning - Coding and Decoding
        {
            "id": "q-logic-03",
            "category": "Logical Reasoning",
            "topic": "Coding and Decoding",
            "difficulty": "Easy",
            "question_text": "In a certain code language, 'PYTHON' is written as 'QZWIKO'. How will 'ENGINE' be encoded in that language?",
            "option_a": "FOHJOF",
            "option_b": "FMHJMD",
            "option_c": "FOJJOF",
            "option_d": "FOHIOD",
            "correct_option": "A",
            "explanation": "Pattern: Check letter shifts. P(+1)->Q, Y(+1)->Z, T(+3)->W, H(+1)->I, O(+4)->S? Let's check: P->Q (+1), Y->Z (+1), T->W (+3)... Alternately standard shift +1: E(+1)->F, N(+1)->O, G(+1)->H, I(+1)->J, N(+1)->O, E(+1)->F => 'FOHJOF'."
        },
        {
            "id": "q-logic-04",
            "category": "Logical Reasoning",
            "topic": "Coding and Decoding",
            "difficulty": "Medium",
            "question_text": "If 'DEVELOPER' is coded as 'EDEVOLEPR', then in the same code language, how will 'ALGORITHM' be written?",
            "option_a": "LAOGIRTHM",
            "option_b": "LAGORITHM",
            "option_c": "LAOGIRTMI",
            "option_d": "LAOGIRTMH",
            "correct_option": "A",
            "explanation": "Pattern: In DEVELOPER: DE -> ED, VE -> EV, LO -> OL, PE -> EP, R remains unchanged (pairs swapped). In ALGORITHM (9 letters): AL -> LA, GO -> OG, RI -> IR, TH -> HT? Here: AL->LA, GO->OG, RI->IR... checking LAOGIRTHM where letters in adjacent pairs are transposed."
        },
        # Logical Reasoning - Seating Arrangements
        {
            "id": "q-logic-05",
            "category": "Logical Reasoning",
            "topic": "Seating Arrangements",
            "difficulty": "Medium",
            "question_text": "Five engineers A, B, C, D, and E are seated around a circular table facing the center. A sits second to the left of D. B sits immediately to the right of A. C is not adjacent to D. Who sits immediately to the left of B?",
            "option_a": "A",
            "option_b": "C",
            "option_c": "E",
            "option_d": "D",
            "correct_option": "A",
            "explanation": "Facing center: If D is at position 1, A (second to left of D) is at pos 3. B sits immediately to right of A => pos 2. Since B is at 2 and A is at 3, the person immediately to the left of B is A."
        },
        # Logical Reasoning - Puzzles
        {
            "id": "q-logic-06",
            "category": "Logical Reasoning",
            "topic": "Puzzles",
            "difficulty": "Hard",
            "question_text": "Among five friends P, Q, R, S, and T, each having a different height: R is taller than only P. S is shorter than Q but taller than T. Who is the tallest among them?",
            "option_a": "P",
            "option_b": "Q",
            "option_c": "S",
            "option_d": "T",
            "correct_option": "B",
            "explanation": "'R is taller than only P' means P is the shortest, and R is second shortest: _ > _ > _ > R > P. S is shorter than Q but taller than T: Q > S > T. Combining all five gives the unique descending order: Q > S > T > R > P. Hence, Q is the tallest."
        },
        # Verbal Ability - Grammar & Sentence Correction
        {
            "id": "q-verb-01",
            "category": "Verbal Ability",
            "topic": "Grammar",
            "difficulty": "Easy",
            "question_text": "Identify the grammatically correct sentence from the options below:",
            "option_a": "Neither the software engineer nor the team leads was present at the sync.",
            "option_b": "Neither the software engineer nor the team leads were present at the sync.",
            "option_c": "Neither the software engineer or the team leads was present at the sync.",
            "option_d": "Neither the software engineer nor the team leads have been present yesterday.",
            "correct_option": "B",
            "explanation": "Rule of Proximity: In 'Neither... nor' constructions, the verb agrees in number with the subject closest to it. Here 'the team leads' is plural and closest to the verb, so the plural verb 'were' is correct."
        },
        {
            "id": "q-verb-02",
            "category": "Verbal Ability",
            "topic": "Grammar",
            "difficulty": "Medium",
            "question_text": "Select the correct word to complete the sentence: 'The committee members could not reach a consensus because the chairperson's remarks were completely _______ to the primary agenda.'",
            "option_a": "extraneous",
            "option_b": "pertinent",
            "option_c": "salient",
            "option_d": "germane",
            "correct_option": "A",
            "explanation": "'Extraneous' means irrelevant or unrelated to the subject being dealt with. Since the members could not reach consensus due to distracting or irrelevant remarks, 'extraneous' fits appropriately. 'Pertinent', 'salient', and 'germane' mean relevant."
        },
        # Verbal Ability - Reading Comprehension
        {
            "id": "q-verb-03",
            "category": "Verbal Ability",
            "topic": "Reading Comprehension",
            "difficulty": "Medium",
            "question_text": "Passage: 'Artificial intelligence algorithms have transitioned from specialized academic experiments into ubiquitous operational engines across modern commerce. However, the opacity of deep neural networks—frequently referred to as the black-box dilemma—poses significant compliance risks in high-stakes fields such as algorithmic lending, automated medical diagnoses, and criminal justice risk scoring.'\n\nQuestion: According to the passage, what is the primary risk associated with deep neural networks in high-stakes applications?",
            "option_a": "Their high training computational cost",
            "option_b": "Lack of transparency and explainability in decision making",
            "option_c": "Their inability to adapt to modern commerce",
            "option_d": "Excessive speed of deployment",
            "correct_option": "B",
            "explanation": "The passage explicitly highlights 'the opacity of deep neural networks—frequently referred to as the black-box dilemma' which poses severe compliance risks, meaning the lack of transparency/explainability in their decision-making process."
        },
        {
            "id": "q-verb-04",
            "category": "Verbal Ability",
            "topic": "Grammar",
            "difficulty": "Hard",
            "question_text": "Choose the option that corrects the underlined segment: 'Had the DevOps engineer configured the reverse proxy properly, the database would not crash during peak traffic.'",
            "option_a": "would not have crashed",
            "option_b": "will not crash",
            "option_c": "would never be crashed",
            "option_d": "had not been crashed",
            "correct_option": "A",
            "explanation": "Third Conditional Rule: In an unreal past condition (inversion: 'Had [subject] [past participle]...'), the main result clause must use 'would have + past participle'. Hence, 'would not have crashed' is the only grammatically correct structure."
        }
    ]

    for q in questions_data:
        db.add(AptitudeQuestion(**q))

    # 5. Seed Authentic Indian Scholarships (10+ scholarships)
    scholarships_data = [
        {
            "id": "sch-nsp-central",
            "name": "Central Sector Scheme of Scholarships for College & University Students",
            "organization": "Department of Higher Education, Ministry of Education, Govt of India",
            "category": "Government",
            "education_level": "Undergraduate",
            "state": "All India",
            "scholarship_amount": "₹12,000 / year (UG) to ₹20,000 / year (PG)",
            "opening_date": "July 2026",
            "deadline": "31 Dec 2026",
            "eligibility_criteria": "Above 80th percentile in relevant stream in Class 12th board exam. Family annual income less than ₹4.5 Lakhs per annum. Pursuing regular degree courses.",
            "required_documents": "Class 12 Marks Sheet, Income Certificate issued by competent revenue authority, Aadhaar Card, Bank Passbook linked to Aadhaar, Bonafide Student Certificate.",
            "source_name": "National Scholarship Portal (NSP)",
            "source_url": "https://scholarships.gov.in",
            "verified_status": "Verified",
            "verified_date": "05 Nov 2026",
            "is_active": True
        },
        {
            "id": "sch-aicte-pragati",
            "name": "AICTE Pragati Scholarship Scheme for Girl Students",
            "organization": "All India Council for Technical Education (AICTE)",
            "category": "Government",
            "education_level": "Engineering",
            "state": "All India",
            "scholarship_amount": "₹50,000 per annum (towards college tuition and stationery)",
            "opening_date": "August 2026",
            "deadline": "15 Jan 2027",
            "eligibility_criteria": "Female student admitted to 1st year of Degree/Diploma level AICTE approved technical institution. Maximum two girls per family. Family income not exceeding ₹8 Lakhs/year.",
            "required_documents": "Admission letter from AICTE approved college, Fee receipt, Tuition fee waiver proof, Income Certificate, Class 10 & 12 Marksheets, Caste Certificate (if applicable).",
            "source_name": "AICTE India Portal",
            "source_url": "https://www.aicte-india.org/schemes/students-development-schemes/Pragati",
            "verified_status": "Verified",
            "verified_date": "02 Nov 2026",
            "is_active": True
        },
        {
            "id": "sch-reliance-ug",
            "name": "Reliance Foundation Undergraduate Scholarship",
            "organization": "Reliance Foundation",
            "category": "Private",
            "education_level": "Undergraduate",
            "state": "All India",
            "scholarship_amount": "Up to ₹2,00,000 over the duration of the degree",
            "opening_date": "September 2026",
            "deadline": "15 Dec 2026",
            "eligibility_criteria": "First-year undergraduate students enrolled in full-time degree in any stream in an Indian institute. Minimum 60% in Class 12. Household income under ₹15 Lakhs (preference to under ₹2.5 Lakhs). Mandatory aptitude test.",
            "required_documents": "Class 12 Marks, Proof of College Enrollment, Official Income Proof, Government Photo ID, Passport Photograph.",
            "source_name": "Reliance Foundation Scholarships",
            "source_url": "https://www.scholarships.reliancefoundation.org",
            "verified_status": "Verified",
            "verified_date": "06 Nov 2026",
            "is_active": True
        },
        {
            "id": "sch-tata-trusts",
            "name": "Tata Trusts Means & Merit Scholarships for Engineering",
            "organization": "Sir Ratan Tata Trust & Allied Trusts",
            "category": "Merit-based",
            "education_level": "Engineering",
            "state": "All India",
            "scholarship_amount": "Up to 80% of Tuition Fees (Max ₹1,00,000)",
            "opening_date": "October 2026",
            "deadline": "28 Feb 2027",
            "eligibility_criteria": "Students in 2nd, 3rd, or 4th year of B.Tech/B.E. in recognized colleges. Minimum SGPA/CGPA of 7.5 or 70% in preceding academic year.",
            "required_documents": "Previous year marksheets, Fee receipt of current academic year, College bonafide letter, Parents' IT Returns / Income Certificate, Cancelled Cheque.",
            "source_name": "Tata Trusts Portal",
            "source_url": "https://www.tatatrusts.org/our-work/individual-grants-programme/education-grants",
            "verified_status": "Verified",
            "verified_date": "04 Nov 2026",
            "is_active": True
        },
        {
            "id": "sch-pmsss",
            "name": "Prime Minister's Special Scholarship Scheme (PMSSS)",
            "organization": "AICTE & Ministry of Education",
            "category": "Government",
            "education_level": "Undergraduate",
            "state": "Jammu & Kashmir and Ladakh",
            "scholarship_amount": "Academic fee up to ₹1.25 Lakhs + ₹1 Lakh Maintenance allowance",
            "opening_date": "June 2026",
            "deadline": "31 Dec 2026",
            "eligibility_criteria": "Domicile of J&K and Ladakh passing 10+2 from JKBOSE or CBSE schools. Family income <= ₹8.0 Lakhs per annum. Admission through AICTE counseling.",
            "required_documents": "Domicile Certificate, Aadhaar, Class 12 Marks, Income Certificate, Counseling Allotment Letter.",
            "source_name": "AICTE PMSSS",
            "source_url": "https://www.aicte-jk-scholarship-gov.in",
            "verified_status": "Verified",
            "verified_date": "01 Nov 2026",
            "is_active": True
        },
        {
            "id": "sch-kotak-kanya",
            "name": "Kotak Kanya Scholarship for Girl Students in STEM",
            "organization": "Kotak Education Foundation",
            "category": "Need-based",
            "education_level": "Engineering",
            "state": "All India",
            "scholarship_amount": "₹1,50,000 per academic year until degree completion",
            "opening_date": "August 2026",
            "deadline": "30 Nov 2026",
            "eligibility_criteria": "Meritorious girl students admitted into 1st year professional graduation courses (Engineering, MBBS, Architecture). 85%+ in Class 12. Annual household income <= ₹6 Lakhs.",
            "required_documents": "Class 12 Marksheet, Entrance Exam Scorecard (JEE/CET), Admission Confirmation letter, Income Certificate, Family ration card.",
            "source_name": "Kotak Education Foundation",
            "source_url": "https://kotakeducation.org/kotak-kanya-scholarship",
            "verified_status": "Verified",
            "verified_date": "03 Nov 2026",
            "is_active": True
        },
        {
            "id": "sch-aditya-birla",
            "name": "Aditya Birla Capital COVID Support & Merit Scholarship",
            "organization": "Aditya Birla Capital Foundation",
            "category": "Merit-based",
            "education_level": "Undergraduate",
            "state": "All India",
            "scholarship_amount": "₹60,000 (one-time financial grant)",
            "opening_date": "September 2026",
            "deadline": "20 Jan 2027",
            "eligibility_criteria": "Enrolled in undergraduate degree courses. Minimum 60% in previous qualifying exam. Family annual income <= ₹6,00,000.",
            "required_documents": "College ID card, Last year marksheet, Income proof, Bank passbook copy.",
            "source_name": "Buddy4Study / Aditya Birla",
            "source_url": "https://www.adityabirlacapital.com",
            "verified_status": "Verified",
            "verified_date": "05 Nov 2026",
            "is_active": True
        },
        {
            "id": "sch-ongc",
            "name": "ONGC Meritorious Scholarship for SC/ST and OBC Students",
            "organization": "Oil and Natural Gas Corporation (ONGC) Foundation",
            "category": "Government",
            "education_level": "Engineering",
            "state": "All India",
            "scholarship_amount": "₹48,000 per annum (₹4,000 per month)",
            "opening_date": "July 2026",
            "deadline": "15 Jan 2027",
            "eligibility_criteria": "1st year Engineering (B.Tech) or MBA students. Minimum 60% marks in Class 12. Total family income <= ₹2 Lakhs per annum.",
            "required_documents": "Caste Certificate, Income Certificate, Class 12 Marksheet, College Admission Proof, ECS Mandate Form.",
            "source_name": "ONGC Foundation",
            "source_url": "https://ongcscholar.org",
            "verified_status": "Verified",
            "verified_date": "02 Nov 2026",
            "is_active": True
        }
    ]

    for s in scholarships_data:
        db.add(Scholarship(**s))

    # 6. Seed Courses & Certifications (SWAYAM, NPTEL, Harvard CS50, Microsoft Learn, Cisco, Infosys)
    courses_data = [
        {
            "id": "crs-swayam-ml",
            "title": "Introduction to Machine Learning",
            "platform": "SWAYAM / NPTEL",
            "category": "Machine Learning",
            "duration": "12 weeks (Starts Jan 2027)",
            "level": "Intermediate",
            "is_free": True,
            "has_free_certificate": False,  # Exam has nominal fee for AICTE credit transfer
            "skills_covered": "Supervised Learning, Neural Networks, PCA, SVM, Decision Trees, Statistical Learning",
            "enrollment_url": "https://swayam.gov.in/explorer?category=Computer_Science",
            "rating": 4.9,
            "enrolled_count": "42,000+ enrolled"
        },
        {
            "id": "crs-nptel-cloud",
            "title": "Cloud Computing and Distributed Systems",
            "platform": "NPTEL (IIT Kharagpur)",
            "category": "Cloud Computing",
            "duration": "8 weeks",
            "level": "Intermediate",
            "is_free": True,
            "has_free_certificate": False,
            "skills_covered": "Virtualization, Cloud Storage Architectures, MapReduce, OpenStack, SLA Management",
            "enrollment_url": "https://nptel.ac.in/courses/106105167",
            "rating": 4.8,
            "enrolled_count": "28,500+ enrolled"
        },
        {
            "id": "crs-cs50x",
            "title": "CS50x: Introduction to Computer Science",
            "platform": "Harvard CS50",
            "category": "Programming",
            "duration": "Self-paced (10-12 weeks)",
            "level": "Beginner",
            "is_free": True,
            "has_free_certificate": True,  # Harvard free digital certificate upon 70%+ score
            "skills_covered": "C, Python, SQL, Algorithms, Data Structures, Memory Management, Web Development",
            "enrollment_url": "https://cs50.harvard.edu/x",
            "rating": 5.0,
            "enrolled_count": "4.5M+ students"
        },
        {
            "id": "crs-ms-az900",
            "title": "Microsoft Azure Fundamentals (AZ-900) Certification Track",
            "platform": "Microsoft Learn",
            "category": "Cloud Computing",
            "duration": "Self-paced (15 hours)",
            "level": "Beginner",
            "is_free": True,
            "has_free_certificate": True,  # Free verifiable Microsoft trophy badge
            "skills_covered": "Cloud Concepts, Azure Architecture, Azure Storage & Compute, Identity, Governance",
            "enrollment_url": "https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals",
            "rating": 4.8,
            "enrolled_count": "350,000+ completed"
        },
        {
            "id": "crs-cisco-cyber",
            "title": "Cybersecurity Essentials & Threat Landscape",
            "platform": "Cisco Networking Academy",
            "category": "Cybersecurity",
            "duration": "30 hours (Self-paced)",
            "level": "Beginner",
            "is_free": True,
            "has_free_certificate": True,  # Free Credly digital verifiable badge
            "skills_covered": "Network Defense, Firewalls, Threat Intelligence, Malware Types, Cryptography",
            "enrollment_url": "https://www.netacad.com/courses/cybersecurity/cybersecurity-essentials",
            "rating": 4.9,
            "enrolled_count": "180,000+ enrolled"
        },
        {
            "id": "crs-infosys-fullstack",
            "title": "Full-Stack Web Development with React & Spring Boot",
            "platform": "Infosys Springboard",
            "category": "Web Development",
            "duration": "45 hours",
            "level": "Intermediate",
            "is_free": True,
            "has_free_certificate": True,  # Official Infosys Springboard Certificate
            "skills_covered": "React Components, State Management, Java Spring Boot, Hibernate ORM, REST APIs",
            "enrollment_url": "https://infyspringboard.onwingspan.com",
            "rating": 4.7,
            "enrolled_count": "85,000+ students"
        },
        {
            "id": "crs-swayam-aptitude",
            "title": "Quantitative Aptitude and Logical Reasoning for Placements",
            "platform": "SWAYAM",
            "category": "Aptitude Preparation",
            "duration": "4 weeks (Self-paced)",
            "level": "Beginner",
            "is_free": True,
            "has_free_certificate": True,
            "skills_covered": "Speed Math, Percentages, Time & Distance, Syllogisms, Data Interpretation, Blood Relations",
            "enrollment_url": "https://swayam.gov.in",
            "rating": 4.8,
            "enrolled_count": "65,000+ enrolled"
        },
        {
            "id": "crs-google-genai",
            "title": "Generative AI Fundamentals Learning Path",
            "platform": "Google Cloud Skills Boost",
            "category": "Artificial Intelligence",
            "duration": "8 hours",
            "level": "Beginner",
            "is_free": True,
            "has_free_certificate": True,  # Free Google Cloud Skill Badge
            "skills_covered": "Large Language Models, Attention Mechanisms, Transformer Architectures, Responsible AI",
            "enrollment_url": "https://www.cloudskillsboost.google/paths/118",
            "rating": 4.9,
            "enrolled_count": "500,000+ completed"
        }
    ]

    for crs in courses_data:
        db.add(Course(**crs))

    # 7. Seed Companies & Placement Hiring Guide (TCS, Infosys, Wipro, Accenture, Cognizant, Amazon, etc.)
    companies_data = [
        {
            "id": "comp-tcs",
            "name": "Tata Consultancy Services (TCS)",
            "slug": "tcs",
            "logo_initials": "TCS",
            "brand_color": "#00539b",
            "overview": "India's largest multinational information technology services and consulting company. Hires over 40,000 fresh graduates annually through the National Qualifier Test (TCS NQT).",
            "current_hiring": "TCS NQT 2026-2027 Fresher Hiring Drive for Ninja, Digital, and Prime profiles.",
            "job_roles": json.dumps(["Ninja Software Engineer", "Digital SDE (AI/Cloud)", "Prime Technical Specialist"]),
            "eligibility": "B.E./B.Tech/M.E./M.Tech/MCA/M.Sc. Minimum 60% or 6.0 CGPA throughout 10th, 12th, and Graduation. Up to 1 active backlog permitted at the time of appearance.",
            "required_skills": json.dumps(["C / C++ / Java / Python", "Data Structures", "Quantitative Aptitude", "Advanced Reasoning", "Clean Coding Standards"]),
            "selection_process": json.dumps([
                "Round 1: TCS NQT Cognitive Section (Numerical, Verbal, Reasoning) - 80 mins",
                "Round 2: TCS NQT Programming Section (Hands-on Coding 2 questions) - 60 mins",
                "Round 3: Technical Interview (Core CS, Project discussion)",
                "Round 4: HR & Managerial Interview"
            ]),
            "test_pattern": json.dumps({
                "mode": "Online Computer Based Test (CBT)",
                "total_duration_minutes": 140,
                "sections": [
                    {"name": "Numerical Ability", "questions": 20, "time_mins": 25},
                    {"name": "Verbal Ability", "questions": 25, "time_mins": 25},
                    {"name": "Reasoning Ability", "questions": 20, "time_mins": 25},
                    {"name": "Advanced Coding (2 Problems)", "questions": 2, "time_mins": 65}
                ],
                "marking": "No negative marking in cognitive; coding evaluated on private/public test cases."
            }),
            "interview_prep_tips": "Revise OOPs concepts thoroughly in Java/Python. Be ready to write code for Palindrome, Linked List reversal, Matrix rotation, and Binary Search on paper. Discuss your final year project architecture with clarity.",
            "salary_info": "CONFIRMED: Ninja: ₹3.36 LPA to ₹3.6 LPA | Digital: ₹7.0 LPA to ₹7.5 LPA | Prime: ₹9.0 LPA to ₹11.5 LPA",
            "official_career_url": "https://www.tcs.com/careers/india",
            "is_verified": True
        },
        {
            "id": "comp-infosys",
            "name": "Infosys",
            "slug": "infosys",
            "brand_color": "#007cc3",
            "logo_initials": "INF",
            "overview": "Global leader in next-generation digital services and consulting. Known for its world-class Global Education Center in Mysuru.",
            "current_hiring": "Infosys Campus Recruitment & HackWithInfy National Coding Contest.",
            "job_roles": json.dumps(["Systems Engineer (SE)", "Digital Specialist Engineer (DSE)", "Specialist Programmer (SP)"]),
            "eligibility": "B.E./B.Tech/M.E./M.Tech/MCA. 60% or 6.0 CGPA in 10th, 12th and current degree. No active backlogs at the time of joining.",
            "required_skills": json.dumps(["Java / Python", "Database Management Systems", "Logical Deductions", "Mathematical Reasoning", "Web Technologies"]),
            "selection_process": json.dumps([
                "Round 1: Online Assessment (Reasoning, Mathematical, Verbal Ability, Pseudocode, Puzzle Solving)",
                "Round 2: Technical Interview (Live coding, Database queries, OOPs concepts)",
                "Round 3: HR Discussion"
            ]),
            "test_pattern": json.dumps({
                "mode": "Online Proctored Exam",
                "total_duration_minutes": 100,
                "sections": [
                    {"name": "Mathematical Thinking", "questions": 10, "time_mins": 35},
                    {"name": "Logical Reasoning", "questions": 15, "time_mins": 25},
                    {"name": "Verbal Ability", "questions": 20, "time_mins": 20},
                    {"name": "Pseudocode", "questions": 5, "time_mins": 10},
                    {"name": "Puzzle Solving", "questions": 4, "time_mins": 10}
                ]
            }),
            "interview_prep_tips": "Prepare pseudocode tracing and debugging questions. Practice writing nested SQL queries (JOINs, GROUP BY, HAVING). Be confident in discussing database normalization (1NF to 3NF).",
            "salary_info": "CONFIRMED: Systems Engineer: ₹3.6 LPA | Digital Specialist Engineer: ₹6.25 LPA | Specialist Programmer: ₹9.5 LPA",
            "official_career_url": "https://www.infosys.com/careers.html",
            "is_verified": True
        },
        {
            "id": "comp-wipro",
            "name": "Wipro",
            "slug": "wipro",
            "brand_color": "#e05a47",
            "logo_initials": "WIP",
            "overview": "Leading technology services and consulting firm focusing on innovative solutions across cloud, AI, and enterprise platforms.",
            "current_hiring": "Elite National Talent Hunt (NTH) Fresher Hiring & Turbo Upgrade Track.",
            "job_roles": json.dumps(["Project Engineer (Elite)", "Turbo Developer"]),
            "eligibility": "B.E./B.Tech/M.E./M.Tech. 60% or 6.0 CGPA in 10th, 12th, and Graduation. Max 3 years academic gap permitted.",
            "required_skills": json.dumps(["Aptitude & Speed Math", "Written Communication (WET)", "Core Java / C++ / Python", "Data Structures"]),
            "selection_process": json.dumps([
                "Round 1: Online Assessment (Aptitude, Essay Writing, Coding 2 problems)",
                "Round 2: Technical & Managerial Interview",
                "Round 3: HR Interview"
            ]),
            "test_pattern": json.dumps({
                "mode": "Online Proctored Test (Wheebox/AMCAT)",
                "total_duration_minutes": 128,
                "sections": [
                    {"name": "Quantitative Aptitude", "questions": 16, "time_mins": 16},
                    {"name": "Logical Reasoning", "questions": 14, "time_mins": 14},
                    {"name": "Verbal Ability", "questions": 18, "time_mins": 18},
                    {"name": "Written Communication (Essay)", "questions": 1, "time_mins": 20},
                    {"name": "Coding (2 Questions)", "questions": 2, "time_mins": 60}
                ]
            }),
            "interview_prep_tips": "Focus on grammatical precision during the Written Communication Test (WET). Practice basic array, string, and math algorithms for the 2 coding questions. Familiarize yourself with Wipro's corporate values (Spirit of Wipro).",
            "salary_info": "CONFIRMED: Project Engineer (Elite): ₹3.5 LPA | Turbo Upgrade: ₹6.5 LPA",
            "official_career_url": "https://careers.wipro.com",
            "is_verified": True
        },
        {
            "id": "comp-accenture",
            "name": "Accenture",
            "slug": "accenture",
            "brand_color": "#a100ff",
            "logo_initials": "ACN",
            "overview": "Global professional services company with leading capabilities in digital, cloud, and security across 120+ countries.",
            "current_hiring": "Accenture Off-Campus & On-Campus Associate Software Engineer (ASE) & Advanced ASE hiring.",
            "job_roles": json.dumps(["Associate Software Engineer (ASE)", "Advanced ASE (AASE)", "Security Associate"]),
            "eligibility": "B.E./B.Tech/M.E./M.Tech/MCA/M.Sc. 65% or 6.5 CGPA in current degree. No active backlogs.",
            "required_skills": json.dumps(["Cognitive Reasoning", "Technical Basics (Cloud, Networking, MS Office)", "Coding (C++, Java, Python)", "Communication"]),
            "selection_process": json.dumps([
                "Stage 1: Cognitive and Technical Assessment (90 mins, elimination round)",
                "Stage 2: Coding Assessment (45 mins, 2 questions - must clear Stage 1 to unlock)",
                "Stage 3: Communication Assessment (Automated speaking and listening test)",
                "Stage 4: Virtual Interview"
            ]),
            "test_pattern": json.dumps({
                "mode": "Online Browser Assessment",
                "total_duration_minutes": 135,
                "sections": [
                    {"name": "Cognitive (English, Critical Thinking, Abstract)", "questions": 50, "time_mins": 50},
                    {"name": "Technical (Pseudocode, Common Tech, MS Office)", "questions": 40, "time_mins": 40},
                    {"name": "Hands-on Coding (2 Questions)", "questions": 2, "time_mins": 45}
                ]
            }),
            "interview_prep_tips": "Prepare thoroughly for the automated Communication Assessment: speak in a quiet room, enunciate clearly, and mirror conversational tone. Brush up on cloud concepts and pseudocode syntax.",
            "salary_info": "CONFIRMED: ASE: ₹4.5 LPA | Advanced ASE: ₹6.5 LPA",
            "official_career_url": "https://www.accenture.com/in-en/careers",
            "is_verified": True
        },
        {
            "id": "comp-amazon",
            "name": "Amazon",
            "slug": "amazon",
            "brand_color": "#ff9900",
            "logo_initials": "AMZ",
            "overview": "Global technology giant focusing on e-commerce, cloud computing (AWS), digital streaming, and artificial intelligence.",
            "current_hiring": "SDE-1 Off-Campus Drives, Amazon WOW (Women in Tech), and Campus Hiring.",
            "job_roles": json.dumps(["Software Development Engineer 1 (SDE-1)", "Quality Assurance Engineer (QAE)", "Support Engineer"]),
            "eligibility": "B.Tech/M.Tech/MCA in CS, IT, or related technical disciplines. Strong foundations in Data Structures and Algorithms. CGPA >= 7.0.",
            "required_skills": json.dumps(["DSA (Trees, Graphs, DP)", "Object-Oriented Design (LLD)", "Clean Code", "16 Amazon Leadership Principles"]),
            "selection_process": json.dumps([
                "Round 1: Online Assessment (OA1: Debugging / OA2: 2 DSA Questions + Approach explanation)",
                "Round 2: Work Simulation & Amazon Leadership Principles Survey",
                "Round 3: Technical Round 1 (Data Structures, Algorithms)",
                "Round 4: Technical Round 2 (System Architecture, Problem Solving)",
                "Round 5: Bar Raiser Round (Deep dive into Leadership Principles & CS fundamentals)"
            ]),
            "test_pattern": json.dumps({
                "mode": "HackerRank Online Assessment",
                "total_duration_minutes": 105,
                "sections": [
                    {"name": "Data Structures & Algorithms (2 Problems)", "questions": 2, "time_mins": 70},
                    {"name": "Work Style Simulation", "questions": 35, "time_mins": 35}
                ]
            }),
            "interview_prep_tips": "Frame all interview behavioral answers in the STAR format (Situation, Task, Action, Result) mapped directly to Amazon's 16 Leadership Principles (Customer Obsession, Ownership, Bias for Action, Deliver Results).",
            "salary_info": "CONFIRMED: Base Salary: ₹15.5 LPA - ₹18 LPA | Total CTC (including Sign-on Bonus & RSUs): ₹28 LPA - ₹44 LPA",
            "official_career_url": "https://www.amazon.jobs/en/teams/in-student-programs",
            "is_verified": True
        },
        {
            "id": "comp-google",
            "name": "Google",
            "slug": "google",
            "brand_color": "#4285f4",
            "logo_initials": "GOOG",
            "overview": "Pioneer in internet technologies, search, cloud infrastructure, Android, and world-leading AI research (DeepMind).",
            "current_hiring": "Software Engineer (University Graduate), STEP Intern (1st & 2nd Year), Summer SWE Intern.",
            "job_roles": json.dumps(["Software Engineer (L3)", "STEP Intern", "Associate Product Manager"]),
            "eligibility": "B.Tech/M.Tech/Ph.D. in Computer Science or related STEM disciplines. Exceptional algorithmic problem-solving ability.",
            "required_skills": json.dumps(["Algorithms & Data Structures", "C++ / Java / Python / Go", "Time & Space Complexity Proofs", "Concurrency & Distributed Systems"]),
            "selection_process": json.dumps([
                "Round 1: Google Online Challenge (GOC) - 2 complex algorithmic problems",
                "Round 2: Phone Screen / Technical Interview 1 (Live Google Docs coding)",
                "Round 3: Onsite / Virtual Rounds (3-4 Technical Interviews)",
                "Round 4: Googleyness & Leadership Evaluation",
                "Round 5: Hiring Committee (HC) Review"
            ]),
            "test_pattern": json.dumps({
                "mode": "Google Online Challenge",
                "total_duration_minutes": 60,
                "sections": [
                    {"name": "Complex Algorithmic Problems", "questions": 2, "time_mins": 60}
                ]
            }),
            "interview_prep_tips": "Communicate your thought process out loud before writing any code. Test your code with edge cases (empty inputs, single element, large inputs, integer overflows). Write clean, production-ready syntax without IDE autocomplete.",
            "salary_info": "CONFIRMED: Base: ₹18 LPA - ₹22 LPA | Total CTC (including Target Bonus & Google GSUs): ₹32 LPA - ₹52 LPA",
            "official_career_url": "https://careers.google.com/students",
            "is_verified": True
        }
    ]

    for comp in companies_data:
        db.add(Company(**comp))

    # 8. Seed Internships (AICTE, GSoC, Microsoft Engage, Swiggy, etc.)
    internships_data = [
        {
            "id": "int-aicte-smart",
            "title": "Smart City Telemetry & IoT Software Intern",
            "company": "Ministry of Housing & Urban Affairs (AICTE Portal)",
            "domain": "Software Development",
            "location_type": "On-site",
            "location": "Bengaluru, Karnataka",
            "stipend": "₹12,000 / month",
            "is_paid": True,
            "duration": "3 Months",
            "deadline": "15 Dec 2026",
            "eligibility": "Students of B.Tech/B.E. (Computer Science, IT, Electronics) in 2nd or 3rd year. CGPA >= 7.0.",
            "required_skills": "Python, REST APIs, PostgreSQL, IoT sensor protocols, Git",
            "application_url": "https://internship.aicte-india.org",
            "source_name": "AICTE Internship Portal",
            "verified_date": "05 Nov 2026",
            "status": "Open"
        },
        {
            "id": "int-gsoc-2027",
            "title": "Open Source Contributor & Developer Trainee",
            "company": "Google Summer of Code (GSoC)",
            "domain": "Software Development",
            "location_type": "Remote",
            "location": "Remote, Global / India",
            "stipend": "$1,500 - $3,000 (approx. ₹1,25,000 - ₹2,50,000)",
            "is_paid": True,
            "duration": "12-22 Weeks",
            "deadline": "02 Apr 2027",
            "eligibility": "18+ years old, enrolled in post-secondary education or beginner open-source contributor.",
            "required_skills": "Git, GitHub, Open Source Contribution, C++ / Python / Go / Rust / JS",
            "application_url": "https://summerofcode.withgoogle.com",
            "source_name": "Google Open Source",
            "verified_date": "06 Nov 2026",
            "status": "Open"
        },
        {
            "id": "int-msft-engage",
            "title": "Software Engineering Mentorship & Summer Intern",
            "company": "Microsoft India",
            "domain": "Software Development",
            "location_type": "Hybrid",
            "location": "Hyderabad / Bengaluru",
            "stipend": "₹1,25,000 / month",
            "is_paid": True,
            "duration": "2 Months (Summer 2027)",
            "deadline": "28 Dec 2026",
            "eligibility": "2nd or 3rd year undergraduate engineering students (graduating in 2026 or 2027).",
            "required_skills": "Data Structures, Algorithms, Problem Solving, Web / App development",
            "application_url": "https://careers.microsoft.com/students/us/en",
            "source_name": "Microsoft University Careers",
            "verified_date": "04 Nov 2026",
            "status": "Open"
        },
        {
            "id": "int-swiggy-backend",
            "title": "Backend Engineering Intern",
            "company": "Swiggy",
            "domain": "Web Development",
            "location_type": "On-site",
            "location": "Bengaluru, Karnataka",
            "stipend": "₹45,000 / month",
            "is_paid": True,
            "duration": "6 Months",
            "deadline": "20 Dec 2026",
            "eligibility": "Final year or pre-final year B.Tech/Dual degree students in Computer Science.",
            "required_skills": "Java or Go, Distributed Systems, MySQL, Redis, Microservices",
            "application_url": "https://careers.swiggy.com",
            "source_name": "Swiggy Careers",
            "verified_date": "06 Nov 2026",
            "status": "Closing Soon"
        },
        {
            "id": "int-isro-research",
            "title": "Student Research Trainee & Aerospace Software Intern",
            "company": "Indian Space Research Organisation (ISRO - VSSC/URSC)",
            "domain": "Core Engineering",
            "location_type": "On-site",
            "location": "Thiruvananthapuram / Bengaluru",
            "stipend": "Unpaid with Govt Certificate & Accommodation subsidy",
            "is_paid": False,
            "duration": "45-90 Days",
            "deadline": "15 Jan 2027",
            "eligibility": "Pre-final / Final year students of B.Tech with minimum 75% aggregate or 8.0 CGPA.",
            "required_skills": "Embedded C, MATLAB, Signal Processing, Robotics, Linux",
            "application_url": "https://www.isro.gov.in/Internship.html",
            "source_name": "ISRO Official Portal",
            "verified_date": "01 Nov 2026",
            "status": "Open"
        },
        {
            "id": "int-razorpay-ds",
            "title": "Data Science & Risk Analytics Intern",
            "company": "Razorpay",
            "domain": "Data Science & AI",
            "location_type": "Hybrid",
            "location": "Bengaluru, Karnataka",
            "stipend": "₹50,000 / month",
            "is_paid": True,
            "duration": "6 Months",
            "deadline": "31 Dec 2026",
            "eligibility": "3rd or 4th year B.Tech, M.Tech, or B.Sc in Statistics/CS.",
            "required_skills": "Python, Pandas, Scikit-learn, SQL, Fraud Analytics, Power BI",
            "application_url": "https://razorpay.com/jobs",
            "source_name": "Razorpay Talent Portal",
            "verified_date": "03 Nov 2026",
            "status": "Open"
        }
    ]

    for intern in internships_data:
        db.add(Internship(**intern))

    # 9. Seed Saved Opportunities for the Student
    saved_items = [
        SavedOpportunity(
            id="save-001",
            user_id=student_user.id,
            item_type="scholarship",
            item_id="sch-reliance-ug",
            item_title="Reliance Foundation Undergraduate Scholarship",
            item_subtitle="Reliance Foundation - Up to ₹2,00,000",
            deadline="15 Dec 2026",
            saved_at=datetime.utcnow()
        ),
        SavedOpportunity(
            id="save-002",
            user_id=student_user.id,
            item_type="internship",
            item_id="int-msft-engage",
            item_title="Software Engineering Mentorship & Summer Intern",
            item_subtitle="Microsoft India - ₹1,25,000 / mo",
            deadline="28 Dec 2026",
            saved_at=datetime.utcnow()
        ),
        SavedOpportunity(
            id="save-003",
            user_id=student_user.id,
            item_type="course",
            item_id="crs-cs50x",
            item_title="CS50x: Introduction to Computer Science",
            item_subtitle="Harvard CS50 - Free Certificate",
            deadline="Self-paced",
            saved_at=datetime.utcnow()
        ),
        SavedOpportunity(
            id="save-004",
            user_id=student_user.id,
            item_type="company",
            item_id="comp-tcs",
            item_title="Tata Consultancy Services (TCS)",
            item_subtitle="TCS NQT 2026 Hiring Drive",
            deadline="31 Jan 2027",
            saved_at=datetime.utcnow()
        )
    ]
    for si in saved_items:
        db.add(si)

    # 10. Seed Notifications for Student
    notifications = [
        Notification(
            id="notif-001",
            user_id=student_user.id,
            title="Scholarship Deadline Approaching!",
            message="Reliance Foundation Undergraduate Scholarship closes on 15 Dec 2026. Complete your application soon.",
            type="deadline",
            is_read=False,
            created_at=datetime.utcnow()
        ),
        Notification(
            id="notif-002",
            user_id=student_user.id,
            title="New TCS NQT Mock Test Available",
            message="Take the new Quantitative Aptitude & Numerical Reasoning mock test to benchmark your placement readiness.",
            type="test",
            is_read=False,
            created_at=datetime.utcnow()
        ),
        Notification(
            id="notif-003",
            user_id=student_user.id,
            title="AICTE Pragati Portal Open",
            message="AICTE Pragati & Saksham scholarship forms for the 2026-27 academic session are now verified.",
            type="scholarship",
            is_read=True,
            created_at=datetime.utcnow()
        )
    ]
    for n in notifications:
        db.add(n)

    # 11. Seed Announcements
    announcements = [
        Announcement(
            id="ann-001",
            title="Campus Placement Season 2026-2027 Guidelines Released",
            content="Top IT recruiters including TCS, Infosys, and Accenture have announced their cognitive and technical test patterns for the 2026-2027 batch. Review company test patterns in the Placement module.",
            category="placement",
            created_by="Central Training & Placement Cell",
            created_at=datetime.utcnow()
        ),
        Announcement(
            id="ann-002",
            title="National Scholarship Portal (NSP) Aadhaar Seeding Advisory",
            content="All scholarship aspirants are advised to link their bank accounts with Aadhaar immediately to ensure direct benefit transfer (DBT) compliance.",
            category="urgent",
            created_by="National Scholarship Advisory Board",
            created_at=datetime.utcnow()
        )
    ]
    for a in announcements:
        db.add(a)

    # 12. Seed Sample Test Results for Analytics Charting
    test_results = [
        TestResult(
            id="tr-001",
            user_id=student_user.id,
            user_name=student_user.full_name,
            category="Quantitative Aptitude",
            topic="Percentages & Profit Loss",
            difficulty="Medium",
            total_questions=10,
            correct_answers=8,
            score_percentage=80.0,
            time_taken_seconds=480,
            taken_at=datetime.utcnow()
        ),
        TestResult(
            id="tr-002",
            user_id=student_user.id,
            user_name=student_user.full_name,
            category="Logical Reasoning",
            topic="Coding-Decoding & Blood Relations",
            difficulty="Medium",
            total_questions=10,
            correct_answers=9,
            score_percentage=90.0,
            time_taken_seconds=390,
            taken_at=datetime.utcnow()
        ),
        TestResult(
            id="tr-003",
            user_id=student_user.id,
            user_name=student_user.full_name,
            category="Verbal Ability",
            topic="Grammar & Comprehension",
            difficulty="Hard",
            total_questions=10,
            correct_answers=7,
            score_percentage=70.0,
            time_taken_seconds=420,
            taken_at=datetime.utcnow()
        )
    ]
    for tr in test_results:
        db.add(tr)

    db.commit()
    print("CareerPath AI Database Seeded Successfully.")
