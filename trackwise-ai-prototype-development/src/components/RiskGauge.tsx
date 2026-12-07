"use client";

import React from "react";

interface RiskGaugeProps {
  score: number;
  label?: string;
  sublabel?: string;
  size?: "sm" | "md" | "lg";
}

export function getStatusColor(score: number) {
  if (score >= 75) {
    return {
      hex: "#DC2626",
      text: "text-[#DC2626]",
      bg: "bg-red-50",
      border: "border-red-200",
      badge: "bg-[#DC2626] text-white",
      state: "Critical",
    };
  }
  if (score >= 40) {
    return {
      hex: "#F59E0B",
      text: "text-[#F59E0B]",
      bg: "bg-amber-50",
      border: "border-amber-200",
      badge: "bg-[#F59E0B] text-white",
      state: "At Risk",
    };
  }
  return {
    hex: "#22C55E",
    text: "text-[#22C55E]",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-[#22C55E] text-white",
    state: "Healthy",
  };
}

export function RiskGauge({
  score,
  label,
  sublabel,
  size = "md",
}: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const status = getStatusColor(clamped);

  const dims =
    size === "lg"
      ? { width: 176, stroke: 14, fontSize: "text-3xl" }
      : size === "sm"
        ? { width: 108, stroke: 9, fontSize: "text-lg" }
        : { width: 140, stroke: 11, fontSize: "text-2xl" };

  const radius = (dims.width - dims.stroke) / 2;
  const circumference = Math.PI * radius; // semi-circle arc length
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative flex items-end justify-center"
        style={{ width: dims.width, height: dims.width / 2 + 12 }}
      >
        <svg
          width={dims.width}
          height={dims.width / 2 + 8}
          viewBox={`0 0 ${dims.width} ${dims.width / 2 + 8}`}
          className="overflow-visible"
        >
          <path
            d={`M ${dims.stroke / 2} ${dims.width / 2} A ${radius} ${radius} 0 0 1 ${dims.width - dims.stroke / 2} ${dims.width / 2}`}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={dims.stroke}
            strokeLinecap="round"
          />
          <path
            d={`M ${dims.stroke / 2} ${dims.width / 2} A ${radius} ${radius} 0 0 1 ${dims.width - dims.stroke / 2} ${dims.width / 2}`}
            fill="none"
            stroke={status.hex}
            strokeWidth={dims.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute bottom-1 flex flex-col items-center">
          <span
            className={`font-bold tabular-nums tracking-tight text-[#111111] ${dims.fontSize}`}
          >
            {clamped}%
          </span>
        </div>
      </div>
      <span
        className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.badge}`}
      >
        {status.state}
      </span>
      {label && (
        <p className="mt-1.5 text-xs font-semibold text-[#111111]">{label}</p>
      )}
      {sublabel && (
        <p className="text-[11px] text-neutral-500 text-center">{sublabel}</p>
      )}
    </div>
  );
}
