import { NextResponse } from "next/server";
import { ensureSeeded, recalculateHospitalState } from "@/lib/hospital-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const { risks, zonePredictions } = await recalculateHospitalState();
    return NextResponse.json({
      risks,
      zonePredictions,
    });
  } catch (error) {
    console.error("GET /api/risks error:", error);
    return NextResponse.json(
      { error: "Failed to fetch risk assessments" },
      { status: 500 }
    );
  }
}
