"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Building2,
  Search,
  ExternalLink,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  ShieldCheck,
  Briefcase,
  Layers,
  ArrowRight
} from "lucide-react";
import { companiesApi } from "@/lib/api";
import { useApp } from "@/lib/context";

export default function CompaniesPage() {
  const { user } = useApp();
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [savedSlugs, setSavedSlugs] = useState<Record<string, boolean>>({
    tcs: true,
  });

  useEffect(() => {
    companiesApi
      .getAll()
      .then((data) => setCompanies(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleSave = async (slug: string) => {
    try {
      const res = await companiesApi.save(slug, user?.email || "student@careerpath.ai");
      setSavedSlugs((prev) => ({
        ...prev,
        [slug]: res.saved,
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const filtered = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.overview.toLowerCase().includes(search.toLowerCase()) ||
      (c.job_roles || []).some((r: string) => r.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-800 via-indigo-800 to-slate-900 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5 text-blue-200" />
            <span>Module 5 • Campus Placement & Recruiter Intelligence</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Top Recruiter Test Patterns & Placement Guides
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            Detailed hiring patterns, eligibility criteria, exam syllabus, and confirmed salary structures for TCS, Infosys, Wipro, Accenture, Amazon, and Google.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-blue-200">
            ✓ Confirmed Salary vs Estimates Labeled
          </span>
        </div>
      </div>

      {/* 2. Search Bar */}
      <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400 ml-2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company (TCS, Infosys, Wipro, Amazon, Google) or job roles..."
          className="w-full bg-transparent text-xs sm:text-sm text-slate-800 dark:text-slate-100 focus:outline-none"
        />
      </div>

      {/* 3. Companies Listing Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Loading placement guides...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <p className="text-sm">No companies found matching "{search}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((comp) => {
            const isSaved = !!savedSlugs[comp.slug];
            return (
              <div
                key={comp.id}
                className="group p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-800 transition-all flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Company Top Bar */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm text-white shadow-md"
                        style={{ backgroundColor: comp.brand_color || "#3b82f6" }}
                      >
                        {comp.logo_initials}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                            {comp.name}
                          </h3>
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xs text-slate-400 font-medium">
                          {comp.current_hiring}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleSave(comp.slug)}
                      className={`p-2 rounded-xl border transition-colors ${
                        isSaved
                          ? "bg-indigo-50 text-indigo-600 border-indigo-300 dark:bg-indigo-950 dark:border-indigo-800"
                          : "text-slate-400 hover:text-indigo-600 border-slate-200 dark:border-slate-800"
                      }`}
                      title={isSaved ? "Saved in Tracker" : "Save for placement prep"}
                    >
                      {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                    </button>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {comp.overview}
                  </p>

                  {/* Job Roles Chips */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Target Job Roles:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(comp.job_roles || []).map((role: string, rIdx: number) => (
                        <span
                          key={rIdx}
                          className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Salary Structure (Clearly distinguishing confirmed vs estimated) */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                      Salary & Compensation Breakdown:
                    </span>
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 leading-snug">
                      {comp.salary_info}
                    </p>
                  </div>

                  {/* Academic Eligibility */}
                  <div className="text-xs text-slate-500 space-y-0.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      Eligibility:
                    </span>{" "}
                    <span>{comp.eligibility}</span>
                  </div>
                </div>

                {/* Bottom Card Actions */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <a
                    href={comp.official_career_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-slate-500 hover:text-indigo-600 flex items-center gap-1"
                  >
                    <span>Official Careers Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <Link
                    href={`/companies/${comp.slug}`}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <span>Test Pattern & Prep</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
