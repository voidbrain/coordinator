# 👺 J. F. Sebastian Army: simulation and control for the bots

Owner, 2026-12-10, in chat (codename theirs): "so this is related to digital twin. terrain / ambient simulation for
ground projects too? to test and fix, maybe train (pick this, do the complete the route, go up the stairs)
underwater.. this probably will be the foundation of a new level, directly controlling (most planned) bots and.
Codename J. F. Sebastian Army". An idea, evaluated 2026-12-10 ([F-027-T06](#evaluation-f-027-t06-2026-12-10)); nothing moves in the queue. Icon 👺 (owner 2026-12-10).

## The idea

- **Builds on 🏗️ Blueprints' digital twin** ([blueprints.md](blueprints.md), "Wiring, views and the digital twin"):
  a blueprint supplies the design (parts, wiring, 3D files, and from blueprints:F-006 parametric models and from
  blueprints:F-007 the flying wing's aerodynamics); 🚁 FPVBuddy keeps each build's state. This idea adds the world the
  twin moves in, so a bot can be tested, fixed and trained before it moves for real.
- **Three worlds:** air (the flying wing and the drones), ground (terrain and surroundings: the small robots, the
  robot duck and the wheel-leg robot, [camera-robots.md](camera-robots.md)) and underwater (the water drone,
  [water-drone.md](water-drone.md)).
- **Tasks to test and train:** "pick this", "complete the route", "go up the stairs": each a scenario with a pass
  check, run in simulation first, then on the real bot.
- **The next level:** NERV directly controlling the bots, most of them planned, through the same tasks.
- **Saved here (owner 2026-12-10: "just save Full airflow simulation"):** full airflow simulation (CFD, e.g.
  OpenFOAM) for the flying wing and the drones: hours per run and expert setup; only for a specific question the
  vortex-lattice results (blueprints:F-007) cannot answer.

## Questions for the evaluation

1. Which simulator per world, open and running on the Mac (M3 Pro, 36 GiB): candidates MuJoCo (with MJX) and Gazebo
   for ground, PX4 or ArduPilot software-in-the-loop with Gazebo for air (and whether Betaflight's SITL fits the FPV
   quads), Stonefish or Gazebo's buoyancy and hydrodynamics for underwater; one simulator for all three or one each.
2. How a bot enters the simulation from its blueprint: model formats (URDF, SDF, MJCF) generated from the blueprint's
   parts and wiring, and who owns that generation.
3. Terrain and surroundings: from photos, maps or Hobo's trips, or drawn; weather, light and water as parameters.
4. Training: which tasks learn by reinforcement and which are scripted; where it runs (the Mac, or rented GPU time
   for the heavy runs) and at what price; how a trained policy is checked before it reaches a real bot.
5. Control: how NERV talks to a real bot (radio, Wi-Fi, ROS 2 or not), the safety gates (a person in the loop, a
   geofence, a stop), and which bot comes first.
6. Where it lives: a new repository, or Blueprints, FPVBuddy and NERV each taking their part.
7. What already exists in the solution: Grover's hardware, FPVBuddy's fleet, NERV's pilots and Gauntlet's packs.

## Owner note, 2026-12-13: OpenBando as a source

Owner, in chat: "openbando recreates 3d places and logs flies to rebuild in 3d. maybe can connect to JF Sebastian
Army?" 🗺️ OpenBando already rebuilds abandoned places in 3D and keeps FPV flight logs. For question 3 (terrain and
surroundings) its 3D places are a candidate world for the air simulation, and its flight logs a candidate for
replaying a real flight in the simulator and checking the simulated drone against it. The evaluation answers: the
3D format OpenBando writes and whether the simulators of question 1 load it (mesh, scale, collision), what a flight
log holds (position, attitude, sticks, telemetry rate) and whether it is enough to replay, and which repository owns
the import. An idea note only; nothing moves in the queue.

## Owner answers so far (2026-12-10)

- **Simulators (question 1):** the owner asked for a suggestion. Proposed: MuJoCo for the ground robots (fast on
  Apple Silicon, made for legs, wheels and learned control), Gazebo with ArduPilot's software-in-the-loop for the
  flying wing and the drones, and Gazebo's buoyancy and hydrodynamics for underwater; two simulators, not one per bot.
  The evaluation confirms or changes it.
- **Terrain and surroundings (question 3):** "can create simple scenarios to begin": a flat floor, a ramp, a few
  stairs, an obstacle course, a pool; real places later.
- **Training (question 4):** "mac": training runs on the Mac (M3 Pro, 36 GiB); rented GPU time is not assumed.
- **Control and safety (question 5):** the owner asked what the question means; the evaluation proposes the gates
  (the owner's yes before a real bot moves, a geofence, a stop on the radio and in software, simulation passed
  first) for the owner to choose.
- **Where it lives (question 6):** which repository (a new project, or Blueprints, FPVBuddy and NERV each taking
  their part), not which machine: it runs on the Mac (question 4).

## Owner answers, second round (2026-12-10)

The owner answered "ok" to each proposal: a, b, c, e, g, and "f new project ok 👺".

- **Simulators (1):** MuJoCo for the ground robots; Gazebo with ArduPilot's software-in-the-loop for the flying wing
  and the drones, and Gazebo's buoyancy and hydrodynamics underwater.
- **From blueprint to simulation (2):** a generator turns the blueprint into the simulator's robot description:
  parts with mass and size become rigid bodies (from the code-CAD models, blueprints:F-006), motors and servos from
  the wiring become joints, sensors from the BOM become simulated sensors, the wing's coefficients
  (blueprints:F-007) its lift and drag; a few values tuned by hand.
- **Scenarios (3):** simple ones first (floor, ramp, stairs, obstacle course, pool).
- **Training (4):** on the Mac.
- **Safety gates (5), all four required:** the owner's yes on an approval card before a real bot moves; a geofence
  (area and height); a stop on the radio and in software; a task reaches a real bot only after it passed in
  simulation.
- **Where it lives (6):** a new standalone project, 👺 J. F. Sebastian Army, not part of Blueprints. It reads bot
  models from 🏗️ Blueprints and the fleet from 🚁 FPVBuddy; NERV uses it as an MCP server and shows its approval
  cards. Proposed in three phases, each after the previous works: (1) simulation only, one bot, simple scenarios;
  (2) one real bot behind the four gates; (3) training, more bots and worlds. Phase 1 needs a bot model, so it
  follows blueprints:F-006. The repository is created only after the evaluation (F-027-T06), with the owner's yes.
- **What it reuses (7):** FPVBuddy's fleet and flight logs, NERV's approval cards and pilots, Gauntlet's runner and
  pass checks, Grover's pattern for talking to hardware on a Raspberry Pi.

## Evaluation (F-027-T06, 2026-12-10)

Owner 2026-12-10 in chat: "evaluate". The owner's answers above are settled; this section adds current facts, phase 1
and the first steps. Read for it on 2026-12-10: this note, [blueprints.md](blueprints.md) (its evaluation),
[camera-robots.md](camera-robots.md), [water-drone.md](water-drone.md), [solar-patrol-wing.md](solar-patrol-wing.md),
🏗️ blueprints:F-006 (code CAD with build123d) and blueprints:F-007 (vortex-lattice aerodynamics), and the tools'
own pages and repositories (linked below). The Mac: M3 Pro, 36 GiB, macOS 27.2, 47 GiB of disk free.

Each answer ends with a recommendation. Owner decisions are marked 🧑 and collected in
[Owner decisions](#owner-decisions-f-027-t03). Hours are estimates at agent speed, not measurements.

### What runs on the Mac today (macOS arm64, checked 2026-12-10)

| Tool | Licence | Latest | On the Mac | Source |
|---|---|---|---|---|
| MuJoCo | Apache-2.0 | 4.1.0, 2026-12-01 | **Native.** `pip install mujoco` pulls `mujoco-core` wheels for macOS arm64 (Python 3.11 to 3.15). The interactive viewer runs under `mjpython` | [repo](https://github.com/google-deepmind/mujoco), [PyPI](https://pypi.org/project/mujoco-core/) |
| MJX (MuJoCo in JAX) | Apache-2.0 | 4.1.0 | **CPU only.** JAX ships macOS arm64 wheels for the CPU; Apple GPU (`jax-metal`, last release 0.1.1 in 2024-10) is experimental. MJX's docs say MJX-JAX "can be 10x slower than MuJoCo" for a single scene; its fast path, MJX-Warp, targets NVIDIA GPUs | [MJX docs](https://mujoco.readthedocs.io/en/stable/mjx.html), [JAX install](https://docs.jax.dev/en/latest/installation.html) |
| MuJoCo Playground (training) | Apache-2.0 | v1.1.0, 2026-11-23 | **Native, CPU.** Its README has a "CPU (macOS or Linux)" install and trains with RSL-RL on the CPU (64 parallel worlds in its example); the GPU paths need CUDA | [repo](https://github.com/google-deepmind/mujoco_playground) |
| Gazebo Harmonic (LTS to 2029-05) | Apache-2.0 | gz-sim 8 | **Works, with limits.** Homebrew bottles exist for macOS 26 and 15 on arm64, not for macOS 27, so this Mac builds from source. On macOS the server and the GUI run as two processes (`gz sim -s`, `gz sim -g`) and the GUI is "known to be unstable". Ubuntu 24.04 arm64 has official `gz-harmonic` packages | [getting started](https://gazebosim.org/docs/latest/getstarted/), [tap formula](https://github.com/osrf/homebrew-simulation), [apt index](http://packages.osrfoundation.org/gazebo/ubuntu-stable/dists/noble/main/binary-arm64/) |
| ArduPilot SITL (Plane, Copter, Rover, Sub) | GPL-3.0 | Plane-4.7.3, 2026-11-19 | **Native.** `install-prereqs-mac.sh` sets up SITL on Apple Silicon; Rosetta is needed only for firmware, not for SITL. ArduPilot also has its own simple physics, so a mission can run without Gazebo | [Mac setup](https://ardupilot.org/dev/docs/building-setup-mac.html) |
| ardupilot_gazebo (the bridge) | LGPL-3.0 | main, 2026-12-09 | **Tested on Ubuntu.** Supports Garden, Harmonic (recommended), Ionic and Jetty; its README says macOS Big Sur to Ventura on M1, and its CI is Ubuntu only. Ships an Iris quad and a Zephyr delta wing | [repo](https://github.com/ArduPilot/ardupilot_gazebo), [docs](https://ardupilot.org/dev/docs/sitl-with-gazebo.html) |
| Betaflight SITL | GPL-3.0 | 2026.12.1 | **Does not fit.** Its README targets Gazebo 8 (Gazebo Classic, retired) and was "only tested on Ubuntu 16.04"; no Harmonic plugin and no macOS path found | [SITL README](https://github.com/betaflight/betaflight/blob/master/src/platform/SIMULATOR/target/SITL/README.md) |
| Gazebo buoyancy and hydrodynamics | Apache-2.0 | in gz-sim | **As Gazebo.** A BlueROV2 model with ArduSub runs on Harmonic with the Buoyancy, Hydrodynamics and Thruster systems (proof of concept) | [bluerov2_gz](https://github.com/clydemcqueen/bluerov2_gz) |
| Stonefish (underwater) | GPL-3.0 | v1.6, 2026-11-20 | **Not on macOS:** it needs OpenGL 4.3, which macOS lacks | [repo](https://github.com/patrykcieslak/stonefish) |
| ROS 2 | Apache-2.0 | Lyrical Luth, 2026-05 | **Tier 3 on macOS:** built from source, not tested by its team | [Lyrical release](https://docs.ros.org/en/lyrical/Releases/Release-Lyrical-Luth.html) |

**Where Docker or a Linux VM is needed.** Ground (MuJoCo) and training: never; both run natively. Air and water
(Gazebo with ArduPilot): the Mac can build Gazebo from source, but the bridge is tested on Ubuntu only and the GUI is
fragile on macOS. **Recommendation:** run Gazebo Harmonic and ArduPilot SITL headless in a Docker container (Ubuntu
24.04 arm64, the official packages), the same image in CI; a scenario's pass check needs no GUI. Watch a run as a
recorded video, or with the native macOS GUI when Homebrew has bottles for macOS 27. Docker is installed on the Mac but
its engine is not running; it needs about 10 GiB (estimated). A full Linux VM (30 to 40 GiB) is not needed.

### 1. Simulators per world

**Recommendation: confirm the two simulators.**
- **Ground:** MuJoCo, plain (CPU), for scenarios. MJX only if a training run proves faster with it on this CPU.
- **Air:** Gazebo Harmonic with ArduPilot SITL: ArduPlane for the flying wing (its new board, the SpeedyBee F405 Wing
  Mini, runs ArduPlane), ArduCopter for a quad. Harmonic, not Jetty: it is the bridge's default and the BlueROV2
  model's target.
- **FPV quads:** Betaflight SITL does not fit (above). A quad such as the AOS 5 is simulated with ArduCopter SITL as a
  stand-in flight controller, for its physics only. 🧑 J3: NERV never flies a Betaflight quad by itself; Betaflight
  has no waypoint navigation.
- **Underwater:** Gazebo's buoyancy and hydrodynamics with ArduSub SITL, after the BlueROV2 example. A surface boat
  runs on ArduRover SITL's own boat physics; Gazebo only if it needs a camera or waves. Stonefish is out (no macOS).

### 2. From blueprint to simulation model

| Format | Native to | Loaded by the other | Fit |
|---|---|---|---|
| MJCF (XML) | MuJoCo | No | Bodies, joints, actuators, sensors, contacts: all a scenario needs |
| SDF (XML) | Gazebo | No | Models, worlds, sensors and plugins (the ArduPilot bridge, buoyancy) |
| URDF (XML) | ROS | Both load it, converted on load | No actuators, no plugins, sensors only through extensions: loses what matters |

**Recommendation:** the generator writes **MJCF** for MuJoCo (phase 1) and **SDF** for Gazebo (phase 3), both from
one intermediate model (bodies, joints, actuators, sensors). No URDF: no ROS 2 (question 5). The generator lives in 👺
J. F. Sebastian Army; 🏗️ Blueprints supplies the inputs through a read tool `sim_inputs(id, version)`:
- printed parts: volume, centre of mass and inertia from the build123d model (blueprints:F-006) and the material's
  density;
- bought parts: mass and size from the BOM row, and a role (motor, servo, wheel, IMU, battery) with a mount position;
- for the wing, the coefficients of blueprints:F-007.

The few values the blueprint cannot know (motor torque curve, tyre friction, sensor noise) sit in one reviewed file
beside the generated model, as the owner said. Measured values (a part's weight on the scale) replace estimates when
the bot exists.

### 3. Terrain and surroundings

**Recommendation:** worlds written as code in the repository, each with parameters: a flat floor, a ramp (angle), a
few stairs (step height), an obstacle course and a pool (water density, current). Friction, light and wind are
parameters too (Gazebo has a wind system; MuJoCo takes friction per surface). Real places come later: both
simulators take a heightmap image (MuJoCo `hfield`, Gazebo heightmap), made from photos or elevation data. Superseded 2026-12-14 for real places: they come from 🏚️ OpenBando's site models ([Owner decision, 2026-12-14](#owner-decision-2026-12-14-worlds-as-code-openbando-sites)). Hobo's trips
give routes, not ground shape.

### 4. Training

- **Scripted first:** following a route, keeping a height, flying a mission (ArduPilot already does missions), and
  balancing on two wheels (a PID loop).
- **Learned (reinforcement), phase 3:** walking and getting up (the robot duck, whose upstream policies are trained in
  MuJoCo Playground), stairs for the wheel-leg robot, picking.
- **Where:** on the Mac, CPU, as the owner said. MuJoCo Playground's CPU path runs here; its upstream runs use NVIDIA
  GPUs with thousands of parallel worlds, so a walking policy will take many times longer on this CPU. The first
  phase 3 run measures it; rented GPU time stays out unless the owner asks.
- **Before a policy reaches a real bot:** it passes the same scenario suite with randomized mass, friction and sensor
  noise; it is exported to ONNX and named by its SHA-256; it runs first on a stand (wheels off the ground); then the
  four gates apply (question 5).

### 5. Control and the four gates

**How NERV talks to a bot.** NERV never drives motors. It calls 👺 J. F. Sebastian Army's MCP tools; the project
talks to the bot:
- **Ground bots:** Wi-Fi to a small agent on the bot (an ESP32 or a Pi), like 🪴 Grover's hub and agent: the agent on
  the bot keeps it safe when the link or the hub is gone.
- **Air and water (ArduPilot):** MAVLink over the telemetry link (the WiFiLink 2 carries MAVLink both ways).
  ArduPilot's own geofence and failsafes do the enforcing.
- **No ROS 2:** Tier 3 on macOS, and nothing in phases 1 and 2 needs it.

**The four gates, as the owner chose them (all required):**

| Gate | What it means | Enforced where |
|---|---|---|
| Owner's yes | A 𖣂 NERV approval card per run: bot, task, area, time limit, the simulation report. One yes, one run | NERV and the project; the project refuses a run without the card's token |
| Geofence | An area and a height (air) or depth (water). NERV refuses a route that leaves it | On the bot: ArduPilot's fence; the ground agent stops at the edge |
| Stop | A switch on the radio that wins over software; NERV's "stop"; and a stop when the link is silent for 1 second | Radio and bot; never only in NERV |
| Simulation passed | The run's model, controller and task hashes match a passing report | The project, before it asks for the card |

The gates do not replace flight rules: the wing and the drones still follow the EASA Open category (line of sight,
a pilot who can take over). 🧑 J4: confirm these four gates as written. **Recommendation:** the first real bot is a
ground bot (phase 2), not a flying one.

### 6. Where it lives, and the repository's stack

Settled: a new standalone project, 👺 J. F. Sebastian Army, in three phases after blueprints:F-006. Proposed name
`voidbrain/jf-sebastian-army`, public and MIT like the others; no owner data in it.

**Stack: one repository, two parts, one bridge.**
- **Node 24 TypeScript** (`src/`): the MCP server for 𖣂 NERV, the gates, the run ledger in SQLite, scenario and
  report schemas. Same as 🏗️ Blueprints and 🚁 FPVBuddy, so the harness, CI and MCP patterns carry over.
- **Python** (`sim/`, pinned with uv): the generator's writers, MuJoCo runs, controllers and later training and the
  Gazebo and MAVLink side. Simulation lives in Python; there is no good way around it.
- **The bridge:** Node starts a Python worker per run and speaks JSON lines over stdio; one JSON schema is checked on
  both sides, with a test across the join. A run's outputs (report, video) go to a folder named by hash.
- **Tooling:** Ruff (format and lint) and pytest for the Python part, in CI next to Prettier, ESLint and `node --test`.
  The harness knows Node stacks only: the first version keeps Python as a project line (`<!-- project -->`); a
  template change waits until a second project needs Python (asked first, AGENTS "Changing a harness file").
- **Views:** phase 1 uses MuJoCo's own viewer and recorded videos. A page in NERV later starts in 🧱 Bricks.

### 7. What already exists in the solution

- 🏗️ Blueprints: the bot's parts and BOM (F-001 to F-003), code CAD (F-006) and the wing's coefficients (F-007).
- 🚁 FPVBuddy: the fleet and its flight logs. Later, a quad's hover throttle from its logs checks the simulated thrust.
- 𖣂 NERV: approval cards (gate 1), MCP connections and the planner; the pilots stay as they are.
- 🤖 Gauntlet: its runner and pass checks are the pattern for scenario pass checks; it gains Italian and English cases
  for the new tools.
- 🪴 Grover: the hub and agent pattern for hardware that stays safe without the hub.
- Upstream: the Open Duck Mini v2 already has a MuJoCo model and walking policies (camera-robots.md), the candidate
  for phase 3.

### Phase 1, concretely

**The bot: the two-wheel self-balancing robot** (idea e's simplest form; camera-robots.md, Printables #1533590, €97 to
€205, 10 to 18 owner hours if built later). Phase 1 is simulation only, so nothing is bought. Why this one:
- the simplest model the generator can get right: a body, two wheel joints, an IMU;
- MuJoCo runs it natively, with no Docker;
- its parts are simple prints, a good second blueprint for code CAD after the AOS 5 parts of blueprints:F-006;
- phase 2 on it is the safest first real bot: small, indoor, on the floor.

The alternatives, not chosen: the **AOS 5 v5.1** (the only blueprint that exists today) needs Gazebo, a stand-in flight
controller and, in phase 2, an FPV quad under NERV's control, the riskiest first real bot; the **robot duck** has 14
servo joints, too much for the generator's first target, and goes to phase 3. 🧑 J1: phase 1 bot.

**The blueprint:** "balancer v1" in the private data store: chassis and wheel as code CAD, BOM with two motors, an
ESP32 with an IMU (Wi-Fi for phase 2, in place of the Nano 33 BLE), a 3S battery. The owner picks motors and battery.

**The scenarios and the pass check.** Each runs 20 times with randomized mass (±10 %), friction and sensor noise;
phase 1 passes when all 20 runs pass all three:
1. **Balance:** start tilted 5°, stay upright 30 s (tilt under 20°), drift under 0.3 m.
2. **Route:** drive a 2 m square, pass within 0.15 m of each corner in order, under 60 s, no fall.
3. **Ramp:** climb a 10° ramp 1 m long, no fall.

A controller with zero gains must fail all three, so the check can fail. The report (JSON) names the model,
controller and scenario hashes; one run is recorded as a video. The controller is scripted (PID); training is
phase 3.

### Costs

- **Time:** first records 26 h agent and 1.5 h owner (table below). Phase 2 adds about 10 h agent and the build
  (10 to 18 owner hours, €97 to €205); phase 3 about 25 h agent, estimated when phase 2 ends.
- **Disk (estimated, not measured):** phase 1 about 3 GiB (MuJoCo, Playground, JAX and PyTorch in one environment);
  phase 3 adds about 10 GiB for the Docker image with Gazebo and ArduPilot, and training checkpoints and videos (capped
  at 5 GiB, oldest removed). With 47 GiB free on the Mac, phase 3 needs space freed first. 🧑 J5.
- **Money:** none in phase 1. No rented GPU.
- **Owner hours:** 1.5 h in the first records (a yes, motor and battery choice, watching phase 1's report).

### Risks

- **Gazebo on this Mac:** no bottles for macOS 27, an unstable GUI and an Ubuntu-only bridge. Mitigation: Docker,
  headless, from phase 3; phase 1 does not need it.
- **Simulation is not reality:** hand-tuned values can be wrong. Mitigation: randomized runs, measured weights, a stand
  test before the floor, and later the FPVBuddy hover check for quads.
- **Training speed on a CPU:** unknown until measured; a walking policy may be too slow here. Mitigation: phase 3
  measures first; rented GPU time only if the owner asks.
- **Licences:** ArduPilot and Betaflight are GPL-3.0 and ardupilot_gazebo LGPL-3.0: run as separate programs, never
  copied into the repository. Upstream models (MuJoCo Menagerie, Printables) keep their own licences: drawn fresh as
  code CAD, never copied.
- **Two stacks in one repository:** more tooling to keep. Mitigation: one schema at the bridge, tested across it.
- **Scope:** "NERV directly controlling most bots" is large. The phases gate it; each needs the previous one working.
- **Waiting on blueprints:F-006:** phase 1 starts only when parts can be written as code.

### First records and steps, per repository

Proposed only. Nothing is created and no order changes before the owner decides. The 👺 steps are **planned in this
text only**: the repository does not exist. Every step fits in 1 to 2 days; hours estimated 2026-12-10.

| Repository | Record (proposed) | Step | Agent h | Owner h |
|---|---|---|---|---|
| 👺 J. F. Sebastian Army (planned) | F-001 Repository and stack | T01 🧑 Owner: yes to create `voidbrain/jf-sebastian-army` once blueprints:F-006-T01 has landed | 0 | 0.25 |
| | | T02 Harness, Node 24 TypeScript, CI; Python in `sim/` with uv, Ruff and pytest in CI; README with 👺 | 2 | 0 |
| | | T03 The bridge: a Python worker per run, JSON lines over stdio, one schema checked on both sides; a test across the join | 1.5 | 0 |
| | F-002 Generator to MJCF | T01 Intermediate model from `sim_inputs`: bodies, joints, actuators, sensors; tests with an invented blueprint | 2 | 0 |
| | | T02 MJCF writer; the model loads and steps in MuJoCo; masses and inertias match the blueprint | 2 | 0 |
| | | T03 The balancer's tuned values (motor torque, tyre friction, IMU noise) in one reviewed file | 1 | 0.25 |
| | F-003 Scenarios and pass checks | T01 Worlds as code: floor, 10° ramp, obstacle course; friction, slope and light as parameters | 1.5 | 0 |
| | | T02 Scripted controller: balance, then follow waypoints | 2 | 0 |
| | | T03 Runner: 20 randomized runs, the zero-gain check, a JSON report with hashes, one video | 2 | 0 |
| | | T04 🧑 Owner: watch the video and the report; accept phase 1 | 0 | 0.5 |
| | F-004 MCP server | T01 `list_bots`, `list_scenarios`, `run_scenario` (simulation only, never a real bot), `run_report` | 2 | 0 |
| 🏗️ Blueprints | blueprints:F-006 (exists) | new step: mass properties per printed part (volume, centre of mass, inertia, density by material) | 1.5 | 0 |
| | (new record) Inputs for simulation | BOM rows carry mass, a role and a mount position | 1.5 | 0 |
| | | `sim_inputs(id, version)` read tool over MCP | 1.5 | 0 |
| | | "balancer v1" blueprint: chassis and wheel as code CAD, its BOM | 2 | 0.5 |
| 𖣂 NERV | (new step, MCP connections) | Register 👺's MCP server and tools in the planner; a test with a fake server | 1.5 | 0 |
| 🤖 Gauntlet | (new step) | Italian and English cases: "fai fare il percorso al robot in simulazione" picks `run_scenario`; a real-bot request without approval is refused | 1 | 0 |
| 🚁 FPVBuddy | — | Nothing in phase 1; the hover-throttle check comes in phase 3 (about 2 h) | 0 | 0 |
| 🚦 Coordinator | (new step) | Add the repository to `.solution.json`, SOLUTION and DOMAINS | 1 | 0 |
| **Total** | | | **26** | **1.5** |

Per repository: 👺 16 h agent and 1 h owner; 🏗️ Blueprints 6.5 h agent and 0.5 h owner; 𖣂 NERV 1.5 h; 🤖 Gauntlet 1 h;
🚦 Coordinator 1 h; 🚁 FPVBuddy 0 h.

Later, not in the first records: phase 2 (the balancer built, the ESP32 agent with fence and stop, NERV's approval
card for a real run, a link-loss stop: about 10 h agent), phase 3 (Gazebo and ArduPilot in Docker, the SDF writer,
the wing and a quad stand-in, training on the Mac, the robot duck: about 25 h agent). Full airflow simulation stays
saved as an idea.

### Owner decisions (F-027-T03)

- 🧑 J0. Create 👺 J. F. Sebastian Army as `voidbrain/jf-sebastian-army` (public, MIT) once blueprints:F-006-T01 has
  landed, starting with phase 1? Recommended: yes.
- 🧑 J1. Phase 1's bot is the two-wheel self-balancing robot, in simulation only (nothing bought), with a new
  "balancer v1" blueprint? Recommended: yes.
- 🧑 J2. Air and water run in a Docker container (Gazebo Harmonic and ArduPilot on Ubuntu), headless, from phase 3;
  ground and training stay native on the Mac? Recommended: yes.
- 🧑 J3. No Betaflight SITL: a quad is simulated with ArduCopter as a stand-in, and NERV never flies a Betaflight quad
  by itself? Recommended: yes.
- 🧑 J4. The four gates as in the table of question 5: one approval per run, a fence on the bot, a radio stop that
  wins plus a stop on a silent link, and a run only with a matching simulation report? Recommended: yes.
- 🧑 J5. Before phase 3, free about 15 GiB on the Mac (47 GiB free today) or name an external disk? Recommended: decide
  when phase 2 ends.
- 🧑 J6. The repository has two parts, Node 24 TypeScript for the MCP server and gates and Python for simulation,
  joined by one tested bridge? Recommended: yes.

**Answered 2026-12-10, owner in chat: "j questions ok"**: J0 to J6 as recommended. J0: the repository is created
once blueprints:F-006-T01 has landed. J5: the disk is decided when phase 2 ends. On J3 the owner added: "i use
Betaflight so it would be nice but i know ardupilot is better for autonomous missions. already planning the wing with
ardupilot for a non nerv phase tho". So the quads the owner flies stay Betaflight and outside NERV's control; the wing
flies ArduPilot in its own stage outside NERV first ([solar-patrol-wing.md](solar-patrol-wing.md)), which phase 3's
air world can later reuse. A Betaflight simulation is reconsidered only if a maintained one appears for a current
simulator; no step waits on it.

## Owner answers, third round (2026-12-13, [#360](https://github.com/voidbrain/coordinator/pull/360)): Field, house, real-world control

Owner 2026-12-13 in chat: "JF Sebastian army will be about simulating house / terrain / sub / air drones and controlling them in real world, so i think this is jf sebastian field" · "house. just simple obstacles for now." · "llm as capt and world model for imagination. just for sim or rw too?" · "lets' say a rover or a air wing, with cam, fc, eventaully rpi zero 2w or some. step 1 i build and manually build them; step 2 i add some auto pilot function, ardupilot for instance, with a ground station, ai vision not needed; step 3 ai controlled. on board? or remotely controlled? wifi? radio? 4g? would be controlled by nerv, or speak with nerv? using a totally different sw or a nerv custom?"

Settled:
- **The name stays 👺 J. F. Sebastian Army.** Owner 2026-12-13: "project is just 👺 J. F. Sebastian Army. field was just to say scope, domain": its field is simulating the house, terrain, underwater and air bots and controlling them in the real world.
- **A fourth world, the house:** simple obstacles first (walls, a box, a doorway, a step), written as code like the other scenarios.

Proposed (main session, 2026-12-13), for the owner to confirm:
- **Roles.** The LLM is the captain: it turns an order into tasks, picks a bot, reads reports and re-plans; it is never in the control loop. A world model is imagination: it predicts outcomes so plans and policies can be tried fast. In the first phases both run in simulation only; in the real world the captain runs on the ground (the Mac, through 𖣂 NERV) and sends mission-level orders; a world model on a real bot waits until simulation has shown it helps (phase 3 or later). Owner 2026-12-13: "can be more powerful anyway. should have a google coral tpu acceleretar too": the bot's companion computer may be stronger than a Pi Zero 2 W and carry a Google Coral Edge TPU (USB or M.2). The Coral runs small quantized vision models (TensorFlow Lite, int8: detection and tracking, a few tens of frames a second) beside the camera; it runs no LLM and no world model, which stay on the ground. On a Pi Zero 2 W the Coral sits behind USB 2.0, which slows it; a Pi 5 with the M.2 Coral is the better pair. To check before buying: the Coral's software (the Edge TPU runtime and PyCoral) on a current Raspberry Pi OS and Python.
- **The owner's three steps, per bot (a rover or the wing, with camera and flight controller):** step 1 built and flown or driven by hand; step 2 ArduPilot (Rover or Plane) with a ground station (QGroundControl or Mission Planner) for missions, no AI vision; step 3 AI control, as below. These match the Army's phases: step 3 needs a passing simulation (gate 4) and the other three gates.
- **On board or remote: both, by layer.** On board, always: the flight controller (ArduPilot) keeps the bot stable and safe on its own (failsafes, geofence, return home when a link is lost). On board, optional: a companion computer (a Pi Zero 2 W is enough for routing MAVLink, streaming the camera and a small agent that accepts only mission commands and checks the gates; for on-board vision, a Pi 5 with a Coral Edge TPU (owner 2026-12-13), or a Jetson if the models outgrow the Coral). Remote: the captain and any heavy vision, on the Mac.
- **Links: two, always.** A radio for the human (ExpressLRS or the stock RC link), which wins over everything (gate 3); a data link for MAVLink and the camera: Wi-Fi at home and short range, 4G outside for range (latency is fine for mission orders, not for steering by hand). A telemetry radio (SiK or ELRS MAVLink) is the data link's fallback. The wing flies under the EASA Open category whatever the link: in sight, with a pilot who can take over; 4G adds range for data, not permission to fly beyond sight.
- **Controlled by NERV, or speaking with NERV: speaking.** 𖣂 NERV never drives a bot and is not a ground station. Steps 1 and 2 use the standard tools (ArduPilot and a ground station), no custom software. In step 3 👺 J. F. Sebastian Army speaks MAVLink to the bot (pymavlink or MAVSDK) and offers MCP tools; 𖣂 NERV talks to it as the captain's office: orders in chat, plans, approval cards and reports. No NERV-specific firmware.

## Owner decision, 2026-12-14: worlds as code, OpenBando sites

Owner 2026-12-14 in chat (`coordinator:F-027-T03`): "Worlds as code ok" and "ok sebastian, with openbando sites". The evaluation's choices are confirmed: the simulators of question 1 (MuJoCo for the ground, Gazebo Harmonic with ArduPilot SITL for air and water), the generator of question 2 (MJCF and SDF from one intermediate model fed by 🏗️ Blueprints) and the worlds of question 3 written as code with parameters.

One improvement, for real places: they come from 🏚️ OpenBando's 3D site models, the bando model or a point cloud rebuilt from flight video (openbando:F-053), imported as simulator worlds (a MuJoCo mesh, a Gazebo model), instead of heightmaps from photos or elevation data. OpenBando exports a site as a mesh with its scale, origin and axes: openbando:F-064 ([openbando#327](https://github.com/voidbrain/openbando/pull/327)), created in its own repository. The import into a world is 👺's, once its repository exists (J0). This answers the [owner note of 2026-12-13](#owner-note-2026-12-13-openbando-as-a-source) for the place models; replaying a flight log against the simulated drone stays open.

The other ideas (the small robots, the solar wing, the water drone) are still the owner's to decide in `coordinator:F-027-T03`.

## Started, 2026-12-30

Owner 2026-12-30 in chat: "create jf", asked with its place right after the rules and roles work, and "got a pic? would
not start with wrong one". The repository [voidbrain/jf-sebastian-army](https://github.com/voidbrain/jf-sebastian-army)
exists (public, MIT). J0's condition, blueprints:F-006-T01, had been met before, and no step had carried it out.

- **The first robot has legs.** The evaluation called Printables #1533590 the simplest form, "a body, two wheel joints,
  an IMU". An [article on that design](https://www.hackster.io/news/build-your-own-arduino-powered-self-balancing-robot-9701119f0c20)
  describes legs with two joints each, driven by servos. Shown a plain two-wheeler (A) and one with legs (B), the owner
  chose: "b. skip a". So the model has six driven joints (hip, knee and wheel on each side), and phase 1 adds standing
  up, crouching and keeping level over a bump to the three scenarios above.
- **Its files are not copied:** the model's page names no licence. 🏗️ Blueprints draws our own.
- **The camera pilot belongs here,** owner: "the drone / wing camera pilot like tainyai fits too". A drone or the wing
  that flies from its own video is trained in simulation first, in phase 3 ([what was read about it](solar-patrol-wing.md)).

Joined the solution the same day ([F-070](../work/records/F-070.md)); its own backlog holds the work from here on.
