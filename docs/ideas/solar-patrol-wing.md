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

---

## Evaluation (F-027-T02, 2026-12-02)

> **Question for the owner (F-027-T03):** The pasted brief ended after section 5. If there were further sections (e.g. BOM, software stack, test plan, or budget ceiling), please share them if you still want them checked.

### 1. Stage 1 — Start simple (Owner 2026-11-30: standard Gremlin 640 mm, no solar/4G/AI/gimbal)

Starting with a **stock 3D-printed Gremlin 640 mm FPV plank** (no solar, no 4G, no gimbal, no AI) is **strongly recommended** as Stage 1. It validates 3D-printed LW-PLA construction, hand-launching, ArduPlane/INAV tuning, and digital video at a fraction of the cost and complexity before attempting solar integration.

#### Critical hardware blocker on owned FC (applies to BOTH Stage 1 and Full Brief!)

- **Owned `iFlight Blitz Mini F7 v1.2` uses an STM32F722 MCU with only 512 KB on-chip flash** (its 8–16 MB external flash is strictly for Betaflight Blackbox logs and cannot hold firmware).
- **ArduPilot (`ArduPlane`) requires ≥1 MB on-chip flash** ([ArduPilot firmware requirements](https://ardupilot.org/plane/docs/common-autopilots.html)): the Blitz Mini F7 v1.2 **cannot run ArduPlane**.
- **INAV** has no official target for `IFLIGHT_BLITZ_F722` and has deprecated/restricted 512 KB F722 boards; forcing unofficial builds breaks the ICM42688 gyro or drops navigation features.
- **Fix:** Keep your owned **iFlight Blitz Mini M10 GPS v2** and **BetaFPV SuperD ELRS 2.4 GHz RX** (both work cleanly), and buy a **SpeedyBee F405 Wing Mini** (**€38–€50**, 1 MB STM32F405, native ArduPlane + INAV, built-in dual BEC for FC/servos/VTX, 6 PWM servo outputs, current sensor, `PINIO` VTX switch).

#### Video choice for Stage 1: DJI O3 / O4 Pro vs RunCam WiFiLink 2

| Metric | DJI O3 / O4 Air Unit Pro | RunCam WiFiLink 2 (OpenIPC / RubyFPV) |
|---|---|---|
| **Price (EUR)** | **€250 – €299** (O4 Pro standalone; assumes DJI goggles already owned) | **€100 – €115** (air unit + camera; +€25–€35 for RTL8812AU ground USB adapter) |
| **Weight** | **~32 g** (O4 Pro complete with camera & antennas) | **~25 g** (fan removed) / **~30 g** (with fan & case) |
| **Power draw** | **~8 – 12 W** typical (flight + recording) | **~5 – 8 W** typical cruise (up to **15 W** max at high TX power) |
| **PC Ground Station link** | **Awkward:** requires DJI Goggles wired via USB-C/UVC or HDMI-capture to PC at all times; **no bidirectional MAVLink** over the DJI link (needs separate telemetry or ELRS backpack) | **Native PC ground station:** RTL8812AU + `wfb-ng`/`fpv4win` streams 1080p60 + **bidirectional MAVLink** directly into QGroundControl / Mission Planner — no goggles required |
| **Image quality & reliability** | Best-in-class link robustness, onboard 4K60 stabilization, plug-and-play | Good 1080p60 digital video (IMX415), more setup/tuning needed, slightly higher latency/breakup edge |
| **Recommendation** | Pick if you already own an O3/O4 + goggles and want **zero-friction Stage 1 flying** right now | Pick if your goal is **PC ground-station map control (`GUIDED`)** and eventual Stage 2 solar/MAVLink integration |

#### Stage 1 BOM (Standard Gremlin 640 mm, no solar/4G/gimbal)

| Part | Owned? | Est. Cost (EUR) | Weight | Notes |
|---|---|---|---|---|
| **Gremlin 640 mm STL/STEP** (Cults3D) + ~200 g passive LW-PLA + TPU nose/leading edges | Buy | €20 – €35 | ~130 – 160 g airframe | Fits standard 200×200+ mm printer bed ([Cults3D](https://cults3d.com/)) |
| **SpeedyBee F405 Wing Mini** (replaces Blitz Mini F7 v1.2 for ArduPlane/INAV) | Buy | €38 – €50 | ~15 g | 1 MB flash, dual BEC, current sensor |
| **iFlight Blitz Mini M10 GPS v2** | **Owned** | €0 | ~8 g | M10 + QMC5883L compass |
| **BetaFPV SuperD ELRS 2.4 GHz RX** | **Owned** | €0 | ~3 g | CRSF telemetry + RC |
| **Motor + ESC + prop** (1404 2800–3000KV or 1408 3600KV + 20A BLHeli_S + 5×3 folding prop) | Buy | €30 – €45 | ~28 g | Rear pusher |
| **2× 9 g metal-gear micro servos** (e.g. EMAX ES08MA II) + carbon spar & pushrods | Buy | €18 – €28 | ~26 g | Stock Gremlin elevons |
| **Battery** (3S 850–1100 mAh LiPo or 3S 18650 Li-ion 3000 mAh for 30+ min cruise) | Buy (or owned 3S) | €15 – €25 | ~70 – 150 g | Total AUW ~320–420 g |
| **Video:** RunCam WiFiLink 2 + RTL8812AU USB *(or owned DJI O3/O4)* | Buy *(or owned)* | €125 – €150 *(€0 if owned DJI)* | ~25 – 32 g | |
| **Total Stage 1** | | **€121 – €183** (with owned video) / **€246 – €333** (with new WiFiLink 2) | **~320 – 420 g AUW** | **Owner effort: 12 – 20 h** (print, build, ArduPlane autotune) |

---

### 2. Full Brief Physics & Numbers Audit (What adds up — and what does NOT!)

Standard fixed-wing formulas applied to the pasted brief (all numbers suitable as reference test cases for `🤖 gauntlet:F-039`):

#### A. Geometry & Solar Cell Packing — **DOES NOT FIT AS WRITTEN!**

- **SunPower C60 full cell:** `125 × 125 mm` (~`6.5–7.0 g` bare, `3.34–3.42 W` STC at `0.57–0.58 V` $V_{mpp}$, 21.8–22.5% efficiency; [SunPower C60 datasheet](https://solarmuseum.org/)).
- **Half-cut C60 cell:** `125 × 62.5 mm` = `78.125 cm²` (`0.781 dm²`), ~`1.67–1.71 W` STC, ~`3.4 g` bare (~`4.5–5.0 g` encapsulated with tabbing + ETFE + fiberglass carrier).
- **18 half-cells require `18 × 0.781 = 14.06 dm²` of flat active area** (plus ~5–8% spacing/tab margin → **~15.0 dm²** minimum flat deck).
- **Gremlin 640 mm stock wing area** is **~9.5 dm²** (tapered plank; center fuselage ~330 mm long × 70 mm wide, wing mean aerodynamic chord ~155–165 mm; [RCGroups](https://www.rcgroups.com/)).
- Stretching the two outer panels to **360 mm each** (+ 240 mm center pod = 960 mm span) gives ~**14.5–16.2 dm² total planform area**, of which **at least 25–30% is unusable for rigid cells** (curved leading edge, elevons, center hatch/motor bay, wingtips). That leaves only **~10.5–11.5 dm² usable flat area**.
- **Linear packing check on a 360 mm outer panel:**
  - Orienting cells with the 62.5 mm edge along the span fits `floor(360 / 64) = 5` cells spanwise (`320 mm`). With ~160 mm usable chord (minus 35 mm elevon and 25 mm curved LE → ~100 mm flat chord), **even one 125 mm chordwise cell overhangs the elevon or curved leading edge!** You cannot fit 2 chordwise rows (`250 mm` needed) on a Gremlin chord.
  - Orienting the 125 mm edge along the span fits only `floor(360 / 127) = 2` cells spanwise × 1–2 rows = **4–8 half-cells per pair of wings**, nowhere near 18!
- **Verdict:** **18 half-cut C60 cells physically do NOT fit on a stretched Gremlin 640 mm plank** without increasing chord to **≥220 mm** (or span to **≥1.35–1.5 m**).

#### B. Solar Yield vs Cruise Power — **OPTIMISTIC BY ~35–50%!**

- **Brief claim:** 18 half-cells = `33.3 W` STC → `23–26 W` real-world cruise yield vs `19 W` (Option A) / `25 W` (Option B) cruise draw.
- **Checked calculation (Italian latitude ~45°N, flat horizontal wing):**
  - Peak STC power of 18 half-cells (C60 3.38 W/full): `9 × 3.38 W = 30.4 W` STC (only reaches `33.3 W` with highest-bin 3.7 W Maxeon Gen3 cells).
  - Real-world derating stack (clear sky, summer solar elevation ~60–68°, 10:00–15:00):
    - Sun angle cosine + atmospheric attenuation: `0.78–0.85` (drops to `0.50–0.65` in spring/autumn or mornings/afternoons)
    - Cell heating (`~55–60 °C` in sun, `-0.30 %/°C` above 25 °C): `0.90`
    - ETFE lamination + banking/roll average angle: `0.90–0.93`
    - Boost MPPT conversion efficiency (5 V → 12.6 V, ~2.5× step-up): `0.88–0.92`
    - Combined multiplier: **`0.56 – 0.65` peak summer noon** (`0.38 – 0.50` shoulder season)
  - **Real delivered electrical power to 3S bus:**
    - Summer noon clear sky: **`17 – 20 W`** (NOT 23–26 W!)
    - Spring/autumn or late afternoon: **`11 – 15 W`**
- **Checked cruise power draw (aerodynamics + avionics):**
  - Wing loading: Option A (`345 g / 16.2 dm² = 21.3 g/dm²`), Option B (`425 g / 16.2 dm² = 26.2 g/dm²`). Note: **18 encapsulated half-cells + fiberglass carrier + MPPT + wiring alone weigh ~95–115 g**, making Option A's `345 g` AUW with 3S 650 mAh + WiFiLink 2 + LTE modem + gimbal **unrealistically light** (realistic AUW is **450–520 g**!).
  - At `W = 0.45 kg × 9.81 = 4.41 N`, realistic flying-wing plank $L/D \approx 8\text{–}10$ (a reflexed plank with chin gimbal and pusher prop rarely exceeds $L/D = 9$), cruise speed $V \approx 10\text{–}11\text{ m/s}$:
    - Aerodynamic shaft power: $P_{\text{aero}} = \frac{W \cdot V}{L/D} \approx \frac{4.41 \times 10.5}{9} = 5.15\text{ W}$
    - Total propulsion efficiency (5×3 prop ~55% × small 1404 motor ~75% × ESC ~95% = **~39%**): $P_{\text{prop}} \approx 5.15 / 0.39 \approx \mathbf{13.2\text{ W}}$
    - Avionics draw: FC + GPS + ELRS + ESP32 + servos (`~2.5 W`) + WiFiLink 2 (`~6–8 W`) + 4G LTE modem (`~2–3 W`) = **`10.5 – 13.5 W`** (or **`4.5 – 5.5 W`** with WiFiLink 2 switched OFF via `PINIO`).
    - **Total cruise draw:** **`24 – 27 W` with video+LTE ON**, or **`17.5 – 19 W` with video OFF**.
- **Verdict:** On a ~1 m plank, **indefinite solar cruise is NOT achievable with video + 4G ON** (net deficit `-5` to `-10 W` drains a 3S 650 mAh / `7.2 Wh` pack in ~45–60 min). With `PINIO` video OFF, summer-noon break-even is razor-thin (`~18 W` in vs `~18 W` out). True sustained solar patrol with video ON requires **higher aspect ratio ($AR \ge 10\text{–}12$, $L/D \ge 14\text{–}16$, 1.4–1.8 m span, ≥24–30 half-cells, 7–9 inch slow folding prop)** so propulsion drops to `6–8 W` and solar input rises to `28–38 W`!

#### C. Weight, CG, Static Margin & Spar Strength after 180% Span Stretch

- **CG & Static Margin:** Stretching *only* the outer wings spanwise (`180%`) on a **zero-sweep plank** keeps the chord and aerodynamic center unchanged, so the **stock CG position stays valid** — *provided* sweep is truly zero. However, the Gremlin has mild leading-edge taper/sweep: extending tapered tips shifts the mean aerodynamic center slightly aft (increasing static margin slightly — safe, needs re-trimming, not unstable).
- **Yaw stability:** Increasing span 50% without scaling vertical tail volume ($V_v = \frac{S_v l_v}{S b}$) cuts directional stability by ~33%; taller wingtip fins (+20–30 mm) are genuinely required.
- **Packed size check:** 360 mm outer panels + 240 mm center pod (330 mm long) + 720 mm spar — wait: **a single 720 mm carbon spar does NOT fit in a 36 cm backpack!** It must be a **2-piece or 3-piece joiner spar** (e.g. 8 mm outer tube + 6 mm inner sleeve, max piece length ≤350 mm)!
- **Pogo pins in flight:** Spring-loaded pogo pins vibrating on wing roots carry high intermittent-contact risk for elevon servos (one millisecond dropout browns out or glitches an elevon). Use positive-locking **MPX 6-pin** or **XT30 + JST-GH** connectors instead of pogo pins.

### 3. Airframe Comparison for Solar Use (Owner's 2026-11-29 list + Wider Centre Pod)

| Airframe | Span | Wing Area | Empty / AUW | Flat Usable Area for Rigid C60 Cells | Packed Length | Price (EUR) | Solar Suitability |
|---|---|---|---|---|---|---|---|
| **ZOHD Dart 250G** | 570 mm | ~6.2 dm² | 89 g kit / <250 g AUW | ~3.5 dm² (swept, small) | 570 mm (1-piece) | €60 – €110 | **Poor** — too small & swept for solar; great cheap sub-250 g trainer |
| **STRIX Nano Goblin** | 580 mm | ~9.0 dm² | ~225–250 g AUW | ~5.0 dm² (blended curved top) | 580 mm (1-piece) | €140 – €175 (scarce) | **Poor** — blended curved foam deck rejects rigid cells |
| **WUDFLY Bandit** | 600 mm | 6.5 dm² | <249 g AUW | ~3.8 dm² | ~300–600 mm (3D printed) | ~€41 (STLs) | **Poor** — ultra-compact sub-250 g FPV racer/cruiser, not solar |
| **Craycle Orca V3** | 800 mm | ~13–14 dm² | 246 g print / ~490 g AUW | ~7–8 dm² (curved swept wing) | ~400 mm (2-piece) | ~€25–€40 (STLs) | **Marginal** — heavy PLA print + swept curvature limits rigid cells |
| **Gremlin 640 mm (stock)** | 640 mm | ~9.5 dm² | 110–170 g / 320–420 g | ~5.5 dm² | ~330 mm (pod) | ~€10–€20 (STLs) | **Stage 1 ideal (non-solar)**; far too small for solar |
| **Gremlin stretched 960 mm** (240 pod + 2×360) | 960 mm | ~15–16 dm² | ~450–520 g realistic | ~10–11 dm² (**cannot fit 18 C60 half-cells**) | 360 mm | ~€25–€40 + Depron | **Rejected for full solar** — chord too short, $L/D$ too low, power margin negative with video |
| **Wider 360 mm center pod + 2×360 mm outer panels** | **1,080 mm** | **~21–24 dm²** (if chord ≥220 mm) | ~500–580 g | **~15–17 dm²** (fits 18–20 half-cells at 220+ mm chord!) | **360 mm** (same packed length!) | Custom CAD / Depron | **Much better geometry**, *provided* chord is ≥220 mm AND airfoil uses a flat-top solar section; still borderline with video ON unless upgraded to 4-piece 1.44 m span (4×360 mm) |
| **4-piece 1.44 m solar glider/wing** (4×360 mm sections, $AR \approx 9\text{–}11$, T-tail or plank) | **1,440 mm** | **~24–26 dm²** | ~550–650 g | **~18–20 dm²** (fits 24 half-cells = ~40 W STC → **23–26 W real**) | **360 mm** | €180–€280 airframe+solar | **Recommended for Stage 2 solar** — actually meets the 36 cm backpack constraint AND positive solar power margin with video ON |

**Evaluation of the wider 360 mm center pod:** Making the center pod **360 mm wide** (matching the 360 mm outer panels) is a **strict win** at the exact same 36 cm packed length: it adds `+120 mm` of usable span right at the root (the deepest chord!), boosts wing area by ~20–25% with zero penalty to packed length, and gives room for a 3S battery + FC + video + MPPT side-by-side instead of stacked. For real solar sustain, extending to **4×360 mm panels (1.44 m span)** is the cleanest engineering path.

### 4. Full Solar Brief Cost Estimate (Stage 2, EUR)

| Subsystem | Est. Cost (EUR) | Notes |
|---|---|---|
| Stage 1 base (airframe, SpeedyBee F405 Wing Mini, motor/ESC/servos, WiFiLink 2 + RTL8812AU) | €246 – €333 | Reuses owned M10 GPS v2 + SuperD ELRS |
| Solar array (24× half-cut SunPower C60 + 20% breakage spares + tabbing + ETFE + 0.4 mm FR4) | €55 – €95 | Full C60 cells ~€1.30–€2.50 ea ([SolarMuseum](https://solarmuseum.org/)) |
| Boost MPPT charger (5–9 V → 12.6 V 3S, e.g. SPV1040 / CN3791 / LT8490 mini board) | €20 – €45 | |
| 2-axis micro gimbal (2× 2.5 g servos + 3D-printed mount) | €15 – €25 | |
| 4G USB LTE modem (Quectel EC25-EU / Huawei E3372) + SIM + ESP32-S3 SuperMini backup | €40 – €75 | *Legal warning below: BVLOS/LTE requires Specific Category* |
| **Total Stage 2 (cumulative)** | **€376 – €573** | **Owner effort: 50 – 80 h** (Stage 1 + solar lamination + MPPT + flight tuning) |

### 5. Risks & Legal Limits (Italy / EU — ENAC & EASA)

- **Mandatory in Italy for ALL camera drones (even <250 g):**
  1. **d-Flight operator registration** and physical **QR code** affixed to the airframe ([d-flight.it](https://www.d-flight.it/), [ENAC](https://www.enac.gov.it/)).
  2. **Third-party liability insurance** (*Assicurazione Responsabilità Civile*) — **mandatory in Italy regardless of weight** (even sub-250 g).
  3. **A1/A3 online pilot certificate** required at **≥250 g** (both Stage 1 ~320–420 g and Stage 2 ~500–650 g fall in **Open A3**: fly ≥150 m away from residential/commercial/recreational areas, no uninvolved people, max **120 m AGL**, **VLOS only**).
- **4G / LTE BVLOS is ILLEGAL in Open Category:** Flying beyond visual line of sight (even over LTE/Tailscale with live video) requires an **ENAC Specific Category operational authorization** (SORA risk assessment or STS-02, plus Direct Remote ID). Keep Stage 1 and Stage 2 flights strictly **VLOS** (or with a visual observer for FPV) unless obtaining Specific Category authorization.
- **Solar cell fragility:** 165–200 µm bare silicon C60 cells shatter easily on belly landings or backpack compression; pack wing panels in a rigid corrugated-plastic sleeve and protect belly skids.

### 6. Connection to `🤖 gauntlet:F-039`

Every calculation above — wing loading ($W/S$), $L/D$-based cruise power ($P = W V / (L/D \cdot \eta)$), real solar yield derating vs STC, linear cell packing on a finite chord/span, STM32F722 512 KB flash vs ArduPilot 1 MB minimum, and EASA/ENAC Open vs Specific BVLOS rules — provides crisp, verifiable numerical and constraint test cases for **`🤖 gauntlet:F-039`** (aero and solar design pack) to measure whether local models catch the same blockers instead of agreeing with an optimistic brief.

## Owner decision, 2026-12-14: keep as an idea

Owner 2026-12-14 in chat (`coordinator:F-027-T03`): "Keep as idea: the Gremlin is Stage 1; revisit solar after it flies". The Gremlin 640 being built (blueprints:F-009) is Stage 1; the solar wing (Stage 2) stays an idea and is revisited after the Gremlin flies.

## Owner note, 2026-12-28: flying from its own video, an advanced step

Owner 2026-12-28 in chat: "autonomous-drone useful for autonomous wing advanced step". It belongs to step 3 (AI control) of [the owner's three steps per bot](jf-sebastian-army.md): after the Gremlin flies by hand and then flies ArduPilot missions. Nothing starts from this note.

- **What it is:** [benjaminrisbey/autonomous-drone](https://github.com/benjaminrisbey/autonomous-drone) (MIT, read 2026-12-28). A computer on the ground watches a small quad's video, works out where it is and sends stick commands back over ExpressLRS. It follows Saqoosha's tAInyPilot, whose own code was not found in public.
- **Its state:** simulator only. Its README says that no real drone has flown with it, and that its delay ranges are guesses.
- **What the wing could reuse:** the way a pilot is trained in simulation with a late, noisy picture; the position estimate that joins a motion model with what the camera sees; stick commands sent by a separate process, so that a crash of the pilot program stops them; the measurement of the video's delay.
- **What does not carry over:** its physics is a quad's, so the wing keeps Gazebo with ArduPlane; it finds its way by coloured gates in a room; its stop switches the motors off, while a wing must glide, loiter or return home, which ArduPilot's failsafes do; its training is described for Linux with an NVIDIA card.
- **Where it would help a wing:** landing on a marked spot, or following a line on the ground. Patrols need only GPS missions.
- **Also seen:** [Saqoosha/ghostline](https://github.com/Saqoosha/ghostline) (MIT) finds a drone's position from its video on a 3D scan of the place. Its notes describe a live version with HDZero video. It could use 🏚️ OpenBando's site models where GPS is poor.
- **Before any flight:** the video's delay is measured, the pilot takes over with one switch, and the flight stays in sight.
