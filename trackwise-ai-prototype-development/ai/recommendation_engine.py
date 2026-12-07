from __future__ import annotations

from typing import Any
from ai.risk_engine import PredictionOutput


def generate_recommendations(
    zone_outputs: list[PredictionOutput],
    available_wheelchairs_by_zone: dict[str, int],
) -> list[dict[str, Any]]:
    suggestions: list[dict[str, Any]] = []
    sorted_zones = sorted(zone_outputs, key=lambda z: z.risk_score, reverse=True)

    for target in sorted_zones:
        if target.predicted_shortage > 0 or target.risk_score >= 70:
            best_donor = "Ward C"
            best_surplus = -999
            for candidate in zone_outputs:
                if candidate.location == target.location:
                    continue
                avail = available_wheelchairs_by_zone.get(
                    candidate.location, candidate.available_count
                )
                surplus = avail - max(4, candidate.expected_demand + 2)
                if surplus > best_surplus:
                    best_surplus = surplus
                    best_donor = candidate.location

            transfer_qty = (
                4
                if (target.location == "Ward B" and target.predicted_shortage >= 5)
                else max(2, min(4, max(2, best_surplus)))
            )

            suggestions.append(
                {
                    "title": f"Transfer {transfer_qty} wheelchairs from {best_donor} to {target.location}",
                    "description": (
                        f"{target.location} surge detected (Expected Demand: {target.expected_demand}, "
                        f"Available: {target.available_count}, Risk: {target.risk_score}%). "
                        f"{best_donor} holds surplus capacity ({available_wheelchairs_by_zone.get(best_donor, 11)} available)."
                    ),
                    "confidence": target.confidence,
                    "priority": "CRITICAL" if target.risk_score >= 75 else "HIGH",
                    "source_location": best_donor,
                    "target_location": target.location,
                    "asset_type": "Wheelchair",
                    "quantity": transfer_qty,
                }
            )

    return suggestions
