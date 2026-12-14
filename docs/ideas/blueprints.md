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
7. Wiring, views and the digital twin (the section below).
8. Owner 2026-12-10: which parts come from 🗿 Clay (boards, notes, images, sketches on a blueprint page), so
   Blueprints does not build its own; Bricks first for UI parts.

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

---

## Evaluation (F-027-T05, 2026-12-10)

Owner 2026-12-10 in chat: "evaluate". Read for it, on each repository's `main` of 2026-12-10: 🚁 fpvbuddy:F-010
(spares, printed spares by side and colour), fpvbuddy:F-012-T05 (Butter, colour per drone), fpvbuddy:F-027 (a drone
names its blueprint; the drone view), fpvbuddy:F-028 (colour on the to-print list) and its backup plan
(`docs/decisions/data-backup.md`, F-016); 𖣂 nerv:F-121 (printed parts per drone model, print by chat, the part file
sent over the Kaji line by SHA-256) and nerv:F-175 (boards saved in repositories); 🧱 bricks 0.20.0 (no 3D or file
viewer; `bx-file-tree`, the board surface of bricks:F-021-T07 with boxes, notes, groups and arrows, no pads or
images; `bx-code-view` planned in bricks:F-006-T11); 🗿 Clay (`voidbrain/Clay`, public, MIT: on 2026-12-10 it holds
only its initial commit, no plan and no PR, so question 8 is answered from its description and is a proposal to its
plan). Every repository of the solution is public, so the owner's data cannot live in any of them.

Each answer ends with a recommendation; every owner decision is marked 🧑 and collected in
[Owner decisions](#owner-decisions-f-027-t03). Values marked *invented example* are not the owner's data.

### Worked example: AOS 5 v5.1 and its three builds

- **Blueprint** `aos5`, version `5.1`. Printed parts, from nerv:F-121's issue: 4 motor feet, a rear tail with mounts
  for the two O4 antennas, a GPS enclosure, a buzzer enclosure and 2 camera cage bands (one file, both sides). The GPS
  and buzzer enclosures are also on the Pavo20 Pro (nerv:F-121-T01: a part shared by two models). The owner's DIYFPV
  build (read 2026-12-03): 12 parts, 40 wires; the iFlight Xing2 motors are not in DIYFPV's catalogue.
- **Builds** (in 🚁 FPVBuddy, never in the blueprint): Smoke (orange), Supernova (golden), Butter (teal), each with
  `blueprint: { id: "aos5", version: "5.1" }` (fpvbuddy:F-027-T01) and its colour (fpvbuddy:F-012-T05).
- **"Print Smoke's left bottom foot"**: 𖣂 NERV asks 🚁 FPVBuddy for Smoke (blueprint `aos5@5.1`, colour orange), asks
  🏗️ Blueprints `part_file(aos5, 5.1, foot, …)` for the file, count, material and profile name, asks which foot when
  "left bottom" does not name one motor position, then slices and hands off after the owner's approval card, as
  nerv:F-121 does today.

The folder, *invented example* values except the part names above:

```text
blueprints-data/                      private repository: text only
  parts/                              one library for every blueprint
    aos5-foot/part.json               { "id": "aos5-foot", "kind": "printed", "revisions": [{ "rev": 1, "file": "sha256:…", "material": "TPU" }] }
    gps-mount/part.json               shared by aos5 and pavo20-pro
  blueprints/aos5/
    blueprint.json                    { "id": "aos5", "name": "AOS 5", "versions": ["5.1"] }
    v5.1/
      version.json                    { "version": "5.1", "frozen": true, "positions": ["m1", "m2", "m3", "m4"] }
      bom.json                        [{ "part": "aos5-foot@1", "qty": 4, "positions": ["m1", "m2", "m3", "m4"] },
                                       { "model": "iFlight Xing2 (invented example row)", "kind": "bought", "qty": 4 }]
      wiring.json                     parts, pads with labels, wires pad to pad (imported from DIYFPV)
      layout.json                     top-view position per part; stacks, for example ["esc", "fc"] bottom to top
      notes/evaluation.md             prose
files/                                outside Git: <sha256>.<ext> (STL, 3MF, STEP, GLB, PDF, photos)
```

### 1. The data store

| Option | History | Large files | Agents write | Risk |
|---|---|---|---|---|
| Synced private folder only | Only the sync service's own versions | Fine | Two writers can conflict; no review | No diff, no PR, no history of the BOM |
| Private repository, large files in Git LFS | Full | Through LFS, under GitHub's LFS storage and bandwidth quotas | Worktrees and PRs, as everywhere else | Quota and a second tool for every clone |
| **Both: private repository for text, files outside Git named by content** | Full for JSON and Markdown; a file never changes, so history is the JSON's | A folder on the Mac, `files/<sha256>.<ext>` | PRs for text; files through a write tool | One more folder to back up |

**Recommendation: both, split by kind.** `blueprint.json`, `bom.json`, `wiring.json`, `layout.json` and the notes go in
a private GitHub repository (small, diffable, reviewed like every other backlog change). Files go in a folder on the
Mac named by their SHA-256, never in Git: the same naming nerv:F-121-T04 already uses for its print cache, so a part
file can be sent to NERV-02 by hash without a second scheme. Backup follows FPVBuddy's plan (F-016): a nightly copy
of the files folder to the off-host folders the owner lists, checked against the hashes, with a restore drill. Never
a Git checkout inside a synced folder (two syncs of `.git` corrupt it); the files folder may be the synced one,
since its files never change. 🧑 Q1a: create a private repository for the blueprint text (recommended: yes).
🧑 Q1b: which off-host folder holds the nightly file copy (recommended: the one chosen for FPVBuddy in
fpvbuddy:F-016-T02).

### 2. Folder format and versions

**Recommendation:** one folder per blueprint, one subfolder per version, and one `parts/` library for every blueprint.
A BOM row names a printed part by `id@revision`; a bought part by its model. A version is frozen once a build in
🚁 FPVBuddy points at it (notes may still change): a changed tail makes `v5.2`, whose BOM names `aos5-tail@2` and keeps
`aos5-foot@1`, so parts shared between versions, and between blueprints (the GPS mount on the AOS 5 and the Pavo20
Pro), are stored once. Smoke, Supernova and Butter keep pointing at `5.1`. Version ids are the designer's (`5.1`),
not invented semantic versions. 🧑 Q2: a version is frozen once a drone is built from it, and a change makes a new
version that reuses the unchanged parts (recommended: yes).

### 3. Inventory for non-drone parts

There is no general inventory in the solution: 🚁 FPVBuddy's spares (fpvbuddy:F-010-T06 to T08) already hold drone
parts, frame plates, hardware with a size, connectors, consumables, accessories and printed parts by side and colour;
𖣂 NERV has lists (nerv:F-082) but no counts. **Recommendation:** a BOM row is checked against 🚁 FPVBuddy's spares
(`list_spares` over MCP) when the part is an FPV or RC part, which covers the AOS 5 and the flying wing. For the
other parts (servos and a single-board computer for the robot duck, thrusters and housings for the ROV) the row
carries an `owned` count the owner sets, and nothing else: no new inventory until a non-drone idea becomes work and a
second build needs counts. What is missing goes to the owner as one 𖣂 NERV inbox item, and to NERV's shopping list
only on the owner's approval. 🧑 Q3: no new inventory for now; FPVBuddy for drone parts, an "owned" number per row
for the rest (recommended: yes).

### 4. Graduation ("build it")

On the owner's "build it" for an idea (decided in F-027-T03), graduation generates, in the private data store only:
the blueprint folder, `version.json` (not frozen), `bom.json` from the idea's BOM table, and the evaluation moved
into `notes/evaluation.md`; this repository's `docs/ideas/<idea>.md` keeps a line "graduated to 🏗️ Blueprints
`<id>`" (the evaluation is public already, so moving it reveals nothing). It then checks the BOM (question 3) and
sends one inbox item with what is missing. Records are **proposed, never written**: one card on 𖣂 NERV's Proposal
surface (bricks:F-021-T04, the path nerv:F-175-T02 plans) lists, per repository, the records and steps the build
needs (a build record in 🚁 FPVBuddy for a drone, print steps in 𖣂 NERV, drawing work in 🏗️ Blueprints; a new
repository only with the owner's yes). The owner accepts or removes each; only accepted ones open a PR in their
repository. **Recommendation:** build it after the first blueprint exists by hand (AOS 5 v5.1 has no idea to graduate
from); the flying wing would be its first real use. 🧑 Q4: graduation proposes, you accept each record on a card,
and it comes after the first blueprint (recommended: yes).

### 5. Effect on nerv:F-121 and fpvbuddy:F-010

- **𖣂 nerv:F-121 does not move.** Printing (slicer, profile allowlist of nerv:F-087, Kaji transfer, Bambu hand-off,
  approval) stays in NERV, which owns the 3D-printing pack. What moves is the part data: which file, count, side and
  material belong to a part. Today it sits in NERV's store as printed parts on drone models with paths under
  `~/.nerv/prints` (nerv:F-121-T01); with Blueprints NERV asks `part_file` instead, and the drone model's printed parts
  retire with the rest of NERV's FPV data (nerv:F-101-T11), with no dead code left. nerv:F-121-T03 ("Owner: enter
  the parts and print one") changes: the owner enters the AOS 5 and Pavo20 Pro parts once, in the blueprint, and
  NERV's check keeps only "print one and confirm the hand-off".
- **🚁 fpvbuddy:F-010 stays.** Spares are what the owner has; a BOM is what a build needs. The printed spares of
  fpvbuddy:F-010-T08 (model, part, side, colour) gain the blueprint part id, so a to-print item resolves to a file,
  and the colour comes from the build (fpvbuddy:F-028). fpvbuddy:F-027 (a drone names its blueprint, the drone view)
  is already recorded and waits on Blueprints.
- 🧑 Q5: printing stays in NERV, the file to print comes from the blueprint, and you enter the AOS 5 parts there
  instead of in NERV (recommended: yes).

### 6. Upload, 3D preview and STEP conversion

| Need | Library | Licence | Maintained (2026-12-10) | Effort |
|---|---|---|---|---|
| STL, 3MF and GLB in one viewer | [three.js](https://github.com/mrdoob/three.js) with its STLLoader, 3MFLoader and GLTFLoader | MIT | Yes: r187, 2026-10-30; pushed 2026-12-10 | 🧱 Bricks `bx-model-viewer`, 3 h agent |
| GLB only | [model-viewer](https://github.com/google/model-viewer) | Apache-2.0 | Yes: pushed 2026-12-01 | Would need STL and 3MF converted first: not chosen |
| Whole viewer app | [Online3DViewer](https://github.com/kovacsv/Online3DViewer) (uses three.js) | MIT | Yes: pushed 2026-06-24 | Its own UI, not a Bricks part: not chosen |
| STEP in the browser | [occt-import-js](https://github.com/kovacsv/occt-import-js), [opencascade.js](https://github.com/donalffons/opencascade.js) | LGPL-2.1 | Last releases 2024-12-03 and 2020-09-27: not chosen | — |
| STEP to STL or GLB on upload | [build123d](https://github.com/build123d/build123d) on [OCP](https://github.com/CadQuery/OCP) (Apache-2.0) over [OCCT](https://github.com/Open-Cascade-SAS/OCCT) (LGPL-2.1), or the [FreeCAD](https://github.com/FreeCAD/FreeCAD) command line (LGPL-2.1) | as listed | Yes: all pushed 2026-12-10 | A Python converter process, 2 h agent |

**Recommendation:** a drop zone (🧱 Bricks `bx-file-drop`, 1.5 h) and the three.js viewer as a lazily loaded Bricks
entry point, so pages without 3D do not load it. STEP is kept as uploaded and converted to GLB for the preview by a
separate process, built only when the first STEP file arrives: the owner prints STL and 3MF today.

**The gate.** A file is never overwritten: a new upload is a new hash and a new part revision; the old one stays.
Removing a file from a blueprint only removes the reference. Deleting the bytes for good is a purge the owner
approves on a 𖣂 NERV card (Blue), listing what still refers to the file; an agent's upload goes through a write tool
gated as an action needing approval, as 🚁 FPVBuddy's writes are (fpvbuddy:F-012). On the page, replacing a part's
file shows the old and new previews side by side before it saves. 🧑 Q6a: files are never overwritten, and only you
delete one for good, on an approval card (recommended: yes). 🧑 Q6b: STEP conversion waits for the first STEP file
(recommended: yes).

### 7. Wiring, views and the digital twin

- **The blueprint supplies the drawing; the build keeps the state** (owner 2026-12-03). Blueprints offers a read tool
  `blueprint_drawing(id, version)` that returns `wiring.json` and `layout.json`; 🚁 FPVBuddy's drone view
  (fpvbuddy:F-027-T02) draws Smoke's crashes and replacements on it (a damaged arm in red, a replaced part marked).
  The geometry is stored once and shared by Smoke, Supernova and Butter.
- **DIYFPV import.** A one-off import per blueprint: placements, pads with labels and wires pad to pad from the
  owner's build page data, in Blueprints. The step first checks whether DIYFPV offers an export and what its terms
  allow; failing that, the owner saves the page and the import reads the saved file. A part missing from DIYFPV's
  catalogue (the Xing2 motors) is placed as a generic part and the BOM row records the real model. The imported data
  goes to the private store, not to Git.
- **Stacked parts** stay exploded in the wiring view; `layout.json` records the stack (ESC under FC), so the top view
  draws one footprint with the stack named.
- **Arm and motor names.** The blueprint stores positions as `m1` to `m4` in Betaflight order (M1 rear right, M2 front
  right, M3 rear left, M4 front left); 🚁 FPVBuddy resolves "left front arm", "M4 arm" and "braccio anteriore
  sinistro" to `m4` (fpvbuddy:F-027-T01). The word list stays in FPVBuddy until a second project needs the code
  (DOMAINS, "The blocks criterion").
- **The views need Bricks parts first.** The board surface has boxes, notes, groups and arrows but no pads on a box,
  no wire from pad to pad and no tone per item (red for damaged): a 🧱 Bricks step adds them (2.5 h). The 3D composed
  view needs a position and rotation for every part, which DIYFPV does not give. **Recommendation:** wiring and top
  view first; the 3D composed view later, only when the owner asks. 🧑 Q7: the wiring and a top view first, the
  assembled 3D view later (recommended: yes).

### 8. What comes from 🗿 Clay

🗿 Clay will draw mocks and boards with 🧱 Bricks parts, edited by the owner and by agents over MCP. **Recommendation:**
a blueprint page's free-form parts (brainstorming boards, notes, images and sketches) are one 🗿 Clay board per
blueprint, embedded in the page; Blueprints builds no board editor of its own. Blueprints keeps what has meaning
it checks: BOM, parts, files, wiring and layout. The wiring is data (pads and wires a check can read), drawn with the
🧱 Bricks component of question 7, which Clay can show but does not own. Two needs for Clay's plan: a blueprint's
board is saved in the blueprint's private folder (Clay's repository is public), and its images go to the files folder
by hash. Every UI part (drop zone, 3D viewer, pads and wires) is built in 🧱 Bricks first. Seen while reading, for the
owner: 𖣂 nerv:F-175 (boards in repositories, the agent editing by operations) and 🗿 Clay describe the same board
editor; one of them should own it. 🧑 Q8: notes, images and sketches on a blueprint page are a Clay board kept in
the blueprint's private folder (recommended: yes).

### Recommendation: create 🏗️ Blueprints, small first

**Create it** (🧑 Q0), with the icon 🏗️ and the name Blueprints: the owner said on 2026-12-05 this is the right
moment, fpvbuddy:F-027 already waits on it, and a third AOS 5 v5.1 (Butter) is being built. Start with the data and
the read tools, which make "print Smoke's left foot" and the drone view work; the page follows once its 🧱 Bricks
parts exist; graduation, STEP conversion and the 3D composed view come later. It stays not urgent: the owner places
it in the solution order. Code repository public (like every other), Node 24 TypeScript with an Angular page on
🧱 Bricks, an MCP server on the Mac like 🚁 FPVBuddy's; data repository private.

First records and steps, proposed only (nothing exists in another repository before the owner decides). Every step
fits in 1 to 2 days; hours estimated 2026-12-10; not a measurement.

| Repository | Record (proposed) | Step | Agent h | Owner h |
|---|---|---|---|---|
| 🏗️ Blueprints | F-001 Repository, data store and format | T01 🧑 Owner: create the public code repository and the private data repository, or let the agent create them | 0 | 0.25 |
| | | T02 Harness, Node 24 TypeScript, CI, README with the icon 🏗️ | 1.5 | 0 |
| | | T03 Schemas and a validator for blueprint, version, BOM, parts by revision and files by hash; tests with invented data | 2 | 0 |
| | | T04 AOS 5 v5.1 as the first blueprint: the owner gives the BOM and part files, the agent enters them | 1 | 1 |
| | F-002 Read tools over MCP | T01 `blueprint_lookup` and `part_file` (part, side, position, count, material, profile name) | 2 | 0 |
| | | T02 `bom_check` against 🚁 FPVBuddy's `list_spares`; one inbox item with what is missing | 1.5 | 0 |
| | F-003 The files folder | T01 Files by SHA-256, never overwritten; upload and unlink write tools gated by approval; purge only on an owner card | 2 | 0 |
| | | T02 Nightly copy to the off-host folders, checked by hash; restore drill | 1.5 | 0.5 |
| | F-004 The blueprint page | T01 BOM edited row by row or pasted from a spreadsheet; notes in Markdown | 2 | 0 |
| | | T02 Drop zone and 3D preview from 🧱 Bricks; old and new preview before a replace | 1.5 | 0.25 |
| | F-005 Wiring and top view | T01 `wiring.json` and `layout.json` (stacks, positions m1 to m4); DIYFPV import of the AOS 5 v5.1 build | 2.5 | 0.25 |
| | | T02 `blueprint_drawing` read tool and the wiring and top views on the page | 2 | 0.25 |
| 🧱 Bricks | (new record) | `bx-file-drop`: drop or pick files, keyboard and axe | 1.5 | 0 |
| | | `bx-model-viewer`: STL, 3MF and GLB with three.js, a lazily loaded entry point, orbit by pointer and keys | 3 | 0 |
| | | Board surface: pads on a box, wires pad to pad, a tone per item | 2.5 | 0 |
| 🚁 FPVBuddy | fpvbuddy:F-027 (exists) | new T03: printed spares name the blueprint part, so a to-print item resolves to a file | 1 | 0 |
| 𖣂 NERV | nerv:F-121 (exists) | new step: print by chat reads the part file through 🚁 FPVBuddy and Blueprints' `part_file`; a test across the join with fake servers; T03 reduced to "print one" | 2.5 | 0 |
| | (new step, MCP connections) | Register Blueprints' MCP server and its read tools in the planner | 1 | 0 |
| 🤖 Gauntlet | (new step) | Italian and English cases: a part of a named build ("stampa il piede sinistro di Smoke"), an ambiguous position | 1 | 0 |
| 🗿 Clay | (in its plan) | A board attached to a blueprint, saved in the blueprint's private folder | 1.5 | 0 |
| 🚦 Coordinator | (new step) | Add `blueprints` to `.solution.json`, its contracts to SOLUTION and its domain to DOMAINS | 1 | 0 |
| **Total** | | | **34.5** | **2.5** |

Already recorded and not in the total: fpvbuddy:F-027-T01 (1.5 h) and T02 (3 h), nerv:F-121-T03 (0.5 h owner).
Later, not in the first records: graduation (3 h agent), STEP conversion (2 h agent), the 3D composed view (not
estimated until the owner asks).

### Owner decisions (F-027-T03)

- ✅ Q0. Create 🏗️ Blueprints now, starting with the data and the read tools? Recommended: yes.
- ✅ Q1a. Keep the blueprint text (lists, wiring, notes) in a new private GitHub repository, and the big files (STL,
  3MF, STEP, PDFs, photos) in a folder on the Mac, outside Git? Recommended: yes.
- ✅ Q1b. Which backup folder gets a copy of the files every night? Recommended: the same one you choose for
  FPVBuddy (fpvbuddy:F-016-T02).
- ✅ Q2. Once a drone is built from a version, that version stays as it is, and a change makes a new version that
  reuses the parts that did not change? Recommended: yes.
- ✅ Q3. No new inventory for now: drone parts are checked against FPVBuddy's spares, and for other parts you note
  how many you own on the list itself? Recommended: yes.
- ✅ Q4. "Build it" on an idea proposes the records on a card, you accept each one, and this comes after the first
  blueprint? Recommended: yes.
- ✅ Q5. Printing stays in NERV, the file to print comes from the blueprint, and you enter the AOS 5 parts there
  instead of in NERV? Recommended: yes.
- ✅ Q6a. A file is never overwritten, and only you can delete one for good, on an approval card? Recommended: yes.
- ✅ Q6b. STEP conversion waits until you have a STEP file to use? Recommended: yes.
- ✅ Q7. The wiring and a top view first, the assembled 3D view only later? Recommended: yes.
- ✅ Q8. Notes, images and sketches on a blueprint page are a Clay board kept in the blueprint's private folder, so
  Blueprints draws no boards of its own? Recommended: yes.

**Answered 2026-12-10, owner in chat: "blueprints all yes"**: Q0 to Q8 as recommended (✅). They are now answered by building it: voidbrain/Blueprints and the private voidbrain/blueprints-data exist, and the plan runs in Blueprints' own backlog, from the format and data store (blueprints:F-001) to the first fixed-wing draft blueprint (blueprints:F-009). Marked 2026-12-14 (`coordinator:F-027-T03`).
