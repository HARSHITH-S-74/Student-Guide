"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Search,
  Award,
  Clock,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Sparkles,
  Star,
  Users
} from "lucide-react";
import { coursesApi } from "@/lib/api";
import { useApp } from "@/lib/context";

export default function CoursesPage() {
  const { user } = useApp();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [platform, setPlatform] = useState("All");
  const [level, setLevel] = useState("All");
  const [freeCertOnly, setFreeCertOnly] = useState(false);

  // Saved courses tracker
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({
    "crs-cs50x": true,
  });

  const fetchCourses = () => {
    setLoading(true);
    coursesApi
      .getAll({
        search: search || undefined,
        category: category === "All" ? undefined : category,
        platform: platform === "All" ? undefined : platform,
        level: level === "All" ? undefined : level,
        free_certificate_only: freeCertOnly ? true : undefined,
      })
      .then((data) => setCourses(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCourses();
  }, [category, platform, level, freeCertOnly]);

  const handleToggleSave = async (id: string) => {
    try {
      const res = await coursesApi.save(id, user?.email || "student@careerpath.ai");
      setSavedIds((prev) => ({
        ...prev,
        [id]: res.saved,
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const platforms = [
    "All",
    "SWAYAM",
    "NPTEL",
    "Harvard CS50",
    "Microsoft Learn",
    "Cisco Networking Academy",
    "Infosys Springboard",
    "Google Cloud Skills Boost",
  ];

  const categories = [
    "All",
    "Programming",
    "Artificial Intelligence",
    "Machine Learning",
    "Data Science",
    "Web Development",
    "Cybersecurity",
    "Cloud Computing",
    "Aptitude Preparation",
  ];

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-blue-200" />
            <span>Module 4 • Course & Certification Explorer</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Free Online Courses with Recognized Certificates
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Curated premier tracks from Government of India (SWAYAM, NPTEL), Harvard University, Microsoft Learn, Cisco Networking Academy, and Infosys Springboard.
          </p>
        </div>

        <button
          onClick={() => setFreeCertOnly(!freeCertOnly)}
          className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            freeCertOnly
              ? "bg-emerald-400 text-emerald-950 shadow-lg"
              : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{freeCertOnly ? "✓ Showing Free Certs Only" : "Filter: Free Certificates"}</span>
        </button>
      </div>

      {/* 2. Filter Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchCourses()}
            placeholder="Search courses by title, skills (Python, Docker, SQL), or provider..."
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              {categories.map((c, idx) => (
                <option key={idx} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Platform Provider
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              {platforms.map((p, idx) => (
                <option key={idx} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Difficulty Tier
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Course Cards Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Retrieving verified course offerings...</p>
        </div>
      ) : courses.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <p className="text-sm">No courses match the chosen filter combinations.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((crs) => {
            const isSaved = !!savedIds[crs.id];
            return (
              <div
                key={crs.id}
                className="group p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-800 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                      {crs.platform}
                    </span>
                    <button
                      onClick={() => handleToggleSave(crs.id)}
                      className={`p-1.5 rounded-lg border transition-colors ${
                        isSaved
                          ? "bg-indigo-50 text-indigo-600 border-indigo-300 dark:bg-indigo-950 dark:border-indigo-800"
                          : "text-slate-400 hover:text-indigo-600 border-transparent"
                      }`}
                      title={isSaved ? "Saved" : "Save Course"}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {crs.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1 font-semibold text-amber-500">
                        <Star className="w-3.5 h-3.5 fill-current" /> {crs.rating}
                      </span>
                      <span>•</span>
                      <span>{crs.level}</span>
                      <span>•</span>
                      <span>{crs.duration}</span>
                    </div>
                  </div>

                  {/* Badges: Free & Free Certificate */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {crs.is_free && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        ✓ 100% Free Audit
                      </span>
                    )}
                    {crs.has_free_certificate ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                        🏅 Free Certificate
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-slate-400">
                        AICTE Credit Transfer
                      </span>
                    )}
                  </div>

                  {/* Skills Covered */}
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Skills Acquired:
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {crs.skills_covered}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">
                    {crs.enrolled_count}
                  </span>
                  <a
                    href={crs.enrollment_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <span>Enroll on Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
