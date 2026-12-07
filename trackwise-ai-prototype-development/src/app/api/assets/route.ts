import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { asc } from "drizzle-orm";
import {
  ensureSeeded,
  simulateAssetTelemetryMove,
} from "@/lib/hospital-service";
import type { HospitalZone } from "@/lib/ai-engine";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db.select().from(assets).orderBy(asc(assets.code));
    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/assets error:", error);
    return NextResponse.json(
      { error: "Failed to fetch assets" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const assetId = Number(body.assetId ?? body.id);
    const targetLocation = body.targetLocation ?? body.location;
    const status = body.status;
    const scanChannel = body.scanChannel ?? "RFID Gate";

    if (!assetId || !targetLocation) {
      return NextResponse.json(
        { error: "assetId and targetLocation are required" },
        { status: 400 }
      );
    }

    const updated = await simulateAssetTelemetryMove({
      assetId,
      targetLocation: targetLocation as HospitalZone,
      status,
      scanChannel,
    });

    if (!updated) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/assets error:", error);
    return NextResponse.json(
      { error: "Failed to update asset telemetry" },
      { status: 500 }
    );
  }
}
