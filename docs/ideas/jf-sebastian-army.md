# J. F. Sebastian Army: simulation and control for the bots

Owner, 2026-12-10, in chat (codename theirs): "so this is related to digital twin. terrain / ambient simulation for
ground projects too? to test and fix, maybe train (pick this, do the complete the route, go up the stairs)
underwater.. this probably will be the foundation of a new level, directly controlling (most planned) bots and.
Codename J. F. Sebastian Army". An idea, not evaluated; nothing moves in the queue. No icon yet: the owner picks one.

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
