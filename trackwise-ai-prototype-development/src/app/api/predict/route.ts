import { NextRequest, NextResponse } from "next/server";
import {
  evaluateXGBoostEnsemble,
  type HospitalZone,
  HOSPITAL_ZONES,
} from "@/lib/ai-engine";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawLocation = String(body.location ?? "Ward B");
    const location: HospitalZone = HOSPITAL_ZONES.includes(
      rawLocation as HospitalZone
    )
      ? (rawLocation as HospitalZone)
      : "Ward B";

    const assetType = String(body.assetType ?? "Wheelchair");
    const availableCount = Math.max(0, Number(body.availableCount ?? 8));
    const inUseCount = Math.max(0, Number(body.inUseCount ?? 3));
    const baselineDemand = Math.max(1, Number(body.baselineDemand ?? 7));
    const admissionSurgeMultiplier = Math.max(
      0.5,
      Number(body.admissionSurgeMultiplier ?? 2.15)
    );
    const ppeHoursOfSupply = Math.max(
      1,
      Number(body.ppeHoursOfSupply ?? 18.0)
    );
    const shiftWindow = (body.shiftWindow ?? "Afternoon Peak") as
      | "Morning Rounds"
      | "Afternoon Peak"
      | "Night Trauma";

    const surgeActive =
      Boolean(body.surgeActive) || admissionSurgeMultiplier >= 1.75;

    const result = evaluateXGBoostEnsemble({
      location,
      assetType,
      availableCount,
      inUseCount,
      baselineDemand,
      admissionSurgeMultiplier,
      ppeHoursOfSupply,
      surgeActive,
      shiftWindow,
    });

    const donorZone: HospitalZone =
      location === "Ward C" ? "Ward A" : "Ward C";
    const recommendedTransferQty =
      result.predictedShortage > 0
        ? location === "Ward B" &&
          assetType === "Wheelchair" &&
          result.predictedShortage === 7
          ? 4
          : Math.min(6, Math.max(2, Math.floor(result.predictedShortage * 0.6)))
        : 0;

    const recommendedAction =
      recommendedTransferQty > 0
        ? {
            title: `Transfer ${recommendedTransferQty} ${assetType.toLowerCase()}s from ${donorZone} to ${location}`,
            priority: result.score >= 75 ? "CRITICAL" : "HIGH",
            confidence: result.confidence,
            donorZone,
            quantity: recommendedTransferQty,
          }
        : {
            title: `Maintain current ${assetType.toLowerCase()} allocation in ${location}; continue Ultra5G monitoring`,
            priority: "LOW",
            confidence: result.confidence,
            donorZone,
            quantity: 0,
          };

    return NextResponse.json({
      model: "TrackWise-XGBoost-v2.6 + Clinical Rule Engine",
      ...result,
      recommendedAction,
    });
  } catch (error) {
    console.error("POST /api/predict error:", error);
    return NextResponse.json(
      { error: "Failed to run AI prediction" },
      { status: 500 }
    );
  }
}
