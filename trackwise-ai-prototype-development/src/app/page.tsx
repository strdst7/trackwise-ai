"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Boxes,
  BrainCircuit,
  CheckCircle2,
  ClipboardCheck,
  QrCode,
  Radio,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wifi,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";
import { RiskGauge, getStatusColor } from "@/components/RiskGauge";

export default function DashboardPage() {
  const {
    summary,
    assets,
    inventory,
    recommendations,
    tasks,
    risks,
    telemetry,
    loading,
    actionLoading,
    createTaskFromRecommendation,
    updateTaskStatus,
    runScenarioAction,
  } = useTrackWiseStore();

  if (loading && !summary) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-white rounded-xl border border-neutral-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 bg-white rounded-xl border border-neutral-200"
            />
          ))}
        </div>
        <div className="h-96 bg-white rounded-xl border border-neutral-200" />
      </div>
    );
  }

  const wardBRisk = risks.find((r) => r.location === "Ward B");
  const criticalRisks = risks.filter((r) => r.score >= 75);

  const assetTypes = [
    "Wheelchair",
    "Emergency Cart",
    "Portable Medical Equipment",
  ];
  const assetBreakdown = assetTypes.map((type) => {
    const matching = assets.filter((a) => a.type === type);
    const available = matching.filter((a) => a.status === "Available").length;
    const inUse = matching.filter((a) => a.status === "In Use").length;
    const inTransit = matching.filter((a) => a.status === "In Transit").length;
    return {
      type,
      total: matching.length,
      available,
      inUse,
      inTransit,
      utilizationPct:
        matching.length > 0
          ? Math.round(((inUse + inTransit) / matching.length) * 100)
          : 0,
    };
  });

  const openTasks = tasks.filter((t) => t.status !== "Completed");
  const peakStatus = getStatusColor(summary?.peakRiskScore ?? 12);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Wifi className="h-3.5 w-3.5" />
            Ultra5G Real-Time Clinical Operations Command
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] mt-1">
            Hospital Shortage Prediction & Asset Command
          </h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Predict shortages before they happen. Coordinate action before
            operations are affected.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/digital-twin"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111111] hover:bg-neutral-800 text-white text-xs font-semibold transition-colors"
          >
            Open Live Digital Twin
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Critical Alert Banner (when surge active) */}
      {criticalRisks.length > 0 ? (
        <div className="rounded-xl border-2 border-[#DC2626] bg-red-50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-[#DC2626] text-white shrink-0 mt-0.5">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#DC2626] text-white">
                  Critical Shortage Prediction
                </span>
                <span className="text-xs font-semibold text-red-900 tabular-nums">
                  XGBoost Confidence: {criticalRisks[0].confidence}%
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#111111] mt-1">
                {criticalRisks[0].location}: Expected Demand{" "}
                {criticalRisks[0].expectedDemand} vs. Available{" "}
                {criticalRisks[0].availableCount} (Risk Score:{" "}
                {criticalRisks[0].score}%)
              </h2>
              <p className="text-sm text-red-900/90 mt-0.5">
                {criticalRisks[0].prediction}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {summary?.demoStage === "surge_detected" && (
              <button
                type="button"
                disabled={Boolean(actionLoading)}
                onClick={() => runScenarioAction("create_surge_task")}
                className="px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Dispatch Transfer Task Now
              </button>
            )}
            <Link
              href="/recommendations"
              className="px-3.5 py-2.5 rounded-lg bg-white border border-red-300 hover:bg-red-100/50 text-red-900 text-xs font-semibold transition-colors"
            >
              Inspect AI Analysis
            </Link>
          </div>
        </div>
      ) : wardBRisk?.mitigated ? (
        <div className="rounded-xl border border-[#22C55E] bg-emerald-50/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#22C55E] text-white shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#111111]">
                Shortage Prevented in Ward B — Risk Reduced from 91% →{" "}
                {wardBRisk.score}%
              </h2>
              <p className="text-xs sm:text-sm text-emerald-900">
                4 wheelchairs transferred from Ward C and verified via Ultra5G
                RFID Gate. Ward B holds {wardBRisk.availableCount} available
                units.
              </p>
            </div>
          </div>
          <Link
            href="/digital-twin"
            className="text-xs font-semibold text-emerald-900 underline hover:no-underline shrink-0"
          >
            View Verified Zone State →
          </Link>
        </div>
      ) : null}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Facility Health */}
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Facility Health
            </span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center">
              <Activity className="h-4 w-4 text-[#22C55E]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-[#111111]">
              {summary?.facilityHealth ?? 82}%
            </span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                (summary?.facilityHealth ?? 82) >= 75
                  ? "bg-emerald-50 text-[#22C55E]"
                  : (summary?.facilityHealth ?? 82) >= 50
                    ? "bg-amber-50 text-[#F59E0B]"
                    : "bg-red-50 text-[#DC2626]"
              }`}
            >
              {(summary?.facilityHealth ?? 82) >= 75
                ? "Optimal"
                : (summary?.facilityHealth ?? 82) >= 50
                  ? "Strained"
                  : "Intervention Req."}
            </span>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            Composite readiness across 4 clinical zones
          </p>
        </div>

        {/* KPI 2: Peak Zone Risk Score */}
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Peak Risk Score
            </span>
            <div
              className={`h-8 w-8 rounded-lg flex items-center justify-center ${peakStatus.bg}`}
            >
              <AlertTriangle className={`h-4 w-4 ${peakStatus.text}`} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-[#111111]">
              {summary?.peakRiskScore ?? 52}%
            </span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${peakStatus.badge}`}
            >
              {peakStatus.state}
            </span>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            Ward B Risk:{" "}
            <strong className="text-[#111111] tabular-nums">
              {wardBRisk?.score ?? 12}%
            </strong>{" "}
            • Avg Facility: {summary?.averageRiskScore ?? 22}%
          </p>
        </div>

        {/* KPI 3: Asset Availability */}
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Asset Availability
            </span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
              <Boxes className="h-4 w-4 text-[#2563EB]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-[#111111]">
              {summary?.availableAssetsCount ?? 39}
            </span>
            <span className="text-sm text-neutral-500 font-medium tabular-nums">
              / {summary?.totalAssetsCount ?? 50} units
            </span>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            Ward B Wheelchairs:{" "}
            <strong className="text-[#111111] tabular-nums">
              {wardBRisk?.availableCount ?? 8} available
            </strong>
          </p>
        </div>

        {/* KPI 4: Open Workforce Tasks */}
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Open Workforce Tasks
            </span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center">
              <ClipboardCheck className="h-4 w-4 text-[#F59E0B]" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tabular-nums text-[#111111]">
              {summary?.openTasksCount ?? 1}
            </span>
            <span className="text-xs font-medium text-neutral-500">
              active dispatches
            </span>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            {tasks.filter((t) => t.status === "Completed").length} completed &
            RFID-verified today
          </p>
        </div>
      </div>

      {/* Row 2: Hospital Zone Risk Gauges + AI Recommendations Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Risk Zones & Gauges */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  Live Zone Risk Scores & Demand Forecast
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  XGBoost + Time-Based Consumption Analysis updated on every 5G
                  scan
                </p>
              </div>
              <Link
                href="/digital-twin"
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Interactive Floorplan →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
              {risks.map((zone) => (
                <div
                  key={zone.id}
                  className={`rounded-xl border p-3 flex flex-col items-center transition-all ${
                    zone.score >= 75
                      ? "border-[#DC2626] bg-red-50/40"
                      : zone.score >= 40
                        ? "border-[#F59E0B]/60 bg-amber-50/30"
                        : "border-neutral-200 bg-neutral-50/40"
                  }`}
                >
                  <RiskGauge
                    score={zone.score}
                    size="sm"
                    label={zone.location}
                    sublabel={`${zone.availableCount} avail / ${zone.expectedDemand} req`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Asset Fleet Utilization & Inventory Status Chart */}
          <div className="mt-6 pt-5 border-t border-neutral-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#111111]">
                Critical Asset Availability & Fleet Utilisation
              </h3>
              <Link
                href="/assets"
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Manage Inventory →
              </Link>
            </div>
            <div className="space-y-3">
              {assetBreakdown.map((item) => {
                const availPct =
                  item.total > 0
                    ? Math.round((item.available / item.total) * 100)
                    : 0;
                return (
                  <div key={item.type} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#111111]">
                        {item.type}s
                      </span>
                      <span className="text-neutral-600 tabular-nums">
                        <strong className="text-[#22C55E]">
                          {item.available} Available
                        </strong>{" "}
                        • {item.inUse} In Use
                        {item.inTransit > 0
                          ? ` • ${item.inTransit} In Transit`
                          : ""}{" "}
                        ({item.utilizationPct}% utilised)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-neutral-100 overflow-hidden flex">
                      <div
                        style={{ width: `${availPct}%` }}
                        className="bg-[#22C55E] transition-all duration-500"
                        title={`Available: ${item.available}`}
                      />
                      <div
                        style={{ width: `${100 - availPct}%` }}
                        className="bg-[#2563EB] transition-all duration-500"
                        title={`In Use / Transit: ${item.inUse + item.inTransit}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 cols: AI Recommendations Panel */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <BrainCircuit className="h-4 w-4 text-[#2563EB]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  AI Intervention Recommendations
                </h2>
                <p className="text-xs text-neutral-500">
                  Automated cross-ward redistribution engine
                </p>
              </div>
            </div>
            <Link
              href="/recommendations"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {recommendations.map((rec) => {
              const isCritical = rec.priority === "CRITICAL";
              const isHigh = rec.priority === "HIGH";
              const isActioned = rec.status === "Actioned";
              return (
                <div
                  key={rec.id}
                  className={`rounded-xl border p-4 transition-all ${
                    isCritical
                      ? "border-[#DC2626] bg-red-50/40"
                      : isHigh
                        ? "border-amber-300 bg-amber-50/30"
                        : "border-neutral-200 bg-neutral-50/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        isCritical
                          ? "bg-[#DC2626] text-white"
                          : isHigh
                            ? "bg-[#F59E0B] text-white"
                            : "bg-[#2563EB] text-white"
                      }`}
                    >
                      {rec.priority}
                    </span>
                    <span className="text-xs font-semibold text-neutral-600 tabular-nums">
                      AI Confidence: {rec.confidence}%
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#111111]">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                    {rec.description}
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-black/5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-neutral-500">
                      Route: {rec.sourceLocation} → {rec.targetLocation}
                    </span>
                    {isActioned ? (
                      <Link
                        href="/tasks"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" />
                        Task Active →
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(actionLoading)}
                        onClick={() => createTaskFromRecommendation(rec)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Create Workforce Task
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Active Workforce Queue + Consumable Par Levels + Ultra5G Telemetry Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Workforce Coordination */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-neutral-200 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#111111]">
                Active Workforce Coordination
              </h2>
              <p className="text-xs text-neutral-500">
                Accept & complete tasks directly from mobile 5G terminals
              </p>
            </div>
            <Link
              href="/tasks"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Task Board →
            </Link>
          </div>

          {openTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-neutral-200 p-6 text-center">
              <CheckCircle2 className="h-7 w-7 text-[#22C55E] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#111111]">
                All Dispatched Tasks Completed
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                Trigger a surge or dispatch an AI recommendation to coordinate
                staff.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {openTasks.slice(0, 4).map((task) => (
                <div
                  key={task.id}
                  className="rounded-xl border border-neutral-200 p-3.5 bg-neutral-50/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-blue-100 text-[#2563EB]">
                      {task.status}
                    </span>
                    <span className="text-[11px] text-neutral-500">
                      {task.assignedTo}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#111111] mt-1.5">
                    {task.title}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-500">
                      {task.verificationMethod}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {task.status === "Created" && (
                        <button
                          type="button"
                          disabled={Boolean(actionLoading)}
                          onClick={() =>
                            updateTaskStatus(
                              task.id,
                              "Assigned",
                              "Marcus Vance (Mobility Lead)"
                            )
                          }
                          className="px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer"
                        >
                          Assign
                        </button>
                      )}
                      {task.status === "Assigned" && (
                        <button
                          type="button"
                          disabled={Boolean(actionLoading)}
                          onClick={() => updateTaskStatus(task.id, "Accepted")}
                          className="px-2.5 py-1 rounded bg-[#F59E0B] hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Staff Accept
                        </button>
                      )}
                      {task.status === "Accepted" && (
                        <button
                          type="button"
                          disabled={Boolean(actionLoading)}
                          onClick={() => updateTaskStatus(task.id, "Completed")}
                          className="px-2.5 py-1 rounded bg-[#22C55E] hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Complete Transfer
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Critical Consumable Burn Watch */}
          <div className="mt-5 pt-4 border-t border-neutral-200">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
              PPE & Emergency Consumable Horizon
            </h3>
            <div className="space-y-2">
              {inventory.slice(0, 3).map((item) => {
                const hrs =
                  item.hourlyBurnRate > 0
                    ? item.quantity / item.hourlyBurnRate
                    : 99;
                const pct = Math.min(
                  100,
                  Math.round((item.quantity / item.parLevel) * 100)
                );
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs gap-3"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-[#111111] truncate block">
                        {item.name} ({item.location})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="text-neutral-500">
                        {item.quantity}/{item.parLevel} ({pct}%)
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-semibold ${
                          hrs < 12
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {hrs.toFixed(1)}h
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Ultra5G Live Telemetry Stream */}
        <div className="lg:col-span-7 bg-[#111111] text-white rounded-xl border border-neutral-800 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E] animate-ping" />
              <div>
                <h2 className="text-base font-bold text-white">
                  Ultra5G Real-Time Event & Telemetry Bus
                </h2>
                <p className="text-xs text-neutral-400">
                  Asset Movement → Live Update → AI Recalculates → Risk Updates
                  → Task Generated
                </p>
              </div>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-neutral-800 text-blue-300 border border-neutral-700">
              URLLC SLICE • &lt;6ms
            </span>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-80 pr-1">
            {telemetry.map((ev) => (
              <div
                key={ev.id}
                className="rounded-lg bg-neutral-900/90 border border-neutral-800 px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      ev.severity === "critical"
                        ? "bg-[#DC2626] text-white"
                        : ev.severity === "success"
                          ? "bg-[#22C55E] text-white"
                          : ev.severity === "warning"
                            ? "bg-[#F59E0B] text-white"
                            : "bg-[#2563EB] text-white"
                    }`}
                  >
                    {ev.channel === "RFID_GATE" ? (
                      <span className="inline-flex items-center gap-1">
                        <Radio className="h-2.5 w-2.5" /> RFID
                      </span>
                    ) : ev.channel === "QR_SCAN" ? (
                      <span className="inline-flex items-center gap-1">
                        <QrCode className="h-2.5 w-2.5" /> QR
                      </span>
                    ) : ev.channel === "AI_ENGINE" ? (
                      <span className="inline-flex items-center gap-1">
                        <TrendingUp className="h-2.5 w-2.5" /> AI
                      </span>
                    ) : (
                      ev.channel.replace("_", " ")
                    )}
                  </span>
                  <div>
                    <p className="text-neutral-100 leading-snug">{ev.message}</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Zone: {ev.location} • Tag: {ev.assetCode}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-emerald-400 shrink-0 tabular-nums">
                  {ev.latencyMs.toFixed(1)}ms
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
