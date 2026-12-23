"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Bot,
  X,
  Send,
  Sparkles,
  ExternalLink,
  Key,
  Maximize2,
  RotateCcw,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { useApp } from "@/lib/context";
import { aiAssistantApi } from "@/lib/api";

export function AiAssistantDrawer() {
  const { isAiChatOpen, setIsAiChatOpen } = useApp();

  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; content: string; source_links?: { title: string; url: string }[] }[]
  >([
    {
      role: "assistant",
      content:
        "👋 Hello! I am your **CareerPath AI Advisor**. I can guide you on engineering career roadmaps, authentic Indian scholarships (NSP, AICTE), TCS/Infosys placement test patterns, and free certified courses.\n\nHow can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [geminiKey, setGeminiKey] = useState("");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (!isAiChatOpen) return null;

  const quickQuestions = [
    "What skills should I learn to become a software developer?",
    "Which scholarships are available for engineering students?",
    "How should I prepare for TCS placement examinations?",
    "Which free courses provide certificates?",
  ];

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const userMsg = { role: "user" as const, content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = messages.slice(-5).map((m) => ({ role: m.role, content: m.content }));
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
          content: `⚠️ Note: ${err.message || "Could not reach assistant"}. Please check your connection or retry.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-50/50 via-indigo-50/50 to-purple-50/50 dark:from-slate-900 dark:to-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-white shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                CareerPath AI Assistant
              </h3>
              <span className="text-[10px] font-black px-1.5 py-0.2 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded">
                Verified
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Grounded Guidance & Placement Prep
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowKeyInput(!showKeyInput)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
            title="Configure Gemini API Key"
          >
            <Key className="w-4 h-4" />
          </button>
          <Link
            href="/ai-chat"
            onClick={() => setIsAiChatOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
            title="Open Dedicated Full-Screen Chat"
          >
            <Maximize2 className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setIsAiChatOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Optional Gemini Key Input Drawer */}
      {showKeyInput && (
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border-b border-indigo-100 dark:border-indigo-900/50 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-indigo-900 dark:text-indigo-200">
              Custom Gemini API Key (Optional)
            </span>
            <span className="text-[10px] text-indigo-500">Live AI Enabled</span>
          </div>
          <input
            type="password"
            value={geminiKey}
            onChange={(e) => setGeminiKey(e.target.value)}
            placeholder="AIzaSy... (Paste Google Gemini API Key)"
            className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-800 rounded-lg border border-indigo-200 dark:border-indigo-800 text-slate-800 dark:text-slate-200 focus:outline-none"
          />
          <p className="text-[10px] text-slate-500 dark:text-slate-400">
            If left blank, CareerPath AI uses its verified national knowledge base.
          </p>
        </div>
      )}

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/10 rounded-br-xs"
                  : "bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60 rounded-bl-xs"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.content}</div>

              {m.source_links && m.source_links.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-700/60 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                    Verified Source Links:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {m.source_links.map((link, lIdx) => (
                      <a
                        key={lIdx}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 hover:underline"
                      >
                        <span>{link.title}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl max-w-[80%] text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
            <span>Consulting CareerPath AI advisor...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Questions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5 block">
            Suggested Inquiries:
          </span>
          <div className="flex flex-col gap-1.5">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="text-left text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors border border-slate-200/50 dark:border-slate-700/50"
              >
                💡 {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input bar */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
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
            placeholder="Ask about careers, scholarships, exams..."
            className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-slate-100 placeholder-slate-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 shadow-md shadow-indigo-500/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
