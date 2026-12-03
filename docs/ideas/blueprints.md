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
