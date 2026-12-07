import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { recommendations, tasks } from "@/db/schema";
import { desc } from "drizzle-orm";
import {
  createWorkforceTask,
  getFullOperationalSnapshot,
  resetDemoScenario,
  triggerWardBSurge,
  updateWorkforceTask,
} from "@/lib/hospital-service";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = String(body.action ?? "");

    if (action === "reset") {
      await resetDemoScenario();
    } else if (action === "ward_b_surge") {
      await triggerWardBSurge();
    } else if (action === "create_surge_task") {
      const allTasks = await db.select().from(tasks).orderBy(desc(tasks.id));
      const existingOpen = allTasks.find(
        (t) =>
          t.targetLocation === "Ward B" &&
          t.assetType === "Wheelchair" &&
          t.status !== "Completed"
      );
      if (!existingOpen) {
        const recs = await db.select().from(recommendations);
        const wardBRec = recs.find(
          (r) => r.targetLocation === "Ward B" && r.assetType === "Wheelchair"
        );
        await createWorkforceTask({
          title:
            wardBRec?.title ??
            "Transfer 4 wheelchairs from Ward C to Ward B",
          assignedTo: "Marcus Vance (Mobility Lead)",
          priority: "CRITICAL",
          sourceLocation: "Ward C",
          targetLocation: "Ward B",
          assetType: "Wheelchair",
          quantity: 4,
          recommendationId: wardBRec?.id,
        });
      }
    } else if (action === "accept_surge_task") {
      const allTasks = await db.select().from(tasks).orderBy(desc(tasks.id));
      let openTask = allTasks.find(
        (t) =>
          t.targetLocation === "Ward B" &&
          t.assetType === "Wheelchair" &&
          t.status !== "Completed"
      );
      if (!openTask) {
        openTask = await createWorkforceTask({
          title: "Transfer 4 wheelchairs from Ward C to Ward B",
          assignedTo: "Marcus Vance (Mobility Lead)",
          priority: "CRITICAL",
          sourceLocation: "Ward C",
          targetLocation: "Ward B",
          assetType: "Wheelchair",
          quantity: 4,
        });
      }
      await updateWorkforceTask(openTask.id, {
        status: "Accepted",
        assignedTo: "Marcus Vance (Mobility Lead)",
      });
    } else if (action === "complete_surge_task") {
      const allTasks = await db.select().from(tasks).orderBy(desc(tasks.id));
      let openTask = allTasks.find(
        (t) =>
          t.targetLocation === "Ward B" &&
          t.assetType === "Wheelchair" &&
          t.status !== "Completed"
      );
      if (!openTask) {
        openTask = await createWorkforceTask({
          title: "Transfer 4 wheelchairs from Ward C to Ward B",
          assignedTo: "Marcus Vance (Mobility Lead)",
          priority: "CRITICAL",
          sourceLocation: "Ward C",
          targetLocation: "Ward B",
          assetType: "Wheelchair",
          quantity: 4,
        });
      }
      await updateWorkforceTask(openTask.id, {
        status: "Completed",
        assignedTo: "Marcus Vance (Mobility Lead)",
      });
    } else {
      return NextResponse.json(
        { error: `Unknown scenario action: ${action}` },
        { status: 400 }
      );
    }

    const snapshot = await getFullOperationalSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    console.error("POST /api/scenario error:", error);
    return NextResponse.json(
      { error: "Failed to execute scenario step" },
      { status: 500 }
    );
  }
}
