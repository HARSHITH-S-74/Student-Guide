"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Building2,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Award,
  ExternalLink,
  ShieldCheck,
  Briefcase,
  HelpCircle,
  AlertCircle,
  Layers
} from "lucide-react";
import { companiesApi } from "@/lib/api";

export default function CompanyDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [company, setCompany] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      companiesApi
        .getBySlug(slug)
        .then((data) => setCompany(data))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500">Loading company recruitment guide...</p>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-sm text-slate-500">Company recruitment guide not found.</p>
        <Link
          href="/companies"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Placement Guides
        </Link>
      </div>
    );
  }

  const testPatternObj = typeof company.test_pattern === "object" ? company.test_pattern : null;

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* Back link */}
      <Link
        href="/companies"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Company Placement Guides
      </Link>

      {/* Header Banner */}
      <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl space-y-4">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-xl text-white shadow-lg shrink-0"
            style={{ backgroundColor: company.brand_color || "#3b82f6" }}
          >
            {company.logo_initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                {company.name}
              </h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-white/20 backdrop-blur-md">
                Verified Recruiter Guide
              </span>
            </div>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1">
              {company.current_hiring}
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed max-w-3xl">
          {company.overview}
        </p>

        {/* Salary Banner with clear confirmed tags */}
        <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 space-y-1 text-xs">
          <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider block">
            Official Salary & Package Disclosures:
          </span>
          <p className="font-extrabold text-sm sm:text-base text-white">
            {company.salary_info}
          </p>
        </div>
      </div>

      {/* Grid: Selection Process & Test Pattern */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Test Pattern & Selection Rounds (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Detailed Test Pattern Section */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Examination & Test Pattern Breakdown
                </h2>
              </div>
              {testPatternObj?.total_duration_minutes && (
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                  {testPatternObj.total_duration_minutes} Mins Total
                </span>
              )}
            </div>

            {testPatternObj ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 font-medium">
                  Mode: <strong>{testPatternObj.mode}</strong>
                </p>

                {/* Section Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">Exam Section</th>
                        <th className="py-2.5 px-3">Questions</th>
                        <th className="py-2.5 px-3">Allotted Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {(testPatternObj.sections || []).map((sec: any, idx: number) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-100">
                            {sec.name}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                            {sec.questions} Qs
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                            {sec.time_mins} Minutes
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {testPatternObj.marking && (
                  <p className="text-xs text-slate-500 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <strong>Marking Scheme:</strong> {testPatternObj.marking}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                {company.test_pattern}
              </p>
            )}
          </div>

          {/* Selection Rounds Timeline */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-600" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Selection Process & Elimination Rounds
              </h3>
            </div>

            <div className="space-y-3">
              {(company.selection_process || []).map((round: string, idx: number) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-start gap-3"
                >
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                    {round}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Interview Preparation Resources & Tips */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Technical Interview & HR Preparation Tips
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {company.interview_prep_tips}
            </p>
          </div>
        </div>

        {/* Right: Eligibility, Roles, Official Portal (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Eligibility Requirements */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Academic Eligibility
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {company.eligibility}
            </p>
          </div>

          {/* Target Job Roles */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-500" />
              Open Profiles
            </h3>
            <div className="space-y-1.5">
              {(company.job_roles || []).map((r: string, idx: number) => (
                <div
                  key={idx}
                  className="text-xs p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-semibold text-slate-800 dark:text-slate-200"
                >
                  💼 {r}
                </div>
              ))}
            </div>
          </div>

          {/* Required Skills */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-500" />
              Core Technical Competencies
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(company.required_skills || []).map((s: string, idx: number) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Official Career Page Link Button */}
          <div className="p-6 rounded-3xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 space-y-3">
            <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 block">
              Official University Hiring Portal:
            </span>
            <a
              href={company.official_career_url}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Visit {company.name} Careers</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
