"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Plus,
  QrCode,
  Radio,
  UserCheck,
  Users,
} from "lucide-react";
import { useTrackWiseStore } from "@/store/useTrackWiseStore";
import { HOSPITAL_ZONES, type HospitalZone } from "@/lib/ai-engine";

const STAFF_ROSTER = [
  "Marcus Vance (Mobility Lead)",
  "Elena Rostova (Clinical Supply)",
  "Devon Brooks (Rapid Porter)",
  "Priya Nair (Biomed Ops)",
];

const TASK_STATES = ["Created", "Assigned", "Accepted", "Completed"] as const;

export default function TasksPage() {
  const { tasks, createCustomTask, updateTaskStatus, actionLoading } =
    useTrackWiseStore();

  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [title, setTitle] = useState<string>(
    "Transfer 4 wheelchairs from Ward C to Ward B"
  );
  const [sourceLocation, setSourceLocation] =
    useState<HospitalZone>("Ward C");
  const [targetLocation, setTargetLocation] =
    useState<HospitalZone>("Ward B");
  const [assetType, setAssetType] = useState<string>("Wheelchair");
  const [quantity, setQuantity] = useState<number>(4);
  const [priority, setPriority] = useState<string>("CRITICAL");
  const [assignedTo, setAssignedTo] = useState<string>("Unassigned");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createCustomTask({
      title: title.trim(),
      assignedTo,
      priority,
      sourceLocation,
      targetLocation,
      assetType,
      quantity,
    });
    setShowCreateForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            <ClipboardList className="h-3.5 w-3.5" />
            Ultra5G Mobile Workforce Coordination
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111111] mt-1">
            Workforce Task Management
          </h1>
          <p className="text-sm text-neutral-600 mt-0.5">
            Create, assign, accept, and complete asset redistribution tasks with
            automatic 5G RFID verification.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {showCreateForm ? "Close Task Creator" : "Create Workforce Task"}
        </button>
      </div>

      {/* Create Task Drawer / Card */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border-2 border-[#2563EB] p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111111]">
              Create New Hospital Logistics Task
            </h2>
            <span className="text-xs font-medium text-neutral-500">
              Starts in &ldquo;Created&rdquo; (or &ldquo;Assigned&rdquo; if
              staff selected)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="md:col-span-2">
              <label className="block font-semibold text-neutral-700 mb-1">
                Task Action Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm text-[#111111]"
              />
            </div>

            <div>
              <label className="block font-semibold text-neutral-700 mb-1">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white text-[#111111]"
              >
                <option value="CRITICAL">CRITICAL</option>
                <option value="HIGH">HIGH</option>
                <option value="MEDIUM">MEDIUM</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-neutral-700 mb-1">
                Source Zone
              </label>
              <select
                value={sourceLocation}
                onChange={(e) =>
                  setSourceLocation(e.target.value as HospitalZone)
                }
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 bg-white text-[#111111]"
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
                Target Zone
              </label>
              <select
                value={targetLocation}
                onChange={(e) =>
                  setTargetLocation(e.target.value as HospitalZone)
                }
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 bg-white text-[#111111]"
              >
                {HOSPITAL_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Asset Class
                </label>
                <select
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className="w-full border border-neutral-300 rounded-lg px-2 py-2 bg-white text-[#111111]"
                >
                  <option value="Wheelchair">Wheelchair</option>
                  <option value="Emergency Cart">Emergency Cart</option>
                  <option value="Portable Medical Equipment">
                    Portable Equip.
                  </option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-neutral-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-[#111111]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-neutral-200">
            <div className="flex items-center gap-2 text-xs">
              <Users className="h-4 w-4 text-neutral-500" />
              <span className="font-semibold text-neutral-700">
                Assign Staff (optional):
              </span>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="border border-neutral-300 rounded-lg px-3 py-1.5 bg-white text-[#111111]"
              >
                <option value="Unassigned">Leave Unassigned (Created)</option>
                {STAFF_ROSTER.map((staff) => (
                  <option key={staff} value={staff}>
                    {staff}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={Boolean(actionLoading)}
              className="px-5 py-2 rounded-lg bg-[#111111] hover:bg-neutral-800 text-white text-xs font-semibold cursor-pointer"
            >
              Submit Workforce Task
            </button>
          </div>
        </form>
      )}

      {/* 4-Stage Kanban Pipeline: Created -> Assigned -> Accepted -> Completed */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {TASK_STATES.map((stateName) => {
          const columnTasks = tasks.filter((t) => t.status === stateName);
          const headerBadge =
            stateName === "Completed"
              ? "bg-[#22C55E] text-white"
              : stateName === "Accepted"
                ? "bg-[#F59E0B] text-white"
                : stateName === "Assigned"
                  ? "bg-[#2563EB] text-white"
                  : "bg-neutral-800 text-white";

          return (
            <div
              key={stateName}
              className="bg-white rounded-xl border border-neutral-200 p-4 shadow-xs flex flex-col min-h-[420px]"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-neutral-200">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${headerBadge}`}
                  >
                    {stateName}
                  </span>
                </div>
                <span className="text-xs font-bold tabular-nums text-neutral-500">
                  {columnTasks.length}
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {columnTasks.length === 0 ? (
                  <div className="h-32 rounded-xl border border-dashed border-neutral-200 flex items-center justify-center text-xs text-neutral-400">
                    No tasks in {stateName}
                  </div>
                ) : (
                  columnTasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-xl border border-neutral-200 p-3.5 bg-neutral-50/60 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-neutral-500">
                          #TASK-{task.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            task.priority === "CRITICAL"
                              ? "bg-[#DC2626] text-white"
                              : task.priority === "HIGH"
                                ? "bg-[#F59E0B] text-white"
                                : "bg-neutral-200 text-neutral-800"
                          }`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-[#111111] leading-snug">
                        {task.title}
                      </h3>

                      <div className="text-[11px] text-neutral-600 space-y-1">
                        <p>
                          <strong>Route:</strong> {task.sourceLocation} →{" "}
                          {task.targetLocation}
                        </p>
                        <p>
                          <strong>Payload:</strong> {task.quantity} ×{" "}
                          {task.assetType}
                        </p>
                        <p>
                          <strong>Staff:</strong> {task.assignedTo}
                        </p>
                      </div>

                      {/* Lifecycle Action Controls */}
                      {stateName === "Created" && (
                        <div className="pt-2 border-t border-neutral-200 space-y-2">
                          <select
                            aria-label="Select assignee"
                            defaultValue={STAFF_ROSTER[0]}
                            onChange={(e) =>
                              updateTaskStatus(
                                task.id,
                                "Assigned",
                                e.target.value
                              )
                            }
                            className="w-full text-xs border border-neutral-300 rounded-md px-2 py-1.5 bg-white"
                          >
                            {STAFF_ROSTER.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            disabled={Boolean(actionLoading)}
                            onClick={() =>
                              updateTaskStatus(
                                task.id,
                                "Assigned",
                                STAFF_ROSTER[0]
                              )
                            }
                            className="w-full py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <UserCheck className="h-3.5 w-3.5" /> Assign Task
                          </button>
                        </div>
                      )}

                      {stateName === "Assigned" && (
                        <div className="pt-2 border-t border-neutral-200">
                          <button
                            type="button"
                            disabled={Boolean(actionLoading)}
                            onClick={() => updateTaskStatus(task.id, "Accepted")}
                            className="w-full py-2 rounded-lg bg-[#F59E0B] hover:bg-amber-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <QrCode className="h-3.5 w-3.5" /> Accept & Scan Out
                            (5G)
                          </button>
                        </div>
                      )}

                      {stateName === "Accepted" && (
                        <div className="pt-2 border-t border-neutral-200">
                          <button
                            type="button"
                            disabled={Boolean(actionLoading)}
                            onClick={() =>
                              updateTaskStatus(task.id, "Completed")
                            }
                            className="w-full py-2 rounded-lg bg-[#22C55E] hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Radio className="h-3.5 w-3.5" /> Complete & Verify
                            RFID
                          </button>
                        </div>
                      )}

                      {stateName === "Completed" && (
                        <div className="pt-2 border-t border-neutral-200 flex items-center gap-1.5 text-[11px] font-semibold text-[#22C55E]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verified via {task.verificationMethod}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
