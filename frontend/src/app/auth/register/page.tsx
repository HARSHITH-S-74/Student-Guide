"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Compass,
  ArrowRight,
  User,
  Mail,
  Lock,
  GraduationCap,
  Building,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { useApp } from "@/lib/context";
import { authApi } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useApp();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [educationLevel, setEducationLevel] = useState("Undergraduate");
  const [collegeName, setCollegeName] = useState("");
  const [degree, setDegree] = useState("B.Tech");
  const [specialization, setSpecialization] = useState("Computer Science & Engineering");
  const [currentYear, setCurrentYear] = useState("3rd Year");
  const [graduationYear, setGraduationYear] = useState(2026);
  const [careerInterests, setCareerInterests] = useState("Software Development, AI/ML");
  const [preferredLocation, setPreferredLocation] = useState("Bengaluru, Hyderabad, Remote");
  const [skills, setSkills] = useState("Python, JavaScript, DSA, SQL");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await authApi.register({
        full_name: fullName,
        email,
        password,
        education_level: educationLevel,
        college_name: collegeName,
        degree,
        specialization,
        current_year: currentYear,
        graduation_year: Number(graduationYear),
        career_interests: careerInterests,
        preferred_location: preferredLocation,
        skills,
        cgpa: 8.0,
      });

      login(res.user, res.profile, res.token);
      router.push("/dashboard");
    } catch (err: any) {
      setErrorMsg(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4 animate-in fade-in duration-300">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white mx-auto shadow-md">
            <Compass className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
            Create Your CareerPath AI Account
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Provide your academic profile to unlock personalized scholarship eligibility and placement mock examinations.
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Sen"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            {/* Email */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ananya@college.edu"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            {/* Education Level */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Education Level</label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="Undergraduate">Undergraduate (UG)</option>
                <option value="Engineering">Engineering (B.Tech / B.E.)</option>
                <option value="Postgraduate">Postgraduate (M.Tech / MCA)</option>
                <option value="Diploma">Diploma / Polytechnic</option>
              </select>
            </div>

            {/* College Name */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">College / Institute Name</label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g. NIT Surathkal / RVCE"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                required
              />
            </div>

            {/* Degree & Specialization */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Degree & Specialization</label>
              <input
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g. Computer Science & Engg"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                required
              />
            </div>

            {/* Academic Year & Graduation Year */}
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Current Academic Year</label>
              <select
                value={currentYear}
                onChange={(e) => setCurrentYear(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="Final Year">Final Year</option>
                <option value="Graduated">Graduated / Fresher</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-300">Graduation Year</label>
              <input
                type="number"
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                required
              />
            </div>
          </div>

          {/* Career Interests */}
          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">
              Career Interests (Comma Separated)
            </label>
            <input
              type="text"
              value={careerInterests}
              onChange={(e) => setCareerInterests(e.target.value)}
              placeholder="Software Development, AI/ML, Cloud Computing"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          {/* Preferred Location */}
          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">
              Preferred Job Locations
            </label>
            <input
              type="text"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              placeholder="Bengaluru, Hyderabad, Pune, Remote"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          {/* Skills */}
          <div className="space-y-1 text-xs">
            <label className="font-bold text-slate-700 dark:text-slate-300">
              Current Skills (Comma Separated)
            </label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              placeholder="Python, Java, React, SQL, DSA"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2"
          >
            {loading ? "Creating Account..." : "Complete Registration & Launch Dashboard"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500">
          <span>Already registered? </span>
          <Link
            href="/auth/login"
            className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Sign In Here →
          </Link>
        </div>
      </div>
    </div>
  );
}
