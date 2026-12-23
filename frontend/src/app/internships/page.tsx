"use client";

import React, { useState, useEffect } from "react";
import {
  Briefcase,
  Search,
  MapPin,
  Clock,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Building,
  Filter,
  DollarSign
} from "lucide-react";
import { internshipsApi } from "@/lib/api";
import { useApp } from "@/lib/context";

export default function InternshipsPage() {
  const { user } = useApp();
  const [internships, setInternships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("All");
  const [locationType, setLocationType] = useState("All");
  const [isPaid, setIsPaid] = useState<boolean | undefined>(undefined);

  // Saved bookmarks
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({
    "int-msft-engage": true,
  });

  const fetchInternships = () => {
    setLoading(true);
    internshipsApi
      .getAll({
        search: search || undefined,
        domain: domain === "All" ? undefined : domain,
        location_type: locationType === "All" ? undefined : locationType,
        is_paid: isPaid,
      })
      .then((data) => setInternships(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInternships();
  }, [domain, locationType, isPaid]);

  const handleToggleSave = async (id: string) => {
    try {
      const res = await internshipsApi.save(id, user?.email || "student@careerpath.ai");
      setSavedIds((prev) => ({
        ...prev,
        [id]: res.saved,
      }));
    } catch (e) {
      console.error(e);
    }
  };

  const domains = [
    "All",
    "Software Development",
    "Data Science & AI",
    "Web Development",
    "Core Engineering",
    "Cloud & DevOps",
  ];

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <Briefcase className="w-3.5 h-3.5 text-blue-200" />
            <span>Module 6 • Internship Discovery & Summer Trainee Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Verified Internships & Apprenticeships
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
            High-stipend technology internships from AICTE National Portal, Google Summer of Code (GSoC), Microsoft Engage, ISRO Student Research, and Indian startups.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-blue-200">
            ✓ Genuine Application Portals
          </span>
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchInternships()}
            placeholder="Search by company, role (Frontend, IoT, Backend, ML), or required skills..."
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Technical Domain
            </label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              {domains.map((d, idx) => (
                <option key={idx} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Workplace Mode
            </label>
            <select
              value={locationType}
              onChange={(e) => setLocationType(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              <option value="All">All Modes (Remote & On-site)</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-400 block mb-1">
              Stipend Status
            </label>
            <select
              value={isPaid === undefined ? "All" : isPaid ? "Paid" : "Unpaid"}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "All") setIsPaid(undefined);
                else if (val === "Paid") setIsPaid(true);
                else setIsPaid(false);
              }}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            >
              <option value="All">All (Paid & Unpaid Trainee)</option>
              <option value="Paid">Paid Stipend Only</option>
              <option value="Unpaid">Unpaid with Govt Certificate</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3. Internships Listing */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Scanning verified internship openings...</p>
        </div>
      ) : internships.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <p className="text-sm">No internships currently match the chosen filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((intern) => {
            const isSaved = !!savedIds[intern.id];
            return (
              <div
                key={intern.id}
                className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-indigo-300 dark:hover:border-indigo-800 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        {intern.domain}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {intern.location_type}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                        Verified {intern.verified_date}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      {intern.title}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      <strong>{intern.company}</strong> • <MapPin className="w-3 h-3 text-slate-400" /> {intern.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400">
                        {intern.stipend}
                      </span>
                      <p className="text-[10px] text-slate-400">Duration: {intern.duration}</p>
                    </div>

                    <button
                      onClick={() => handleToggleSave(intern.id)}
                      className={`p-2.5 rounded-xl border transition-colors ${
                        isSaved
                          ? "bg-indigo-50 text-indigo-600 border-indigo-300 dark:bg-indigo-950 dark:border-indigo-800"
                          : "bg-slate-50 text-slate-400 border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:text-indigo-600"
                      }`}
                      title={isSaved ? "Saved in Tracker" : "Bookmark Internship"}
                    >
                      {isSaved ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Eligibility & Skills */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                      Eligibility:
                    </span>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {intern.eligibility}
                    </p>
                  </div>

                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-300 block mb-0.5">
                      Required Skills:
                    </span>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {intern.required_skills}
                    </p>
                  </div>
                </div>

                {/* Bottom Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-bold text-red-600 dark:text-red-400">
                      <Clock className="w-3.5 h-3.5" /> Deadline: {intern.deadline}
                    </span>
                    <span>•</span>
                    <span className="text-slate-400">Source: {intern.source_name}</span>
                  </div>

                  <a
                    href={intern.application_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Apply on Portal</span>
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
