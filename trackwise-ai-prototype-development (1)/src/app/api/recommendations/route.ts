import { NextResponse } from "next/server";
import { ensureSeeded, recalculateHospitalState } from "@/lib/hospital-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const { recommendations } = await recalculateHospitalState();
    return NextResponse.json(recommendations);
  } catch (error) {
    console.error("GET /api/recommendations error:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
