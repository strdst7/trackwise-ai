"use client";

import { create } from "zustand";
import type {
  AssetRow,
  InventoryRow,
  RecommendationRow,
  RiskAssessmentRow,
  TaskRow,
  TelemetryEventRow,
} from "@/db/schema";
import type { HospitalZone, ZonePredictionResult } from "@/lib/ai-engine";

export type DemoStage =
  | "baseline"
  | "surge_detected"
  | "task_created"
  | "task_accepted"
  | "mitigated";

export interface OperationalSummary {
  facilityHealth: number;
  peakRiskScore: number;
  averageRiskScore: number;
  criticalZonesCount: number;
  atRiskZonesCount: number;
  openTasksCount: number;
  availableAssetsCount: number;
  totalAssetsCount: number;
  demoStage: DemoStage;
}

interface TrackWiseState {
  summary: OperationalSummary | null;
  assets: AssetRow[];
  inventory: InventoryRow[];
  recommendations: RecommendationRow[];
  tasks: TaskRow[];
  risks: RiskAssessmentRow[];
  zonePredictions: ZonePredictionResult[];
  telemetry: TelemetryEventRow[];
  loading: boolean;
  actionLoading: string | null;
  live5GEnabled: boolean;
  lastSyncedAt: string | null;
  toastMessage: { text: string; tone: "info" | "critical" | "success" } | null;

  fetchSnapshot: (silent?: boolean) => Promise<void>;
  runScenarioAction: (
    action:
      | "ward_b_surge"
      | "create_surge_task"
      | "accept_surge_task"
      | "complete_surge_task"
      | "reset"
  ) => Promise<void>;
  createTaskFromRecommendation: (rec: RecommendationRow) => Promise<void>;
  createCustomTask: (payload: {
    title: string;
    assignedTo: string;
    priority: string;
    sourceLocation: string;
    targetLocation: string;
    assetType: string;
    quantity: number;
  }) => Promise<void>;
  updateTaskStatus: (
    taskId: number,
    status: "Created" | "Assigned" | "Accepted" | "Completed",
    assignedTo?: string
  ) => Promise<void>;
  moveAsset5G: (
    assetId: number,
    targetLocation: HospitalZone,
    status?: string,
    scanChannel?: "RFID Gate" | "QR Scan" | "Mobile Workforce"
  ) => Promise<void>;
  adjustInventory5G: (inventoryId: number, delta: number) => Promise<void>;
  toggleLive5G: () => void;
  clearToast: () => void;
  storyPlaying: boolean;
  storyCaption: { step: number; title: string; text: string } | null;
  playStory: () => Promise<void>;
  dismissStory: () => void;
}

export const STORY_STEPS: {
  action:
    | "reset"
    | "ward_b_surge"
    | "create_surge_task"
    | "accept_surge_task"
    | "complete_surge_task";
  title: string;
  text: string;
}[] = [
  {
    action: "reset",
    title: "Normal shift",
    text: "Ward B has 8 wheelchairs ready. AI forecasts 7 needed. Risk 12%.",
  },
  {
    action: "ward_b_surge",
    title: "Surge predicted",
    text: "Admissions spike. AI forecasts 15 needed vs 8 ready + 3 returning, so 4 short. Risk jumps to 91% before any patient waits.",
  },
  {
    action: "create_surge_task",
    title: "AI recommends",
    text: "Ward C has 6 idle chairs. AI says: move 4 to Ward B. Task is pushed to a porter's phone over Ultra5G.",
  },
  {
    action: "accept_surge_task",
    title: "Porter on the move",
    text: "Porter accepts on the handheld. A QR scan marks 4 chairs In Transit. Every screen updates live.",
  },
  {
    action: "complete_surge_task",
    title: "Shortage prevented",
    text: "RFID gate confirms arrival. Risk 91% → 11%. Zero wheelchairs bought: existing equipment, better used.",
  },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const useTrackWiseStore = create<TrackWiseState>((set, get) => ({
  summary: null,
  assets: [],
  inventory: [],
  recommendations: [],
  tasks: [],
  risks: [],
  zonePredictions: [],
  telemetry: [],
  loading: true,
  actionLoading: null,
  live5GEnabled: true,
  lastSyncedAt: null,
  toastMessage: null,

  fetchSnapshot: async (silent = false) => {
    if (!silent) {
      set({ loading: true });
    }
    try {
      const res = await fetch("/api/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch snapshot");
      const data = await res.json();
      set({
        summary: data.summary,
        assets: data.assets,
        inventory: data.inventory,
        recommendations: data.recommendations,
        tasks: data.tasks,
        risks: data.risks,
        zonePredictions: data.zonePredictions,
        telemetry: data.telemetry,
        loading: false,
        lastSyncedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      });
    } catch (err) {
      console.error("TrackWise sync error:", err);
      set({ loading: false });
    }
  },

  runScenarioAction: async (action) => {
    set({ actionLoading: action });
    try {
      const res = await fetch("/api/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Scenario action failed");
      const data = await res.json();

      const toastMap: Record<
        typeof action,
        { text: string; tone: "info" | "critical" | "success" }
      > = {
        ward_b_surge: {
          text: "WARD B SURGE DETECTED: Expected Demand = 15, Available = 8, Risk Score = 91%. Recommendation generated.",
          tone: "critical",
        },
        create_surge_task: {
          text: "WORKFORCE TASK DISPATCHED: Transfer 4 wheelchairs from Ward C to Ward B assigned to Marcus Vance.",
          tone: "info",
        },
        accept_surge_task: {
          text: "STAFF ACCEPTED VIA 5G HANDHELD: 4 wheelchairs scanned In Transit out of Ward C.",
          tone: "info",
        },
        complete_surge_task: {
          text: "SHORTAGE PREVENTED: 4 wheelchairs arrived in Ward B via Ultra5G RFID Gate. Risk Score dropped to 11%!",
          tone: "success",
        },
        reset: {
          text: "Baseline hospital telemetry restored (Ward B: 8 wheelchairs, Risk Score: 12%).",
          tone: "info",
        },
      };

      set({
        summary: data.summary,
        assets: data.assets,
        inventory: data.inventory,
        recommendations: data.recommendations,
        tasks: data.tasks,
        risks: data.risks,
        zonePredictions: data.zonePredictions,
        telemetry: data.telemetry,
        actionLoading: null,
        toastMessage: toastMap[action],
        lastSyncedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      });
    } catch (err) {
      console.error("Scenario execution error:", err);
      set({ actionLoading: null });
    }
  },

  createTaskFromRecommendation: async (rec) => {
    set({ actionLoading: `rec-${rec.id}` });
    try {
      const assignee =
        rec.assetType === "Wheelchair"
          ? "Marcus Vance (Mobility Lead)"
          : "Elena Rostova (Clinical Supply)";
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: rec.title,
          assignedTo: assignee,
          priority: rec.priority,
          sourceLocation: rec.sourceLocation,
          targetLocation: rec.targetLocation,
          assetType: rec.assetType,
          quantity: rec.quantity,
          recommendationId: rec.id,
        }),
      });
      await get().fetchSnapshot(true);
      set({
        actionLoading: null,
        toastMessage: {
          text: `Task created & dispatched via Ultra5G: "${rec.title}"`,
          tone: "info",
        },
      });
    } catch (err) {
      console.error("Create task from recommendation failed:", err);
      set({ actionLoading: null });
    }
  },

  createCustomTask: async (payload) => {
    set({ actionLoading: "create-task" });
    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      await get().fetchSnapshot(true);
      set({
        actionLoading: null,
        toastMessage: {
          text: `Workforce task created: "${payload.title}"`,
          tone: "info",
        },
      });
    } catch (err) {
      console.error("Create custom task failed:", err);
      set({ actionLoading: null });
    }
  },

  updateTaskStatus: async (taskId, status, assignedTo) => {
    set({ actionLoading: `task-${taskId}` });
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, assignedTo }),
      });
      await get().fetchSnapshot(true);
      set({
        actionLoading: null,
        toastMessage: {
          text:
            status === "Completed"
              ? `Task #${taskId} completed & verified via Ultra5G RFID Gate. Risk scores recalculated!`
              : `Task #${taskId} updated to "${status}".`,
          tone: status === "Completed" ? "success" : "info",
        },
      });
    } catch (err) {
      console.error("Update task failed:", err);
      set({ actionLoading: null });
    }
  },

  moveAsset5G: async (assetId, targetLocation, status, scanChannel) => {
    set({ actionLoading: `asset-${assetId}` });
    try {
      await fetch("/api/assets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId,
          targetLocation,
          status,
          scanChannel,
        }),
      });
      await get().fetchSnapshot(true);
      set({
        actionLoading: null,
        toastMessage: {
          text: `Ultra5G ${scanChannel ?? "RFID Gate"} logged asset movement to ${targetLocation}. AI Risk recalculated.`,
          tone: "info",
        },
      });
    } catch (err) {
      console.error("Asset move failed:", err);
      set({ actionLoading: null });
    }
  },

  adjustInventory5G: async (inventoryId, delta) => {
    set({ actionLoading: `inv-${inventoryId}` });
    try {
      await fetch("/api/inventory", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inventoryId, delta }),
      });
      await get().fetchSnapshot(true);
      set({
        actionLoading: null,
        toastMessage: {
          text: `Smart Cabinet 5G telemetry updated (${delta > 0 ? `+${delta}` : delta} units). Burn horizon recalculated.`,
          tone: "info",
        },
      });
    } catch (err) {
      console.error("Inventory update failed:", err);
      set({ actionLoading: null });
    }
  },

  toggleLive5G: () => set((s) => ({ live5GEnabled: !s.live5GEnabled })),
  clearToast: () => set({ toastMessage: null }),

  storyPlaying: false,
  storyCaption: null,
  playStory: async () => {
    if (get().storyPlaying) return;
    set({ storyPlaying: true });
    try {
      for (let i = 0; i < STORY_STEPS.length; i++) {
        const step = STORY_STEPS[i];
        set({
          storyCaption: { step: i + 1, title: step.title, text: step.text },
        });
        await get().runScenarioAction(step.action);
        set({ toastMessage: null });
        await sleep(i === 0 ? 4500 : 6500);
      }
    } finally {
      set({ storyPlaying: false });
    }
  },
  dismissStory: () => set({ storyCaption: null }),
}));
