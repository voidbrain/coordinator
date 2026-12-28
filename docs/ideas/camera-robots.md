# Small robots: camera robot, self-balancing wheel-leg, robot duck

**Added:** 2026-11-30, owner in the 𖣂 nerv chat. Build or buy, not yet decided. Evaluation: F-027-T04.

- **Camera robot:** like the [Mondo Robotics Beni camera robot](https://www.mondorobotics.com/products/beni-camera-robot).
  References: [Direct Drive Diablo](https://shop.directdrive.com/products/diablo-world-s-first-direct-drive-self-balancing-wheeled-leg-robot)
  (self-balancing wheeled-leg robot) and a DIY
  [self-balancing robot with Arduino](https://www.printables.com/model/1533590-self-balancing-robot-arduino) on Printables.
- **Robot duck:** the open [XGO duck hardware](https://github.com/luwudynamics/xgoduck_hardware), see
  [microduckrobot.org DIY](https://microduckrobot.org/diy/).

---

## Evaluation (F-027-T04, 2026-12-02)

### Summary table (buy vs build in EUR)

| Robot | Buy price (EUR) | DIY build cost (EUR) | Owner effort | Fits owner's 3D printer? | Software | Verdict |
|---|---|---|---|---|---|---|
| **Mondo Robotics Beni** (camera robot) | **~€470 – €740** ($499–$579 Kickstarter / $799 MSRP) | N/A to replicate 1:1 (custom high-torque jump + 4K60 tracking) | **0.5 h** (buy) | N/A | **Closed** (proprietary iOS/Android app) | **Buy** *only* if you want an out-of-the-box 4K60 outdoor tracking cameraman; skip if you want open robotics/NERV control |
| **Direct Drive Diablo** (wheeled-leg reference) | **~€4,100 – €4,600** ($4,399 USD + EU VAT/shipping) | **€900 – €1,500+** (custom FOC brushless hub + hip actuators) | **100+ h** (DIY) | Parts fit, but structural loads need aluminum/carbon | **Open SDK** (ROS 2, Python/C++, `DDTRobot/diablo_ros2`) | **Too expensive to buy, too heavy for a first DIY build** — treat as mechanical reference only |
| **Printables #1533590** (Arduino self-balancing robot) | Not sold assembled | **€95 – €165** (with stepper/geared motors) or **€160 – €240** (with brushless gimbal motors + PCBWay board) | **10 – 18 h** | **Yes** (zero-support PLA frame + TPU tires, fits 200×200+ mm bed) | **Open source** (Arduino C++, PID loop) | **Best first weekend robotics build** — cheap, fast, great PID/IMU learning platform; can add a small FPV/Pi camera on top |
| **XGO-Duck / MicroDuck / Open Duck Mini v2** (bipedal robot duck) | Not sold fully assembled; partial kits ~€25–€200 | **€330 – €415** (14–15× Feetech serial bus servos + Pi Zero 2 W or Arduino UNO Q + IMU + 3D prints) | **20 – 35 h** | **Yes** (PLA/PETG body + TPU feet/beak, fits 256 mm bed cleanly) | **Open source** (pre-trained RL walking/get-up policies, MuJoCo/IsaacGym, web UI, Python) | **Best high-reward DIY robot** — walks with real RL policies, open hardware/software, integrates cleanly with 𖣂 NERV over Wi-Fi/HTTP |

---

### 1. Camera Robot — Mondo Robotics Beni

- **What it is:** All-terrain wheeled-leg autonomous tracking camera robot (`1.8 kg`, `21.6 × 18 × 18 cm`, `1/1.3"` 4K60 / 1080p120 camera with native 9:16 vertical mode, 150° tracking sensors, top speed `28.8 km/h`, jumps `25 cm`, self-righting, 1.5 h swappable battery; [PetaPixel](https://petapixel.com/), [HDBlog](https://www.hdblog.it/)).
- **Price:** $799 MSRP (**~€740** before EU import VAT; Kickstarter founder tiers $499–$579 / **~€465–€540**).
- **Openness & NERV integration:** **Closed ecosystem** (Wi-Fi 6 / Bluetooth 5.4 companion app, no documented local HTTP/ROS/MCP API).
- **Buy vs Build:** You cannot DIY Beni's combination of `28.8 km/h` speed, `25 cm` jumping, self-righting, and stabilized 4K60 subject tracking for under €1,000 and 100+ hours. **Buy** only if you specifically want a consumer action-camera follower; **skip** if you want a hackable robot that NERV can control. *(Crowdfunding delivery risk also applies until general retail shipping is confirmed.)*

---

### 2. Wheeled-Leg Reference — Direct Drive Diablo

- **What it is:** Research-grade 6-DOF direct-drive wheeled-leg robot (`22.9 kg`, 6× M1502D direct-drive joints, 4 kg standing / 80 kg creeping payload, `2 m/s`, <49 dB, Raspberry Pi 4B onboard, native ROS 2 / Python / C++ SDK at [DDTRobot/diablo_ros2](https://github.com/DDTRobot/diablo_ros2); [RobotShop](https://www.robotshop.com/), [MyBotShop](https://www.mybotshop.de/)).
- **Price:** ~$4,399 USD (**~€4,100 – €4,600** landed in EU with VAT).
- **Verdict:** Fantastic engineering reference for wheeled-leg kinematics, but **far out of hobby budget** to buy and **100+ hours + €1,000+** in FOC brushless actuators/drivers (e.g. ODrive/SimpleFOC + 6× planetary/direct-drive motors) to DIY. Start with a 2-wheel self-balancing robot (#3 below) first if you want to explore wheeled balancing.

---

### 3. DIY Self-Balancing Robot — Printables #1533590 (Arduino)

- **What it is:** Zero-support 3D-printed 2-wheel self-balancing robot by Kelton Serra (*Build Some Stuff*, [Printables #1533590](https://www.printables.com/model/1533590-self-balancing-robot-arduino), custom PCB on [PCBWay](https://www.pcbway.com/)). Uses an **Arduino Nano 33 BLE** (built-in 9-axis IMU), ultrasonic distance sensors in the "eyes", and 3D-printed PLA body + flexible TPU tires.
- **Printability:** **Excellent** — designed specifically for zero-support printing in PLA + black TPU tires; fits any standard 200×200+ mm printer bed.
- **Software:** Open-source Arduino C++ PID balancing firmware (easy to extend with ESP32/Wi-Fi or an owned ELRS receiver for remote driving).
- **Owned parts that fit:** 3S LiPo packs + charger, M3 fasteners/inserts, filament (PLA/TPU), optional owned FPV camera/VTX or ESP32-S3 if turning it into a mini rover camera.
- **BOM & Cost (EUR):**

| Part | Owned? | Est. Cost (EUR) | Notes |
|---|---|---|---|
| **Arduino Nano 33 BLE** (or ESP32 + MPU6050/BNO085) | Buy | €22 – €30 | Built-in IMU + BLE |
| **Custom PCB** (5 boards via PCBWay/JLCPCB + shipping) or perfboard | Buy | €15 – €25 | Gerber files on creator's PCBWay page |
| **2× motors + drivers** (NEMA17/geared encoder motors + drivers, or gimbal BLDC like GM4108 + SimpleFOC) | Buy | €35 – €110 | Geared DC/steppers keep cost ~€100; brushless FOC adds ~€70–€90 |
| **Ultrasonic sensor, LED button, switches, wires, M3 inserts & screws** | Partial | €15 – €25 | |
| **Filament** (~250 g PLA + ~80 g TPU) + **3S LiPo** | **Owned (LiPo/filament)** | €10 – €15 | |
| **Total** | | **€97 – €205** | **Owner effort: 10 – 18 h** |

- **Risks:** Tuning PID gains takes patience; 2-wheel self-balancing bots struggle on thick carpet or uneven outdoor ground (best indoors on smooth floors).
- **Recommendation:** **Build** if you want a low-cost (€100–€150), fast weekend build to learn IMU + PID balancing (and optionally strap a lightweight camera/WiFiLink on top for an indoor DIY "mini Beni").

---

### 4. Open-Source Bipedal Robot Duck — XGO-Duck & MicroDuck / Open Duck Mini v2

Two closely related open-source 3D-printed bipedal ducks inspired by Disney's BDX droids and Pollen Robotics:

1. **XGO-Duck** ([luwudynamics/xgoduck_hardware](https://github.com/luwudynamics/xgoduck_hardware), [xgo-duck.com](https://xgo-duck.com/)): **15× Feetech HD1910M serial bus servos** (legs + head + moving beak), **Arduino UNO Q** (Linux + STM32 dual-core) + custom IMU/servo expansion board, PLA/PETG body + TPU feet/beak, pre-packaged walk/get-up/pick RL policies with a **built-in web interface** for phone/laptop driving. Total scratch build cost: **~€370 – €390** ($400 USD); accessory/hardware kits from €25+.
2. **Open Duck Mini v2 / MicroDuck** ([microduckrobot.org/diy](https://microduckrobot.org/diy/), Pollen Robotics / community): **14× Feetech STS3215 7.4 V serial bus servos** (~€240–€260 for 14 servos), **Raspberry Pi Zero 2 W** (€15–€20), **Waveshare Bus Servo Adapter** (€12–€15), **BNO055 9-DOF IMU** (€14–€18), 4× foot micro-switches (€20–€30), 2S 18650 pack + BMS + 5 V UBEC (€33–€40), bearings + M3 inserts + ~500 g PLA/PETG + TPU feet (€30–€45). Total DIY BOM: **€330 – €415** (AliExpress/direct ~€330–€350; EU/Amazon ~€400–€415).

- **Printability:** **Excellent** — every frame part fits comfortably on a 256×256 mm printer bed (PLA/PETG structural parts + TPU feet soles and beak).
- **Owned parts that fit:** 3D printer + PLA/PETG/TPU filament, soldering/M3 insert tools, 2S/18650 charger (plus any spare Raspberry Pi Zero 2 W / 18650 cells on hand).
- **Software & NERV fit:** **100% open source** (Python + ONNX RL policies trained in MuJoCo/IsaacGym, pre-trained walk policies work out of the box, local web/API control over Wi-Fi — trivial to expose as an MCP tool to 𖣂 NERV!).
- **Risks:**
  - **Servo cost & calibration:** 14–15 serial bus servos are ~65% of the entire BOM; misaligned servo zero-points during assembly can stall or strip gears on first power-up (always set servo IDs and zero-angles on the bench before bolting legs together).
  - **2S power sag:** Peak leg currents can brown out the Raspberry Pi unless the 5 V UBEC is rated ≥4 A with good wiring.
  - **Walking surface:** Pre-trained policies work best on flat indoor floors / thin carpet, not outdoor grass or gravel.
- **Recommendation:** **Build Open Duck Mini v2 (or XGO-Duck) — best overall DIY robot in this list.** Between the two, **Open Duck Mini v2** has the larger open community, standard off-the-shelf electronics (Pi Zero 2 W + Waveshare board + STS3215, no proprietary expansion board dependency), and the easiest path to NERV control, at **~€340–€400** and **20–35 owner hours**.

---

### Overall Recommendation for F-027-T03

1. **Skip Diablo** (too costly) and **skip Beni** unless you want a closed consumer 4K action cameraman.
2. **Pick one DIY build to start:**
   - Want a **quick €100–€150 weekend build** → **Printables #1533590 Arduino Self-Balancing Robot**.
   - Want the **most impressive, open, NERV-controllable robot** → **Open Duck Mini v2 / MicroDuck** (€330–€415, 20–35 h).

## Owner decision, 2026-12-14: two ideas, both kept

Owner 2026-12-14 in chat (`coordinator:F-027-T03`): "Duck and beni 2 different ideas so choosing duck dont dump beni or equivalent." Read as (an interpretation, cheap to change): the page holds two separate ideas, and both stay as ideas; nothing is dropped.

- **The robot duck** (Open Duck Mini v2 or XGO-Duck): kept as an idea, a future 👺 J. F. Sebastian Army simulator project ([jf-sebastian-army.md](jf-sebastian-army.md)).
- **The camera robot**: kept as an idea, either Beni bought or an equivalent, which may be a DIY wheeled-leg robot like the Diablo reference. The Printables #1533590 self-balancing robot stays listed as the cheap build.

The recommendation above to skip Beni is superseded: choosing the duck does not drop the camera robot.

## Robot ducks compared (2026-12-24)

Pasted by the owner in chat ("worth savying for the duck bot idea"); the last column says what a web search confirmed.

| Project | Who | Size and purpose | Hardware | Confirmed 2026-12-24 |
|---|---|---|---|---|
| **OpenBDX (Darkwing)** | Community (Mimir Reynisson, Jaime Machuca, Florian Bieregger) | Full-size replica, about 14 main joints and 2 antennas | two NVIDIA Jetson Orin NX, CNC and 3D-printed parts, high-torque actuators | nothing found |
| **Open Duck Mini v2** | Antoine Pirrone (sponsored by Hugging Face and Pollen Robotics) | DIY, about 42 cm, about $400 in parts | Raspberry Pi Zero 2 W, 14 Feetech STS3215 servos, 3D-printed frame | the Pi and the servo type; not the height or the cost |
| **Microduck** | Pollen Robotics / Hugging Face | about 25 cm, $399 assembled | Rockchip RK3566, 15 Dynamixel XL330 motors, camera, ToF sensor, moving beak | price (before tax and shipping), size, RK3566, 15 motors, camera, 8×8 ToF, beak; not the motor model |
| **XGO-Duck** | Luwu Dynamics | DIY, about 25 cm, an open-hardware take on Microduck | Arduino UNO Q, 15 Feetech HD-1910 servos, 3D-printed frame | the board and the servos; not the height |

**What changes from the evaluation above:** it says no duck is sold fully assembled. Microduck now is: pre-orders at
$399 before tax and shipping, for Europe too, with shipping announced to start before Christmas 2026. That is close to the parts cost
of a DIY duck (€330 – €415) without the 20 – 35 h of building. Microduck and Open Duck Mini v2 are also two different
robots, which the evaluation lists together. No choice is made here.

Sources: [Microduck shop](https://store.pollen-robotics.com/products/microduck),
[Microduck](https://pollen-robotics.com/microduck/),
[XGO-Duck on Arduino Project Hub](https://projecthub.arduino.cc/luwudynamics/xgo-duck-a-robot-duck-that-learned-to-walk-2ee980),
[Hackster on XGO-Duck](https://www.hackster.io/news/the-diy-alternative-to-microduck-1eb833470f6a),
[Open Duck Mini (mirror)](https://gitee.com/janl/Open_Duck_Mini).

## Navbot-EN01, an open wheeled-leg robot in the Beni family (2026-12-29)

The owner shared [fuwei007/Navbot-EN01](https://github.com/fuwei007/Navbot-EN01) in chat: "save, more like beni family".
So it belongs to the camera robot's idea, as the open equivalent that could be built, not to the robot duck.

- **Moves like Beni:** two driven wheels on legs that raise and lower it. It has no camera that its page names.
- **Hardware:** ESP32; brushless wheel motors (simpleFOC, L6234 drivers, AS5600 encoders); FEETECH bus servos in the
  legs; MPU6050 motion sensor.
- **Files:** 3D print, CNC and carbon fibre parts, the full STEP model, four circuit boards (EasyEDA), Arduino firmware.
- **Control:** a joystick page on the robot's own Wi-Fi (WebSocket, JSON), so another program could send commands.
- **Hardest part, probably:** ordering and soldering the four boards.
- **Not stated on the page:** licence, price, size, weight and battery. Without a licence, copy no code or files from it
  into our repositories; ask the author first.
- **Possible role for the Mosaico:** face, voice and the link to Misato, sending simple commands. Balancing stays on the
  robot's own ESP32.

Read on 2026-12-29 from the repository's page, its commits (last one 2026-09-24) and one hardware folder; `BOM.xlsx` was
not read, so there is no cost. No choice is made here, and nothing was bought.
