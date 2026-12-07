# TrackWise AI — AINXT 2026 Presentation & Pitch Guide

**Tagline:** *Predict shortages before they happen. Coordinate action before operations are affected.*

## 3-Minute Live Pitch Structure

### 0:00 – 0:35 | The Clinical Problem (20%)
- Hospitals have RTLS visibility ("where a wheelchair is right now"), yet nurses and porters still discover critical shortages of **Wheelchairs, Emergency Carts, PPE, and Portable Medical Equipment** *only after* patients are waiting in hallways.
- Visibility without prediction leaves hospitals trapped in **Reactive Operations**.

### 0:35 – 2:10 | Live Prototype Walkthrough — Ward B Patient Surge (35% + 15% AI + 15% 5G)
1. **Baseline (`/` & `/digital-twin`):** Show **Ward B** in Green (`#22C55E`) with **8 Available Wheelchairs** and **12% Risk Score**.
2. **Trigger Ward B Surge:** Click **"1. Trigger Ward B Patient Surge"** in the top ribbon.
   - Expected Demand jumps to **15** against **8** available.
   - **XGBoost Risk Score** escalates from **12% → 91%** (`Critical` Red `#DC2626`).
   - **Recommendation Engine** checks donor wards, confirms **Ward C** holds 11 wheelchairs (+6 surplus), and generates: **"Transfer 4 wheelchairs from Ward C to Ward B"** (94% confidence).
3. **Coordinate Workforce (`/tasks` & `/digital-twin`):**
   - Dispatch task → Staff **Marcus Vance** accepts via 5G mobile terminal (`Accepted` — 4 units scanned `In Transit` via QR).
   - Complete transfer → **Ultra5G RFID Gate B1** verifies arrival in `4.0ms`.
4. **Shortage Prevented:** Ward B capacity updates to **12 wheelchairs**, Risk Score drops to **11%**, and the Digital Twin turns **Green**!

### 2:10 – 3:00 | Practical Hospital Impact (10% + 5%)
- Zero chatbot fluff: explainable **XGBoost + Time-Based Consumption + Clinical Rule Engine** paired with **sub-6ms Ultra5G RFID/QR telemetry**.
- Cuts patient discharge/transfer bottlenecks, eliminates emergency rental spend, and protects clinical staff time.
