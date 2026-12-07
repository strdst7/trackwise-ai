"use client";

import React, { useState } from "react";
import {
  BatteryCharging,
  Boxes,
  Filter,
  Minus,
  PackageCheck,
  Plus,
  QrCode,
  Radio,
  Search,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";
import { HOSPITAL_ZONES, type HospitalZone } from "@/lib/ai-engine";

export default function AssetsPage() {
  const {
    assets,
    inventory,
    moveAsset5G,
    adjustInventory5G,
    actionLoading,
  } = useTrackWiseStore();

  const [zoneFilter, setZoneFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredAssets = assets.filter((a) => {
    if (zoneFilter !== "ALL" && a.location !== zoneFilter) return false;
    if (typeFilter !== "ALL" && a.type !== typeFilter) return false;
    if (
      searchQuery.trim() &&
      !a.code.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !a.rfidTag.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !a.type.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredInventory = inventory.filter((i) =>
    zoneFilter === "ALL" ? true : i.location === zoneFilter
  );

  const availableCount = assets.filter((a) => a.status === "Available").length;
  const inUseCount = assets.filter((a) => a.status === "In Use").length;
  const inTransitCount = assets.filter((a) => a.status === "In Transit").length;
  const utilisationPct =
    assets.length > 0
      ? Math.round(((inUseCount + inTransitCount) / assets.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <Boxes className="h-3.5 w-3.5" />
            Ultra5G RFID & Smart-Cabinet Telemetry
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] mt-1">
            Live Inventory & Medical Assets
          </h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Real-time location, availability, resource utilisation, and
            consumable burn-rate tracking across all clinical zones.
          </p>
        </div>
      </div>

      {/* Resource Utilisation Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-neutral-200 p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Total Tracked Assets
          </span>
          <p className="text-2xl font-bold tabular-nums text-[#111111] mt-1">
            {assets.length} Units
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            100% active Ultra5G RFID tags
          </p>
        </div>

        <div className="bg-white rounded-xl border border-neutral-200 p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Available Ready Pool
          </span>
          <p className="text-2xl font-bold tabular-nums text-[#22C55E] mt-1">
            {availableCount} Available
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Staged for immediate clinical use
          </p>
        </div>

        <div className="bg-white rounded-xl border border-neutral-200 p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Resource Utilisation
          </span>
          <p className="text-2xl font-bold tabular-nums text-[#2563EB] mt-1">
            {utilisationPct}% Active
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            {inUseCount} In Use • {inTransitCount} In Transit
          </p>
        </div>

        <div className="bg-white rounded-xl border border-neutral-200 p-4 shadow-xs">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Consumable SKUs
          </span>
          <p className="text-2xl font-bold tabular-nums text-[#111111] mt-1">
            {inventory.reduce((sum, i) => sum + i.quantity, 0)} Units
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Across {inventory.length} critical hospital SKUs
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-xl border border-neutral-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 mr-1">
            <Filter className="h-3.5 w-3.5" /> Zone:
          </span>
          {["ALL", ...HOSPITAL_ZONES].map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                zoneFilter === z
                  ? "bg-[#111111] text-white"
                  : "bg-neutral-100 hover:bg-neutral-200 text-neutral-700"
              }`}
            >
              {z === "ALL" ? "All Zones" : z}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            aria-label="Filter by asset type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="text-xs border border-neutral-300 rounded-lg px-3 py-2 bg-white font-medium text-[#111111]"
          >
            <option value="ALL">All Asset Types</option>
            <option value="Wheelchair">Wheelchairs</option>
            <option value="Emergency Cart">Emergency Carts</option>
            <option value="Portable Medical Equipment">
              Portable Medical Equipment
            </option>
          </select>

          <div className="relative">
            <Search className="h-3.5 w-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search code or RFID tag..."
              className="pl-8 pr-3 py-1.5 text-xs border border-neutral-300 rounded-lg bg-white text-[#111111] focus:outline-none focus:border-[#2563EB]"
            />
          </div>
        </div>
      </div>

      {/* Section 1: Consumable Inventory Grid (Smart Cabinet Telemetry) */}
      <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <PackageCheck className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h2 className="text-base font-bold text-[#111111]">
                Live Consumable Inventory & Time-Based Burn Horizon
              </h2>
              <p className="text-xs text-neutral-500">
                Simulate PPE or Trauma Kit consumption/replenishment to trigger
                real-time AI burn recalculations
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredInventory.map((item) => {
            const pct = Math.min(
              100,
              Math.round((item.quantity / item.parLevel) * 100)
            );
            const hrsLeft =
              item.hourlyBurnRate > 0
                ? item.quantity / item.hourlyBurnRate
                : 99;
            const barColor =
              hrsLeft < 8
                ? "bg-[#DC2626]"
                : hrsLeft < 14
                  ? "bg-[#F59E0B]"
                  : "bg-[#22C55E]";

            return (
              <div
                key={item.id}
                className="rounded-xl border border-neutral-200 p-4 flex flex-col justify-between bg-neutral-50/40"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
                    <span>{item.sku}</span>
                    <span className="font-sans font-semibold text-[#2563EB]">
                      {item.location}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#111111] mt-1">
                    {item.name}
                  </h3>

                  <div className="mt-3 flex items-baseline justify-between tabular-nums">
                    <span className="text-xl font-bold text-[#111111]">
                      {item.quantity}{" "}
                      <span className="text-xs font-normal text-neutral-500">
                        / {item.parLevel} par
                      </span>
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        hrsLeft < 8
                          ? "text-[#DC2626]"
                          : hrsLeft < 14
                            ? "text-[#F59E0B]"
                            : "text-[#22C55E]"
                      }`}
                    >
                      {hrsLeft.toFixed(1)}h left
                    </span>
                  </div>

                  <div className="mt-2 h-2 w-full rounded-full bg-neutral-200 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full transition-all duration-500 ${barColor}`}
                    />
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-1.5 tabular-nums">
                    Burn Velocity: {item.hourlyBurnRate.toFixed(1)} units/hr
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-neutral-200 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={Boolean(actionLoading)}
                    onClick={() => adjustInventory5G(item.id, -12)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-700 cursor-pointer"
                  >
                    <Minus className="h-3 w-3" /> Consume 12
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(actionLoading)}
                    onClick={() => adjustInventory5G(item.id, 24)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Restock 24
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Tracked Medical Assets Table */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#111111]">
              RFID-Tracked Reusable Medical Fleet ({filteredAssets.length})
            </h2>
            <p className="text-xs text-neutral-500">
              Trigger live RFID Gate or Mobile QR Scan updates to relocate units
              and recalculate zone AI risk scores
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                <th className="py-3 px-4">Asset Code</th>
                <th className="py-3 px-4">Equipment Type</th>
                <th className="py-3 px-4">Current Zone</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">5G Telemetry Tag</th>
                <th className="py-3 px-4 text-right">
                  Simulate 5G RFID / QR Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 text-xs">
              {filteredAssets.map((asset) => (
                <tr
                  key={asset.id}
                  className="hover:bg-neutral-50/80 transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-bold text-[#111111]">
                    {asset.code}
                  </td>
                  <td className="py-3 px-4 font-medium text-neutral-800">
                    {asset.type}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-[#111111]">
                      {asset.location}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        asset.status === "Available"
                          ? "bg-emerald-100 text-emerald-800"
                          : asset.status === "In Transit"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {asset.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-neutral-500">
                    <div className="flex items-center gap-2 font-mono text-[11px]">
                      <span>{asset.rfidTag}</span>
                      <span className="inline-flex items-center gap-0.5 text-emerald-700">
                        <BatteryCharging className="h-3 w-3" />
                        {asset.batteryPct}%
                      </span>
                      <span className="font-sans text-neutral-400">
                        ({asset.lastScanSource})
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <select
                        aria-label={`Relocate ${asset.code}`}
                        value={asset.location}
                        disabled={Boolean(actionLoading)}
                        onChange={(e) =>
                          moveAsset5G(
                            asset.id,
                            e.target.value as HospitalZone,
                            asset.status,
                            "RFID Gate"
                          )
                        }
                        className="border border-neutral-300 rounded-md px-2 py-1 text-xs bg-white font-medium text-[#111111] cursor-pointer"
                      >
                        {HOSPITAL_ZONES.map((z) => (
                          <option key={z} value={z}>
                            RFID → {z}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={Boolean(actionLoading)}
                        onClick={() =>
                          moveAsset5G(
                            asset.id,
                            asset.location as HospitalZone,
                            asset.status === "Available"
                              ? "In Use"
                              : "Available",
                            "QR Scan"
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-neutral-300 bg-white hover:bg-neutral-100 text-[#111111] font-semibold cursor-pointer"
                      >
                        {asset.status === "Available" ? (
                          <>
                            <QrCode className="h-3 w-3 text-[#2563EB]" /> Check
                            Out
                          </>
                        ) : (
                          <>
                            <Radio className="h-3 w-3 text-[#22C55E]" /> Release
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
