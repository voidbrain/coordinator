# 🏗️ Blueprints: designs, builds and ideas in one place

Owner, 2026-12-03 ("approve"): not urgent; an evaluation first, nothing moves in the queue.

## The idea

- A **blueprint** is a versioned design: BOM, 3D files, print profiles, notes, docs and PDFs, brainstorming and
  evaluations. Examples: AOS 5 v5.1, Pavo20 Pro, the flying wing.
- A **build** is a physical thing made from a blueprint, with its own flights, logs, repairs and spares: Smoke and
  Supernova are builds of AOS 5 v5.1.
- An **idea** (this folder) is a blueprint before its evaluation. On the owner's "build it", graduation creates the
  blueprint folder, moves the evaluation in, turns the BOM table into `bom.json` checked against the inventory that
  holds that kind of part, asks the owner for what is missing (in NERV's inbox), and proposes backlog records in the
  repositories that would own the work; the owner approves them before they exist.
- In chat: "print Smoke's left bottom foot" resolves Smoke (the build, in FPVBuddy) to AOS 5 v5.1 (the blueprint),
  the part, side and count, then the file and print profile, then an approval before the printer hand-off
  (nerv:F-121, fpvbuddy:F-010-T08).

## Shape proposed so far

- **One repository** (🏗️ Blueprints) for the code: the folder format, tools, pages and the 3D preview; **one private
  data store** with every blueprint, a folder each (`aos5-v5.1/`, `pavo20-pro/`, `flying-wing/`), holding
  `blueprint.json` and `bom.json` (data), Markdown notes (prose) and the files. Licensed 3D files and the owner's part
  lists never go in a public repository.
- A blueprint page: drop zones for files (3D, PDFs, photos); the BOM edited row by row (part, quantity, supplier,
  link, owned), or filled by dropping or pasting a spreadsheet; notes written in Markdown.
- 3D preview in the page for STL, 3MF and GLB (a shared bricks viewer component); STEP converted on upload.
- FPVBuddy owns builds and spares and points each build at its blueprint; it does not copy files. NERV joins them in
  chat over read tools (`blueprint_lookup`, `part_file`).

## Questions for the evaluation

1. Where the data store lives: a synced private folder, a private repository with large files outside Git history,
   or both; backups and history.
2. The folder format and versioning (v5.1 against v5.2, parts shared between versions).
3. Which inventory a BOM is checked against for non-drone parts.
4. What graduation generates, exactly, and in which repositories; how the owner approves it.
5. The effect on nerv:F-121 (printed parts per drone) and fpvbuddy:F-010 (spares), and whether F-121 moves here.
6. Upload, preview and STEP conversion: effort and libraries; the gate for overwriting or deleting files.

## Wiring, views and the digital twin (owner 2026-12-03)

Owner in a 𖣂 nerv session ("Blueprints only supplies the drawing. approve"):

- The **digital twin** of a drone is the build in 🚁 FPVBuddy (its parts, crashes and spares) together with the
  blueprint it points to. The blueprint never stores a build's state: a broken arm is a crash in 🚁 FPVBuddy that
  marks the arm damaged.
- The blueprint **supplies the drawing**: the wiring (parts, pads, wires), a top view with each part's position, and
  the 3D composed view. A build's view loads its blueprint's drawing and draws the build's state on it (a damaged
  part in red, a replaced part marked); the geometry lives once, shared by Smoke and Supernova.
- **Wiring import from a DIYFPV build** (the owner's AOS 5 v5.1 build, read 2026-12-03: 12 parts, 40 wires, pad to
  pad): placements, pads with labels and wires come from the build page's data. A part shown on both sides (the flight
  controller) is one physical part; a part missing from DIYFPV's catalogue (iFlight Xing2 motors) is placed as a
  generic part and the blueprint records the real model.
- **Stacked parts** stay exploded in the wiring view; the blueprint records the stack ("FC on the ESC") so the top
  and 3D views stack them.
- **Motor and arm names** follow Betaflight order (M1 rear right, M2 front right, M3 rear left, M4 front left); an arm
  is named by position and motor, so "left front arm" and "M4 arm" are the same part.
- The views are bricks surfaces (the board surface, bricks:F-021-T07, for wiring; a top view and the 3D viewer).
