"use client";

import React, { useState, useEffect } from "react";
import {
  User,
  GraduationCap,
  Briefcase,
  MapPin,
  Award,
  Save,
  CheckCircle2,
  Sparkles,
  BookOpen
} from "lucide-react";
import { useApp } from "@/lib/context";
import { authApi } from "@/lib/api";

export default function ProfilePage() {
  const { user, updateUser } = useApp();

  const [fullName, setFullName] = useState(user?.full_name || "Harshith Sharma");
  const [educationLevel, setEducationLevel] = useState(user?.education_level || "Undergraduate");
  const [collegeName, setCollegeName] = useState(user?.college_name || "National Institute of Engineering");
  const [degree, setDegree] = useState(user?.degree || "B.Tech");
  const [specialization, setSpecialization] = useState(user?.specialization || "Computer Science & Engineering");
  const [currentYear, setCurrentYear] = useState(user?.current_year || "3rd Year (6th Sem)");
  const [graduationYear, setGraduationYear] = useState(user?.graduation_year || 2026);
  const [careerInterests, setCareerInterests] = useState(user?.career_interests || "Software Development, AI/ML");
  const [preferredLocation, setPreferredLocation] = useState(user?.preferred_location || "Bengaluru, Hyderabad, Remote");
  const [skills, setSkills] = useState(user?.skills || "Python, Java, React, SQL, Data Structures");
  const [cgpa, setCgpa] = useState(user?.cgpa || 8.55);
  const [bio, setBio] = useState(user?.bio || "Preparing for campus placements.");

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setCollegeName(user.college_name || "");
      setDegree(user.degree || "B.Tech");
      setSpecialization(user.specialization || "Computer Science");
      setCurrentYear(user.current_year || "3rd Year");
      setGraduationYear(user.graduation_year || 2026);
      setCareerInterests(user.career_interests || "Software Development");
      setPreferredLocation(user.preferred_location || "Bengaluru");
      setSkills(user.skills || "Python, DSA");
      setCgpa(user.cgpa || 8.2);
      setBio(user.bio || "");
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    const payload = {
      full_name: fullName,
      education_level: educationLevel,
      college_name: collegeName,
      degree: degree,
      specialization: specialization,
      current_year: currentYear,
      graduation_year: Number(graduationYear),
      career_interests: careerInterests,
      preferred_location: preferredLocation,
      skills: skills,
      cgpa: Number(cgpa),
      bio: bio,
    };

    try {
      await authApi.updateProfile(payload, user?.email || "student@careerpath.ai");
      updateUser(payload);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert("Error saving profile: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-14 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl flex items-center justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <User className="w-3.5 h-3.5 text-blue-200" />
            <span>Student Profile & Placement Record</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Academic & Career Profile Management
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90">
            Keep your credentials updated to receive tailored scholarship alerts and placement matches.
          </p>
        </div>
      </div>

      {/* 2. Profile Form */}
      <form onSubmit={handleSave} className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        {savedSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Profile updated successfully! Dashboard recommendations refreshed.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 font-semibold"
              required
            />
          </div>

          {/* Email (Readonly) */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Email Address (Registered)</label>
            <input
              type="email"
              value={user?.email || "student@careerpath.ai"}
              disabled
              className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-500 cursor-not-allowed font-medium"
            />
          </div>

          {/* Education Level */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Education Level</label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            >
              <option value="Undergraduate">Undergraduate (UG)</option>
              <option value="Engineering">Engineering (B.Tech / B.E.)</option>
              <option value="Postgraduate">Postgraduate (M.Tech / MCA)</option>
              <option value="Diploma">Diploma / Polytechnic</option>
            </select>
          </div>

          {/* College Name */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">College / University Name</label>
            <input
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Degree & Specialization */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Degree</label>
            <input
              type="text"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="e.g. B.Tech, BCA, B.Sc"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Specialization / Branch</label>
            <input
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="e.g. Computer Science & Engineering"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Academic Year & Graduation Year */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Current Academic Year</label>
            <select
              value={currentYear}
              onChange={(e) => setCurrentYear(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year (6th Sem)">3rd Year (6th Sem)</option>
              <option value="Final Year (8th Sem)">Final Year (8th Sem)</option>
              <option value="Graduated">Graduated / Job Seeker</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Graduation Year</label>
            <input
              type="number"
              value={graduationYear}
              onChange={(e) => setGraduationYear(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* CGPA */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Current Aggregate CGPA</label>
            <input
              type="number"
              step="0.01"
              value={cgpa}
              onChange={(e) => setCgpa(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
          </div>

          {/* Preferred Job Location */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-300">Preferred Job Locations</label>
            <input
              type="text"
              value={preferredLocation}
              onChange={(e) => setPreferredLocation(e.target.value)}
              placeholder="e.g. Bengaluru, Hyderabad, Pune, Remote"
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Skills List (Comma Separated) */}
        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-slate-700 dark:text-slate-300">
            Technical & Soft Skills (Comma Separated)
          </label>
          <input
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Python, Java, React, SQL, Data Structures & Algorithms, Git, Communication"
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 font-medium"
          />
        </div>

        {/* Career Interests */}
        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-slate-700 dark:text-slate-300">
            Career Interests & Aspirations
          </label>
          <input
            type="text"
            value={careerInterests}
            onChange={(e) => setCareerInterests(e.target.value)}
            placeholder="Software Development, Artificial Intelligence, Cloud Computing"
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 font-medium"
          />
        </div>

        {/* Bio */}
        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-slate-700 dark:text-slate-300">Short Bio / Placement Pitch</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a brief professional summary about your aspirations and capstone projects..."
            className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? "Saving Changes..." : "Save Profile Details"}</span>
        </button>
      </form>
    </div>
  );
}
