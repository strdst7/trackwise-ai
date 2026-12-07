"use client";

import React, { useState } from "react";
import {
  Activity,
  ArrowRightLeft,
  Boxes,
  CheckCircle2,
  MapPin,
  QrCode,
  Radio,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";
import { HOSPITAL_ZONES, type HospitalZone } from "@/lib/ai-engine";
import { RiskGauge, getStatusColor } from "@/components/RiskGauge";

const ZONE_COORDS: Record<
  HospitalZone,
  {
    x: number;
    y: number;
    w: number;
    h: number;
    wingCode: string;
    subtitle: string;
    gateLabel: string;
  }
> = {
  "Ward A": {
    x: 40,
    y: 40,
    w: 330,
    h: 200,
    wingCode: "NORTH-WEST WING",
    subtitle: "General Medicine & Post-Op",
    gateLabel: "RFID-GATE-A1",
  },
  "Ward B": {
    x: 430,
    y: 40,
    w: 330,
    h: 200,
    wingCode: "NORTH-EAST WING",
    subtitle: "Acute Care & Telemetry",
    gateLabel: "RFID-GATE-B1",
  },
  "Emergency Department": {
    x: 40,
    y: 310,
    w: 330,
    h: 200,
    wingCode: "SOUTH-WEST WING",
    subtitle: "Trauma & Triage Intake",
    gateLabel: "RFID-GATE-ED",
  },
  "Ward C": {
    x: 430,
    y: 310,
    w: 330,
    h: 200,
    wingCode: "SOUTH-EAST WING",
    subtitle: "Orthopedics & Mobility Rehab",
    gateLabel: "RFID-GATE-C1",
  },
};

export default function DigitalTwinPage() {
  const {
    risks,
    assets,
    inventory,
    recommendations,
    tasks,
    moveAsset5G,
    createTaskFromRecommendation,
    actionLoading,
  } = useTrackWiseStore();

  const [selectedZone, setSelectedZone] = useState<HospitalZone>("Ward B");

  const getZoneRisk = (zone: HospitalZone) =>
    risks.find((r) => r.location === zone);

  const activeZoneRisk = getZoneRisk(selectedZone);
  const activeZoneAssets = assets.filter((a) => a.location === selectedZone);
  const activeZoneInv = inventory.filter((i) => i.location === selectedZone);
  const activeZoneRecs = recommendations.filter(
    (r) =>
      r.targetLocation === selectedZone || r.sourceLocation === selectedZone
  );

  // Check if there is an active or recommended transfer from Ward C -> Ward B
  const activeCBTask = tasks.find(
    (t) =>
      t.sourceLocation === "Ward C" &&
      t.targetLocation === "Ward B" &&
      t.status !== "Completed"
  );
  const wardBRisk = getZoneRisk("Ward B");
  const showCBCorridorFlow =
    Boolean(activeCBTask) || (wardBRisk?.score ?? 12) >= 75;

  return (
    <div className="space-y-6">
      {/* Header + Legend */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            Spatial Ultra5G RFID Digital Twin
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] mt-1">
            Live Hospital Facility View
          </h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Click any clinical zone to inspect real-time asset distribution,
            consumable par levels, and simulate 5G RFID movements.
          </p>
        </div>

        {/* Strict Color State Legend */}
        <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-neutral-200 shadow-xs text-xs font-semibold">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#22C55E]" />
            Green = Healthy (&lt;40%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#F59E0B]" />
            Orange = At Risk (40–74%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#DC2626]" />
            Red = Critical (≥75%)
          </span>
        </div>
      </div>

      {/* Main Twin Grid: Floorplan SVG (7 cols) + Zone Inspector (5 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Interactive Hospital Architectural SVG Map */}
        <div className="xl:col-span-7 bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Level 2 — Acute Clinical & Emergency Floorplan
            </span>
            <span className="text-xs font-mono text-[#2563EB] bg-blue-50 px-2.5 py-0.5 rounded-md font-semibold">
              4 Active 5G RFID Portals
            </span>
          </div>

          <div className="relative w-full overflow-hidden rounded-xl bg-[#0F172A] border border-neutral-800 p-2">
            <svg
              viewBox="0 0 800 550"
              className="w-full h-auto select-none"
              role="img"
              aria-label="TrackWise AI Hospital Digital Twin Floorplan"
            >
              {/* Subtle Architectural Blueprint Grid */}
              <defs>
                <pattern
                  id="blueprint-grid"
                  width="25"
                  height="25"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 25 0 L 0 0 0 25"
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="800" height="550" fill="url(#blueprint-grid)" />

              {/* Central Hospital Transit Corridors */}
              <rect
                x="40"
                y="252"
                width="720"
                height="46"
                rx="8"
                fill="#1E293B"
                stroke="#334155"
                strokeWidth="1.5"
              />
              <rect
                x="382"
                y="40"
                width="36"
                height="470"
                rx="8"
                fill="#1E293B"
                stroke="#334155"
                strokeWidth="1.5"
              />

              <text
                x="210"
                y="279"
                fill="#94A3B8"
                fontSize="10"
                fontWeight="600"
                textAnchor="middle"
                letterSpacing="1.5"
              >
                WEST CLINICAL CORRIDOR • 5G MESH
              </text>
              <text
                x="595"
                y="279"
                fill="#94A3B8"
                fontSize="10"
                fontWeight="600"
                textAnchor="middle"
                letterSpacing="1.5"
              >
                EAST MOBILITY CORRIDOR C↔B
              </text>

              {/* Central RFID Core Node */}
              <circle
                cx="400"
                cy="275"
                r="22"
                fill="#111111"
                stroke="#2563EB"
                strokeWidth="2.5"
              />
              <text
                x="400"
                y="278"
                fill="#FFFFFF"
                fontSize="9"
                fontWeight="700"
                textAnchor="middle"
              >
                5G HUB
              </text>

              {/* Render All 4 Clinical Zones */}
              {HOSPITAL_ZONES.map((zoneName) => {
                const cfg = ZONE_COORDS[zoneName];
                const zRisk = getZoneRisk(zoneName);
                const score = zRisk?.score ?? 12;
                const colorHex =
                  score >= 75
                    ? "#DC2626"
                    : score >= 40
                      ? "#F59E0B"
                      : "#22C55E";
                const fillTint =
                  score >= 75
                    ? "rgba(220, 38, 38, 0.18)"
                    : score >= 40
                      ? "rgba(245, 158, 11, 0.16)"
                      : "rgba(34, 197, 94, 0.14)";

                const zoneAssets = assets.filter(
                  (a) => a.location === zoneName
                );
                const availWC = zoneAssets.filter(
                  (a) => a.type === "Wheelchair" && a.status === "Available"
                ).length;
                const inTransitWC = zoneAssets.filter(
                  (a) => a.status === "In Transit"
                ).length;
                const carts = zoneAssets.filter(
                  (a) => a.type === "Emergency Cart"
                ).length;
                const isSelected = selectedZone === zoneName;

                return (
                  <g
                    key={zoneName}
                    onClick={() => setSelectedZone(zoneName)}
                    className="cursor-pointer transition-opacity hover:opacity-95"
                  >
                    {/* Zone Outer Room */}
                    <rect
                      x={cfg.x}
                      y={cfg.y}
                      width={cfg.w}
                      height={cfg.h}
                      rx="14"
                      fill={fillTint}
                      stroke={isSelected ? "#FFFFFF" : colorHex}
                      strokeWidth={isSelected ? "3.5" : "2"}
                    />

                    {/* Status Header Bar */}
                    <rect
                      x={cfg.x + 12}
                      y={cfg.y + 12}
                      width={cfg.w - 24}
                      height={36}
                      rx="8"
                      fill="rgba(17, 17, 17, 0.82)"
                    />

                    {/* Status Dot */}
                    <circle
                      cx={cfg.x + 28}
                      cy={cfg.y + 30}
                      r="6"
                      fill={colorHex}
                    />

                    {/* Zone Title */}
                    <text
                      x={cfg.x + 42}
                      y={cfg.y + 34}
                      fill="#FFFFFF"
                      fontSize="14"
                      fontWeight="700"
                    >
                      {zoneName}
                    </text>

                    {/* Risk Score Pill */}
                    <rect
                      x={cfg.x + cfg.w - 94}
                      y={cfg.y + 18}
                      width="74"
                      height="24"
                      rx="6"
                      fill={colorHex}
                    />
                    <text
                      x={cfg.x + cfg.w - 57}
                      y={cfg.y + 34}
                      fill="#FFFFFF"
                      fontSize="11"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      RISK {score}%
                    </text>

                    {/* Subtitle & RFID Portal Tag */}
                    <text
                      x={cfg.x + 16}
                      y={cfg.y + 68}
                      fill="#CBD5E1"
                      fontSize="11"
                      fontWeight="500"
                    >
                      {cfg.subtitle}
                    </text>
                    <text
                      x={cfg.x + cfg.w - 16}
                      y={cfg.y + 68}
                      fill="#60A5FA"
                      fontSize="10"
                      fontWeight="600"
                      textAnchor="end"
                    >
                      {cfg.gateLabel}
                    </text>

                    {/* Metric Boxes inside Zone */}
                    <rect
                      x={cfg.x + 16}
                      y={cfg.y + 84}
                      width="94"
                      height="56"
                      rx="8"
                      fill="rgba(15, 23, 42, 0.85)"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <text
                      x={cfg.x + 26}
                      y={cfg.y + 102}
                      fill="#94A3B8"
                      fontSize="10"
                    >
                      Wheelchairs
                    </text>
                    <text
                      x={cfg.x + 26}
                      y={cfg.y + 126}
                      fill="#FFFFFF"
                      fontSize="18"
                      fontWeight="700"
                    >
                      {availWC} Avail
                    </text>

                    <rect
                      x={cfg.x + 118}
                      y={cfg.y + 84}
                      width="94"
                      height="56"
                      rx="8"
                      fill="rgba(15, 23, 42, 0.85)"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <text
                      x={cfg.x + 128}
                      y={cfg.y + 102}
                      fill="#94A3B8"
                      fontSize="10"
                    >
                      AI Demand
                    </text>
                    <text
                      x={cfg.x + 128}
                      y={cfg.y + 126}
                      fill={score >= 75 ? "#FCA5A5" : "#FFFFFF"}
                      fontSize="18"
                      fontWeight="700"
                    >
                      {zRisk?.expectedDemand ?? 6} Req
                    </text>

                    <rect
                      x={cfg.x + 220}
                      y={cfg.y + 84}
                      width="94"
                      height="56"
                      rx="8"
                      fill="rgba(15, 23, 42, 0.85)"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <text
                      x={cfg.x + 230}
                      y={cfg.y + 102}
                      fill="#94A3B8"
                      fontSize="10"
                    >
                      Crash Carts
                    </text>
                    <text
                      x={cfg.x + 230}
                      y={cfg.y + 126}
                      fill="#FFFFFF"
                      fontSize="18"
                      fontWeight="700"
                    >
                      {carts} Units
                    </text>

                    {/* Live RFID Asset Dots Row */}
                    <g transform={`translate(${cfg.x + 18}, ${cfg.y + 158})`}>
                      {zoneAssets.slice(0, 12).map((unit, idx) => (
                        <circle
                          key={unit.id}
                          cx={idx * 18 + 6}
                          cy={10}
                          r="5"
                          fill={
                            unit.status === "In Transit"
                              ? "#F59E0B"
                              : unit.status === "Available"
                                ? "#22C55E"
                                : "#3B82F6"
                          }
                        />
                      ))}
                      <text
                        x={cfg.w - 36}
                        y={14}
                        fill="#E2E8F0"
                        fontSize="10"
                        fontWeight="600"
                        textAnchor="end"
                      >
                        {inTransitWC > 0
                          ? `${inTransitWC} IN TRANSIT`
                          : `${zoneAssets.length} TAGS`}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Animated Transfer Path from Ward C -> Ward B during Surge / Active Task */}
              {showCBCorridorFlow && (
                <g>
                  <path
                    d="M 595 310 L 595 240"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="5"
                    strokeDasharray="8 6"
                  />
                  <polygon points="595,234 587,248 603,248" fill="#2563EB" />
                  <rect
                    x="610"
                    y="258"
                    width="142"
                    height="34"
                    rx="7"
                    fill="#2563EB"
                  />
                  <text
                    x="681"
                    y="273"
                    fill="#FFFFFF"
                    fontSize="9.5"
                    fontWeight="700"
                    textAnchor="middle"
                  >
                    {activeCBTask?.status === "Accepted"
                      ? "4 WC IN TRANSIT (5G)"
                      : "AI ROUTE: 4 WC C → B"}
                  </text>
                  <text
                    x="681"
                    y="286"
                    fill="#DBEAFE"
                    fontSize="8.5"
                    fontWeight="600"
                    textAnchor="middle"
                  >
                    ETA 3.2 MIN • RFID TRACKED
                  </text>
                </g>
              )}
            </svg>
          </div>

          {/* Quick Zone Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
            {HOSPITAL_ZONES.map((z) => {
              const r = getZoneRisk(z);
              const st = getStatusColor(r?.score ?? 12);
              const active = selectedZone === z;
              return (
                <button
                  key={z}
                  type="button"
                  onClick={() => setSelectedZone(z)}
                  className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white shadow-xs"
                      : "border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-[#111111]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold truncate">{z}</span>
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: st.hex }}
                    />
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 tabular-nums ${
                      active ? "text-neutral-300" : "text-neutral-500"
                    }`}
                  >
                    Risk {r?.score ?? 12}% • {r?.availableCount ?? 8} WC
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 5 cols: Live Zone Telemetry & Asset Movement Inspector */}
        <div className="xl:col-span-5 space-y-5">
          <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-xs">
            <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                  <MapPin className="h-3.5 w-3.5" />
                  {ZONE_COORDS[selectedZone].wingCode}
                </div>
                <h2 className="text-xl font-bold text-[#111111] mt-0.5">
                  {selectedZone}
                </h2>
                <p className="text-xs text-neutral-500">
                  {ZONE_COORDS[selectedZone].subtitle}
                </p>
              </div>
              <RiskGauge score={activeZoneRisk?.score ?? 12} size="sm" />
            </div>

            {/* Prediction Readout */}
            <div className="mt-4 rounded-xl bg-neutral-50 border border-neutral-200 p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-600 mb-1">
                <span>AI Zone Forecast</span>
                <span className="tabular-nums">
                  Confidence: {activeZoneRisk?.confidence ?? 94}%
                </span>
              </div>
              <p className="text-xs text-[#111111] leading-relaxed font-medium">
                {activeZoneRisk?.prediction}
              </p>
              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-neutral-200 text-center">
                <div>
                  <span className="text-[11px] text-neutral-500 block">
                    Available
                  </span>
                  <span className="text-base font-bold tabular-nums text-[#111111]">
                    {activeZoneRisk?.availableCount ?? 8}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-neutral-500 block">
                    Expected Demand
                  </span>
                  <span className="text-base font-bold tabular-nums text-[#111111]">
                    {activeZoneRisk?.expectedDemand ?? 7}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-neutral-500 block">
                    Shortage Gap
                  </span>
                  <span
                    className={`text-base font-bold tabular-nums ${
                      (activeZoneRisk?.predictedShortage ?? 0) > 0
                        ? "text-[#DC2626]"
                        : "text-[#22C55E]"
                    }`}
                  >
                    {activeZoneRisk?.predictedShortage ?? 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Zone Recommendations */}
            {activeZoneRecs.length > 0 && (
              <div className="mt-4 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
                  Zone Intervention Actions
                </h3>
                {activeZoneRecs.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#111111]">
                        {rec.title}
                      </p>
                      <p className="text-[11px] text-neutral-600">
                        Priority: {rec.priority} • {rec.confidence}% confidence
                      </p>
                    </div>
                    {rec.status === "Actioned" ? (
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md shrink-0 inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Active
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={Boolean(actionLoading)}
                        onClick={() => createTaskFromRecommendation(rec)}
                        className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        Dispatch
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Tracked Assets in Zone with Instant 5G Move Simulator */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                  <Boxes className="h-3.5 w-3.5 text-[#111111]" />
                  Zone RFID Assets ({activeZoneAssets.length})
                </h3>
                <span className="text-[11px] text-neutral-400">
                  Simulate 5G RFID Transfer
                </span>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {activeZoneAssets.map((unit) => (
                  <div
                    key={unit.id}
                    className="rounded-lg border border-neutral-200 px-3 py-2 flex items-center justify-between gap-2 text-xs bg-white"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#111111]">
                          {unit.code}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            unit.status === "Available"
                              ? "bg-emerald-100 text-emerald-800"
                              : unit.status === "In Transit"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {unit.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500">
                        {unit.type} • {unit.lastScanSource}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <ArrowRightLeft className="h-3 w-3 text-neutral-400" />
                      <select
                        aria-label={`Move ${unit.code} to zone`}
                        value={unit.location}
                        disabled={Boolean(actionLoading)}
                        onChange={(e) =>
                          moveAsset5G(
                            unit.id,
                            e.target.value as HospitalZone,
                            "Available",
                            "RFID Gate"
                          )
                        }
                        className="text-xs border border-neutral-300 rounded-md px-2 py-1 bg-neutral-50 font-medium text-[#111111] cursor-pointer"
                      >
                        {HOSPITAL_ZONES.map((z) => (
                          <option key={z} value={z}>
                            {z}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Zone Consumable Inventory */}
            <div className="mt-5 pt-4 border-t border-neutral-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-2.5 flex items-center gap-1.5">
                <QrCode className="h-3.5 w-3.5 text-[#111111]" />
                Zone Smart-Cabinet Inventory ({activeZoneInv.length})
              </h3>
              <div className="space-y-2">
                {activeZoneInv.map((item) => {
                  const hrs =
                    item.hourlyBurnRate > 0
                      ? item.quantity / item.hourlyBurnRate
                      : 99;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs bg-neutral-50 rounded-lg px-3 py-2 border border-neutral-200"
                    >
                      <div>
                        <p className="font-semibold text-[#111111]">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 font-mono">
                          {item.sku} • Burn {item.hourlyBurnRate}/hr
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="font-bold text-[#111111]">
                          {item.quantity} / {item.parLevel}
                        </p>
                        <p
                          className={`text-[11px] font-semibold ${
                            hrs < 12 ? "text-[#F59E0B]" : "text-[#22C55E]"
                          }`}
                        >
                          {hrs.toFixed(1)}h supply
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
