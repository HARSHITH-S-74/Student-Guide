"use client";

import React from "react";

// 1. Sleek SVG Bar Chart for Test Accuracy
export function AccuracyBarChart({
  data,
}: {
  data: { category: string; accuracy: number; tests_completed: number; status: string }[];
}) {
  return (
    <div className="space-y-4">
      {data.map((item, idx) => {
        let barColor = "from-blue-500 to-indigo-600";
        if (item.accuracy >= 85) barColor = "from-emerald-500 to-teal-600";
        else if (item.accuracy < 75) barColor = "from-amber-500 to-orange-600";

        return (
          <div key={idx} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                {item.category}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                  {item.tests_completed} tests
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {item.accuracy}%
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${barColor} rounded-full transition-all duration-700`}
                style={{ width: `${Math.min(item.accuracy, 100)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 2. Circular / Donut Progress Meter
export function DonutProgress({
  percentage,
  size = 110,
  strokeWidth = 10,
  label = "Completed",
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-100 dark:text-slate-800"
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#gradient-stroke)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
          fill="transparent"
        />
        <defs>
          <linearGradient id="gradient-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-bold text-slate-800 dark:text-white leading-none">
          {percentage}%
        </span>
        <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
          {label}
        </span>
      </div>
    </div>
  );
}

// 3. Score Progression Line Chart (Interactive SVG)
export function ScoreProgressChart({
  scores,
}: {
  scores: { test: string; score: number }[];
}) {
  if (!scores || scores.length === 0) {
    scores = [
      { test: "Mock 1", score: 65 },
      { test: "Mock 2", score: 72 },
      { test: "Mock 3", score: 80 },
      { test: "Mock 4", score: 88 },
      { test: "Mock 5", score: 92 },
    ];
  }

  const height = 120;
  const width = 280;
  const padding = 20;

  const points = scores.map((s, idx) => {
    const x = padding + (idx / (scores.length - 1)) * (width - 2 * padding);
    const y = height - padding - (s.score / 100) * (height - 2 * padding);
    return { x, y, ...s };
  });

  const pathD = points.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, "");

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28 overflow-visible">
        <defs>
          <linearGradient id="area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        {/* Subtle Gridlines */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="1" />
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeDasharray="3 3" strokeWidth="1" />

        {/* Gradient Area Fill */}
        <path d={areaD} fill="url(#area-grad)" />

        {/* Trend Line */}
        <path d={pathD} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Data Points */}
        {points.map((p, idx) => (
          <g key={idx} className="group cursor-pointer">
            <circle cx={p.x} cy={p.y} r="4" fill="#ffffff" stroke="#6366f1" strokeWidth="2" className="transition-transform group-hover:scale-125" />
            <text x={p.x} y={p.y - 8} textAnchor="middle" className="text-[9px] font-bold fill-slate-700 dark:fill-slate-200 opacity-0 group-hover:opacity-100 transition-opacity">
              {p.score}%
            </text>
          </g>
        ))}
      </svg>
      <div className="flex justify-between items-center px-2 pt-1 text-[10px] text-slate-400">
        <span>Earlier Tests</span>
        <span className="font-semibold text-indigo-500 dark:text-indigo-400">Current Average: {scores[scores.length - 1].score}%</span>
        <span>Latest</span>
      </div>
    </div>
  );
}
