"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  X,
  Compass,
  GraduationCap,
  BookOpen,
  Building2,
  Briefcase,
  FileCheck2,
  ExternalLink,
  ArrowRight
} from "lucide-react";
import { useApp } from "@/lib/context";

export function UniversalSearchModal() {
  const { isSearchOpen, setIsSearchOpen } = useApp();
  const [query, setQuery] = useState("");

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(!isSearchOpen);
      }
      if (e.key === "Escape" && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  // Curated searchable dataset for instant response
  const searchIndex = [
    // Careers
    { title: "Software Development", type: "Career Path", path: "/careers/software-development", tag: "₹4.5 - ₹32 LPA", icon: Compass },
    { title: "Artificial Intelligence & ML", type: "Career Path", path: "/careers/ai-ml", tag: "₹6.0 - ₹38 LPA", icon: Compass },
    { title: "Data Science & Analytics", type: "Career Path", path: "/careers/data-science", tag: "₹5.0 - ₹26 LPA", icon: Compass },
    { title: "Cybersecurity & InfoSec", type: "Career Path", path: "/careers/cybersecurity", tag: "₹4.8 - ₹28 LPA", icon: Compass },
    { title: "Cloud Computing & DevOps", type: "Career Path", path: "/careers/cloud-computing", tag: "₹5.5 - ₹30 LPA", icon: Compass },
    { title: "Government Jobs & PSUs (GATE/UPSC)", type: "Career Path", path: "/careers/government-jobs", tag: "Govt Pay Scales", icon: Compass },

    // Scholarships
    { title: "National Scholarship Portal (NSP Central Sector)", type: "Scholarship", path: "/scholarships", tag: "₹20,000 / yr", icon: GraduationCap },
    { title: "AICTE Pragati Scholarship for Girls", type: "Scholarship", path: "/scholarships", tag: "₹50,000 / yr", icon: GraduationCap },
    { title: "Reliance Foundation Undergraduate Scholarship", type: "Scholarship", path: "/scholarships", tag: "₹2,00,000 Grant", icon: GraduationCap },
    { title: "Tata Trusts Engineering & Merit Scholarship", type: "Scholarship", path: "/scholarships", tag: "80% Tuition", icon: GraduationCap },
    { title: "PMSSS Jammu & Kashmir Scholarship", type: "Scholarship", path: "/scholarships", tag: "₹1.25L + Maint", icon: GraduationCap },

    // Courses
    { title: "CS50x Harvard Introduction to Computer Science", type: "Course", path: "/courses", tag: "Free Certificate", icon: BookOpen },
    { title: "SWAYAM / NPTEL Machine Learning (IIT Kharagpur)", type: "Course", path: "/courses", tag: "AICTE Credits", icon: BookOpen },
    { title: "Microsoft Azure Fundamentals (AZ-900)", type: "Course", path: "/courses", tag: "Microsoft Badge", icon: BookOpen },
    { title: "Cisco Networking Academy Cybersecurity Essentials", type: "Course", path: "/courses", tag: "Free Badge", icon: BookOpen },
    { title: "Infosys Springboard Full-Stack Developer", type: "Course", path: "/courses", tag: "Verified Cert", icon: BookOpen },

    // Companies
    { title: "Tata Consultancy Services (TCS NQT Pattern)", type: "Company", path: "/companies/tcs", tag: "Ninja/Digital/Prime", icon: Building2 },
    { title: "Infosys Campus Recruitment & InfyTQ", type: "Company", path: "/companies/infosys", tag: "SE / DSE / SP", icon: Building2 },
    { title: "Wipro Elite National Talent Hunt (NTH)", type: "Company", path: "/companies/wipro", tag: "₹3.5 - ₹6.5 LPA", icon: Building2 },
    { title: "Accenture Associate Software Engineer (ASE)", type: "Company", path: "/companies/accenture", tag: "Cognitive + Coding", icon: Building2 },
    { title: "Amazon SDE-1 Hiring & OA Rounds", type: "Company", path: "/companies/amazon", tag: "₹28 - ₹44 LPA", icon: Building2 },
    { title: "Google University Graduate & STEP Intern", type: "Company", path: "/companies/google", tag: "GOC + Coding", icon: Building2 },

    // Aptitude Topics
    { title: "Percentages & Fraction Equivalents", type: "Aptitude Topic", path: "/aptitude", tag: "Quant Practice", icon: FileCheck2 },
    { title: "Time and Work Rate Calculations", type: "Aptitude Topic", path: "/aptitude", tag: "Quant Practice", icon: FileCheck2 },
    { title: "Profit, Loss & Marked Price", type: "Aptitude Topic", path: "/aptitude", tag: "Quant Practice", icon: FileCheck2 },
    { title: "Blood Relations & Coded Hierarchy", type: "Aptitude Topic", path: "/aptitude", tag: "Logical Practice", icon: FileCheck2 },
    { title: "Coding-Decoding & Pattern Shifts", type: "Aptitude Topic", path: "/aptitude", tag: "Logical Practice", icon: FileCheck2 },

    // Internships
    { title: "AICTE Smart City Telemetry Intern", type: "Internship", path: "/internships", tag: "₹12,000 / mo", icon: Briefcase },
    { title: "Google Summer of Code (GSoC) 2027", type: "Internship", path: "/internships", tag: "$1,500 - $3,000", icon: Briefcase },
    { title: "Microsoft Engage Mentorship & Summer Intern", type: "Internship", path: "/internships", tag: "₹1,25,000 / mo", icon: Briefcase },
  ];

  const filtered = query.trim()
    ? searchIndex.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.type.toLowerCase().includes(query.toLowerCase()) ||
          item.tag.toLowerCase().includes(query.toLowerCase())
      )
    : searchIndex.slice(0, 8);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Search Input Bar */}
        <div className="flex items-center px-5 py-4 border-b border-slate-100 dark:border-slate-800 gap-3">
          <Search className="w-5 h-5 text-indigo-500 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search scholarships, companies (TCS, Amazon), courses, internships, roadmaps..."
            className="w-full bg-transparent text-sm sm:text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
            autoFocus
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="px-2 py-1 text-xs text-slate-400 hover:text-slate-600 font-medium"
          >
            Esc
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No exact matches found for "{query}".</p>
              <p className="text-xs text-slate-500 mt-1">
                Try searching for "TCS", "Scholarship", "React", or "Aptitude".
              </p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Link
                  key={idx}
                  href={item.path}
                  onClick={() => setIsSearchOpen(false)}
                  className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all group border border-transparent hover:border-slate-200 dark:hover:border-slate-700/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:bg-indigo-500 group-hover:text-white transition-colors shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {item.type}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {item.tag}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                  </div>
                </Link>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Tip: Press Ctrl+K anywhere to reopen</span>
          <span>CareerPath AI Universal Directory</span>
        </div>
      </div>
    </div>
  );
}
