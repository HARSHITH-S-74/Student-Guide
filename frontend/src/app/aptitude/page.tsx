"use client";

import React, { useState, useEffect } from "react";
import {
  FileCheck2,
  Clock,
  Sparkles,
  Award,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ChevronRight,
  RotateCcw,
  Trophy,
  Filter,
  Layers,
  ArrowRight,
  Flame,
  Zap,
  BarChart2
} from "lucide-react";
import { aptitudeApi } from "@/lib/api";
import { useApp } from "@/lib/context";

export default function AptitudePage() {
  const { user } = useApp();

  // Active View: "hub" | "mock_test" | "results" | "history" | "leaderboard"
  const [activeTab, setActiveTab] = useState<"hub" | "mock_test" | "results" | "history" | "leaderboard">("hub");

  // Selection filters for test
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(10);

  // Test Execution State
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(600); // 10 mins
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // History & Leaderboard
  const [testHistory, setTestHistory] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  // AI Question Generator State
  const [aiGenCategory, setAiGenCategory] = useState("Quantitative Aptitude");
  const [aiGenTopic, setAiGenTopic] = useState("Percentages");
  const [aiGenDifficulty, setAiGenDifficulty] = useState("Medium");
  const [aiGeneratedQuestion, setAiGeneratedQuestion] = useState<any>(null);
  const [aiGenLoading, setAiGenLoading] = useState(false);

  // Fetch initial history & leaderboard
  useEffect(() => {
    aptitudeApi.getHistory(user?.email || "student@careerpath.ai").then(setTestHistory).catch(console.error);
    aptitudeApi.getLeaderboard().then(setLeaderboard).catch(console.error);
  }, [user?.email]);

  // Timer Hook for Active Mock Test
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timeLeftSeconds > 0) {
      interval = setInterval(() => {
        setTimeLeftSeconds((prev) => prev - 1);
      }, 1000);
    } else if (isTimerRunning && timeLeftSeconds === 0) {
      // Time up! Auto submit
      handleAutoSubmit();
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeftSeconds]);

  const handleStartMockTest = async () => {
    setLoadingQuestions(true);
    try {
      const qs = await aptitudeApi.getQuestions({
        category: selectedCategory === "All" ? undefined : selectedCategory,
        topic: selectedTopic === "All" ? undefined : selectedTopic,
        difficulty: selectedDifficulty === "All" ? undefined : selectedDifficulty,
        limit: questionCount,
      });

      if (qs.length === 0) {
        alert("No questions found for the selected filter combination. Try selecting 'All' topics.");
        setLoadingQuestions(false);
        return;
      }

      setQuestions(qs);
      setCurrentQIndex(0);
      setSelectedAnswers({});
      setTimeLeftSeconds(qs.length * 60); // 1 minute per question
      setIsTimerRunning(true);
      setActiveTab("mock_test");
    } catch (err: any) {
      alert("Error loading questions: " + err.message);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleSelectOption = (questionId: string, optionKey: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionKey,
    }));
  };

  const handleAutoSubmit = async () => {
    setIsTimerRunning(false);
    const answersPayload = questions.map((q) => ({
      question_id: q.id,
      selected_option: selectedAnswers[q.id] || "NONE",
    }));

    try {
      const res = await aptitudeApi.submitTest({
        user_email: user?.email || "student@careerpath.ai",
        category: selectedCategory,
        topic: selectedTopic,
        difficulty: selectedDifficulty,
        time_taken_seconds: questions.length * 60 - timeLeftSeconds,
        answers: answersPayload,
      });

      setTestResult(res);
      setActiveTab("results");
      // Refresh history
      aptitudeApi.getHistory(user?.email || "student@careerpath.ai").then(setTestHistory);
    } catch (e: any) {
      alert("Failed to evaluate test: " + e.message);
    }
  };

  const handleGenerateAiQuestion = async () => {
    setAiGenLoading(true);
    try {
      const res = await aptitudeApi.generateAiQuestion({
        category: aiGenCategory,
        topic: aiGenTopic,
        difficulty: aiGenDifficulty,
      });
      setAiGeneratedQuestion(res.question);
    } catch (e: any) {
      alert("Error generating AI question: " + e.message);
    } finally {
      setAiGenLoading(false);
    }
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-8 pb-14 animate-in fade-in duration-300">
      {/* 1. Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold">
            <FileCheck2 className="w-3.5 h-3.5 text-purple-200" />
            <span>Module 2 • Quantitative, Logical & Verbal Aptitude</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Interactive Aptitude Examination Hub
          </h1>
          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed">
            Timed placement simulations mapped directly to TCS NQT, Infosys InfyTQ, and Wipro Elite patterns with instant step-by-step formula explanations.
          </p>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/20 shrink-0 overflow-x-auto">
          {[
            { id: "hub", label: "Exam Simulator" },
            { id: "history", label: "My Test History" },
            { id: "leaderboard", label: "Leaderboard" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-white text-indigo-700 shadow-md"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. TAB: Hub & Exam Simulator Setup */}
      {activeTab === "hub" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Test Configuration & Launch Card (7 cols) */}
          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                Configure Timed Mock Examination
              </h2>
              <p className="text-xs text-slate-400">
                Choose syllabus category, difficulty tier, and launch an interactive test session
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Aptitude Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Categories (Comprehensive)</option>
                  <option value="Quantitative Aptitude">Quantitative Aptitude</option>
                  <option value="Logical Reasoning">Logical Reasoning</option>
                  <option value="Verbal Ability">Verbal Ability</option>
                </select>
              </div>

              {/* Topic */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Topic Specialization
                </label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">All Topics</option>
                  <option value="Percentages">Percentages</option>
                  <option value="Profit and Loss">Profit and Loss</option>
                  <option value="Time and Work">Time and Work</option>
                  <option value="Probability">Probability</option>
                  <option value="Permutations and Combinations">Permutations & Combinations</option>
                  <option value="Number Systems">Number Systems</option>
                  <option value="Blood Relations">Blood Relations</option>
                  <option value="Coding and Decoding">Coding and Decoding</option>
                  <option value="Seating Arrangements">Seating Arrangements</option>
                  <option value="Grammar">Grammar & Sentence Correction</option>
                  <option value="Reading Comprehension">Reading Comprehension</option>
                </select>
              </div>

              {/* Difficulty */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Difficulty Level
                </label>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="All">Mixed Difficulty</option>
                  <option value="Easy">Easy (Foundation / AMCAT)</option>
                  <option value="Medium">Medium (TCS Ninja / Infosys)</option>
                  <option value="Hard">Hard (TCS Prime / Amazon OA)</option>
                </select>
              </div>

              {/* Number of Questions */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  Question Count
                </label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={5}>5 Questions (5 mins blitz)</option>
                  <option value={10}>10 Questions (Standard Mock)</option>
                  <option value={20}>20 Questions (Placement Simulation)</option>
                </select>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 space-y-2">
              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                Examination Conditions
              </span>
              <ul className="text-xs text-indigo-950 dark:text-indigo-300 space-y-1 list-disc list-inside">
                <li>1 minute allotted per problem with live countdown timer.</li>
                <li>Questions evaluate conceptual clarity, accuracy, and computational shortcuts.</li>
                <li>Instant score calculation, rank impact, and full mathematical solutions upon submission.</li>
              </ul>
            </div>

            <button
              onClick={handleStartMockTest}
              disabled={loadingQuestions}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-500/25 hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2"
            >
              {loadingQuestions ? (
                <span>Generating Examination Paper...</span>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Start Mock Examination Now</span>
                </>
              )}
            </button>
          </div>

          {/* Right: AI Question Generator Module (5 cols) */}
          <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  AI Question Generator (Gemini)
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Generate fresh, unreleased campus aptitude problems dynamically
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Category & Topic
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={aiGenCategory}
                    onChange={(e) => setAiGenCategory(e.target.value)}
                    className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Quantitative Aptitude">Quant</option>
                    <option value="Logical Reasoning">Logical</option>
                    <option value="Verbal Ability">Verbal</option>
                  </select>
                  <select
                    value={aiGenTopic}
                    onChange={(e) => setAiGenTopic(e.target.value)}
                    className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Percentages">Percentages</option>
                    <option value="Time and Work">Time & Work</option>
                    <option value="Probability">Probability</option>
                    <option value="Blood Relations">Blood Relations</option>
                    <option value="Grammar">Grammar</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerateAiQuestion}
                disabled={aiGenLoading}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {aiGenLoading ? (
                  <span>Generating Problem...</span>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate AI Practice Problem</span>
                  </>
                )}
              </button>
            </div>

            {/* Generated Question Preview */}
            {aiGeneratedQuestion && (
              <div className="p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-800/50 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between text-[11px] font-bold text-purple-700 dark:text-purple-300">
                  <span>AI Generated Problem</span>
                  <span>{aiGeneratedQuestion.topic}</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  {aiGeneratedQuestion.question_text}
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  <div className="p-1.5 bg-white dark:bg-slate-800 rounded-lg">A: {aiGeneratedQuestion.option_a}</div>
                  <div className="p-1.5 bg-white dark:bg-slate-800 rounded-lg">B: {aiGeneratedQuestion.option_b}</div>
                  <div className="p-1.5 bg-white dark:bg-slate-800 rounded-lg">C: {aiGeneratedQuestion.option_c}</div>
                  <div className="p-1.5 bg-white dark:bg-slate-800 rounded-lg">D: {aiGeneratedQuestion.option_d}</div>
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-purple-200/50">
                  <strong>Correct Answer ({aiGeneratedQuestion.correct_option}):</strong> {aiGeneratedQuestion.explanation}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. TAB: Live Timed Mock Examination Screen */}
      {activeTab === "mock_test" && questions.length > 0 && (
        <div className="space-y-6">
          {/* Top Test Header with Live Timer */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                Question {currentQIndex + 1} of {questions.length}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                {questions[currentQIndex].topic}
              </span>
            </div>

            {/* Countdown Timer */}
            <div
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-bold text-sm ${
                timeLeftSeconds < 120
                  ? "bg-red-50 text-red-600 border-red-300 dark:bg-red-950 dark:border-red-800 animate-pulse"
                  : "bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700"
              }`}
            >
              <Clock className="w-4 h-4 text-indigo-500" />
              <span>Time Left: {formatTimer(timeLeftSeconds)}</span>
            </div>
          </div>

          {/* Active Question Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                {questions[currentQIndex].category} • Difficulty: {questions[currentQIndex].difficulty}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                {questions[currentQIndex].question_text}
              </h3>
            </div>

            {/* MCQ Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { key: "A", text: questions[currentQIndex].option_a },
                { key: "B", text: questions[currentQIndex].option_b },
                { key: "C", text: questions[currentQIndex].option_c },
                { key: "D", text: questions[currentQIndex].option_d },
              ].map((opt) => {
                const isSelected = selectedAnswers[questions[currentQIndex].id] === opt.key;
                return (
                  <button
                    key={opt.key}
                    onClick={() => handleSelectOption(questions[currentQIndex].id, opt.key)}
                    className={`p-4 rounded-2xl border text-xs sm:text-sm text-left transition-all flex items-center gap-3 ${
                      isSelected
                        ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-600 dark:border-indigo-500 text-indigo-900 dark:text-indigo-100 font-bold shadow-sm"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-300"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {opt.key}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentQIndex === 0}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
              >
                ← Previous
              </button>

              <div className="flex items-center gap-2">
                {currentQIndex < questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentQIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm"
                  >
                    Next Question →
                  </button>
                ) : (
                  <button
                    onClick={handleAutoSubmit}
                    className="px-6 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-500/20"
                  >
                    Submit Exam & View Solutions
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question Palette */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-400 mr-2">Question Palette:</span>
            {questions.map((q, idx) => {
              const isAnswered = !!selectedAnswers[q.id];
              const isCurrent = currentQIndex === idx;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentQIndex(idx)}
                  className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                    isCurrent
                      ? "ring-2 ring-indigo-500 ring-offset-2"
                      : ""
                  } ${
                    isAnswered
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. TAB: Test Results & Comprehensive Explanations */}
      {activeTab === "results" && testResult && (
        <div className="space-y-6">
          {/* Result Summary Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6 text-center max-w-xl mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 mx-auto">
              <Trophy className="w-8 h-8 text-amber-500" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                Examination Completed!
              </h2>
              <p className="text-xs text-slate-400">
                Benchmark evaluation against campus placement cutoffs
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center">
              <div>
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  {testResult.score_percentage}%
                </span>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Accuracy</p>
              </div>
              <div>
                <span className="text-2xl font-black text-emerald-600">
                  {testResult.correct_answers}
                </span>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Correct</p>
              </div>
              <div>
                <span className="text-2xl font-black text-red-500">
                  {testResult.wrong_answers}
                </span>
                <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">Incorrect</p>
              </div>
            </div>

            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {testResult.passed
                ? "🎉 Excellent performance! You cleared the cognitive cutoff for Tier-1 recruitment."
                : "⚠️ Good attempt! Review the step-by-step solutions below to eliminate negative marking."}
            </p>

            <button
              onClick={() => setActiveTab("hub")}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all"
            >
              Retake or Choose Another Mock
            </button>
          </div>

          {/* Detailed Question-by-Question Solutions */}
          <div className="space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Step-by-Step Solutions & Mathematical Explanations:
            </h3>

            {(testResult.results_detail || []).map((detail: any, idx: number) => (
              <div
                key={idx}
                className={`p-5 rounded-3xl border space-y-3 ${
                  detail.is_correct
                    ? "bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-900/40"
                    : "bg-white dark:bg-slate-900 border-red-200 dark:border-red-900/40"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-400">Question {idx + 1}</span>
                  <span
                    className={`font-bold px-2 py-0.5 rounded-md text-[11px] flex items-center gap-1 ${
                      detail.is_correct
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                        : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                    }`}
                  >
                    {detail.is_correct ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                    {detail.is_correct ? "Correct (+1)" : "Incorrect (0)"}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {detail.question_text}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {["A", "B", "C", "D"].map((key) => {
                    const isSelected = detail.selected_option === key;
                    const isCorrect = detail.correct_option === key;
                    let style = "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700";
                    if (isCorrect) style = "bg-emerald-100/60 dark:bg-emerald-950 border-emerald-500 font-bold text-emerald-800 dark:text-emerald-200";
                    else if (isSelected && !isCorrect) style = "bg-red-100/60 dark:bg-red-950 border-red-500 text-red-800 dark:text-red-200";

                    return (
                      <div key={key} className={`p-2 rounded-xl border text-[11px] ${style}`}>
                        <strong>{key}:</strong> {detail.options[key]}
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs text-slate-700 dark:text-slate-200">
                  <p className="font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                    Mathematical Proof & Explanation:
                  </p>
                  <p className="leading-relaxed">{detail.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. TAB: Test History */}
      {activeTab === "history" && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Previous Test History & Score Record
            </h3>
            <span className="text-xs text-slate-400">{testHistory.length} Recorded Attempts</span>
          </div>

          {testHistory.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No tests taken yet. Start with a mock test!</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {testHistory.map((h) => (
                <div key={h.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                      {h.category} • {h.topic}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Taken on {h.taken_at} • Difficulty: {h.difficulty} • {h.time_taken_seconds}s
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-sm font-black ${
                        h.score_percentage >= 75 ? "text-emerald-600" : "text-amber-500"
                      }`}
                    >
                      {h.score_percentage}%
                    </span>
                    <p className="text-[10px] text-slate-400">
                      {h.correct_answers}/{h.total_questions} Correct
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. TAB: Campus Leaderboard */}
      {activeTab === "leaderboard" && (
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                All-India Campus Placement Leaderboard
              </h3>
            </div>
            <span className="text-xs text-slate-400">Ranked by Mock Percentile</span>
          </div>

          <div className="space-y-2.5">
            {leaderboard.map((entry) => (
              <div
                key={entry.rank}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center ${
                      entry.rank === 1
                        ? "bg-amber-400 text-amber-950 shadow-md"
                        : entry.rank === 2
                        ? "bg-slate-300 text-slate-800"
                        : entry.rank === 3
                        ? "bg-amber-600 text-white"
                        : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    #{entry.rank}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
                      {entry.name}
                    </h4>
                    <p className="text-[11px] text-slate-400">{entry.college}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <span className="hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                    {entry.badge}
                  </span>
                  <div>
                    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                      {entry.avg_score}%
                    </span>
                    <p className="text-[10px] text-slate-400">{entry.tests_taken} Tests</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
