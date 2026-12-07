# TrackWise AI — System & Ultra5G Data Architecture

## 1. End-to-End Predictive Hospital Architecture

```mermaid
flowchart LR
    subgraph HospitalFloor["Hospital Clinical Floor (Ultra5G Slice <6ms)"]
        RFID["5G RFID Corridor Portals\n(Ward A / B / C / ED)"]
        QR["Smart Cabinet & Handheld QR Scans"]
        ADT["Ward Admission Surge Detector"]
    end

    subgraph DataPlane["Real-Time Telemetry & Persistence"]
        REDIS["Redis Pub/Sub Telemetry Bus"]
        PG[("PostgreSQL\nAssets • Inventory • Risks • Tasks")]
    end

    subgraph Intelligence["TrackWise AI Engine"]
        BURN["Time-Based Consumption\nEWMA & Shift Curve"]
        XGB["XGBoost Risk Regressor\n(Shortage & Confidence)"]
        RULE["Clinical Redistribution\nRule Optimizer"]
    end

    subgraph Operations["Next.js Operational Command"]
        DASH["Executive & Clinical Dashboard"]
        TWIN["Live Spatial Digital Twin"]
        TASKS["Mobile 5G Workforce Tasks\nCreated → Assigned → Accepted → Completed"]
    end

    RFID --> REDIS
    QR --> REDIS
    ADT --> REDIS
    REDIS --> PG
    PG --> BURN --> XGB --> RULE
    RULE --> PG
    PG --> DASH
    PG --> TWIN
    RULE --> TASKS
    TASKS -->|RFID Verification| RFID
```

## 2. Primary Ward B Surge Operational Loop

```text
[Ward B Baseline: 8 Wheelchairs Available | Expected Demand: 7 | Risk: 12% (GREEN)]
       │
       ▼  1. Acute Patient Surge Detected via 5G Telemetry (3.8ms)
[Expected Demand Spikes to 15 | Available: 8 | Deficit: 7]
       │
       ▼  2. XGBoost + Time-Based Consumption Recalculation
[Ward B Risk Escalates: 12% ──► 91% (CRITICAL / RED) | Confidence: 94%]
       │
       ▼  3. Cross-Ward Redistribution Engine Scans Donor Buffers
[Ward C Surplus Verified: 11 Available vs 5 Expected (+6 Buffer)]
[Recommendation: "Transfer 4 wheelchairs from Ward C to Ward B"]
       │
       ▼  4. Workforce Task Lifecycle (5G Mobile Terminal)
[Created ──► Assigned (Marcus Vance) ──► Accepted (QR Scan Out) ──► Completed (RFID Gate B1)]
       │
       ▼  5. Closed-Loop Shortage Prevention
[Ward B Available: 12 | Risk Drops: 91% ──► 11% (HEALTHY / GREEN) | Shortage Prevented]
```
