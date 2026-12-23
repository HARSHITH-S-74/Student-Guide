"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Search,
  Filter,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Calendar,
  Award,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  ChevronDown
} from "lucide-react";
import { scholarshipsApi } from "@/lib/api";
import { useApp } from "@/lib/context";

export default function ScholarshipsPage() {
  const { user } = useApp();
  const [scholarships, setScholarships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [educationLevel, setEducationLevel] = useState("All");
  const [category, setCategory] = useState("All");
  const [stateFilter, setStateFilter] = useState("All");

  // Saved state
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({
    "sch-reliance-ug": true,
  });

  // Eligibility Checker Modal State
  const [activeCheckScholarship, setActiveCheckScholarship] = useState<any | null>(null);
  const [checkGender, setCheckGender] = useState("Male");
  const [checkIncome, setCheckIncome] = useState(3.5);
  const [checkMarks, setCheckMarks] = useState(85.0);
  const [checkState, setCheckState] = useState("Karnataka");
  const [eligibilityResult, setEligibilityResult] = useState<any | null>(null);
  const [checking, setChecking] = useState(false);

  const fetchScholarships = () => {
    setLoading(true);
    scholarshipsApi
      .getAll({
        search: search || undefined,
        education_level: educationLevel === "All" ? undefined : educationLevel,
        category: category === "All" ? undefined : category,
        state: stateFilter === "All" ? undefined : stateFilter,
      })
      .then((data) => setScholarships(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchScholarships();
  }, [educationLevel, category, stateFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchScholarships();
  };

  const handleToggleSave = async (id: string) => {
    try {
      const res = await scholarshipsApi.save(id, user?.email || "student@careerpath.ai");
      setSavedIds((prev) => ({
        ...prev,
        [id]: res.saved,
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRunEligibilityCheck = async () => {
    if (!activeCheckScholarship) return;
    setChecking(true);
    try {
      const res = await scholarshipsApi.checkEligibility({
        scholarship_id: activeCheckScholarship.id,
        education_level: "Undergraduate",
        family_income_lakhs: checkIncome,
        percentage_or_cgpa: checkMarks,
        gender: checkGender,
        state: checkState,
      });
      setEligibilityResult(res);
    } catch (e: any) {
      alert("Error checking eligibility: " + e.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-700 via-teal-700 to-blue-800 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-200" />
            <span>Module 3 • Verified Indian Scholarship Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Authentic Scholarships & Financial Grants
          </h1>
          <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
            Central & State Government schemes (NSP, AICTE Pragati), corporate foundation endowments (Reliance, Tata Trusts), and merit-based grants for Indian undergraduate and engineering students.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-emerald-200">
            ✓ 100% Verified Direct Portal Links
          </span>
        </div>
      </div>

      {/* 2. Search & Multifaceted Filter Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by scheme name, awarding organization (AICTE, Tata, Reliance)..."
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all shrink-0"
          >
            Apply Filters
          </button>
        </form>

        {/* Filter Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Categories (Govt & Private)</option>
              <option value="Government">Government (NSP / AICTE)</option>
              <option value="Private">Private Foundations</option>
              <option value="Merit-based">Merit-based</option>
              <option value="Need-based">Need-based</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200"
            >
              <option value="All">All Education Levels</option>
              <option value="Undergraduate">Undergraduate (UG)</option>
              <option value="Engineering">Engineering (B.Tech / B.E.)</option>
              <option value="Postgraduate">Postgraduate (PG)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              State Eligibility
            </label>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-700 dark:text-slate-200"
            >
              <option value="All">All States / Pan-India</option>
              <option value="All India">All India</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Maharashtra">Maharashtra</option>
              <option value="Jammu & Kashmir">Jammu & Kashmir (PMSSS)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Scholarships Listing */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Querying verified scholarship database...</p>
        </div>
      ) : scholarships.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <p className="text-sm">No scholarships match the selected criteria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {scholarships.map((sch) => {
            const isSaved = !!savedIds[sch.id];
            return (
              <div
                key={sch.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-emerald-300 dark:hover:border-emerald-800 transition-all space-y-4"
              >
                {/* Header row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                        {sch.category}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {sch.education_level}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {sch.state}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                        <ShieldCheck className="w-3 h-3" /> {sch.verified_status} ({sch.verified_date})
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {sch.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Awarded by: <strong>{sch.organization}</strong>
                    </p>
                  </div>

                  {/* Financial Grant Badge & Save Button */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400">
                        {sch.scholarship_amount}
                      </span>
                      <p className="text-[10px] text-slate-400">Financial Aid Grant</p>
                    </div>

                    <button
                      onClick={() => handleToggleSave(sch.id)}
                      className={`p-2.5 rounded-xl border transition-colors ${
                        isSaved
                          ? "bg-emerald-50 text-emerald-600 border-emerald-300 dark:bg-emerald-950 dark:border-emerald-800"
                          : "bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:text-emerald-600"
                      }`}
                      title={isSaved ? "Saved in Dashboard" : "Bookmark this scholarship"}
                    >
                      {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Eligibility & Documents description */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-bold">
                      <Award className="w-3.5 h-3.5 text-emerald-500" /> Eligibility Criteria:
                    </strong>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {sch.eligibility_criteria}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <strong className="text-slate-800 dark:text-slate-200 flex items-center gap-1.5 font-bold">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" /> Required Documents:
                    </strong>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {sch.required_documents}
                    </p>
                  </div>
                </div>

                {/* Bottom Actions Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1 text-red-600 dark:text-red-400 font-bold">
                      <Clock className="w-3.5 h-3.5" /> Deadline: {sch.deadline}
                    </span>
                    <span>•</span>
                    <span className="text-slate-400">
                      Source: {sch.source_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Live Eligibility Checker Button */}
                    <button
                      onClick={() => {
                        setActiveCheckScholarship(sch);
                        setEligibilityResult(null);
                      }}
                      className="px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 transition-colors flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Check My Eligibility</span>
                    </button>

                    {/* Official Portal Link */}
                    <a
                      href={sch.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <span>Apply on Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Live Eligibility Checker Modal */}
      {activeCheckScholarship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Live Eligibility Verification Tool
                </h3>
                <p className="text-xs text-slate-400 truncate max-w-md">
                  Checking against: {activeCheckScholarship.name}
                </p>
              </div>
              <button
                onClick={() => setActiveCheckScholarship(null)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Close ✕
              </button>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Gender
                </label>
                <select
                  value={checkGender}
                  onChange={(e) => setCheckGender(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Annual Family Income (Lakhs INR)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={checkIncome}
                  onChange={(e) => setCheckIncome(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Class 12th / Previous CGPA
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={checkMarks}
                  onChange={(e) => setCheckMarks(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700 dark:text-slate-300">
                  Domicile State
                </label>
                <input
                  type="text"
                  value={checkState}
                  onChange={(e) => setCheckState(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>
            </div>

            <button
              onClick={handleRunEligibilityCheck}
              disabled={checking}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              {checking ? "Validating Criteria..." : "Run Instant Eligibility Check"}
            </button>

            {/* Results Output */}
            {eligibilityResult && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 animate-in fade-in">
                <div className="flex items-center gap-2">
                  {eligibilityResult.is_eligible ? (
                    <span className="text-xs font-black px-2.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> You Are Fully Eligible!
                    </span>
                  ) : (
                    <span className="text-xs font-black px-2.5 py-0.5 rounded bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" /> Criteria Incomplete
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  {eligibilityResult.checks.map((chk: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-800 text-[11px]">
                      <span>{chk.criterion}: <strong>{chk.required}</strong></span>
                      <span className={`font-bold ${chk.passed ? "text-emerald-600" : "text-red-500"}`}>
                        {chk.passed ? "✓ Passed" : "✗ Unmet"}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                  {eligibilityResult.recommendation}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
