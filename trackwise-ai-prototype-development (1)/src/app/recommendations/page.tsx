"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Cpu,
  Sliders,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";
import {
  HOSPITAL_ZONES,
  type HospitalZone,
  type ZonePredictionResult,
} from "@/lib/ai-engine";
import { RiskGauge } from "@/components/RiskGauge";

interface CustomPredictResponse extends ZonePredictionResult {
  model: string;
  recommendedAction: {
    title: string;
    priority: string;
    confidence: number;
    donorZone: HospitalZone;
    quantity: number;
  };
}

export default function RecommendationsPage() {
  const {
    recommendations,
    zonePredictions,
    createTaskFromRecommendation,
    createCustomTask,
    actionLoading,
  } = useTrackWiseStore();

  const [selectedZone, setSelectedZone] = useState<HospitalZone>("Ward B");

  // Interactive POST /api/predict simulator state
  const [simLocation, setSimLocation] = useState<HospitalZone>("Ward B");
  const [simAssetType, setSimAssetType] = useState<string>("Wheelchair");
  const [simAvailable, setSimAvailable] = useState<number>(8);
  const [simBaseline, setSimBaseline] = useState<number>(7);
  const [simSurgeMult, setSimSurgeMult] = useState<number>(2.15);
  const [simPpeHours, setSimPpeHours] = useState<number>(16);
  const [simLoading, setSimLoading] = useState<boolean>(false);
  const [simResult, setSimResult] = useState<CustomPredictResponse | null>(
    null
  );

  const activePrediction =
    zonePredictions.find((z) => z.location === selectedZone) ??
    zonePredictions[0];

  const runLivePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setSimLoading(true);
    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: simLocation,
          assetType: simAssetType,
          availableCount: simAvailable,
          inUseCount: 3,
          baselineDemand: simBaseline,
          admissionSurgeMultiplier: simSurgeMult,
          ppeHoursOfSupply: simPpeHours,
          shiftWindow: "Morning Rounds",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSimResult(data);
      }
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <BrainCircuit className="h-3.5 w-3.5" />
            XGBoost-style + Clinical Rule Engine + Time-Based Burn Analysis
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] mt-1">
            AI Risk & Redistribution Recommendations
          </h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Quantitative demand forecasting, multi-factor shortage risk scoring,
            and automated cross-ward transfer recommendations.
          </p>
        </div>
      </div>

      {/* Section 1: Active Redistribution & Transfer Recommendations */}
      <div className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-[#2563EB]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111]">
                Active Redistribution & Replenishment Recommendations
              </h2>
              <p className="text-xs text-neutral-500">
                Prioritized interventions balancing recipient shortage risk
                against donor safety buffers
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-neutral-500 tabular-nums">
            {recommendations.length} Active Suggestions
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {recommendations.map((rec) => {
            const isCritical = rec.priority === "CRITICAL";
            const isHigh = rec.priority === "HIGH";
            const isActioned = rec.status === "Actioned";

            return (
              <div
                key={rec.id}
                className={`rounded-xl border p-5 flex flex-col justify-between ${
                  isCritical
                    ? "border-[#DC2626] bg-red-50/40"
                    : isHigh
                      ? "border-[#F59E0B] bg-amber-50/30"
                      : "border-neutral-200 bg-neutral-50/40"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded ${
                          isCritical
                            ? "bg-[#DC2626] text-white"
                            : isHigh
                              ? "bg-[#F59E0B] text-white"
                              : "bg-[#2563EB] text-white"
                        }`}
                      >
                        {rec.priority} PRIORITY
                      </span>
                      <span className="text-xs font-medium text-neutral-600">
                        {rec.sourceLocation} → {rec.targetLocation}
                      </span>
                    </div>
                    <span className="text-xs font-bold tabular-nums text-[#111111] bg-white px-2.5 py-0.5 rounded-full border border-neutral-200">
                      Confidence {rec.confidence}%
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#111111]">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-neutral-700 mt-1.5 leading-relaxed">
                    {rec.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-600 tabular-nums">
                    Qty: {rec.quantity} × {rec.assetType}
                  </span>

                  {isActioned ? (
                    <Link
                      href="/tasks"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                      Workforce Task Dispatched →
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(actionLoading)}
                      onClick={() => createTaskFromRecommendation(rec)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Dispatch Workforce Task
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Zone Explainable AI (XGBoost-style Attribution + Hourly Forecast) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-[#111111] flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#2563EB]" />
                Zone Demand Forecast & Feature Attribution
              </h2>
              <p className="text-xs text-neutral-500">
                Inspect exact gradient-boosted tree splits driving each zone’s
                risk score
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {HOSPITAL_ZONES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => setSelectedZone(z)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedZone === z
                      ? "bg-[#111111] text-white"
                      : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
                  }`}
                >
                  {z === "Emergency Department" ? "ED" : z}
                </button>
              ))}
            </div>
          </div>

          {activePrediction && (
            <div className="space-y-5">
              {/* Top Metric Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-neutral-50 rounded-xl p-4 border border-neutral-200">
                <div>
                  <span className="text-[11px] text-neutral-500 block">
                    Available Units
                  </span>
                  <span className="text-xl font-bold tabular-nums text-[#111111]">
                    {activePrediction.availableCount}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-neutral-500 block">
                    Expected Demand
                  </span>
                  <span className="text-xl font-bold tabular-nums text-[#2563EB]">
                    {activePrediction.expectedDemand}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-neutral-500 block">
                    Predicted Shortage
                  </span>
                  <span
                    className={`text-xl font-bold tabular-nums ${
                      activePrediction.predictedShortage > 0
                        ? "text-[#DC2626]"
                        : "text-[#22C55E]"
                    }`}
                  >
                    {activePrediction.predictedShortage}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-neutral-500 block">
                    Model Confidence
                  </span>
                  <span className="text-xl font-bold tabular-nums text-[#111111]">
                    {activePrediction.confidence}%
                  </span>
                </div>
              </div>

              {/* 6-Hour Demand vs Capacity Chart */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                  6-Hour Time-Based Demand Trajectory vs. Local Capacity
                </h3>
                <div className="grid grid-cols-6 gap-3 items-end h-36 pt-4 px-3 bg-neutral-50/70 rounded-xl border border-neutral-200 pb-3">
                  {activePrediction.hourlyForecast.map((pt) => {
                    const maxVal = Math.max(
                      18,
                      pt.projectedDemand,
                      pt.capacity
                    );
                    const demHeight = Math.max(
                      14,
                      Math.round((pt.projectedDemand / maxVal) * 96)
                    );
                    const capHeight = Math.max(
                      14,
                      Math.round((pt.capacity / maxVal) * 96)
                    );
                    const deficit = pt.projectedDemand > pt.capacity;

                    return (
                      <div
                        key={pt.hour}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <div className="flex items-end gap-1.5 h-24">
                          <div
                            style={{ height: `${capHeight}px` }}
                            className="w-3 sm:w-4 rounded-t bg-[#22C55E]"
                            title={`Available Capacity: ${pt.capacity}`}
                          />
                          <div
                            style={{ height: `${demHeight}px` }}
                            className={`w-3 sm:w-4 rounded-t ${
                              deficit ? "bg-[#DC2626]" : "bg-[#2563EB]"
                            }`}
                            title={`Projected Demand: ${pt.projectedDemand}`}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-neutral-600 tabular-nums">
                          {pt.hour}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 mt-2 text-[11px] text-neutral-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#22C55E]" />
                    Available Capacity
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#2563EB]" />
                    Projected Demand (Safe)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#DC2626]" />
                    Projected Demand (Shortage)
                  </span>
                </div>
              </div>

              {/* Feature Attribution Breakdown */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5">
                  XGBoost-style Ensemble Feature Contributions
                </h3>
                <div className="space-y-2">
                  {activePrediction.attributions.map((attr) => (
                    <div
                      key={attr.feature}
                      className="rounded-lg border border-neutral-200 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#111111]">
                          {attr.feature}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          {attr.detail}
                        </p>
                      </div>
                      <span
                        className={`font-mono font-bold px-2 py-1 rounded tabular-nums shrink-0 ${
                          attr.impactPoints > 0
                            ? "bg-red-50 text-[#DC2626]"
                            : "bg-emerald-50 text-[#22C55E]"
                        }`}
                      >
                        {attr.impactPoints >= 0
                          ? `+${attr.impactPoints} pts`
                          : `${attr.impactPoints} pts`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 5 cols: Interactive POST /api/predict Inference Sandbox */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center">
                <Sliders className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#111111]">
                  Live AI Inference Simulator (`POST /predict`)
                </h2>
                <p className="text-xs text-neutral-500">
                  Test custom surge scenarios against the XGBoost-style + Rule Engine
                </p>
              </div>
            </div>

            <form onSubmit={runLivePredict} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Clinical Zone
                  </label>
                  <select
                    value={simLocation}
                    onChange={(e) =>
                      setSimLocation(e.target.value as HospitalZone)
                    }
                    className="w-full border border-neutral-300 rounded-lg px-3 py-2 bg-white font-medium text-[#111111]"
                  >
                    {HOSPITAL_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Asset Class
                  </label>
                  <select
                    value={simAssetType}
                    onChange={(e) => setSimAssetType(e.target.value)}
                    className="w-full border border-neutral-300 rounded-lg px-3 py-2 bg-white font-medium text-[#111111]"
                  >
                    <option value="Wheelchair">Wheelchair</option>
                    <option value="Emergency Cart">Emergency Cart</option>
                    <option value="Portable Medical Equipment">
                      Portable Medical Equipment
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Available Units: <strong>{simAvailable}</strong>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={18}
                    value={simAvailable}
                    onChange={(e) => setSimAvailable(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Baseline Demand: <strong>{simBaseline}</strong>
                  </label>
                  <input
                    type="range"
                    min={3}
                    max={14}
                    value={simBaseline}
                    onChange={(e) => setSimBaseline(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    Surge Multiplier: <strong>{simSurgeMult.toFixed(2)}x</strong>
                  </label>
                  <input
                    type="range"
                    min={0.8}
                    max={2.6}
                    step={0.05}
                    value={simSurgeMult}
                    onChange={(e) => setSimSurgeMult(Number(e.target.value))}
                    className="w-full accent-[#DC2626]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">
                    PPE Supply Horizon: <strong>{simPpeHours}h</strong>
                  </label>
                  <input
                    type="range"
                    min={4}
                    max={36}
                    value={simPpeHours}
                    onChange={(e) => setSimPpeHours(Number(e.target.value))}
                    className="w-full accent-[#22C55E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={simLoading}
                className="w-full py-2.5 rounded-lg bg-[#111111] hover:bg-neutral-800 text-white font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Cpu className="h-4 w-4 text-[#2563EB]" />
                {simLoading
                  ? "Running XGBoost-style Inference..."
                  : "Run Live AI Prediction (POST /predict)"}
              </button>
            </form>

            {/* Prediction Output Box */}
            {simResult ? (
              <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#2563EB] font-bold block">
                      {simResult.model}
                    </span>
                    <h3 className="text-sm font-bold text-[#111111]">
                      {simResult.location} — {simResult.assetType}
                    </h3>
                  </div>
                  <RiskGauge score={simResult.score} size="sm" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center bg-white rounded-lg p-2.5 border border-neutral-200 text-xs">
                  <div>
                    <span className="text-[10px] text-neutral-500 block">
                      Expected
                    </span>
                    <strong className="text-sm tabular-nums">
                      {simResult.expectedDemand}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-500 block">
                      Shortage
                    </span>
                    <strong className="text-sm tabular-nums text-[#DC2626]">
                      {simResult.predictedShortage}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-500 block">
                      Confidence
                    </span>
                    <strong className="text-sm tabular-nums">
                      {simResult.confidence}%
                    </strong>
                  </div>
                </div>

                <div className="rounded-lg bg-blue-50 border border-blue-200 p-3">
                  <p className="text-xs font-bold text-[#111111] flex items-center gap-1.5">
                    <TrendingUp className="h-3.5 w-3.5 text-[#2563EB]" />
                    {simResult.recommendedAction.title}
                  </p>
                  {simResult.recommendedAction.quantity > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        createCustomTask({
                          title: simResult.recommendedAction.title,
                          assignedTo: "Marcus Vance (Mobility Lead)",
                          priority: simResult.recommendedAction.priority,
                          sourceLocation: simResult.recommendedAction.donorZone,
                          targetLocation: simResult.location,
                          assetType: simResult.assetType,
                          quantity: simResult.recommendedAction.quantity,
                        })
                      }
                      className="mt-2 w-full py-1.5 rounded-md bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Convert Simulation Output to Workforce Task
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-neutral-300 p-5 text-center text-xs text-neutral-500">
                Adjust sliders above (default preset matches the Ward B Surge: 8
                Available, 2.15x Surge → 15 Expected Demand, 91% Risk) and click{" "}
                <strong>Run Live AI Prediction</strong>.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
