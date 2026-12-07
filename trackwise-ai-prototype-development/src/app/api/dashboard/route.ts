import { NextResponse } from "next/server";
import { getFullOperationalSnapshot } from "@/lib/hospital-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getFullOperationalSnapshot();
    return NextResponse.json(snapshot);
  } catch (error) {
    console.error("Failed to fetch dashboard snapshot:", error);
    return NextResponse.json(
      { error: "Failed to load operational snapshot" },
      { status: 500 }
    );
  }
}
