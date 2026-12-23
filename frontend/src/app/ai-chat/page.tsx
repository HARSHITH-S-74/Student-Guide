"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Sparkles,
  Key,
  ExternalLink,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  GraduationCap,
  Building2,
  FileCheck2,
  Loader2
} from "lucide-react";
import { aiAssistantApi } from "@/lib/api";

export default function AiChatPage() {
  const [messages, setMessages] = useState<
    {
      role: "user" | "assistant";
      content: string;
      source_links?: { title: string; url: string }[];
    }[]
  >([
    {
      role: "assistant",
      content: `👋 **Welcome to CareerPath AI Assistant!**

I am your dedicated academic advisor and placement counselor. I can provide accurate, grounded advice on:
- 🚀 **Software & Tech Roadmaps:** What languages, algorithms, and projects to learn.
- 🎯 **Campus Placement Examinations:** Preparation strategy for TCS NQT, Infosys, and Wipro.
- 🎓 **Verified Scholarships:** Criteria and links for NSP Central Sector, AICTE Pragati, Reliance Foundation.
- 💡 **Free Certified Courses:** Industry credentials from SWAYAM, NPTEL, Harvard CS50, and Microsoft Learn.

Ask any question below or click one of the suggested prompts to begin!`,
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [geminiKey, setGeminiKey] = useState("");
  const [showKeySetting, setShowKeySetting] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const promptSuggestions = [
    { label: "Software Developer Skills", query: "What skills should I learn to become a software developer?" },
    { label: "Engineering Scholarships", query: "Which scholarships are available for engineering students in India?" },
    { label: "TCS Placement Strategy", query: "How should I prepare for TCS placement examinations and NQT test pattern?" },
    { label: "Free Certified Courses", query: "Which free courses provide certificates for Indian college students?" },
  ];

  const handleSend = async (messageToSend?: string) => {
    const text = messageToSend || input;
    if (!text.trim() || loading) return;

    const userMessage = { role: "user" as const, content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({ role: m.role, content: m.content }));
      const res = await aiAssistantApi.chat(text, history, geminiKey);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: res.response,
          source_links: res.source_links,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ Error consulting AI advisor: ${err.message || "Request timed out"}. Please check your connection or retry.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: "assistant",
        content: "Chat history cleared. How can I assist you with your career or placements today?",
      },
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      {/* 1. Header with Controls */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-md">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                AI Career Assistant
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950">
                Verified Engine
              </span>
            </div>
            <p className="text-xs text-blue-100/90">
              Grounded in official Indian education portals • Zero fictitious deadlines
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowKeySetting(!showKeySetting)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all flex items-center gap-1.5"
            title="Configure Gemini API Key"
          >
            <Key className="w-3.5 h-3.5 text-amber-300" />
            <span>Gemini API Key</span>
          </button>

          <button
            onClick={handleClearChat}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all"
            title="Clear Chat History"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Optional Gemini Key Input Drawer */}
      {showKeySetting && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/50 space-y-2 text-xs animate-in fade-in">
          <div className="flex items-center justify-between font-bold text-indigo-900 dark:text-indigo-200">
            <span>Custom Google Gemini API Key</span>
            <span className="text-[11px] text-indigo-500 font-semibold">Gemini 1.5 Flash Enabled</span>
          </div>
          <input
            type="password"
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="AIzaSy... (Paste Gemini API key to query Google's live LLM)"
            className="w-full px-3.5 py-2 text-xs bg-white dark:bg-slate-800 rounded-xl border border-indigo-200 dark:border-indigo-800 text-slate-800 dark:text-slate-100 focus:outline-none"
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            When omitted, CareerPath AI queries its verified national dataset ensuring zero hallucination.
          </p>
        </div>
      )}

      {/* Suggested Prompt Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {promptSuggestions.map((item, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(item.query)}
            className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 text-left transition-all text-slate-700 dark:text-slate-300 hover:text-indigo-600 flex items-center justify-between shadow-xs group"
          >
            <span className="font-semibold">{item.label}</span>
            <Sparkles className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500" />
          </button>
        ))}
      </div>

      {/* Chat Messages Stream */}
      <div className="min-h-[420px] p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[90%] rounded-3xl p-5 text-xs sm:text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/15 rounded-br-xs"
                  : "bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60 rounded-bl-xs"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.content}</div>

              {/* Source Links */}
              {m.source_links && m.source_links.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Verified Source Portals:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {m.source_links.map((link, lIdx) => (
                      <a
                        key={lIdx}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 hover:underline shadow-xs"
                      >
                        <span>{link.title}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Copy button */}
              {m.role === "assistant" && (
                <div className="mt-3 flex justify-end">
                  <button
                    onClick={() => handleCopy(m.content, idx)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span className="text-emerald-500">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy answer</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2.5 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl max-w-sm text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            <span>Consulting CareerPath AI advisor...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="sticky bottom-4 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question about careers, scholarships, exam roadmaps..."
            className="flex-1 px-4 py-3 text-xs sm:text-sm bg-transparent focus:outline-none text-slate-900 dark:text-slate-100 placeholder-slate-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all disabled:opacity-50 flex items-center gap-2 shrink-0"
          >
            <span>Ask AI</span>
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
