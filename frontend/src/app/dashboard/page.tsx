"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  GraduationCap,
  Sparkles,
  BookOpen,
  Briefcase,
  FileCheck2,
  Calendar,
  Clock,
  ArrowRight,
  Trash2,
  ExternalLink,
  Flame,
  Award,
  CheckCircle2,
  Building2,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { useApp } from "@/lib/context";
import { studentApi } from "@/lib/api";
import { DonutProgress, AccuracyBarChart, ScoreProgressChart } from "@/components/DataCharts";

export default function StudentDashboardPage() {
  const { user } = useApp();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = () => {
    setLoading(true);
    studentApi
      .getDashboard(user?.email || "student@careerpath.ai")
      .then((data) => setDashboardData(data))
      .catch((err) => {
        console.error("Dashboard fetch error:", err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, [user?.email]);

  const handleRemoveSaved = async (itemId: string) => {
    try {
      await studentApi.removeSavedItem(itemId, user?.email || "student@careerpath.ai");
      // Update local state
      setDashboardData((prev: any) => ({
        ...prev,
        saved_opportunities: prev.saved_opportunities.filter(
          (item: any) => item.id !== itemId && item.item_id !== itemId
        ),
      }));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading && !dashboardData) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Personalizing your student dashboard...</p>
      </div>
    );
  }

  const student = dashboardData?.student || user;
  const stats = dashboardData?.stats;
  const savedOpportunities = dashboardData?.saved_opportunities || [];
  const categoryAnalytics = dashboardData?.category_analytics || [];
  const upcomingScholarships = dashboardData?.upcoming_scholarships || [];
  const latestInternships = dashboardData?.latest_internships || [];
  const recommendedCareers = dashboardData?.recommended_careers || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* 1. Welcome & Personalized Student Greeting */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-blue-100">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Campus Placement Cohort 2026</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {student?.full_name || "Harshith"}!
            </h1>

            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-xl">
              {student?.degree} {student?.specialization} • {student?.college_name || "Engineering College"} ({student?.current_year || "3rd Year"})
            </p>

            {/* Student skills badges */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-blue-200">Registered Skills:</span>
              {(student?.skills || ["Python", "Java", "React", "SQL", "DSA"]).map((s: string, idx: number) => (
                <span key={idx} className="px-2 py-0.5 rounded-md bg-white/10 text-white text-[11px] font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Profile Completion Meter */}
          <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 shrink-0">
            <DonutProgress
              percentage={student?.profile_completion_pct || 85}
              size={80}
              strokeWidth={8}
              label="Complete"
            />
            <div className="space-y-1">
              <p className="text-xs font-bold text-white">Profile Readiness</p>
              <p className="text-[11px] text-blue-200">
                CGPA: <span className="font-bold text-white">{student?.cgpa || "8.55"}</span>
              </p>
              <Link
                href="/profile"
                className="inline-block text-[11px] font-bold text-amber-300 hover:underline pt-0.5"
              >
                Edit Profile →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Aptitude Tests Taken", value: stats?.total_tests_taken || 3, icon: FileCheck2, color: "text-blue-500", note: "Weekly Mock Ready" },
          { label: "Average Test Score", value: `${stats?.average_score || 82.5}%`, icon: Award, color: "text-purple-500", note: "+4.2% from last week" },
          { label: "Saved Opportunities", value: savedOpportunities.length, icon: BookOpen, color: "text-emerald-500", note: "In your tracker" },
          { label: "Placement Streak", value: "4 Days 🔥", icon: Flame, color: "text-orange-500", note: "Daily problem solved" },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={idx}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
            >
              <div className="flex items-center justify-between pb-2">
                <span className="text-xs text-slate-500 font-medium">{item.label}</span>
                <Icon className={`w-4 h-4 ${item.color}`} />
              </div>
              <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {item.value}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 font-medium">{item.note}</p>
            </div>
          );
        })}
      </div>

      {/* 3. Aptitude Test Analytics & Career Match Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Aptitude Analytics & Visual Charts (6 cols) */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Placement Aptitude Competency
              </h2>
              <p className="text-xs text-slate-400">
                Cognitive accuracy across TCS, Infosys & Wipro formats
              </p>
            </div>
            <Link
              href="/aptitude"
              className="px-3 py-1 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
            >
              Take Mock Exam
            </Link>
          </div>

          {/* Bar accuracy chart */}
          <AccuracyBarChart data={categoryAnalytics} />

          {/* Score trend progression */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2">
              Recent Mock Examination Score Progression
            </span>
            <ScoreProgressChart scores={[]} />
          </div>
        </div>

        {/* Right: AI-Recommended Career Pathways (6 cols) */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                AI Career Matches for Your Profile
              </h2>
              <p className="text-xs text-slate-400">
                Calculated from your skills: Python, React, SQL & DSA
              </p>
            </div>
            <Link
              href="/careers"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Explore Roadmaps →
            </Link>
          </div>

          <div className="space-y-3">
            {recommendedCareers.map((c: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between hover:border-indigo-400 transition-colors"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                      {c.title}
                    </h4>
                    <span className="text-[10px] font-black px-1.5 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      {c.match_score}% Match
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Expected CTC: <span className="text-emerald-600 dark:text-emerald-400 font-bold">{c.salary_range}</span>
                  </p>
                </div>
                <Link
                  href={`/careers/${c.slug}`}
                  className="px-3 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 rounded-lg transition-colors"
                >
                  Roadmap →
                </Link>
              </div>
            ))}
          </div>

          {/* Quick AI Advisor Prompt */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-blue-500/10 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                Want tailored advice on your career choice?
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Ask CareerPath AI to generate a 6-month roadmap for you.
              </p>
            </div>
            <Link
              href="/ai-chat"
              className="px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs shrink-0"
            >
              Ask AI
            </Link>
          </div>
        </div>
      </div>

      {/* 4. Upcoming Deadlines & Saved Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Saved Opportunities (7 cols) */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Saved Opportunities Tracker
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-semibold">
              {savedOpportunities.length} Saved
            </span>
          </div>

          {savedOpportunities.length === 0 ? (
            <div className="py-10 text-center text-slate-400 space-y-2">
              <p className="text-xs">You haven't bookmarked any opportunities yet.</p>
              <Link
                href="/scholarships"
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Browse Scholarships & Internships →
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {savedOpportunities.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                        {item.item_type}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Deadline: {item.deadline}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleRemoveSaved(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 transition-colors rounded-lg"
                      title="Remove bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Scholarship Deadlines (5 cols) */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-red-500" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Urgent Scholarship Deadlines
              </h2>
            </div>
            <Link
              href="/scholarships"
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              All Alerts →
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingScholarships.map((sch: any, idx: number) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <h4 className="font-bold text-slate-800 dark:text-slate-100 truncate">
                    {sch.name}
                  </h4>
                  <span className="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-2 py-0.5 rounded-full shrink-0">
                    {sch.deadline}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {sch.amount}
                  </span>
                  <a
                    href={sch.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <span>Apply on Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
