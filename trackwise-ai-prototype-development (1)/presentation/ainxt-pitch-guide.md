# TrackWise AI — 90-Second Pitch

**Line to remember:** *"We didn't buy a single wheelchair. We moved four."*

**Tagline:** Predict shortages before they happen. Coordinate action before operations are affected.

---

## Setup (before you start)
- Laptop on `/` (dashboard). Click **Reset Demo**.
- Put the **QR code** (Story panel, card 4) on screen and invite one judge to scan it. Their phone becomes the porter's handheld (`/mobile`).

## Script (≈90 s)

| Time | Say | Do |
|---|---|---|
| 0:00 | "Hospitals know *where* a wheelchair is. They don't know they'll run out **until a patient is already waiting**." | Point at Ward B: 8 ready, risk 12%. |
| 0:12 | "A surge hits Ward B. Our AI forecasts **15** wheelchairs needed. It sees 8 on the ward plus 3 coming back, so **4 short**. Risk jumps to **91%**, before anyone waits." | Click **Play story** (or step 1 in the ribbon). Card 2 shows the maths. |
| 0:30 | "Buying more isn't the answer. Ward C has **6 idle chairs**. The AI recommends moving 4. That keeps Ward C above its own safety floor." | Card 3. |
| 0:45 | "The task goes to a porter's phone over Ultra5G. *(to judge)* Tap **Accept**." | Judge accepts on their phone. Dashboard updates within ~2 s. |
| 1:00 | "The RFID gate at Ward B confirms arrival. Risk drops from **91% to 11%**. No patient waited." | Judge taps **Arrived**, or the story finishes it. |
| 1:12 | "Zero wheelchairs bought, 4 idle chairs put to work. That's the sustainability case: get more out of the equipment you already own. **We didn't buy a single wheelchair. We moved four.**" | Point at the green sustainability ledger. |

## If judges probe
- **"Is that real AI?"** Forecast = baseline demand × surge multiplier (time-based). Risk comes from a boosted-tree ensemble over 5 features (deficit, surge, utilisation, PPE burn, ready pool). The live app uses hand-calibrated XGBoost-style trees, and a trained XGBoost reference model is in `/ai`. Transfer quantity = min(shortage, donor surplus). No scenario numbers are hard-coded.
- **"Why 4 and not 7?"** The 3 in-use chairs coming back are tracked over 5G and count toward capacity: 15 − (8 + 3) = 4.
- **"What does 5G add?"** Live RFID and QR events re-run the AI on every scan, and push tasks to staff who are moving around. Wi-Fi blind spots in corridors and lifts are where porters lose contact.
