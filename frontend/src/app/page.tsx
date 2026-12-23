"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  Search,
  Sparkles,
  GraduationCap,
  Briefcase,
  BookOpen,
  Building2,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Clock,
  ShieldCheck,
  Award,
  Zap,
  ExternalLink,
  ChevronRight,
  Flame,
  AlertCircle
} from "lucide-react";
import { useApp } from "@/lib/context";
import { aptitudeApi } from "@/lib/api";

export default function HomePage() {
  const { user, setIsSearchOpen, setIsAiChatOpen } = useApp();

  // Daily Challenge State
  const [dailyQ, setDailyQ] = useState<any>(null);
  const [selectedDailyOpt, setSelectedDailyOpt] = useState<string | null>(null);
  const [showDailyFeedback, setShowDailyFeedback] = useState(false);
  const [heroSearchInput, setHeroSearchInput] = useState("");

  useEffect(() => {
    aptitudeApi
      .getDailyChallenge()
      .then((data) => setDailyQ(data))
      .catch(() => {
        // Fallback challenge
        setDailyQ({
          id: "q-quant-01",
          category: "Quantitative Aptitude",
          topic: "Percentages",
          difficulty: "Easy",
          question_text:
            "If the price of petrol increases by 25%, by what percentage must a motorist reduce his consumption so that expenditure remains unchanged?",
          option_a: "15%",
          option_b: "20%",
          option_c: "25%",
          option_d: "33.33%",
          correct_option: "B",
          explanation:
            "Formula: [r / (100 + r)] * 100% = [25 / 125] * 100% = 20%.",
        });
      });
  }, []);

  const handleDailySubmit = (opt: string) => {
    setSelectedDailyOpt(opt);
    setShowDailyFeedback(true);
  };

  const stats = [
    { label: "Engineering Students", value: "85,000+", icon: GraduationCap, color: "text-blue-500" },
    { label: "Verified Scholarships", value: "₹45 Cr+", icon: Award, color: "text-purple-500" },
    { label: "Campus Placement Guides", value: "25+ Top Tech", icon: Building2, color: "text-indigo-500" },
    { label: "Aptitude Exam Tests Taken", value: "320,000+", icon: FileCheck2, color: "text-emerald-500" },
  ];

  const featuredOpportunities = [
    {
      title: "Reliance Foundation Undergraduate Scholarship",
      provider: "Reliance Foundation",
      amount: "Up to ₹2,00,000",
      deadline: "15 Dec 2026",
      tag: "Scholarship",
      link: "/scholarships",
      badgeColor: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    },
    {
      title: "TCS National Qualifier Test (NQT 2026-27)",
      provider: "Tata Consultancy Services",
      amount: "₹3.36L - ₹11.5L LPA",
      deadline: "31 Jan 2027",
      tag: "Campus Drive",
      link: "/companies/tcs",
      badgeColor: "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
    },
    {
      title: "CS50x: Introduction to Computer Science",
      provider: "Harvard University / edX",
      amount: "100% Free + Cert",
      deadline: "Self-paced",
      tag: "Free Course",
      link: "/courses",
      badgeColor: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    },
    {
      title: "Microsoft Engage Mentorship & Summer Intern",
      provider: "Microsoft India",
      amount: "₹1,25,000 / mo",
      deadline: "28 Dec 2026",
      tag: "Internship",
      link: "/internships",
      badgeColor: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    },
  ];

  const portalResources = [
    { name: "National Scholarship Portal (NSP)", url: "https://scholarships.gov.in", desc: "Central Sector & Post-Matric DBT" },
    { name: "AICTE Student Development", url: "https://www.aicte-india.org", desc: "Pragati, Saksham & Tech Schemes" },
    { name: "SWAYAM Learning Platform", url: "https://swayam.gov.in", desc: "Credit-transferable NPTEL courses" },
    { name: "National Career Service (NCS)", url: "https://www.ncs.gov.in", desc: "Ministry of Labour & Employment" },
  ];

  return (
    <div className="space-y-10 pb-12 animate-in fade-in duration-300">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-10 lg:p-14 shadow-2xl">
        {/* Decorative background glows */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-purple-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-blue-200">
            <Sparkles className="w-3.5 h-3.5 text-blue-300 animate-pulse" />
            <span>AI-Powered Career & Placement Ecosystem for India</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Your Career Journey <br />
            <span className="bg-gradient-to-r from-blue-300 via-indigo-200 to-purple-300 bg-clip-text text-transparent">
              Starts Here.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            A unified portal for college students to master campus placements, take timed aptitude mock tests, discover authentic government & private scholarships, and access free certified learning roadmaps.
          </p>

          {/* Search Bar Inside Hero */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2 max-w-xl">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={heroSearchInput}
                onChange={(e) => setHeroSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setIsSearchOpen(true);
                }}
                placeholder="Search courses, scholarships, TCS, internships..."
                className="w-full pl-10 pr-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white/15 transition-all"
              />
            </div>
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-lg shadow-blue-500/30 transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <span>Explore All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Filter Tag Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-slate-300">
            <span className="text-[11px] font-semibold text-slate-400">Popular:</span>
            {[
              { label: "TCS NQT Pattern", href: "/companies/tcs" },
              { label: "NSP Scholarships", href: "/scholarships" },
              { label: "Aptitude Mock Test", href: "/aptitude" },
              { label: "Free CS50 Cert", href: "/courses" },
              { label: "Software Roadmaps", href: "/careers" },
            ].map((tag, idx) => (
              <Link
                key={idx}
                href={tag.href}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-slate-200 transition-colors text-[11px] font-medium"
              >
                {tag.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Platform Statistics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                <Icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {stat.label}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. Core Modules Quick Navigation Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Explore Career Pathways & Portals
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a specialized module to accelerate your college preparation
            </p>
          </div>
          <Link
            href="/careers"
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <span>All 10 Domains</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: "Career Guidance & Roadmaps",
              desc: "10 tech & engineering specializations with 4-phase structured milestones, skills matrix, and salary insights.",
              href: "/careers",
              icon: Compass,
              accent: "from-blue-500 to-indigo-600",
              tag: "10 Domains",
            },
            {
              title: "Aptitude Examination Hub",
              desc: "Quantitative, Logical & Verbal topic practice, instant formula explanations, and timed placement mocks.",
              href: "/aptitude",
              icon: FileCheck2,
              accent: "from-purple-500 to-indigo-600",
              tag: "Interactive Mock",
            },
            {
              title: "Scholarship Alerts & Checker",
              desc: "Verified government (NSP, AICTE) and private (Tata, Reliance) schemes with live eligibility checker tool.",
              href: "/scholarships",
              icon: GraduationCap,
              accent: "from-emerald-500 to-teal-600",
              tag: "Verified Portals",
            },
            {
              title: "Free Courses & Certifications",
              desc: "SWAYAM, NPTEL, Harvard CS50, and Microsoft Learn paths with zero-cost verifiable certificates.",
              href: "/courses",
              icon: BookOpen,
              accent: "from-amber-500 to-orange-600",
              tag: "Free Badges",
            },
            {
              title: "Company Placement Guides",
              desc: "TCS NQT, Infosys, Wipro, Accenture, Amazon, and Google test patterns, syllabus, and verified salary CTCs.",
              href: "/companies",
              icon: Building2,
              accent: "from-cyan-500 to-blue-600",
              tag: "Test Patterns",
            },
            {
              title: "Internship Finder Portal",
              desc: "AICTE Smart City internships, Google Summer of Code, Microsoft Engage, and verified startup opportunities.",
              href: "/internships",
              icon: Briefcase,
              accent: "from-rose-500 to-pink-600",
              tag: "Paid Stipends",
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <Link
                key={idx}
                href={card.href}
                className="group p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-800 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-tr ${card.accent} flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {card.tag}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <div className="pt-4 flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:translate-x-1 transition-transform">
                  <span>Enter Module</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Split Section: Featured Opportunities & Daily Aptitude Challenge */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Featured High-Value Opportunities (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Featured Verified Opportunities
              </h2>
            </div>
            <span className="text-[11px] font-bold text-slate-400">
              Direct Application Links
            </span>
          </div>

          <div className="space-y-3">
            {featuredOpportunities.map((op, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${op.badgeColor}`}>
                      {op.tag}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {op.provider}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {op.title}
                  </h4>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {op.amount}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      Deadline: {op.deadline}
                    </span>
                  </div>
                </div>

                <Link
                  href={op.link}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-all flex items-center gap-1.5 shrink-0"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Daily Aptitude Challenge Widget (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500 animate-bounce" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Daily Aptitude Question
              </h2>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400">
              4 Day Streak 🔥
            </span>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            {dailyQ ? (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    {dailyQ.category} • {dailyQ.topic}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold">
                    {dailyQ.difficulty}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                  {dailyQ.question_text}
                </p>

                {/* Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {[
                    { key: "A", text: dailyQ.option_a },
                    { key: "B", text: dailyQ.option_b },
                    { key: "C", text: dailyQ.option_c },
                    { key: "D", text: dailyQ.option_d },
                  ].map((opt) => {
                    const isSelected = selectedDailyOpt === opt.key;
                    const isCorrect = opt.key === dailyQ.correct_option;

                    let btnClass = "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-200 hover:border-indigo-400";
                    if (showDailyFeedback) {
                      if (isCorrect) {
                        btnClass = "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold";
                      } else if (isSelected && !isCorrect) {
                        btnClass = "bg-red-50 dark:bg-red-950/60 border-red-500 text-red-800 dark:text-red-200";
                      }
                    }

                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleDailySubmit(opt.key)}
                        disabled={showDailyFeedback}
                        className={`p-2.5 rounded-xl border text-xs text-left transition-all flex items-center gap-2 ${btnClass}`}
                      >
                        <span className="w-5 h-5 rounded-md bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center text-[10px] shadow-xs">
                          {opt.key}
                        </span>
                        <span className="truncate">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation feedback */}
                {showDailyFeedback && (
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 text-xs space-y-1.5 animate-in fade-in">
                    <div className="flex items-center gap-1.5 font-bold">
                      {selectedDailyOpt === dailyQ.correct_option ? (
                        <span className="text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Correct Answer! +10 Points
                        </span>
                      ) : (
                        <span className="text-red-600 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" /> Incorrect. Correct is {dailyQ.correct_option}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      <strong>Solution:</strong> {dailyQ.explanation}
                    </p>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 text-xs">
                  <span className="text-slate-400 text-[11px]">Next challenge in 14h 20m</span>
                  <Link
                    href="/aptitude"
                    className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <span>Full Aptitude Mock</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-400 py-6 text-center">Loading daily problem...</p>
            )}
          </div>
        </div>
      </section>

      {/* 5. Authentic Indian Government & Academic Portals Banner */}
      <section className="p-6 sm:p-8 rounded-3xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Authentic Indian Information Sources
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All scholarship alerts, university schemes, and certifications originate from official government portals
            </p>
          </div>
          <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
            Zero Fake Links Guarantee
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {portalResources.map((res, idx) => (
            <a
              key={idx}
              href={res.url}
              target="_blank"
              rel="noreferrer"
              className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 hover:border-blue-400 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate">
                    {res.name}
                  </h4>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500" />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {res.desc}
                </p>
              </div>
              <span className="text-[10px] font-bold text-blue-500 mt-2 block">
                Visit Official Domain ↗
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
