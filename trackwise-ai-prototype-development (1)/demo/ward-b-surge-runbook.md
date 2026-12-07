# TrackWise AI — Live Demo Runbook

## Centrepiece Demo: Ward B Wheelchair Surge

Fastest path: click **Play story** (≈35 s, narrated). For the 5G moment, have a judge scan the QR code on the dashboard and accept/complete the task on their phone (`/mobile`).

1. **Verify Baseline State (`/` or `/digital-twin`)**
   - Ward B shows **8 Wheelchairs Available** (+3 in use, returning), **Expected Demand: 7**, **Risk Score: 12% (Healthy / Green)**.
   - Ward C shows **11 Wheelchairs Available** (+6 surplus buffer).

2. **Step 1 — Trigger Patient Surge**
   - Click **"1. Trigger Ward B Patient Surge"** in the top Demo Scenario Bar.
   - Observe Ward B turn **Red (`#DC2626`)**:
     - Expected Demand: **15**
     - Available: **8**
     - Returning: **3** → Shortage = 15 − (8 + 3) = **4**
     - Risk Score: **91%**
   - TrackWise AI generates CRITICAL Recommendation: **"Transfer 4 wheelchairs from Ward C to Ward B"** (Confidence: **94%**).

3. **Step 2 — Dispatch Workforce Task**
   - Click **"2. Dispatch AI Transfer Task"** (or click **"Create Workforce Task"** directly on the Recommendation card).
   - Task is created and assigned to **Marcus Vance (Mobility Lead)**.

4. **Step 3 — Staff Accepts Task (5G QR Scan)**
   - Click **"3. Staff Accepts Task"** (or advance on `/tasks`).
   - 4 wheelchairs (`WC-C-201`..`WC-C-204`) flip to **`In Transit`** via Mobile QR Scan; the Digital Twin highlights the active C→B 5G corridor transfer.

5. **Step 4 — Complete Transfer (Ultra5G RFID Gate Verification)**
   - Click **"4. Complete Transfer"**.
   - Ultra5G RFID Gate verifies arrival in Ward B (`12` wheelchairs available).
   - Ward B Risk Score drops from **91% → 11% (Healthy / Green)**.
   - **Shortage Prevented!**

6. **Replay Anytime**
   - Click **"Reset Demo"** in the top right of the header to restore the exact baseline in <100ms.
