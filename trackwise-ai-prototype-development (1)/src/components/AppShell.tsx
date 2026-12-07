"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  Boxes,
  BrainCircuit,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Map,
  Play,
  Radio,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Operations Dashboard",
    shortLabel: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/digital-twin",
    label: "Live Digital Twin",
    shortLabel: "Digital Twin",
    icon: Map,
  },
  {
    href: "/assets",
    label: "Inventory & Assets",
    shortLabel: "Assets",
    icon: Boxes,
  },
  {
    href: "/recommendations",
    label: "AI Recommendations",
    shortLabel: "AI Engine",
    icon: BrainCircuit,
  },
  {
    href: "/tasks",
    label: "Workforce Tasks",
    shortLabel: "Tasks",
    icon: ClipboardList,
  },
  {
    href: "/mobile",
    label: "Porter Phone (5G)",
    shortLabel: "Phone",
    icon: Smartphone,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    summary,
    risks,
    fetchSnapshot,
    runScenarioAction,
    actionLoading,
    live5GEnabled,
    toggleLive5G,
    lastSyncedAt,
    toastMessage,
    clearToast,
    storyCaption,
    storyPlaying,
    playStory,
    dismissStory,
  } = useTrackWiseStore();

  useEffect(() => {
    fetchSnapshot();
  }, [fetchSnapshot]);

  useEffect(() => {
    if (!live5GEnabled) return;
    const timer = setInterval(() => {
      fetchSnapshot(true);
    }, 2000);
    return () => clearInterval(timer);
  }, [live5GEnabled, fetchSnapshot]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => clearToast(), 6500);
    return () => clearTimeout(t);
  }, [toastMessage, clearToast]);

  const wardBRisk = risks.find((r) => r.location === "Ward B");
  const demoStage = summary?.demoStage ?? "baseline";

  const nextStepConfig = (() => {
    switch (demoStage) {
      case "baseline":
        return {
          action: "ward_b_surge" as const,
          label: "1. Trigger Ward B Patient Surge",
          tone: "bg-[#DC2626] hover:bg-red-700 text-white",
        };
      case "surge_detected":
        return {
          action: "create_surge_task" as const,
          label: "2. Dispatch AI Transfer Task (4 WC → Ward B)",
          tone: "bg-[#2563EB] hover:bg-blue-700 text-white",
        };
      case "task_created":
        return {
          action: "accept_surge_task" as const,
          label: "3. Staff Accepts Task (5G QR Transit)",
          tone: "bg-[#F59E0B] hover:bg-amber-600 text-white",
        };
      case "task_accepted":
        return {
          action: "complete_surge_task" as const,
          label: "4. Complete Transfer (RFID Verify → 11% Risk)",
          tone: "bg-[#22C55E] hover:bg-emerald-600 text-white",
        };
      case "mitigated":
        return null;
    }
  })();

  const steps = [
    { key: "baseline", label: "Baseline (8 WC • 12%)" },
    { key: "surge_detected", label: "Surge (15 Req • 91%)" },
    { key: "task_created", label: "Task Created" },
    { key: "task_accepted", label: "Staff Accepted" },
    { key: "mitigated", label: "Prevented (11% Risk)" },
  ];

  const activeIdx = steps.findIndex((s) => s.key === demoStage);

  if (pathname?.startsWith("/mobile")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111111] flex flex-col lg:flex-row">
      {/* Enterprise Clinical Sidebar */}
      <aside className="w-full lg:w-64 lg:fixed lg:inset-y-0 bg-[#111111] text-white flex flex-col z-30 border-b lg:border-b-0 lg:border-r border-neutral-800">
        <div className="px-5 py-4 flex items-center justify-between border-b border-neutral-800">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-[#2563EB] flex items-center justify-center shadow-sm">
              <Activity className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold tracking-tight text-base text-white">
                  TrackWise AI
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#2563EB]/25 text-blue-300 border border-blue-500/30">
                  5G
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-tight">
                Predictive Hospital Ops
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex lg:flex-col gap-1 px-3 py-3 overflow-x-auto lg:overflow-visible">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-neutral-300 hover:bg-neutral-800/80 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline lg:inline">{item.label}</span>
                <span className="sm:hidden">{item.shortLabel}</span>
                {item.href === "/tasks" &&
                  summary &&
                  summary.openTasksCount > 0 && (
                    <span
                      className={`ml-auto text-[11px] font-bold tabular-nums px-1.5 py-0.5 rounded-full ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-neutral-800 text-neutral-200"
                      }`}
                    >
                      {summary.openTasksCount}
                    </span>
                  )}
                {item.href === "/recommendations" &&
                  summary &&
                  summary.criticalZonesCount > 0 && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-[#DC2626] animate-pulse" />
                  )}
              </Link>
            );
          })}
        </nav>

        {/* Ward B Live Spotlight Card inside Sidebar (Desktop) */}
        <div className="hidden lg:flex flex-col mt-auto p-4 gap-3 border-t border-neutral-800">
          <div className="rounded-lg bg-neutral-900 border border-neutral-800 p-3">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-neutral-300">
                Ward B Monitor
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  (wardBRisk?.score ?? 12) >= 75
                    ? "bg-[#DC2626] text-white"
                    : (wardBRisk?.score ?? 12) >= 40
                      ? "bg-[#F59E0B] text-white"
                      : "bg-[#22C55E] text-white"
                }`}
              >
                Risk {wardBRisk?.score ?? 12}%
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs mt-2">
              <div className="bg-black/40 rounded px-2 py-1.5">
                <span className="text-[10px] text-neutral-400 block">
                  Wheelchairs
                </span>
                <span className="font-bold tabular-nums text-white text-sm">
                  {wardBRisk?.availableCount ?? 8} Avail
                </span>
              </div>
              <div className="bg-black/40 rounded px-2 py-1.5">
                <span className="text-[10px] text-neutral-400 block">
                  AI Demand
                </span>
                <span className="font-bold tabular-nums text-white text-sm">
                  {wardBRisk?.expectedDemand ?? 7} Req
                </span>
              </div>
            </div>
          </div>

          {/* Ultra5G URLLC Telemetry Toggle */}
          <button
            type="button"
            onClick={toggleLive5G}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs transition-colors"
          >
            <span className="flex items-center gap-2 font-medium text-neutral-200">
              <Radio
                className={`h-3.5 w-3.5 ${
                  live5GEnabled
                    ? "text-[#22C55E] animate-pulse"
                    : "text-neutral-500"
                }`}
              />
              Ultra5G Stream
            </span>
            <span className="text-[11px] tabular-nums text-neutral-400">
              {live5GEnabled ? "4.1ms LIVE" : "PAUSED"}
            </span>
          </button>

          <div className="text-[11px] text-neutral-500 flex items-center justify-between px-1">
            <span>AINXT 2026</span>
            <span className="tabular-nums">
              {lastSyncedAt ? `Sync ${lastSyncedAt}` : "Connecting..."}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Interactive Demo Scenario Ribbon */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-neutral-200 px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#111111] text-white text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
                Ward B Live Demo Scenario
              </span>
              <div className="hidden md:flex items-center gap-1">
                {steps.map((step, idx) => {
                  const done = idx < activeIdx || demoStage === "mitigated";
                  const current = idx === activeIdx;
                  return (
                    <React.Fragment key={step.key}>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-medium transition-colors ${
                          current && demoStage === "surge_detected"
                            ? "bg-[#DC2626] text-white font-semibold"
                            : current && demoStage === "mitigated"
                              ? "bg-[#22C55E] text-white font-semibold"
                              : current
                                ? "bg-[#2563EB] text-white font-semibold"
                                : done
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        {step.label}
                      </span>
                      {idx < steps.length - 1 && (
                        <span className="text-neutral-300 text-xs">→</span>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {nextStepConfig ? (
                <button
                  type="button"
                  disabled={Boolean(actionLoading)}
                  onClick={() => runScenarioAction(nextStepConfig.action)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all disabled:opacity-60 cursor-pointer ${nextStepConfig.tone}`}
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {actionLoading === nextStepConfig.action
                    ? "Executing..."
                    : nextStepConfig.label}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  <ShieldCheck className="h-4 w-4 text-[#22C55E]" />
                  Shortage Prevented • Ward B Risk 11%
                </span>
              )}

              <button
                type="button"
                disabled={storyPlaying || Boolean(actionLoading)}
                onClick={() => playStory()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] hover:bg-neutral-800 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                {storyPlaying ? "Story playing…" : "Play story"}
              </button>

              <button
                type="button"
                disabled={Boolean(actionLoading)}
                onClick={() => runScenarioAction("reset")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-700 text-xs font-medium transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo
              </button>
            </div>
          </div>
        </header>

        {/* Live Event Toast Notification */}
        {toastMessage && (
          <div className="px-4 sm:px-6 pt-3 max-w-7xl w-full mx-auto">
            <div
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-sm text-sm font-medium ${
                toastMessage.tone === "critical"
                  ? "bg-red-50 border-[#DC2626] text-red-950"
                  : toastMessage.tone === "success"
                    ? "bg-emerald-50 border-[#22C55E] text-emerald-950"
                    : "bg-blue-50 border-[#2563EB] text-blue-950"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toastMessage.tone === "critical" ? (
                  <AlertTriangle className="h-4 w-4 text-[#DC2626] shrink-0" />
                ) : toastMessage.tone === "success" ? (
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E] shrink-0" />
                ) : (
                  <Zap className="h-4 w-4 text-[#2563EB] shrink-0" />
                )}
                <span>{toastMessage.text}</span>
              </div>
              <button
                type="button"
                onClick={clearToast}
                className="p-1 rounded hover:bg-black/5 text-current"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Story narration caption (large, readable from the back of the room) */}
        {storyCaption && (
          <div className="px-4 sm:px-6 pt-3 max-w-7xl w-full mx-auto">
            <div className="rounded-2xl bg-[#111111] text-white px-5 py-4 flex items-start gap-4 shadow-lg">
              <span className="h-10 w-10 shrink-0 rounded-full bg-[#2563EB] flex items-center justify-center text-lg font-bold">
                {storyCaption.step}
              </span>
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                  Step {storyCaption.step} of 5 · {storyCaption.title}
                </p>
                <p className="text-base sm:text-lg font-semibold leading-snug mt-0.5">
                  {storyCaption.text}
                </p>
              </div>
              {!storyPlaying && (
                <button
                  type="button"
                  onClick={dismissStory}
                  className="p-1 rounded hover:bg-white/10"
                  aria-label="Dismiss story caption"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
