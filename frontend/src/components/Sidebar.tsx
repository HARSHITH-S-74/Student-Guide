"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  Compass,
  FileCheck2,
  GraduationCap,
  BookOpen,
  Building2,
  Briefcase,
  Bot,
  User,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  X
} from "lucide-react";
import { useApp } from "@/lib/context";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { name: "Home & Discovery", href: "/", icon: Home },
  { name: "Student Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Career Guidance", href: "/careers", icon: Compass, badge: "10 Domains" },
  { name: "Aptitude Test Prep", href: "/aptitude", icon: FileCheck2, badge: "Timed Mock" },
  { name: "Scholarship Alerts", href: "/scholarships", icon: GraduationCap, badge: "NSP/AICTE" },
  { name: "Courses & Certs", href: "/courses", icon: BookOpen, badge: "Free" },
  { name: "Placement & Guides", href: "/companies", icon: Building2, badge: "TCS/Infosys" },
  { name: "Internship Finder", href: "/internships", icon: Briefcase },
  { name: "AI Career Assistant", href: "/ai-chat", icon: Bot, badge: "Gemini AI" },
  { name: "Student Profile", href: "/profile", icon: User },
  { name: "Admin Dashboard", href: "/admin", icon: ShieldCheck, adminOnly: true },
];

export function Sidebar({ isOpen, onClose }: { isOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { role, setIsAiChatOpen } = useApp();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-30 h-screen w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top Header / Branding */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <Link href="/" onClick={onClose} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white font-black text-sm shadow-md">
              CP
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">
                CareerPath AI
              </span>
              <span className="block text-[10px] text-slate-400 font-medium">
                National Student Portal
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links Scrollable */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Core Modules
          </div>

          {navItems.map((item) => {
            // If adminOnly and role is student, we can still show it with a subtle badge or allow 1-click switch!
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-slate-400 dark:text-slate-500 group-hover:text-blue-500 dark:group-hover:text-blue-400"
                    }`}
                  />
                  <span>{item.name}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/40"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {item.adminOnly && role !== "admin" && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                    Admin
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Bottom AI Assistant Card */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-blue-500/10 dark:from-indigo-950/40 dark:to-purple-950/40 border border-indigo-200/60 dark:border-indigo-800/40 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Career Counselor AI
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
              Need personalized advice for scholarships or TCS exam pattern?
            </p>
            <button
              onClick={() => {
                if (onClose) onClose();
                setIsAiChatOpen(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all"
            >
              <span>Ask Assistant</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
