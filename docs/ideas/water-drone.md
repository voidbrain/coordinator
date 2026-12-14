# DIY remote-controlled water drone

**Added:** 2026-11-29, owner in the 𖣂 nerv chat.

A remote-controlled water drone, DIY, in the spirit of commercial ones such as Chasing Dory or the "CPS drone 5"
the owner named (exact product to confirm). Kind (surface boat with a camera, or an underwater ROV on a tether)
not yet chosen.

**The owner wants evaluated:** feasibility, effort, price, better to buy or build, the best way to build it, and a
bill of materials, reusing owned FPV parts where they fit (F-027-T01).

---

## Evaluation (F-027-T01, 2026-12-02)

### 1. Product confirmation ("CPS drone 5")

The "CPS drone 5" the owner named matches **CPSdrone** (*Custom Printed Submarine*, [cpsdrone.com](https://cpsdrone.com/), open-source project by Filip Buława and Piotr Domanowski):

- **CPS 5**: open-source 3D-printed deep-dive ROV (tested past 100 m depth, documented on Instructables/GitHub; builder sources parts and prints the hull).
- **CPS 3 Kit**: their turnkey maker kit (€545–€645, 20 m max depth, 30 m tether, 3 thrusters with stabilization, >1 h runtime, live video, 2–4 days build without needing a 3D printer).

*(Confirm with the owner in F-027-T03 that CPSdrone CPS 5 / CPS 3 is the intended reference.)*

### 2. Core physics: why underwater = tethered, surface = radio

Water is strongly conductive (especially seawater): **2.4 GHz ELRS and 5.8 GHz / Wi-Fi video die within 5–30 cm of submersion** (skin depth in saltwater at 2.4 GHz is millimetres). That forces a clean architectural fork:

| Architecture | Radio & Video | Waterproofing risk | Reuses owned FPV parts? | Best use |
|---|---|---|---|---|
| **Surface camera boat (USV)** | Standard 2.4 GHz ELRS + 5.8 GHz / DJI O3/O4 / WiFiLink (above waterline) | Low (splash-proof deck, acrylic viewing window or drop-camera on 1–2 m line) | **Yes — high** (ELRS RX, FC/GPS, VTX/goggles, 3S/4S LiPo, ESC) | Coastal/lake cruising, looking down into clear shallow water, autonomous GPS survey (`ArduRover`) |
| **Tethered underwater ROV** | Thin buoyant tether (2-wire HomePlug AV / Fathom-X or coaxial analog) to shore or floating Wi-Fi buoy | **High** (O-ring acrylic tube, potted penetrators, pressure-rated camera dome; one bad seal floods all electronics) | **Partial** (3S/4S LiPo, BLHeli_S ESCs, brushless 2212/2207 motors run wet in freshwater with rinsing; ELRS and 5.8 GHz VTX are unusable underwater) | True diving (5–20 m), inspecting hulls/reefs/seabed, underwater video |

### 3. Buy vs Build comparison (EUR)

| Option | Type | Cost (EUR) | Depth / Range | Owner effort | Sources |
|---|---|---|---|---|---|
| **Chasing Dory** (buy) | Tethered ROV + floating Wi-Fi/GPS buoy | **€450 – €550** | 15 m depth / 15 m tether, 1080p f/1.6, ±45° tilt-lock, 1 h battery, 1.3 kg | **0.5 h** (charge & dive) | [RobotShop](https://www.robotshop.com/), [GlobalDroneHQ](https://globaldronehq.com/) |
| **CPS 3 Kit** (kit build) | Tethered DIY ROV kit | **€545 – €645** | 20 m depth / 30 m tether, 3 motors, >1 h battery | **15 – 25 h** (2–4 days) | [cpsdrone.com](https://cpsdrone.com/) |
| **Chasing Gladius Mini S / QYSEA FIFISH V-EVO** (buy) | Prosumer 4K ROV | **€1,300 – €1,850** | 100 m depth / 100 m tether, 4K EIS, 4 h | **1 h** | [Marcotec](https://www.marcotec-shop.com/), [Stefano Adami](https://www.stefanoadami.it/) |
| **DIY Surface Camera Boat** (build) | 3D-printed catamaran USV + downward/submerged camera | **€130 – €240** (with owned FPV gear) | 300–1,000 m surface VLOS (ELRS + digital/analog FPV) | **15 – 25 h** | See BOM below |
| **DIY Budget Tethered ROV (CPS 5 / PVC + wet BLDC)** (build) | 3D-printed + acrylic tube, 3–4 wet 2212 thrusters, 30 m CAT5/coax tether | **€320 – €520** | 10–30 m depth (depends on acrylic wall & O-ring quality) | **35 – 60 h** | [cpsdrone.com](https://cpsdrone.com/), [Blue Robotics](https://bluerobotics.com/) |
| **DIY Blue Robotics ROV (4× T200 + Fathom-X)** (build) | Pro-grade DIY ROV (4× T200 ~€240–280 ea + Fathom-X €145–290 + 50 m tether €225–350 + tube) | **€1,500 – €2,500+** (BlueROV2 full kit: €5,300–€5,800 excl. VAT) | 100 m depth | **25 – 40 h** | [Blue Robotics](https://bluerobotics.com/), [Underwater International](https://www.underwater-international.com/), [SubseaROV](https://www.subsearov.it/) |

### 4. Feasibility & Recommendation

- **If you want reliable underwater diving (5–15 m) with minimal risk:** **Buy a Chasing Dory (€450–€550)** or **build the CPS 3 Kit (€545–€645)** if you specifically enjoy assembling an ROV without debugging leaks from scratch. A scratch-built ROV using quality waterproof parts (Blue Robotics T200 + Fathom-X + penetrators) costs **3–4× more than Chasing Dory** (€1,500–€2,500+), while a cheap €350 DIY ROV takes 40+ hours and carries real flood risk on the first dive.
- **If you want a high-fun DIY project that reuses your FPV fleet & 3D printer:** **Build a 3D-printed surface camera boat (catamaran USV, €130–€240)** with a bottom-mounted acrylic dome or drop-down waterproof camera on a 2 m cable. Zero high-pressure seals, reuses ELRS + FPV video + 3S/4S packs + GPS, and supports autonomous waypoint mapping with `ArduRover`.
- **Best staged path:** Start with a **surface camera boat** (cheap, fast, safe) OR buy **Chasing Dory** if true diving is the actual goal.

### 5. Bill of Materials

#### Path A: DIY Surface Camera Boat (Catamaran USV, ~€130–€240 new parts)

| Part | Owned? | Est. Cost (EUR) | Notes |
|---|---|---|---|
| **BetaFPV SuperD ELRS 2.4 GHz RX** | **Owned** | €0 | Above-waterline mast |
| **iFlight Blitz Mini M10 GPS v2** | **Owned** | €0 | Position hold / RTH (`ArduRover` / `INAV`) |
| **3S/4S LiPo packs + charger + ELRS TX** | **Owned** | €0 | Existing FPV batteries |
| **FPV video system** (DJI O3/O4 or RunCam WiFiLink 2 or analog) | **Owned / shared** | €0 (€100–€115 if new WiFiLink 2) | Antenna mounted ≥15 cm above water |
| **Flight/Rover controller** (SpeedyBee F405 Wing Mini — 1 MB flash for `ArduRover`) | Buy | €38 – €50 | *Blitz Mini F7 (512 KB flash) cannot run ArduRover* |
| **2× waterproof brushless motors** (2212 1000KV or 2830) + 3D-printed Kort nozzles & props | Buy | €25 – €40 | Differential thrust (no rudder servo needed); rinse in fresh water after saltwater use |
| **2× bidirectional 30A ESCs** (BLHeli_32 / BLHeli_S reversible) | Buy | €25 – €35 | Conformal-coated (silicone) inside dry bay |
| **Hull & dry-box** (1 kg PETG/ASA filament + epoxy resin seal + silicone gasket + acrylic window) | Buy | €35 – €60 | 3D-printed catamaran (fits 256 mm printer bed in 2–3 glued/epoxied sections); bare FDM prints leak without epoxy coat |
| **Hardware** (stainless M3 screws, cable glands IP68, ballast) | Buy | €15 – €25 | Use A4/316 stainless steel for saltwater |
| **Total (new spend)** | | **€138 – €210** (+€100–€115 if dedicated WiFiLink 2) | |

#### Path B: DIY Budget Tethered Underwater ROV (CPS 5 style, ~€340–€520 new parts)

| Part | Owned? | Est. Cost (EUR) | Notes |
|---|---|---|---|
| **3S/4S LiPo** | **Owned** | €0 | Fits inside 75–90 mm acrylic hull tube |
| **4× 2212 brushless motors** (bare wet-running, 3D-printed thruster shrouds & props) | Buy | €40 – €65 | 2 horizontal + 2 vertical; freshwater safe, corrode in seawater unless rinsed & oiled |
| **4× bidirectional 30A ESCs** (or 1× 4-in-1 45–55A ESC — *owned 55A 4-in-1 ESC fits here!*) | **Owned (55A 4-in-1 ESC)** | €0 (or €45 new) | Owned 55A 4-in-1 ESC works inside dry tube with DShot/PWM bidirectional firmware |
| **Onboard controller + video** (Raspberry Pi Zero 2 W + Pi Camera v3 + wide lens, or RunCam + coaxial analog) | Buy | €55 – €95 | Pi streams H.264 + MAVLink over Ethernet tether |
| **Watertight enclosure** (extruded/cast acrylic tube 90 mm + CNC/printed O-ring endcaps + acrylic dome + epoxy-potted cable penetrators) | Buy | €90 – €150 | Main failure point — pressure-test empty before installing electronics |
| **30 m buoyant tether + HomePlug AV / Ethernet-over-2-wire pair** (e.g. stripped Powerline adapters or Fathom-X) | Buy | €80 – €140 | Thin 2-conductor polyurethane cable (~3–4 mm) + foam floats |
| **LED dive lights** (2× 5–10 W sealed aluminum LEDs) + **PETG frame & syntactic/pool-noodle buoyancy foam** | Buy | €45 – €70 | Neutral buoyancy trimming |
| **Total (new spend)** | | **€310 – €520** | ~€1,500+ if upgraded to Blue Robotics T200 + Fathom-X |

### 6. Risks & Local Rules (Italy / EU)

- **Waterproofing & galvanic corrosion:** Uncoated 3D prints (PLA/PETG) seep water between layer lines under even 1–2 m of pressure; hulls/endcaps require epoxy sealing or machined O-ring seats. Saltwater destroys unprotected bearings, steel screws and solder joints within hours unless thoroughly rinsed.
- **Tether snagging & loss:** In rocky coastlines or marinas, a snagged tether can trap a tethered ROV; never dive in strong currents or near boat propellers.
- **Italian maritime & privacy rules:**
  - **Harbours & swimming zones (*Ordinanze Balneari* / *Capitaneria di Porto*):** Motorized RC boats are prohibited inside marked swimming areas (*fascia di rispetto*, typically 200 m from beaches / 100 m from cliffs) and inside commercial harbours/navigation channels without harbour-master permission.
  - **Marine Protected Areas (*Aree Marine Protette*, AMP):** Underwater vehicles and filming often require explicit AMP authorization; check local AMP zoning before launching.
  - **Privacy (GDPR / Italian Privacy Code):** Filming identifiable bathers without consent is prohibited on public beaches and in the water.
  - **Aviation rules (ENAC/EASA):** Do **not** apply to purely surface or underwater craft.

## Owner decision, 2026-12-14: keep as an idea

Owner 2026-12-14 in chat (`coordinator:F-027-T03`): "Keep as idea; underwater, probably CPS 5 or fork from it". The water drone stays an idea; if built, it is underwater (Path B), probably the CPS 5 design or a fork of it.
