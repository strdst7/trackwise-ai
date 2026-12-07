export type HospitalZone =
  | "Ward A"
  | "Ward B"
  | "Ward C"
  | "Emergency Department";

export const HOSPITAL_ZONES: HospitalZone[] = [
  "Ward A",
  "Ward B",
  "Ward C",
  "Emergency Department",
];

export type RiskLevel = "Healthy" | "At Risk" | "Critical";

export interface ZoneFeatureInput {
  location: HospitalZone;
  assetType: string;
  availableCount: number;
  /** Units currently in use whose return within the forecast horizon is tracked over 5G. */
  inUseCount: number;
  baselineDemand: number;
  admissionSurgeMultiplier: number; // 1.0 = normal
  ppeHoursOfSupply: number; // lowest consumable hours-of-supply in zone
  surgeActive: boolean;
  mitigated?: boolean;
  shiftWindow?: "Morning Rounds" | "Afternoon Peak" | "Night Trauma";
}

export interface FeatureAttribution {
  feature: string;
  impactPoints: number;
  direction: "risk_up" | "risk_down";
  detail: string;
}

export interface ZonePredictionResult {
  location: HospitalZone;
  assetType: string;
  availableCount: number;
  returningCount: number;
  effectiveCapacity: number;
  expectedDemand: number;
  predictedShortage: number;
  score: number; // 0..100
  riskLevel: RiskLevel;
  confidence: number; // 0..100
  prediction: string;
  hourlyForecast: { hour: string; projectedDemand: number; capacity: number }[];
  attributions: FeatureAttribution[];
}

export interface RedistributionSuggestion {
  title: string;
  description: string;
  confidence: number;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  sourceLocation: HospitalZone;
  targetLocation: HospitalZone;
  assetType: string;
  quantity: number;
}

export function classifyRiskScore(score: number): RiskLevel {
  if (score >= 75) return "Critical";
  if (score >= 40) return "At Risk";
  return "Healthy";
}

export function getRiskColorHex(score: number): string {
  if (score >= 75) return "#DC2626";
  if (score >= 40) return "#F59E0B";
  return "#22C55E";
}

/** Minimum units a donor ward must keep: its own forecast + 2, never below 4. */
export function donorSafetyFloor(expectedDemand: number): number {
  return Math.max(4, expectedDemand + 2);
}

/**
 * Time-Based Consumption Analysis.
 * Expected demand = baseline demand × admission-surge multiplier (shift-adjusted).
 */
export function forecastZoneDemand(input: ZoneFeatureInput): {
  expectedDemand: number;
  hourlySeries: { hour: string; projectedDemand: number; capacity: number }[];
} {
  const shiftFactor =
    input.shiftWindow === "Afternoon Peak"
      ? 1.08
      : input.shiftWindow === "Night Trauma"
        ? 1.04
        : 1.0;

  const expectedDemand = Math.max(
    1,
    Math.round(
      input.baselineDemand * input.admissionSurgeMultiplier * shiftFactor
    )
  );

  const capacity = input.availableCount + input.inUseCount;
  const timeLabels = ["Now", "+1h", "+2h", "+3h", "+4h", "+6h"];
  const curveWeights = input.surgeActive
    ? [0.72, 0.88, 1.0, 0.96, 0.91, 0.84]
    : [0.85, 0.92, 1.0, 0.97, 0.93, 0.89];

  const hourlySeries = timeLabels.map((hour, idx) => ({
    hour,
    projectedDemand: Math.max(1, Math.round(expectedDemand * curveWeights[idx])),
    capacity,
  }));

  return { expectedDemand, hourlySeries };
}

/**
 * Gradient-boosted decision-tree ensemble (XGBoost-style additive trees).
 * Leaf weights are hand-calibrated in this prototype; the trained XGBoost
 * reference model lives in /ai/risk_engine.py. No per-scenario overrides:
 * every score is produced from the features below.
 *
 *   shortage = expected demand − (available + in-use units returning)
 */
export function evaluateXGBoostEnsemble(
  input: ZoneFeatureInput
): ZonePredictionResult {
  const { expectedDemand, hourlySeries } = forecastZoneDemand(input);
  const returningCount = input.inUseCount;
  const effectiveCapacity = input.availableCount + returningCount;
  const predictedShortage = Math.max(0, expectedDemand - effectiveCapacity);
  const totalFleet = Math.max(1, effectiveCapacity);
  const utilizationRatio = input.inUseCount / totalFleet;
  const deficitRatio = (expectedDemand - effectiveCapacity) / expectedDemand;

  const BASE = 12;

  // Tree 1 — supply/demand deficit ratio
  let tree1 = 0;
  if (deficitRatio >= 0.25) tree1 = 57;
  else if (deficitRatio >= 0.1) tree1 = 35;
  else if (deficitRatio > 0) tree1 = 20;
  else if (deficitRatio > -0.2) tree1 = 1; // running at capacity, no buffer
  else tree1 = 0;

  // Tree 2 — admission surge velocity (splits on deficit first)
  let tree2 = 0;
  if (input.surgeActive && deficitRatio > 0) tree2 = 22;
  else if (input.surgeActive) tree2 = 1;
  else if (input.admissionSurgeMultiplier >= 1.25) tree2 = 5;

  // Tree 3 — fleet utilisation pressure
  let tree3 = 0;
  if (utilizationRatio >= 0.75) tree3 = 10;
  else if (utilizationRatio >= 0.5) tree3 = 5;

  // Tree 4 — consumable (PPE) burn horizon
  let tree4 = 0;
  if (input.ppeHoursOfSupply < 8) tree4 = 30;
  else if (input.ppeHoursOfSupply < 14) tree4 = 12;

  // Tree 5 — absolute ready pool on the ward floor
  const tree5 = input.availableCount >= 10 ? -3 : 0;

  const score = Math.max(
    3,
    Math.min(99, Math.round(BASE + tree1 + tree2 + tree3 + tree4 + tree5))
  );
  const riskLevel = classifyRiskScore(score);

  // Heuristic confidence: higher when the signal is clearly separated.
  const confidence = input.surgeActive
    ? 94
    : score >= 75
      ? 92
      : score >= 40
        ? 89
        : 95;

  const attributions: FeatureAttribution[] = [
    {
      feature: "Demand vs. Capacity Gap",
      impactPoints: tree1,
      direction: tree1 > 0 ? "risk_up" : "risk_down",
      detail: `${expectedDemand} forecast vs ${input.availableCount} available + ${returningCount} returning = ${effectiveCapacity} (${predictedShortage > 0 ? `${predictedShortage} short` : `+${effectiveCapacity - expectedDemand} buffer`})`,
    },
    {
      feature: "Admission Surge Velocity",
      impactPoints: tree2,
      direction: tree2 > 0 ? "risk_up" : "risk_down",
      detail: `${input.admissionSurgeMultiplier.toFixed(2)}× intake multiplier (${input.surgeActive ? "surge active" : "normal flow"})`,
    },
    {
      feature: "Fleet Utilisation",
      impactPoints: tree3,
      direction: tree3 > 0 ? "risk_up" : "risk_down",
      detail: `${Math.round(utilizationRatio * 100)}% of ${totalFleet} local units in use`,
    },
    {
      feature: "PPE Burn Horizon",
      impactPoints: tree4,
      direction: tree4 > 0 ? "risk_up" : "risk_down",
      detail: `${input.ppeHoursOfSupply.toFixed(1)}h of supply left at current burn rate`,
    },
    {
      feature: "Ready Pool on Floor",
      impactPoints: tree5,
      direction: tree5 < 0 ? "risk_down" : "risk_up",
      detail: `${input.availableCount} units ready now`,
    },
  ];

  let prediction: string;
  if (score >= 75) {
    prediction = `CRITICAL: ${input.location} needs ${expectedDemand} ${input.assetType.toLowerCase()}s but has ${input.availableCount} available + ${returningCount} returning — ${predictedShortage} short. Redistribute now.`;
  } else if (score >= 40) {
    prediction = `AT RISK: ${input.location} buffer is tight (${effectiveCapacity} capacity vs ${expectedDemand} forecast; ${input.ppeHoursOfSupply.toFixed(1)}h PPE horizon). Pre-stage supplies.`;
  } else if (input.mitigated) {
    prediction = `SHORTAGE PREVENTED: ${input.location} surge demand of ${expectedDemand} is now covered (${input.availableCount} available + ${returningCount} returning). No purchase needed.`;
  } else {
    prediction = `HEALTHY: ${input.location} has enough ${input.assetType.toLowerCase()}s (${effectiveCapacity} capacity vs ${expectedDemand} forecast).`;
  }

  return {
    location: input.location,
    assetType: input.assetType,
    availableCount: input.availableCount,
    returningCount,
    effectiveCapacity,
    expectedDemand,
    predictedShortage,
    score,
    riskLevel,
    confidence,
    prediction,
    hourlyForecast: hourlySeries,
    attributions,
  };
}

/**
 * Rule-based redistribution engine.
 * Transfer qty = min(recipient shortage, donor surplus above its safety floor).
 * Purchasing is only suggested when no ward has safe surplus.
 */
export function generateRedistributionRecommendations(
  zoneResults: ZonePredictionResult[],
  wheelchairPoolByZone: Record<HospitalZone, number>,
  ppeLowSkus: {
    sku: string;
    name: string;
    location: HospitalZone;
    quantity: number;
    parLevel: number;
    hourlyBurnRate: number;
  }[],
  /** Wheelchair transfers already dispatched but not yet completed. */
  inbound: { source: HospitalZone; target: HospitalZone; quantity: number }[] = []
): RedistributionSuggestion[] {
  const suggestions: RedistributionSuggestion[] = [];
  const pool: Record<HospitalZone, number> = { ...wheelchairPoolByZone };
  const sortedRisks = [...zoneResults].sort((a, b) => b.score - a.score);

  for (const target of sortedRisks) {
    if (target.predictedShortage <= 0) continue;

    // Re-emit in-flight transfers so they stay visible (matched as "Actioned").
    const enRoute = inbound.filter((t) => t.target === target.location);
    let remaining = target.predictedShortage;
    for (const t of enRoute) {
      remaining -= t.quantity;
      suggestions.push({
        title: `Transfer ${t.quantity} wheelchairs from ${t.source} to ${t.target}`,
        description: `${target.location}: forecast ${target.expectedDemand} vs ${target.availableCount} available + ${target.returningCount} returning (risk ${target.score}%). ${t.quantity} idle chairs from ${t.source} are already dispatched. Nothing to buy.`,
        confidence: target.confidence,
        priority: target.score >= 75 ? "CRITICAL" : "HIGH",
        sourceLocation: t.source,
        targetLocation: t.target,
        assetType: "Wheelchair",
        quantity: t.quantity,
      });
    }
    if (remaining <= 0) continue;
    const shortage = remaining;

    let bestDonor: HospitalZone | null = null;
    let bestSurplus = 0;
    for (const candidate of zoneResults) {
      if (candidate.location === target.location) continue;
      const surplus =
        (pool[candidate.location] ?? 0) -
        donorSafetyFloor(candidate.expectedDemand);
      if (surplus > bestSurplus) {
        bestSurplus = surplus;
        bestDonor = candidate.location;
      }
    }

    if (!bestDonor) {
      suggestions.push({
        title: `Escalate: rent ${shortage} wheelchairs for ${target.location}`,
        description: `No ward has wheelchairs above its safety floor. Short-term rental is the last resort after redistribution.`,
        confidence: target.confidence,
        priority: "HIGH",
        sourceLocation: target.location,
        targetLocation: target.location,
        assetType: "Wheelchair",
        quantity: shortage,
      });
      continue;
    }

    const qty = Math.min(shortage, bestSurplus);
    const donorAvail = pool[bestDonor];
    pool[bestDonor] -= qty;

    suggestions.push({
      title: `Transfer ${qty} wheelchairs from ${bestDonor} to ${target.location}`,
      description: `${target.location}: forecast ${target.expectedDemand} vs ${target.availableCount} available + ${target.returningCount} returning = ${target.predictedShortage} short (risk ${target.score}%). ${bestDonor} has ${donorAvail} available and keeps ${donorAvail - qty} after the move, above its safety floor. Uses existing idle equipment; nothing to buy.`,
      confidence: target.confidence,
      priority: target.score >= 75 ? "CRITICAL" : "HIGH",
      sourceLocation: bestDonor,
      targetLocation: target.location,
      assetType: "Wheelchair",
      quantity: qty,
    });
  }

  for (const item of ppeLowSkus) {
    const hoursLeft =
      item.hourlyBurnRate > 0 ? item.quantity / item.hourlyBurnRate : 99;
    if (hoursLeft < 14 || item.quantity < item.parLevel * 0.45) {
      const restockQty = Math.max(20, item.parLevel - item.quantity);
      suggestions.push({
        title: `Replenish ${restockQty} units of ${item.name} (${item.sku}) to ${item.location}`,
        description: `Burn rate ${item.hourlyBurnRate.toFixed(1)} units/hr in ${item.location}: ${hoursLeft.toFixed(1)}h until stock-out (${item.quantity}/${item.parLevel} par). Restock from central supply.`,
        confidence: 89,
        priority: hoursLeft < 8 ? "HIGH" : "MEDIUM",
        sourceLocation: "Ward A",
        targetLocation: item.location,
        assetType: item.name,
        quantity: restockQty,
      });
    }
  }

  return suggestions;
}
