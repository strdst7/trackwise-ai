import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { desc } from "drizzle-orm";
import { createWorkforceTask, ensureSeeded } from "@/lib/hospital-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db.select().from(tasks).orderBy(desc(tasks.id));
    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();

    if (!title) {
      return NextResponse.json(
        { error: "Task title is required" },
        { status: 400 }
      );
    }

    const created = await createWorkforceTask({
      title,
      assignedTo: body.assigned_to ?? body.assignedTo,
      priority: body.priority,
      sourceLocation: body.sourceLocation ?? body.source_location,
      targetLocation: body.targetLocation ?? body.target_location,
      assetType: body.assetType ?? body.asset_type,
      quantity: body.quantity ? Number(body.quantity) : undefined,
      recommendationId: body.recommendationId
        ? Number(body.recommendationId)
        : undefined,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}
