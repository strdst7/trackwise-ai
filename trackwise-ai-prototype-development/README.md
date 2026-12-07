# TrackWise AI — AINXT 2026

> **Predict shortages before they happen. Coordinate action before operations are affected.**  
> **Challenge:** Real-Time Goods & Inventory Tracking

TrackWise AI transforms hospital clinical logistics from **Reactive Operations** to **Predictive Operations** by combining **Ultra5G real-time RFID/QR telemetry**, an **XGBoost + Time-Based Consumption Risk Engine**, an **Automated Cross-Ward Recommendation Optimizer**, a **Spatial Hospital Digital Twin**, and **Mobile Workforce Task Coordination**.

---

## Primary Demo Scenario: Ward B Patient Surge

1. **Baseline:** Ward B has **8 Available Wheelchairs** and a **12% Risk Score** (*Healthy — Green*).
2. **Acute Surge:** Patient demand spikes in Ward B (**Expected Demand: 15**, **Available: 8**).
3. **AI Risk Escalation:** TrackWise AI elevates Ward B's **Risk Score to 91%** (*Critical — Red*, 94% confidence).
4. **Intervention Recommendation:** Cross-ward optimizer verifies Ward C holds 11 wheelchairs (+6 surplus) and recommends:  
   **`Transfer 4 wheelchairs from Ward C to Ward B`**
5. **Closed-Loop Workforce Execution:** Task moves `Created → Assigned → Accepted (5G QR Transit) → Completed (Ultra5G RFID Gate)`.
6. **Shortage Prevented:** Ward B capacity increases to **12 wheelchairs**, and **Risk Score drops to 11%** (*Healthy — Green*).

---

## Application Pages

- `/` — **Operations Dashboard**: Facility Health KPI, Peak & Zone Risk Gauges, Critical Alerts, Fleet Utilisation, AI Recommendations, and Live Ultra5G Telemetry Bus.
- `/digital-twin` — **Live Facility Digital Twin**: Spatial floorplan of **Ward A**, **Ward B**, **Ward C**, and **Emergency Department** (`#22C55E` Healthy, `#F59E0B` At Risk, `#DC2626` Critical) with animated 5G transfer corridors and instant asset movement simulation.
- `/assets` — **Live Inventory & Assets**: RFID-tracked medical fleet (`Wheelchairs`, `Emergency Carts`, `Portable Medical Equipment`) and Smart-Cabinet consumable SKUs (`PPE`, `Trauma Kits`) with hourly burn-rate depletion horizons.
- `/recommendations` — **AI Risk & Recommendation Engine**: Explainable XGBoost feature attributions, 6-hour demand forecast curves, active transfer recommendations, and interactive `POST /predict` simulation sandbox.
- `/tasks` — **Workforce Task Management**: 4-column operational pipeline (`Created`, `Assigned`, `Accepted`, `Completed`) synchronized with physical asset movements in PostgreSQL.

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/assets` (`/assets` on FastAPI) | List all RFID-tracked hospital assets |
| `PATCH` | `/api/assets` | Simulate live 5G RFID Gate / QR Scan asset relocation |
| `GET` | `/api/inventory` (`/inventory`) | List consumable SKUs, par levels, and hourly burn rates |
| `PATCH` | `/api/inventory` | Simulate smart-cabinet consumption or replenishment |
| `GET` | `/api/recommendations` | Fetch active AI redistribution & replenishment recommendations |
| `GET` | `/api/risks` (`/risks`) | Fetch live zone risk assessments & hourly demand forecasts |
| `GET` | `/api/tasks` | List workforce tasks across all 4 lifecycle states |
| `POST` | `/api/tasks` | Create a new workforce redistribution task |
| `PATCH` | `/api/tasks/{id}` | Advance task (`Created`, `Assigned`, `Accepted`, `Completed`) |
| `POST` | `/api/predict` (`/predict`) | Run live XGBoost + Rule Engine shortage prediction |
| `POST` | `/api/scenario` | Drive or reset the Primary Ward B Surge Demo Scenario |

---

## Repository Structure

```text
trackwise-ai/
├── src/                    # Fullstack Next.js App Router UI, Drizzle ORM & API Routes
│   ├── app/                # /, /assets, /tasks, /recommendations, /digital-twin, /api/*
│   ├── components/         # Enterprise Healthcare AppShell & RiskGauge
│   ├── db/                 # PostgreSQL Drizzle schema & connection pool
│   ├── lib/                # XGBoost/Rule AI engine & hospital telemetry service
│   └── store/              # Zustand real-time operational state store
├── backend/                # Standalone FastAPI (Python 3.13) + SQLAlchemy + Redis service
├── ai/                     # Python XGBoostRegressor & Redistribution Rule Engine
├── database/               # PostgreSQL DDL & initial seed SQL
├── architecture/           # Mermaid & dataflow system architecture diagrams
├── presentation/           # 3-minute AINXT 2026 pitch script
├── demo/                   # Step-by-step Ward B Surge demo runbook
├── docs/                   # Judging criteria alignment matrix
├── Dockerfile              # Next.js production container
└── docker-compose.yml      # Local multi-container orchestration (Postgres, Redis, FastAPI, Next.js)
```

---

## Run Locally with Docker Compose

```bash
docker compose up --build
```

- **Web Dashboard & Digital Twin:** `http://localhost:3000`
- **FastAPI + XGBoost Docs:** `http://localhost:8000/docs`
