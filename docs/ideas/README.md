# Project ideas

Notes on things the owner would like to build. An idea is not work yet: it becomes work only after an evaluation
(feasibility, effort, price, buy or build, the best way, a bill of materials) and the owner's decision, and then
in the repository that would own it. Evaluations were tracked in [F-027](../archive/backlog-2026.md#f-027) (closed 2026-12-14).

Owner, 2026-12-02: the solar patrol wing is split into (a) a manual and autonomous flying wing first and (b) solar maybe later; the small robots into (d) the robot duck and (e) the self-balancing wheeled-leg robot; the water drone is underwater, like the CPS drone 5.

| Idea | Added | State |
|---|---|---|
| [Underwater drone, like the CPS drone 5 (ROV)](water-drone.md) | 2026-11-29 | Evaluated 2026-12-02 (F-027-T01); owner 2026-12-02: underwater. Owner 2026-12-14 (F-027-T03): keep as an idea; if built, underwater, probably the CPS 5 design or a fork of it |
| [a. Manual and autonomous flying wing](solar-patrol-wing.md) | 2026-11-29 | Split 2026-12-02 from the solar patrol wing: the first build (printed Gremlin 640 mm or similar, manual and autonomous, no solar) |
| [b. Solar for the flying wing (maybe later)](solar-patrol-wing.md#4-power-solar--propulsion-system-3s-architecture) | 2026-11-29 | Split 2026-12-02: later, after (a) flies. Owner 2026-12-14 (F-027-T03): keep as an idea; the Gremlin 640 being built (blueprints:F-009) is Stage 1, revisit solar after it flies |
| [d. Robot duck (XGO / microduck)](camera-robots.md) | 2026-11-30 | Split 2026-12-02 from the small robots. Owner 2026-12-14 (F-027-T03): keep as an idea, a future 👺 J. F. Sebastian Army simulator project; a separate idea from the camera robot |
| [e. Self-balancing wheeled-leg robot](camera-robots.md) | 2026-11-30 | Split 2026-12-02 from the small robots; the Beni camera robot, the Diablo and the Arduino self-balancing robot are its references. 2026-12-29: Navbot-EN01 added, an open one in the Beni family. Owner 2026-12-14 (F-027-T03): keep the camera robot as an idea, Beni bought or an equivalent (possibly a DIY wheeled-leg like the Diablo); the self-balancing robot stays the cheap build |
| [🏗️ Blueprints: designs, builds and ideas in one place](blueprints.md) | 2026-12-03 | Evaluated 2026-12-10 (F-027-T05): create it, small first; owner 2026-12-10 "blueprints all yes" (F-027-T03): created as voidbrain/Blueprints and voidbrain/blueprints-data (private) |
| [👺 J. F. Sebastian Army: simulation and control for the bots](jf-sebastian-army.md) | 2026-12-10 | Owner 2026-12-10: a new standalone project in three phases, after blueprints:F-006; answers recorded. Evaluated 2026-12-10 (F-027-T06): MuJoCo native, Gazebo and ArduPilot in Docker from phase 3; phase 1 the self-balancing robot in simulation; awaiting decisions J0 to J6 (F-027-T03); answered 2026-12-10. 2026-12-13: a house world added, real-world control proposed (Coral Edge TPU on board for vision). 2026-12-14: owner "Worlds as code ok", "ok sebastian, with openbando sites": simulators, generator and worlds as code confirmed; real places from 🏚️ OpenBando site models (openbando:F-064) |
| [Mosaico: FPV compass and NERV companion](mosaico.md) | 2026-12-15 | Owner ordered the device 2026-12-15; F-056: the owner chooses the firmware's home and the first use (F-056-T01), then a spike on the device (F-056-T02). Recommendation: depend on esp-claw upstream, no fork at first |
| [HaloOS on the DJI Goggles 2: live video out, and our own receiver and goggles tap](halo-goggles-video.md) | 2026-12-20 | Idea and research spike awaiting the owner's decision, not adopted. Of the three apps the owner looked at, CosmoStreamer (Pi) and SquirrelCast (Android) are receivers that pull the G2's native DJI-Fly USB stream; only HaloOS is goggles-side, a closed, unlicensed mod on top of stock DJI firmware (gets root, "Restore Stock UI"), like fpv.wtf's wtfos. Never copied/decompiled/shipped; clean-room split if we ever ship, open-source libs Halo uses are usable directly; ask the developer for source or an interface. A spike (observe the WebUSB installer, 🧑 owner installs, read-only ADB recon) to build our own receiver first (DJI-Fly USB client for the G2, on voc-poc) then our own tap; tools: Ghidra, Wireshark, adb, binwalk, a Linux box/Pi. Base-station-first architecture decision for 👺 J. F. Sebastian Army (planning/vision on the ground, reflexes on-board; on-board uses the bot's own OpenIPC/MAVLink camera, not the goggles). Video also for 🚁 FPVBuddy and 🏚️ OpenBando (replay, openbando:F-053). [#456](https://github.com/voidbrain/coordinator/pull/456) corrects [#455](https://github.com/voidbrain/coordinator/pull/455) |
| [DJI ROMO robot vacuum commanded by NERV](dji-romo.md) | 2026-12-24 | Idea, lowest priority (owner 2026-12-24). First: does the DJI app offer Matter for this model? |

## Evaluated tools

Outside tools the owner asked about, with the verdict and its reason, so a tool already turned down is not proposed again. A trial lives in the repository that runs it.

| Tool | Evaluated | State and reason |
|---|---|---|
| [XERJ](https://github.com/xerj-org/xerj) (local BM25, vector, hybrid and facts search; MCP server) | 2026-12-14 | On trial: owner 2026-12-14 "trial xerj". 𖣂 NERV:F-219 measures it against SQLite FTS5 in Italian and English (🤖 Gauntlet:F-079 supplies the search-memory pack); adoption, if any, gets its own records and an owner decision. |
| [OpenCLI](https://github.com/jackwener/OpenCLI) (browser automation over the logged-in Chrome) | 2026-12-14 | Not adopted. Overlaps Claude in Chrome; it gives agents the owner's logged-in sessions, a prompt-injection risk; its adapters are mostly for Chinese sites. If ever needed: a separate Chrome profile with no logins. |
| [mcpfs](https://github.com/openai/mcpfs) (MCP servers as a read-only FUSE or virtio-fs filesystem) | 2026-12-14 | Not adopted. Linux only, and its README says "developer demo, not production ready". Watch it for NERV's Linux EVA sandbox VMs. |
