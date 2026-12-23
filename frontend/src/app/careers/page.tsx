"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  Search,
  Sparkles,
  ArrowRight,
  Code,
  Cpu,
  BarChart3,
  ShieldCheck,
  Cloud,
  Globe,
  Palette,
  Landmark,
  Wrench,
  Rocket,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
  GraduationCap
} from "lucide-react";
import { careersApi } from "@/lib/api";
import { useApp } from "@/lib/context";

const iconMap: Record<string, React.ElementType> = {
  Code,
  Cpu,
  BarChart3,
  ShieldCheck,
  Cloud,
  Globe,
  Palette,
  Landmark,
  Wrench,
  Rocket,
};

export default function CareerGuidancePage() {
  const { user } = useApp();
  const [careers, setCareers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // AI Career Recommendation Quiz Modal
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizSkills, setQuizSkills] = useState("Python, JavaScript, SQL, DSA");
  const [quizInterests, setQuizInterests] = useState("Software, AI, Cloud");
  const [quizRecommendations, setQuizRecommendations] = useState<any[] | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);

  useEffect(() => {
    careersApi
      .getAll()
      .then((data) => setCareers(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    "Technology & Engineering",
    "Advanced Computing",
    "Analytics & Intelligence",
    "Security & Defense",
    "Infrastructure & Operations",
    "Software Engineering",
    "Design & Product",
    "Public Sector & Civil Services",
    "Hardware & Systems",
    "Business & Innovation",
  ];

  const filteredCareers = careers.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "All" || c.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const handleRunRecommendation = async () => {
    setQuizLoading(true);
    try {
      const skillsArray = quizSkills.split(",").map((s) => s.trim()).filter(Boolean);
      const interestsArray = quizInterests.split(",").map((i) => i.trim()).filter(Boolean);
      const res = await careersApi.recommend(skillsArray, interestsArray, user?.degree);
      setQuizRecommendations(res.recommendations);
    } catch (e) {
      console.error(e);
    } finally {
      setQuizLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      {/* 1. Header & AI Matcher Callout */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-xl">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <Compass className="w-3.5 h-3.5 text-blue-200" />
            <span>Module 1 • Comprehensive Career Exploration</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Engineering & Technology Career Roadmaps
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Detailed 4-phase learning milestones, technical skill requirements, expected salary brackets, and industry certifications across 10 in-demand domains.
          </p>
        </div>

        <button
          onClick={() => {
            setIsQuizOpen(true);
            handleRunRecommendation();
          }}
          className="px-5 py-3 rounded-2xl bg-white text-indigo-700 hover:bg-blue-50 font-bold text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 shrink-0 group"
        >
          <Sparkles className="w-4 h-4 text-indigo-600 group-hover:scale-110 transition-transform" />
          <span>AI Career Matcher</span>
        </button>
      </div>

      {/* 2. Search & Category Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search career domains, skills, or job roles..."
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          />
        </div>

        {/* Category Dropdown/Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {categories.map((cat, idx) => (
              <option key={idx} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. Careers Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Loading career specializations...</p>
        </div>
      ) : filteredCareers.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <p className="text-sm">No career specializations match your filter criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCareers.map((c) => {
            const Icon = iconMap[c.icon_name] || Compass;
            return (
              <div
                key={c.id}
                className="group p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-800 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:bg-gradient-to-tr group-hover:from-blue-600 group-hover:to-purple-600 group-hover:text-white transition-all shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {c.category}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {c.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {c.description}
                    </p>
                  </div>

                  {/* Necessary Skills Chips */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Core Skills:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(c.necessary_skills || []).slice(0, 4).map((s: string, sIdx: number) => (
                        <span
                          key={sIdx}
                          className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-medium"
                        >
                          {s}
                        </span>
                      ))}
                      {(c.necessary_skills || []).length > 4 && (
                        <span className="px-1.5 py-0.5 text-[10px] text-slate-400 font-semibold">
                          +{c.necessary_skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* CTC Salary Bracket */}
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">Expected CTC:</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                      {c.salary_range}
                    </span>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-400">
                    4 Phase Roadmap
                  </span>
                  <Link
                    href={`/careers/${c.slug}`}
                    className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform"
                  >
                    <span>View Roadmap</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. AI Career Matcher Interactive Modal */}
      {isQuizOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    AI Career Recommendation Engine
                  </h3>
                  <p className="text-xs text-slate-400">
                    Analyzes your skills & academic background to compute match percentages
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsQuizOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Close ✕
              </button>
            </div>

            {/* Inputs */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Your Current Skills (Comma Separated)
                </label>
                <input
                  type="text"
                  value={quizSkills}
                  onChange={(e) => setQuizSkills(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Career Interests / Aspirations
                </label>
                <input
                  type="text"
                  value={quizInterests}
                  onChange={(e) => setQuizInterests(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <button
                onClick={handleRunRecommendation}
                disabled={quizLoading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-xs shadow-md hover:from-blue-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2"
              >
                {quizLoading ? (
                  <span>Computing Skill Overlap & Heuristics...</span>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Re-calculate Recommendations</span>
                  </>
                )}
              </button>
            </div>

            {/* Recommendations Output */}
            {quizRecommendations && (
              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Top Recommended Pathways:
                </h4>
                <div className="space-y-3">
                  {quizRecommendations.slice(0, 3).map((rec, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                            #{idx + 1}
                          </span>
                          <h5 className="font-bold text-sm text-slate-900 dark:text-white">
                            {rec.title}
                          </h5>
                        </div>
                        <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                          {rec.match_score}% Match
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {rec.fit_reason}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-xs">
                        <span className="text-slate-400">
                          CTC: <strong className="text-emerald-600">{rec.salary_range}</strong>
                        </span>
                        <Link
                          href={`/careers/${rec.slug}`}
                          onClick={() => setIsQuizOpen(false)}
                          className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                        >
                          <span>Explore Roadmap</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
