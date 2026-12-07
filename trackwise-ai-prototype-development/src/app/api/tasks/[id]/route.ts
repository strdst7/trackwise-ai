import { NextRequest, NextResponse } from "next/server";
import { updateWorkforceTask } from "@/lib/hospital-service";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const taskId = Number(id);
    if (!taskId || Number.isNaN(taskId)) {
      return NextResponse.json({ error: "Invalid task ID" }, { status: 400 });
    }

    const body = await request.json();
    const status = body.status as
      | "Created"
      | "Assigned"
      | "Accepted"
      | "Completed"
      | undefined;
    const assignedTo = body.assigned_to ?? body.assignedTo;

    const updated = await updateWorkforceTask(taskId, {
      status,
      assignedTo,
    });

    if (!updated) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/tasks/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update task" },
      { status: 500 }
    );
  }
}
