"use client";

import React, { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import {
  AlertTriangle,
  BrainCircuit,
  Leaf,
  Play,
  Radio,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";

/** Assumption, shown in the UI: replace with your hospital's procurement cost. */
const UNIT_COST_USD = 1500;

const STAGE_ORDER = [
  "baseline",
  "surge_detected",
  "task_created",
  "task_accepted",
  "mitigated",
] as const;

export function StoryPanel() {
  const {
    summary,
    risks,
    zonePredictions,
    tasks,
    assets,
    telemetry,
    playStory,
    storyPlaying,
    actionLoading,
  } = useTrackWiseStore();

  const [origin, setOrigin] = useState("");
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const stage = summary?.demoStage ?? "baseline";
  const stageIdx = STAGE_ORDER.indexOf(stage);

  const wardB = risks.find((r) => r.location === "Ward B");
  const predB = zonePredictions.find((z) => z.location === "Ward B");
  const predC = zonePredictions.find((z) => z.location === "Ward C");
  const wardBTask = tasks.find(
    (t) => t.targetLocation === "Ward B" && t.assetType === "Wheelchair"
  );
  const latency = telemetry[0]?.latencyMs ?? 4.1;

  const riskB = wardB?.score ?? 12;
  const demandB = predB?.expectedDemand ?? 7;
  const availB = predB?.availableCount ?? 8;
  const returningB = predB?.returningCount ?? 3;
  const shortB = predB?.predictedShortage ?? 0;
  const idleC = predC ? Math.max(0, predC.availableCount - predC.expectedDemand) : 6;

  // Sustainability ledger (wheelchairs only)
  const wheelchairs = assets.filter((a) => a.type === "Wheelchair");
  const redeployed = tasks
    .filter((t) => t.status === "Completed" && t.assetType === "Wheelchair")
    .reduce((s, t) => s + t.quantity, 0);
  const stranded = zonePredictions.reduce(
    (s, z) => s + Math.max(0, z.availableCount - z.expectedDemand),
    0
  );
  const inUse = wheelchairs.filter((a) => a.status !== "Available").length;
  const totalDemand = zonePredictions.reduce((s, z) => s + z.expectedDemand, 0);
  const demandCoverage =
    totalDemand > 0
      ? Math.round(
          (zonePredictions.reduce(
            (s, z) => s + Math.min(z.expectedDemand, z.effectiveCapacity),
            0
          ) /
            totalDemand) *
            100
        )
      : 100;

  const phoneStatus =
    stage === "task_created"
      ? "Push delivered to porter"
      : stage === "task_accepted"
        ? "Accepted · QR scan: 4 In Transit"
        : stage === "mitigated"
          ? "RFID gate verified arrival"
          : stage === "surge_detected"
            ? "Ready to dispatch"
            : "Idle · listening";

  const card = (active: boolean, tone: "red" | "blue" | "green" | "neutral") =>
    `rounded-xl border p-4 transition-all duration-500 ${
      !active
        ? "border-neutral-200 bg-neutral-50 opacity-60"
        : tone === "red"
          ? "border-[#DC2626] bg-red-50 shadow-sm"
          : tone === "green"
            ? "border-[#22C55E] bg-emerald-50 shadow-sm"
            : tone === "blue"
              ? "border-[#2563EB] bg-blue-50 shadow-sm"
              : "border-neutral-300 bg-white shadow-sm"
    }`;

  return (
    <section className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-[#111111]">
            Ward B wheelchair surge: predicted, coordinated, prevented
          </h2>
          <p className="text-sm text-neutral-600">
            We didn&apos;t buy a single wheelchair. We moved four.
          </p>
        </div>
        <button
          type="button"
          onClick={() => playStory()}
          disabled={storyPlaying || Boolean(actionLoading)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111111] hover:bg-neutral-800 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
        >
          <Play className="h-4 w-4 fill-current" />
          {storyPlaying ? "Story playing…" : "Play 35-second story"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        {/* 1 PROBLEM */}
        <div className={card(stageIdx >= 1, "red")}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#DC2626]">
            <AlertTriangle className="h-4 w-4" /> 1 · Problem
          </div>
          <p className="mt-2 text-sm font-semibold text-[#111111]">
            Patient surge in Ward B
          </p>
          <p className="mt-1 text-3xl font-bold tabular-nums text-[#111111]">
            {demandB}
            <span className="text-base font-medium text-neutral-500">
              {" "}
              needed
            </span>
          </p>
          <p className="text-sm text-neutral-700 tabular-nums">
            {availB} ready on the ward
          </p>
          <p className="mt-2 text-[11px] text-neutral-500">
            Today, staff find out when a patient is already waiting.
          </p>
        </div>

        {/* 2 AI */}
        <div className={card(stageIdx >= 1, stageIdx >= 4 ? "green" : "red")}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <BrainCircuit className="h-4 w-4" /> 2 · AI forecast & risk
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg bg-white/70 border border-black/5 py-1.5">
              <p className="text-[10px] text-neutral-500">Forecast</p>
              <p className="text-base font-bold tabular-nums">
                {stageIdx >= 1 ? `7 → ${demandB}` : demandB}
              </p>
            </div>
            <div className="rounded-lg bg-white/70 border border-black/5 py-1.5">
              <p className="text-[10px] text-neutral-500">Risk</p>
              <p
                className="text-base font-bold tabular-nums"
                style={{
                  color:
                    riskB >= 75 ? "#DC2626" : riskB >= 40 ? "#F59E0B" : "#22C55E",
                }}
              >
                {riskB}%
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-neutral-700 tabular-nums leading-snug">
            Shortage = {demandB} − ({availB} ready + {returningB} returning) ={" "}
            <strong className={shortB > 0 ? "text-[#DC2626]" : "text-[#22C55E]"}>
              {shortB}
            </strong>
          </p>
        </div>

        {/* 3 RECOMMEND */}
        <div className={card(stageIdx >= 1, "blue")}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <BrainCircuit className="h-4 w-4" /> 3 · Recommendation
          </div>
          <p className="mt-2 text-base font-bold text-[#111111] leading-snug">
            Move 4 wheelchairs Ward C → Ward B
          </p>
          <p className="mt-1 text-sm text-neutral-700 tabular-nums">
            Ward C idle: {idleC} chairs
          </p>
          <p className="mt-2 text-[11px] text-neutral-500">
            4 = min(shortage 4, Ward C surplus above its safety floor 4)
          </p>
        </div>

        {/* 4 ULTRA5G */}
        <div className={card(stageIdx >= 2, "blue")}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            <Radio className="h-4 w-4" /> 4 · Ultra5G coordination
          </div>
          <div className="mt-2 flex items-start gap-3">
            <div className="bg-white p-1.5 rounded-md border border-neutral-200 shrink-0">
              {origin ? (
                <QRCode value={`${origin}/mobile`} size={64} />
              ) : (
                <div className="h-16 w-16" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#111111] flex items-center gap-1">
                <Smartphone className="h-3.5 w-3.5" /> Porter phone
              </p>
              <p className="text-[11px] text-neutral-700">{phoneStatus}</p>
              <p className="text-[11px] font-mono text-[#2563EB] mt-0.5">
                {latency.toFixed(1)} ms event latency
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-neutral-500">
            Scan to open the porter view on your phone.{" "}
            {wardBTask ? `Task #${wardBTask.id}: ${wardBTask.status}` : ""}
          </p>
        </div>

        {/* 5 OUTCOME */}
        <div className={card(stageIdx >= 4, "green")}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#22C55E]">
            <ShieldCheck className="h-4 w-4" /> 5 · Outcome
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-[#111111]">
            {stageIdx >= 4 ? "91% → " : ""}
            {riskB}%
          </p>
          <p className="text-sm font-semibold text-emerald-800">
            {stageIdx >= 4 ? "Shortage prevented" : "Awaiting action"}
          </p>
          <p className="mt-2 text-[11px] text-neutral-600">
            No patient waited. No equipment purchased.
          </p>
        </div>
      </div>

      {/* Sustainability ledger */}
      <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
          <Leaf className="h-4 w-4" /> Better use of existing equipment
        </div>
        <div className="mt-2 grid grid-cols-2 md:grid-cols-5 gap-3 text-center">
          <Metric label="New wheelchairs bought" value="0" />
          <Metric label="Idle chairs redeployed" value={String(redeployed)} />
          <Metric
            label="Spare chairs across wards"
            value={String(stranded)}
            hint="available beyond each ward's forecast"
          />
          <Metric
            label="Forecast demand covered"
            value={`${demandCoverage}%`}
            hint={`${inUse}/${wheelchairs.length} chairs in use`}
          />
          <Metric
            label="Purchase avoided"
            value={`$${(redeployed * UNIT_COST_USD).toLocaleString()}`}
            hint={`assumes $${UNIT_COST_USD.toLocaleString()}/chair`}
          />
        </div>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-lg bg-white border border-emerald-100 py-2 px-2">
      <p className="text-xl font-bold tabular-nums text-[#111111]">{value}</p>
      <p className="text-[11px] font-medium text-neutral-600">{label}</p>
      {hint && <p className="text-[10px] text-neutral-400">{hint}</p>}
    </div>
  );
}
