"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Compass,
  ArrowLeft,
  CheckCircle2,
  BookOpen,
  Award,
  TrendingUp,
  Briefcase,
  GraduationCap,
  Sparkles,
  ExternalLink,
  Clock,
  Layers
} from "lucide-react";
import { careersApi } from "@/lib/api";

export default function CareerDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [career, setCareer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      careersApi
        .getBySlug(slug)
        .then((data) => setCareer(data))
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500">Loading career roadmap...</p>
      </div>
    );
  }

  if (!career) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-sm text-slate-500">Career path not found.</p>
        <Link
          href="/careers"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Careers
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* Back Button */}
      <Link
        href="/careers"
        className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to All Career Specializations
      </Link>

      {/* Header Banner */}
      <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl space-y-4 relative overflow-hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded bg-white/20 backdrop-blur-md">
            {career.category}
          </span>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-emerald-400/20 text-emerald-200 border border-emerald-300/30">
            CTC: {career.salary_range}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          {career.title}
        </h1>

        <p className="text-xs sm:text-base text-blue-100/90 leading-relaxed max-w-3xl">
          {career.description}
        </p>
      </div>

      {/* Core Grid: Roadmap & Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 4-Phase Step-by-Step Learning Roadmap (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Step-by-Step Learning Roadmap
              </h2>
            </div>

            <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-blue-600 before:via-indigo-500 before:to-purple-600">
              {(career.learning_roadmap || []).map((step: any, idx: number) => (
                <div key={idx} className="relative space-y-1.5 group">
                  {/* Timeline dot */}
                  <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white dark:bg-slate-900 border-2 border-indigo-600 text-[10px] font-bold text-indigo-600 flex items-center justify-center shadow-sm">
                    {idx + 1}
                  </div>

                  <div className="flex items-center gap-3">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                      {step.phase}
                    </h4>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                      {step.duration}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Courses Card */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Recommended Courses & Preparation
                </h3>
              </div>
              <Link
                href="/courses"
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Browse All Courses →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(career.recommended_courses || []).map((crs: string, idx: number) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {crs}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Qualifications, Roles, Certs & Growth (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Necessary Technical Skills */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-purple-500" />
              Necessary Technical Skills
            </h3>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(career.necessary_skills || []).map((skill: string, idx: number) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Required Academic Qualifications */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-blue-500" />
              Required Qualifications
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {career.required_qualifications}
            </p>
          </div>

          {/* Expected Job Roles */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-500" />
              Expected Job Roles
            </h3>
            <div className="space-y-1.5">
              {(career.expected_job_roles || []).map((role: string, idx: number) => (
                <div
                  key={idx}
                  className="text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 font-medium text-slate-800 dark:text-slate-200 flex items-center gap-2"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                  {role}
                </div>
              ))}
            </div>
          </div>

          {/* Relevant Certifications */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              Industry Certifications
            </h3>
            <div className="space-y-2">
              {(career.relevant_certifications || []).map((cert: string, idx: number) => (
                <div
                  key={idx}
                  className="text-xs p-2.5 rounded-xl border border-amber-200/60 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20 text-slate-800 dark:text-slate-200"
                >
                  🏅 {cert}
                </div>
              ))}
            </div>
          </div>

          {/* Career Growth Ladder */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              Growth Opportunities
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {career.career_growth}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
