import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { inventory } from "@/db/schema";
import { asc } from "drizzle-orm";
import {
  adjustInventoryQuantity,
  ensureSeeded,
} from "@/lib/hospital-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const rows = await db.select().from(inventory).orderBy(asc(inventory.sku));
    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/inventory error:", error);
    return NextResponse.json(
      { error: "Failed to fetch inventory" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const inventoryId = Number(body.inventoryId ?? body.id);
    const delta = Number(body.delta ?? 0);

    if (!inventoryId || Number.isNaN(delta)) {
      return NextResponse.json(
        { error: "inventoryId and numeric delta are required" },
        { status: 400 }
      );
    }

    const updated = await adjustInventoryQuantity({ inventoryId, delta });
    if (!updated) {
      return NextResponse.json(
        { error: "Inventory item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/inventory error:", error);
    return NextResponse.json(
      { error: "Failed to adjust inventory" },
      { status: 500 }
    );
  }
}
