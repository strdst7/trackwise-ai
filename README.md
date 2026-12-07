<div align="center">

# 🚑 TrackWise AI

### Predict shortages before they happen. Coordinate action before operations are affected.

AI-powered hospital resource shortage prevention using real-time Ultra5G-connected inventory intelligence.

<p align="center">
  <img src="https://img.shields.io/badge/AINXT-2026-blue" alt="AINXT 2026" />
  <img src="https://img.shields.io/badge/Challenge-Goods%20%26%20Inventory%20Tracking-success" alt="Challenge" />
  <img src="https://img.shields.io/badge/AI-Meaningful%20AI-orange" alt="AI" />
  <img src="https://img.shields.io/badge/U%20Mobile-Ultra5G-red" alt="Ultra5G" />
  <img src="https://img.shields.io/badge/Tencent-Cloud-00A4FF" alt="Tencent Cloud" />
  <img src="https://img.shields.io/badge/Status-Hackathon%20Prototype-purple" alt="Status" />
</p>

### Track → Predict → Recommend → Act

**Built for AINXT 2026 — Real-Time Goods & Inventory Tracking**

</div>

---

# 📖 Overview

Imagine it's **2:17 AM** in a hospital emergency department.

A patient urgently needs a wheelchair.

The hospital owns dozens of wheelchairs, but staff still spend valuable time calling departments, checking rooms and searching corridors to find one.

The problem isn't a lack of resources.

The problem is discovering shortages **too late**.

TrackWise AI helps hospitals move from **reactive resource management** to **predictive shortage prevention** through AI-powered forecasting and Ultra5G-connected real-time tracking.

---

# 🎯 Problem Statement

Hospitals frequently experience:

- Equipment shortages during patient surges
- Resource imbalances across wards
- Low visibility into asset availability
- Manual coordination between departments
- Delayed response to inventory risks

Current systems can tell hospitals what exists now.

They cannot reliably answer:

- What will run out next?
- Which ward is at risk?
- What action should be taken?
- Who should execute it?

---

# 💡 Solution

TrackWise AI combines:

✅ Real-time inventory tracking

✅ AI-powered shortage prediction

✅ Intelligent recommendations

✅ Workforce coordination

✅ Live Digital Twin visibility

to help healthcare teams prevent operational disruptions before they happen.

---

# 🏥 Primary Use Case

## Emergency Ward Resource Shortage Prevention

TrackWise focuses on high-demand shared resources such as:

- Wheelchairs
- Emergency carts
- PPE
- Portable monitors
- Medical equipment

Instead of reacting after shortages occur, TrackWise predicts risks early and guides immediate intervention.

---

# 🔄 End-to-End Workflow

```text
Patient Surge

↓

Demand Spike

↓

Live Inventory Updates

↓

AI Risk Analysis

↓

Shortage Prediction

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

# 🧠 Meaningful AI

TrackWise uses AI to perform real operational work.

## Inputs

- Current inventory
- Asset availability
- Historical demand
- Consumption patterns
- Real-time usage

## AI Processing

```text
Demand Forecasting

↓

Risk Scoring

↓

Recommendation Generation
```

## Outputs

Example:

```text
Ward B

Risk Score: 91%

Predicted Shortage:
42 Minutes

Recommendation:
Transfer 4 Wheelchairs From Ward C
```

The AI does not generate reports or chat responses.

The AI directly supports decisions that prevent shortages.

---

# ⚡ Purposeful Ultra5G Integration

Ultra5G acts as the real-time nervous system of TrackWise.

## Connected Sources

- RFID Tags
- QR Scanners
- Mobile Workforce Devices
- IoT Sensors
- Facility Gateways

## Real-Time Flow

```text
Asset Movement

↓

Ultra5G Update

↓

Inventory Changes

↓

AI Recalculates Risk

↓

Recommendation Generated

↓

Task Sent To Staff

↓

Action Taken
```

Without low-latency connectivity, prediction and intervention become delayed.

Ultra5G ensures decisions are based on live operational conditions.

---

# 🏗️ Solution Architecture

```mermaid
flowchart LR

A[RFID Tags / QR Codes / IoT Devices]

A --> B[U Mobile Ultra5G]

B --> C[Real-Time Event Stream]

C --> D[Asset Service]
C --> E[Inventory Service]

D --> F[PostgreSQL]
E --> F

D --> G[AI Risk Engine]
E --> G

G --> H[Shortage Prediction]

H --> I[Recommendation Engine]

I --> J[Task Service]

J --> K[Mobile Workforce App]

F --> L[Digital Twin Dashboard]
G --> L
J --> L
```

---

# 🧭 Demo Scenario

## Initial State

```text
Ward B

Wheelchairs: 8

Risk Score: 12%
```

## Event

```text
Patient Surge

↓

Demand Increases
```

## AI Response

```text
Available: 8

Expected Demand: 15

Risk Score: 91%
```

## Recommendation

```text
Transfer 4 Wheelchairs

Ward C → Ward B
```

## Workforce Action

```text
Task Generated

↓

Task Accepted

↓

Transfer Completed
```

## Outcome

```text
Wheelchairs: 12

Risk Score: 11%

Shortage Prevented
```

---

# 🖥️ Digital Twin

TrackWise visualises hospital operations in real time.

### Displays

- Facility Layout
- Asset Locations
- Inventory Levels
- Risk Zones
- Workforce Tasks
- Active Recommendations

### Colour Coding

| Status | Colour |
|----------|----------|
| Healthy | 🟢 Green |
| At Risk | 🟠 Orange |
| Critical | 🔴 Red |

---

# 📈 Expected Impact

| Outcome | Target |
|----------|----------|
| Faster Asset Discovery | 50% |
| Fewer Resource Shortages | 30% |
| Higher Asset Utilisation | 20% |
| Reduced Manual Coordination | Significant |

### Operational Benefits

- Improved resource visibility
- Faster response times
- Better workforce efficiency

### Sustainability Benefits

- Reduced equipment waste
- Reduced emergency purchases
- More efficient resource sharing

---

# 🛠️ Technology Stack

## Frontend

- Next.js
- TypeScript
- Tailwind CSS

## Backend

- FastAPI
- Python

## Database

- PostgreSQL
- Redis

## AI Layer

- XGBoost
- Risk Scoring Engine
- Forecasting Engine
- Recommendation Engine

## Infrastructure

- Tencent Cloud

## Connectivity

- U Mobile Ultra5G

---

# 📂 Repository Structure

```text
trackwise-ai/

├── frontend/
├── backend/
├── ai/
├── database/
├── docs/
├── architecture/
├── presentation/
├── assets/
└── demo/
```

---

# 🚀 Getting Started

## Prerequisites

```bash
Node.js 22+
Python 3.13+
Docker
Docker Compose
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Backend

```bash
cd backend

pip install -r requirements.txt

uvicorn app.main:app --reload
```

---

## Run Full Stack

```bash
docker compose up --build
```

---

## Access

Frontend

```text
http://localhost:3000
```

Backend

```text
http://localhost:8000/docs
```

---

# 👥 Team

| Member | Role |
|----------|----------|
| Nur Amirah Mohd Kamil | Product Lead • Solution Architect • AI Lead • Pitch Lead |
| Nik Harith Sharifuddin | Engineering Lead |
| Chia Wen-Howe | Design Lead |
| Oscar Kong Jian Fung | QA & Business Validation |

---

# 🗺️ Roadmap

### Phase 1

Hospital Resource Tracking

### Phase 2

AI Shortage Prediction

### Phase 3

Multi-Ward Optimisation

### Phase 4

Multi-Hospital Coordination

### Phase 5

Predictive Healthcare Operations

---

# 🔮 Vision

Move healthcare organisations from:

```text
Reactive Operations

↓

Predictive Operations

↓

Preventative Operations
```

through AI-powered operational intelligence.

---

<div align="center">

# Track. Predict. Act.

### Prevent shortages before they happen.

Built for AINXT 2026 🚀

</div>
