<div align="center">

# 🚑 TrackWise AI

### Predict hospital wheelchair shortages before they happen.

AI-powered shortage prevention using Ultra5G-connected real-time asset tracking, risk forecasting and workforce coordination.

<p align="center">
  <img src="https://img.shields.io/badge/AINXT-2026-blue" alt="AINXT 2026" />
  <img src="https://img.shields.io/badge/Challenge-Goods%20%26%20Inventory%20Tracking-success" alt="Challenge" />
  <img src="https://img.shields.io/badge/AI-Meaningful%20AI-orange" alt="Meaningful AI" />
  <img src="https://img.shields.io/badge/U%20Mobile-Ultra5G-red" alt="Ultra5G" />
  <img src="https://img.shields.io/badge/Tencent-Cloud-00A4FF" alt="Tencent Cloud" />
</p>

### Track → Predict → Recommend → Act

</div>

---

<p align="center">
  <img width="1376" height="768" alt="image" src="https://github.com/user-attachments/assets/b77ee3bd-ae55-41fb-a3c6-b1b19e6fb2e3" />

</p>

<p align="center">
  <em>
  Live Digital Twin visualising ward status, wheelchair availability,
  AI risk scores, recommendations and workforce actions.
  </em>
</p>

---

# Overview

Imagine it's **2:17 AM** in a hospital emergency department.

A patient urgently needs a wheelchair.

The hospital owns enough wheelchairs, but staff still spend valuable time checking storage rooms, calling departments and searching corridors to find one.

The problem isn't a lack of wheelchairs.

The problem is discovering shortages and resource imbalances too late.

TrackWise AI helps hospitals predict shortages before they happen and coordinate immediate intervention using AI and Ultra5G-enabled real-time visibility.

---

# Challenge

## AI NXT 2026
### Challenge 03 — Real-Time Goods & Inventory Tracking

> How might we use AI and 5G to track goods or shared assets in real time, using movement and usage patterns to anticipate shortages and guide replenishment, allocation or redistribution?

---

# Our Focus

Rather than solving inventory tracking in general, TrackWise focuses on one specific problem:

## Preventing hospital wheelchair shortages before they affect operations.

Future versions can support:

- Emergency carts
- PPE
- Portable medical equipment

However, this prototype focuses exclusively on wheelchairs to create a focused, believable solution.

---

# Why This Matters

Hospitals don't usually suffer from a lack of equipment.

They suffer from:

- Poor visibility
- Resource imbalance
- Delayed response

A wheelchair sitting unused in one ward is effectively unavailable to another ward that urgently needs it.

TrackWise helps hospitals identify these imbalances early and act before patient care is affected.

---

# Solution

TrackWise AI continuously monitors wheelchair availability across hospital wards and predicts shortages before they occur.

The platform:

✅ Tracks wheelchair availability in real time

✅ Predicts upcoming shortages

✅ Generates redistribution recommendations

✅ Creates workforce tasks

✅ Visualises operational risk through a Digital Twin

---

# Demo Scenario

```text
Patient Surge

↓

Demand Spike

↓

Live Availability Updates

↓

AI Risk Analysis

↓

Risk Score: 91%

↓

Recommendation Generated

↓

Task Assigned

↓

Staff Executes

↓

Shortage Prevented
```

---

# Meaningful AI

TrackWise uses AI to perform real operational work.

## Inputs

- Current wheelchair availability
- Historical usage patterns
- Simulated patient demand
- Inter-ward movement activity

## Processing

```text
Demand Forecasting

↓

Risk Scoring

↓

Recommendation Generation
```

## Example Output

```text
Ward B

Risk Score: 91%

Predicted Shortage:
42 Minutes

Recommendation:
Transfer 4 Wheelchairs From Ward C
```

### Prototype Note

This prototype uses simulated operational data to demonstrate forecasting, risk scoring and recommendation generation.

The purpose is to validate decision-making workflows, not claim production-grade accuracy.

---

# Purposeful Ultra5G

TrackWise does not use Ultra5G simply for notifications or dashboards.

Ultra5G specifically enables:

### Mobile Asset Visibility

Wheelchairs continuously move between wards, corridors, lifts and storage locations.

Ultra5G allows location updates while assets and staff remain mobile throughout the hospital.

### High Device Density

TrackWise can ingest updates simultaneously from:

- RFID Readers
- QR Scanners
- Staff Devices
- IoT Gateways

across large facilities.

### Low-Latency Decision Making

```text
Wheelchair Moves

↓

Location Updates

↓

AI Recalculates Risk

↓

Recommendation Generated

↓

Task Sent To Porter

↓

Action Taken
```

### Workforce Mobility

Porters receive assignments while actively moving around the hospital, not while sitting at fixed workstations.

This is where Ultra5G creates operational value beyond traditional connectivity.

---

# Architecture

```mermaid
flowchart LR

A[Wheelchairs]

A --> B[RFID / QR Tracking]

B --> C[Ultra5G Network]

C --> D[TrackWise Platform]

D --> E[Inventory Engine]
D --> F[Asset Engine]

E --> G[AI Forecast Engine]
F --> G

G --> H[Risk Scoring]

H --> I[Recommendation Engine]

I --> J[Task Service]

J --> K[Porter Mobile App]

G --> L[Digital Twin Dashboard]

K --> M[Transfer Completed]

M --> N[Shortage Prevented]
```

---

# Practical Benefit & Sustainability

TrackWise improves resource utilisation before organisations resort to purchasing additional equipment.

Instead of buying more wheelchairs, hospitals can make better use of wheelchairs they already own.

## Assumption-Based Evaluation

### Staff Search Time

| Metric | Before | After |
|----------|----------|----------|
| Search Time | 15 min | 5 min |

**67% reduction**

---

### Wheelchair Utilisation

| Metric | Before | After |
|----------|----------|----------|
| Utilisation | 60% | 80% |

**33% improvement**

---

### Sustainability Impact

- Better use of existing equipment
- Reduced idle assets
- Reduced unnecessary purchases
- Reduced staff search effort
- Improved operational efficiency

---

# AI NXT Alignment

✅ Problem-Solution Fit

Preventing wheelchair shortages in emergency wards.

✅ Meaningful AI

Forecasting, risk scoring and redistribution recommendations.

✅ Purposeful Ultra5G

Real-time asset telemetry, live risk updates and workforce coordination.

✅ Working Prototype

Interactive dashboard, Digital Twin, recommendation flow and task lifecycle.

✅ Practical Benefit

Better use of existing resources instead of buying more equipment.

---

# Technology Stack

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend

- FastAPI
- Python

### Database

- PostgreSQL
- Redis

### AI

- XGBoost
- Forecast Engine
- Risk Scoring Engine
- Recommendation Engine

### Infrastructure

- Docker
- Tencent Cloud

### Connectivity

- U Mobile Ultra5G

---

# Team

| Member | Role |
|----------|----------|
| Nur Amirah Mohd Kamil | Product Lead • Solution Architect • AI Lead |
| Nik Harith Sharifuddin | Engineering Lead |
| Chia Wen-Howe | Design Lead |
| Oscar Kong Jian Fung | QA & Business Validation |

---

<div align="center">

# One Less Search.
# One Less Shortage.
# One Better Outcome.

TrackWise AI helps hospitals make better use of the resources they already have.

</div>
