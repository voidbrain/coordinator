# Ultra-portable autonomous solar patrol flying wing

**Added:** 2026-11-29, owner's brief pasted in the 𖣂 nerv chat (kept as written; it ended after section 5).
Evaluation: F-027-T02. Related measurement: 🤖 gauntlet:F-039 (aero and solar design calculations).

**Owner, 2026-11-30: start simple.** Probably first a standard Gremlin 640 mm (or another 3D-printed wing) as built, with no 4G, no AI on board and maybe no gimbal. Video: DJI O3 or O4 Pro (needs the goggles connected to the ground station all the time) or the RunCam WiFiLink 2. The full brief below is the later target.

## 1. Core Mission & Constraints
- **Goal:** Backpack-portable, autonomous "eye-in-the-sky" patrol & reconnaissance flying wing capable of indefinite solar-sustaining cruise in daylight, manual RC control, PC ground-station control, and multi-layer failsafes.
- **Portability Target:** 3-piece tool-less breakdown (center pod + two plug-in outer wings) fitting inside a standard ~20–25L daypack (~36 × 21 × 11 cm packed).
- **Flight Modes:**
  1. Autonomous waypoint patrol (`AUTO`), loiter, and Region-of-Interest (`ROI`) gimbal target tracking.
  2. Live PC ground-station map redirection (`GUIDED`) + live digital video + telemetry.
  3. Manual RC control (`FBWA` / `CRUISE` / `MANUAL`).
  4. Low-latency MAC-layer emergency override (`ESP-NOW`).

## 2. Airframe Architecture (Modified "Gremlin 640mm FPV Plank")
- **Base Model:** *Gremlin 640mm FPV Plank* (Cults3D STL/STEP files).
- **Center Pod (100% Scale):** Printed in white/silver active-foaming **LW-PLA** (1 wall, 3% gyroid infill, ~50 g). Only the nose cone (`Gremlin_Nose_Blank.STL`) is modified with a chin cutout for a 2-axis micro servo gimbal and cooling intake.
- **Outer Wings (Stretched to 960 mm Total Wingspan):**
  - Two detachable **360 mm** outer wing panels (+ 240 mm center pod = **960 mm total span**, ~16.2 dm² wing area).
  - **Build Options Evaluated:**
    - *Option A (Lightest / Best Solar Margin):* **Hybrid** — 6 mm Depron KFm-4 stepped wing panels (~40 g total) with a flat upper deck for solar cells (~345 g total AUW, ~19 W cruise draw).
    - *Option B (100% 3D-Printed):* `Gremlin_Wing_Left/Right.STL` stretched **180% along span axis only** (100% chord/airfoil), using a flat 0.4 mm fiberglass carrier plate over the curved top camber to keep rigid solar cells flat (~425 g AUW, ~25 W cruise draw).
- **Split & Fold Mechanism:** **3-piece plug-in split** on a **6 mm × 720 mm roll-wrapped carbon tube spar** + 3 mm anti-rotation pin. PETG wing-root ribs house **gold-plated 5-pin spring (pogo) connectors** (2 pins for solar array, 3 pins for elevon servo) + magnetic retention.
- **Aerodynamic Adjustments for 180% Span:** Extend elevons across full 360 mm wing panels; keep **exact stock CG location** on center pod; install `Wingtip_LR` outer winglets (or +15–20 mm taller center vertical fins) for yaw stability.

## 3. Existing Components Already Owned (Must Reuse)
1. **Flight Controller:** **iFlight Blitz Mini F7 v1.2** (`20×20 mm`, STM32F722, DPS310 baro, 6 UARTs, built-in 5V/2.5A BEC, built-in `USER1/PINIO` VTX power switch). *Will be flashed with **ArduPilot (ArduPlane)** or **INAV** (NOT Betaflight).*
2. **GPS / Compass:** **iFlight Blitz Mini M10 GPS v2** (M10 GNSS + QMC5883L magnetometer).
3. **Primary RC Receiver:** **BetaFPV SuperD ELRS 2.4 GHz** true-diversity RX (CRSF protocol, ~0.25 W draw).
*(Note: Owned 55A 4-in-1 ESC and Xing2 2207 1750KV motor are excluded as too heavy/oversized.)*

## 4. Power, Solar & Propulsion System (3S Architecture)
- **Solar Array:** **18× half-cut SunPower C60 IBC monocrystalline cells** (`62.5 × 125 mm`, ~33.3 W peak STC, **~23–26 W real-world cruise yield**), wired as **2 parallel strings of 9 half-cells in series** (~5.0 V Vmpp per wing) with Schottky bypass diodes so bank-angle shading on one wing does not collapse the other wing. Encapsulated in **50 µm ETFE film** over 0.4–0.5 mm fiberglass.
- **Charge Controller:** Miniature **Boost MPPT charger** stepping ~5.0 V wing strings up to **12.6 V (3S)**.
- **Takeoff & Buffer Battery:** Minimal **3S 650 mAh high-C LiPo** (~55 g) for hand-launch climb bursts and cloud/camera buffering.
- **Propulsion:** **1404 2800–3000KV** brushless motor + **5×3 folding propeller** + lightweight **15A single BLHeli_S ESC** (~24 g total, rear pusher mount).

## 5. Video, Gimbal, 4G & Emergency Links
- **Camera / Digital VTX:** **RunCam WiFiLink 2** (cooling fan removed: **25 g**, Sony IMX415 4K sensor, SigmaStar SSC338Q Linux SoC, 9–22 V direct 3S VBAT input, 130 mm MIPI camera cable). Streams 1080p60 digital video + bidirectional MAVLink telemetry to a **Windows/Linux Ground Station PC** (via RTL8812AU USB adapter + `fpv4win`/`wfb-ng` + QGroundControl/Mission Planner — no new FPV goggles needed).
- **4G / LTE Unlimited-Range Link:** Stripped **4G USB LTE modem** (e.g., Quectel EC25-EU or Huawei E3372 in ECM mode, powered from FC 5V/2.5A BEC) wired to the WiFiLink 2's USB host pads, running **WireGuard/Tailscale** on OpenIPC Linux for BVLOS video + MAVLink telemetry (~200–300 ms latency).
- **Mid-Flight Camera Power Shutdown (`PINIO`):** Wire the WiFiLink 2 VBAT input through the Blitz Mini F7's `PINIO` electronic switch (~4–5 W saved when turned OFF during transit legs, allowing rapid solar battery recharging).
- **Moving Gimbal:** Lightweight **2-axis pan/tilt micro servo gimbal** (~10 g total using 2× 2.2–2.5 g micro servos) in the lower chin nose cone (0° forward flight to –90° nadir patrol), controlled via ArduPilot `MNT1` (`DO_SET_ROI`) or manual RC/PC inputs.
- **Emergency Backup Link:** **ESP32-S3 SuperMini** (~3 g) running **CRSF-over-ESP-NOW** (~2 ms MAC-layer link to a ground ESP32) wired to a secondary FC UART for instant RTH/loiter/manual override if ELRS or IP links fail.
