"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  PlusCircle,
  Trash2,
  Users,
  GraduationCap,
  BookOpen,
  Briefcase,
  FileCheck2,
  Megaphone,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Layers,
  Sparkles
} from "lucide-react";
import { adminApi } from "@/lib/api";
import { useApp } from "@/lib/context";

export default function AdminDashboardPage() {
  const { role, switchRole } = useApp();

  const [activeTab, setActiveTab] = useState<"overview" | "scholarships" | "courses" | "internships" | "questions" | "announcements" | "users">("overview");

  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states for creating new items
  const [newSch, setNewSch] = useState({
    name: "",
    organization: "",
    category: "Government",
    education_level: "Undergraduate",
    state: "All India",
    scholarship_amount: "₹50,000 / year",
    opening_date: "Nov 2026",
    deadline: "31 Jan 2027",
    eligibility_criteria: "Family income < ₹6 LPA, minimum 60% in Class 12th.",
    required_documents: "Class 12 Marks, Income Certificate, Bank Passbook, Aadhaar.",
    source_name: "National Portal",
    source_url: "https://scholarships.gov.in",
  });

  const [newCourse, setNewCourse] = useState({
    title: "",
    platform: "SWAYAM",
    category: "Programming",
    duration: "8 weeks",
    level: "Beginner",
    is_free: true,
    has_free_certificate: true,
    skills_covered: "Core concepts, Problem solving",
    enrollment_url: "https://swayam.gov.in",
  });

  const [newIntern, setNewIntern] = useState({
    title: "",
    company: "",
    domain: "Software Development",
    location_type: "Remote",
    location: "Bengaluru, India",
    stipend: "₹25,000 / month",
    is_paid: true,
    duration: "3 Months",
    deadline: "15 Jan 2027",
    eligibility: "Pre-final / Final year students in B.Tech.",
    required_skills: "Python, SQL, REST APIs",
    application_url: "https://careers.google.com",
    source_name: "Official Careers",
  });

  const [newQ, setNewQ] = useState({
    category: "Quantitative Aptitude",
    topic: "Percentages",
    difficulty: "Medium",
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "A",
    explanation: "",
  });

  const [newAnn, setNewAnn] = useState({
    title: "",
    content: "",
    category: "general",
  });

  const [actionSuccessMsg, setActionSuccessMsg] = useState("");

  const refreshData = () => {
    setLoading(true);
    Promise.all([adminApi.getStats(), adminApi.getUsers(), adminApi.getAnnouncements()])
      .then(([s, u, a]) => {
        setStats(s);
        setUsers(u);
        setAnnouncements(a);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    refreshData();
  }, []);

  const triggerNotice = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(""), 3500);
    refreshData();
  };

  const handleAddScholarship = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.addScholarship(newSch);
      triggerNotice("Scholarship added and verified on student portal!");
      setNewSch({ ...newSch, name: "" });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.addCourse(newCourse);
      triggerNotice("Course published successfully!");
      setNewCourse({ ...newCourse, title: "" });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddInternship = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.addInternship(newIntern);
      triggerNotice("Internship published to student portal!");
      setNewIntern({ ...newIntern, title: "", company: "" });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.addQuestion(newQ);
      triggerNotice("Aptitude problem added to active mock exam question pool!");
      setNewQ({ ...newQ, question_text: "", option_a: "", option_b: "", option_c: "", option_d: "", explanation: "" });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleBroadcastAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createAnnouncement(newAnn);
      triggerNotice("Announcement broadcast to all student notification feeds!");
      setNewAnn({ title: "", content: "", category: "general" });
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-800 via-indigo-900 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/30 backdrop-blur-md text-xs font-semibold text-purple-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Administrator Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Portal Governance & Content Management
          </h1>
          <p className="text-xs sm:text-sm text-purple-100/90">
            Publish verified scholarships, courses, and internship openings, create aptitude questions, and manage announcements.
          </p>
        </div>

        {role !== "admin" && (
          <button
            onClick={() => switchRole("admin")}
            className="px-4 py-2 rounded-xl bg-purple-500 text-white font-bold text-xs hover:bg-purple-600 transition-colors shadow-md shrink-0"
          >
            Activate Full Admin Privileges
          </button>
        )}
      </div>

      {actionSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* 2. Admin Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800 text-xs font-bold">
        {[
          { id: "overview", label: "System Overview" },
          { id: "scholarships", label: "+ Add Scholarship" },
          { id: "courses", label: "+ Add Course" },
          { id: "internships", label: "+ Publish Internship" },
          { id: "questions", label: "+ Create Aptitude Problem" },
          { id: "announcements", label: "Broadcast Announcement" },
          { id: "users", label: "User Directory" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-t-xl transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border-t-2 border-indigo-600 shadow-xs"
                : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 3. TAB: System Overview Stats */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Registered Students", value: stats?.total_users || 2, icon: Users, color: "text-blue-500" },
              { label: "Active Scholarships", value: stats?.total_scholarships || 8, icon: GraduationCap, color: "text-purple-500" },
              { label: "Verified Courses", value: stats?.total_courses || 8, icon: BookOpen, color: "text-indigo-500" },
              { label: "Internships Published", value: stats?.total_internships || 6, icon: Briefcase, color: "text-emerald-500" },
              { label: "Aptitude Exam Pool", value: `${stats?.total_questions || 20} Questions`, icon: FileCheck2, color: "text-amber-500" },
              { label: "Total Tests Attempted", value: stats?.total_tests_taken || 3, icon: CheckCircle2, color: "text-teal-500" },
              { label: "Average Test Score", value: `${stats?.average_test_score || 80.0}%`, icon: Sparkles, color: "text-pink-500" },
              { label: "Pending Submissions", value: "0 In Queue", icon: AlertCircle, color: "text-green-500" },
            ].map((st, idx) => {
              const Icon = st.icon;
              return (
                <div key={idx} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-xs text-slate-500 font-medium">{st.label}</span>
                    <Icon className={`w-4 h-4 ${st.color}`} />
                  </div>
                  <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {st.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Opportunity Verification & Quality Assurance Policy
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              CareerPath AI enforces strict provenance checks. All newly published scholarship schemes must include verifiable official domains (e.g. scholarships.gov.in, aicte-india.org, reliancefoundation.org). Any outdated opportunity automatically cascades to archive status once deadlines elapse.
            </p>
          </div>
        </div>
      )}

      {/* 4. TAB: Add Scholarship */}
      {activeTab === "scholarships" && (
        <form onSubmit={handleAddScholarship} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-w-3xl">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Publish New Scholarship Scheme
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Scholarship Name</label>
              <input
                type="text"
                value={newSch.name}
                onChange={(e) => setNewSch({ ...newSch, name: e.target.value })}
                placeholder="e.g. ONGC Foundation Merit Grant"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Awarding Organization</label>
              <input
                type="text"
                value={newSch.organization}
                onChange={(e) => setNewSch({ ...newSch, organization: e.target.value })}
                placeholder="e.g. Ministry of Education / Corporate"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Scholarship Amount</label>
              <input
                type="text"
                value={newSch.scholarship_amount}
                onChange={(e) => setNewSch({ ...newSch, scholarship_amount: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Application Deadline</label>
              <input
                type="text"
                value={newSch.deadline}
                onChange={(e) => setNewSch({ ...newSch, deadline: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Official Application URL</label>
              <input
                type="url"
                value={newSch.source_url}
                onChange={(e) => setNewSch({ ...newSch, source_url: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Category</label>
              <select
                value={newSch.category}
                onChange={(e) => setNewSch({ ...newSch, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                <option value="Government">Government</option>
                <option value="Private">Private</option>
                <option value="Merit-based">Merit-based</option>
                <option value="Need-based">Need-based</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">Eligibility Criteria</label>
            <textarea
              rows={2}
              value={newSch.eligibility_criteria}
              onChange={(e) => setNewSch({ ...newSch, eligibility_criteria: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Publish Scholarship</span>
          </button>
        </form>
      )}

      {/* 5. TAB: Add Course */}
      {activeTab === "courses" && (
        <form onSubmit={handleAddCourse} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-w-3xl">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Publish New Certified Course
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Course Title</label>
              <input
                type="text"
                value={newCourse.title}
                onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                placeholder="e.g. Cloud Native DevOps with Docker"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Platform / Provider</label>
              <select
                value={newCourse.platform}
                onChange={(e) => setNewCourse({ ...newCourse, platform: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                <option value="SWAYAM">SWAYAM</option>
                <option value="NPTEL">NPTEL</option>
                <option value="Harvard CS50">Harvard CS50</option>
                <option value="Microsoft Learn">Microsoft Learn</option>
                <option value="Cisco Networking Academy">Cisco Networking Academy</option>
                <option value="Infosys Springboard">Infosys Springboard</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Course Duration</label>
              <input
                type="text"
                value={newCourse.duration}
                onChange={(e) => setNewCourse({ ...newCourse, duration: e.target.value })}
                placeholder="e.g. 6 weeks"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Enrollment Link</label>
              <input
                type="url"
                value={newCourse.enrollment_url}
                onChange={(e) => setNewCourse({ ...newCourse, enrollment_url: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">Skills Acquired</label>
            <input
              type="text"
              value={newCourse.skills_covered}
              onChange={(e) => setNewCourse({ ...newCourse, skills_covered: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Publish Course</span>
          </button>
        </form>
      )}

      {/* 6. TAB: Publish Internship */}
      {activeTab === "internships" && (
        <form onSubmit={handleAddInternship} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-w-3xl">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Publish Internship Opportunity
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Internship Role</label>
              <input
                type="text"
                value={newIntern.title}
                onChange={(e) => setNewIntern({ ...newIntern, title: e.target.value })}
                placeholder="e.g. AI Research Intern"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Company / Organization</label>
              <input
                type="text"
                value={newIntern.company}
                onChange={(e) => setNewIntern({ ...newIntern, company: e.target.value })}
                placeholder="e.g. AICTE / Tech Team"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Stipend</label>
              <input
                type="text"
                value={newIntern.stipend}
                onChange={(e) => setNewIntern({ ...newIntern, stipend: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Application Deadline</label>
              <input
                type="text"
                value={newIntern.deadline}
                onChange={(e) => setNewIntern({ ...newIntern, deadline: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Application Portal Link</label>
              <input
                type="url"
                value={newIntern.application_url}
                onChange={(e) => setNewIntern({ ...newIntern, application_url: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Work Mode</label>
              <select
                value={newIntern.location_type}
                onChange={(e) => setNewIntern({ ...newIntern, location_type: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">Required Skills</label>
            <input
              type="text"
              value={newIntern.required_skills}
              onChange={(e) => setNewIntern({ ...newIntern, required_skills: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Publish Internship</span>
          </button>
        </form>
      )}

      {/* 7. TAB: Create Aptitude Problem */}
      {activeTab === "questions" && (
        <form onSubmit={handleAddQuestion} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 max-w-3xl">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Create Aptitude MCQ Problem
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Category</label>
              <select
                value={newQ.category}
                onChange={(e) => setNewQ({ ...newQ, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                <option value="Quantitative Aptitude">Quantitative Aptitude</option>
                <option value="Logical Reasoning">Logical Reasoning</option>
                <option value="Verbal Ability">Verbal Ability</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Topic</label>
              <input
                type="text"
                value={newQ.topic}
                onChange={(e) => setNewQ({ ...newQ, topic: e.target.value })}
                placeholder="e.g. Profit and Loss"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Difficulty</label>
              <select
                value={newQ.difficulty}
                onChange={(e) => setNewQ({ ...newQ, difficulty: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">Question Statement</label>
            <textarea
              rows={3}
              value={newQ.question_text}
              onChange={(e) => setNewQ({ ...newQ, question_text: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold block mb-1">Option A</label>
              <input
                type="text"
                value={newQ.option_a}
                onChange={(e) => setNewQ({ ...newQ, option_a: e.target.value })}
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Option B</label>
              <input
                type="text"
                value={newQ.option_b}
                onChange={(e) => setNewQ({ ...newQ, option_b: e.target.value })}
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Option C</label>
              <input
                type="text"
                value={newQ.option_c}
                onChange={(e) => setNewQ({ ...newQ, option_c: e.target.value })}
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Option D</label>
              <input
                type="text"
                value={newQ.option_d}
                onChange={(e) => setNewQ({ ...newQ, option_d: e.target.value })}
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border rounded-lg"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold block mb-1">Correct Option Key</label>
              <select
                value={newQ.correct_option}
                onChange={(e) => setNewQ({ ...newQ, correct_option: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">Detailed Step-by-Step Explanation</label>
            <textarea
              rows={2}
              value={newQ.explanation}
              onChange={(e) => setNewQ({ ...newQ, explanation: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
              required
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Question to Pool</span>
          </button>
        </form>
      )}

      {/* 8. TAB: Broadcast Announcements */}
      {activeTab === "announcements" && (
        <div className="space-y-6 max-w-3xl">
          <form onSubmit={handleBroadcastAnnouncement} className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-purple-600" />
              Broadcast Portal Announcement
            </h3>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-slate-700 dark:text-slate-300">Announcement Title</label>
              <input
                type="text"
                value={newAnn.title}
                onChange={(e) => setNewAnn({ ...newAnn, title: e.target.value })}
                placeholder="e.g. TCS NQT Registration Deadline Extension"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-slate-700 dark:text-slate-300">Broadcast Content</label>
              <textarea
                rows={3}
                value={newAnn.content}
                onChange={(e) => setNewAnn({ ...newAnn, content: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl"
                required
              />
            </div>

            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md"
            >
              Broadcast Now
            </button>
          </form>

          {/* Previous Announcements */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Active Announcements</h4>
            <div className="space-y-2">
              {announcements.map((a) => (
                <div key={a.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span>{a.title}</span>
                    <span className="text-[10px] text-slate-400">{a.created_at}</span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{a.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 9. TAB: User Directory */}
      {activeTab === "users" && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Registered Student & Administrator Directory
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Full Name</th>
                  <th className="py-2.5 px-3">Email Address</th>
                  <th className="py-2.5 px-3">Assigned Role</th>
                  <th className="py-2.5 px-3">College</th>
                  <th className="py-2.5 px-3">Degree</th>
                  <th className="py-2.5 px-3">Registered Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100">
                      {u.full_name}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500">{u.email}</td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          u.role === "admin"
                            ? "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
                            : "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{u.college}</td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{u.degree}</td>
                    <td className="py-2.5 px-3 text-slate-400">{u.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
