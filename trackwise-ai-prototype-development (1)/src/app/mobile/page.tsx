"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  QrCode,
  Radio,
  Signal,
  Smartphone,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";

const PORTER = "Marcus Vance (Mobility Lead)";

export default function MobilePorterPage() {
  const { tasks, risks, telemetry, updateTaskStatus, actionLoading } =
    useTrackWiseStore();

  const openTasks = tasks.filter((t) => t.status !== "Completed");
  const task = openTasks[0];
  const lastDone = tasks.find((t) => t.status === "Completed");
  const wardB = risks.find((r) => r.location === "Ward B");
  const latency = telemetry[0]?.latencyMs ?? 4.1;

  // Vibrate when a new task arrives
  const lastSeen = useRef<number | null>(null);
  useEffect(() => {
    if (task && lastSeen.current !== null && task.id !== lastSeen.current) {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate([120, 60, 120]);
      }
    }
    lastSeen.current = task?.id ?? lastSeen.current ?? 0;
  }, [task]);

  return (
    <div className="min-h-screen bg-neutral-200 flex items-start sm:items-center justify-center sm:py-8">
      <div className="w-full sm:w-[390px] min-h-screen sm:min-h-[760px] bg-[#111111] text-white sm:rounded-[2.5rem] sm:border-8 sm:border-neutral-900 overflow-hidden flex flex-col shadow-2xl">
        {/* Status bar */}
        <div className="flex items-center justify-between px-5 pt-3 pb-2 text-[11px] text-neutral-400">
          <span className="font-semibold">TrackWise Porter</span>
          <span className="flex items-center gap-1.5 font-mono text-emerald-400">
            <Signal className="h-3 w-3" /> Ultra5G · {latency.toFixed(1)}ms
          </span>
        </div>

        <div className="px-5 py-3 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#2563EB] flex items-center justify-center font-bold">
              MV
            </div>
            <div>
              <p className="text-sm font-semibold">Marcus Vance</p>
              <p className="text-[11px] text-neutral-400">
                Mobility porter · on shift
              </p>
            </div>
            <span
              className={`ml-auto text-[11px] font-bold px-2 py-1 rounded-full ${
                (wardB?.score ?? 12) >= 75
                  ? "bg-[#DC2626]"
                  : (wardB?.score ?? 12) >= 40
                    ? "bg-[#F59E0B]"
                    : "bg-[#22C55E]"
              }`}
            >
              Ward B {wardB?.score ?? 12}%
            </span>
          </div>
        </div>

        <div className="flex-1 px-5 py-5 flex flex-col">
          {!task ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
              {lastDone ? (
                <>
                  <CheckCircle2 className="h-14 w-14 text-[#22C55E]" />
                  <p className="text-lg font-bold">All tasks done</p>
                  <p className="text-sm text-neutral-400 max-w-[260px]">
                    Last: {lastDone.title}. Verified by{" "}
                    {lastDone.verificationMethod}.
                  </p>
                </>
              ) : (
                <>
                  <Radio className="h-12 w-12 text-[#2563EB] animate-pulse" />
                  <p className="text-lg font-bold">Listening for tasks…</p>
                </>
              )}
              <p className="text-xs text-neutral-500 max-w-[260px]">
                New AI-dispatched tasks appear here instantly over Ultra5G.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              <div className="rounded-2xl bg-neutral-900 border border-neutral-800 p-5">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded ${
                      task.priority === "CRITICAL"
                        ? "bg-[#DC2626]"
                        : "bg-[#F59E0B]"
                    }`}
                  >
                    {task.priority}
                  </span>
                  <span className="text-[11px] text-neutral-400">
                    #{task.id} · {task.status}
                  </span>
                </div>
                <p className="mt-3 text-xl font-bold leading-snug">
                  {task.title}
                </p>
                <div className="mt-4 flex items-center gap-3 text-sm">
                  <span className="px-3 py-1.5 rounded-lg bg-neutral-800 font-semibold">
                    {task.sourceLocation}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#2563EB]" />
                  <span className="px-3 py-1.5 rounded-lg bg-neutral-800 font-semibold">
                    {task.targetLocation}
                  </span>
                </div>
                <p className="mt-3 text-xs text-neutral-400">
                  {task.quantity} × {task.assetType} · AI-recommended
                </p>
              </div>

              {/* Progress */}
              <ol className="mt-5 space-y-2 text-sm">
                {[
                  { k: "Assigned", label: "Task received" },
                  { k: "Accepted", label: "Accepted · chairs scanned out" },
                  { k: "Completed", label: "Arrival verified at RFID gate" },
                ].map((s, i) => {
                  const order = ["Created", "Assigned", "Accepted", "Completed"];
                  const done = order.indexOf(task.status) >= i + 1;
                  return (
                    <li key={s.k} className="flex items-center gap-2">
                      <span
                        className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          done ? "bg-[#22C55E]" : "bg-neutral-800 text-neutral-500"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className={done ? "text-white" : "text-neutral-500"}>
                        {s.label}
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-auto pt-6">
                {task.status !== "Accepted" ? (
                  <button
                    type="button"
                    disabled={Boolean(actionLoading)}
                    onClick={() => updateTaskStatus(task.id, "Accepted", PORTER)}
                    className="w-full py-4 rounded-2xl bg-[#F59E0B] hover:bg-amber-600 text-white text-base font-bold flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    <QrCode className="h-5 w-5" />
                    {actionLoading ? "Sending…" : "Accept & scan out chairs"}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={Boolean(actionLoading)}
                    onClick={() => updateTaskStatus(task.id, "Completed")}
                    className="w-full py-4 rounded-2xl bg-[#22C55E] hover:bg-emerald-600 text-white text-base font-bold flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    <Radio className="h-5 w-5" />
                    {actionLoading
                      ? "Verifying…"
                      : `Arrived at ${task.targetLocation} (RFID gate)`}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500">
          <span className="flex items-center gap-1">
            <Smartphone className="h-3 w-3" /> Handheld view
          </span>
          <Link href="/" className="text-[#60A5FA] hover:underline">
            Open command dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
