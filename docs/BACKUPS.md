# Backups and redundancy inventory

Answers *"where are backups and do we need redundancy?"* across the voidbrain solution (`🚦 coordinator:F-021-T01`, reviewed 2026-12-02). No new procedure is added here; each gap links to the owning repository's backlog record.

## Short answer: do we need redundancy?

- **Code, docs and backlogs (Git):** **Already redundant** — every repository lives on GitHub (`voidbrain/*`) plus local clones on the Mac and home bases.
- **Rebuildable caches:** **No backup needed** — the coordinator live index (`~/.coordinator-index`), Hobo's routing leg cache, and Gauntlet's local evidence/pack caches can be rebuilt cleanly from Git or rerun.
- **Durable runtime stores (where data loss would actually hurt today):**
  1. **🪴 Grover hub SQLite on Calvary (Raspberry Pi SD card)** is the **highest-risk single point of failure today**: an on-demand `VACUUM INTO` command exists, but there is **no schedule, no off-host copy, and no restore drill** (`🪴 Grover:F-026`). A dead SD card loses all grow history.
  2. **𖣂 NERV SQLite (`~/.nerv`)** already has the code for nightly integrity-checked snapshots (`src/snapshots.ts`), encrypted off-host copies (`src/offhost.ts`) and copies over the Kaji line (`PR #401`), plus an automated drill (`test/restore-drill.test.ts`), **but off-host copies and the first real owner restore drill are not yet run on NERV-01** (`𖣂 nerv:F-062-T07`), backup age is not yet surfaced (`𖣂 nerv:F-136`), and table retention / `nerv forget` backup lag is open (`𖣂 nerv:F-137`).
  3. **🚁 FPVBuddy data** is still an offline browser PWA today; server-side nightly snapshots, off-host copy/standby and restore drill are planned before NERV's FPV data migrates (`🚁 FPVBuddy:F-016`, gating `F-017`).
  4. **🗺️ Hobo local server SQLite & place images (`server/data/`)** had no backup record until now; scheduled snapshots, off-host copy and restore drill are recorded in `🗺️ hobo:F-019`.
  5. **Do we need live multi-host database replication (HA redundancy) beyond encrypted off-host snapshots?** Only for **𖣂 NERV** when running a standby base (NERV-02 over the tailnet, `𖣂 nerv:F-016` / `F-062-T06` Kaji backup line). For **🪴 Grover**, **🚁 FPVBuddy** and **🗺️ Hobo**, **scheduled daily snapshots copied off-host (for example to the Mac or NERV-01 over Tailscale) with a verified restore drill** are sufficient and much simpler than live DB replication.

## Durable data stores

| Store & holder | What is kept | Backup today (cited file @ commit) | Off-host copy | Last restore drill | Owning record(s) |
|---|---|---|---|---|---|
| **𖣂 NERV SQLite** (`~/.nerv` on NERV-01) | Reminders, memory, inbox, sortie ledger, enrollment, grants, recipes, lists, FPV data (until migrated) | Nightly verified SQLite snapshots implemented ([src/snapshots.ts](https://github.com/voidbrain/nerv/blob/8e681c25/src/snapshots.ts), 7 kept); age warning not yet built | Implemented ([src/offhost.ts](https://github.com/voidbrain/nerv/blob/8e681c25/src/offhost.ts), Kaji `/kaji/backup` PR #401), **not yet configured on NERV-01** | **Never** on a live base (unit test only: [test/restore-drill.test.ts](https://github.com/voidbrain/nerv/blob/8e681c25/test/restore-drill.test.ts)) | `𖣂 nerv:F-062` (`F-062-T07` owner setup & drill), `𖣂 nerv:F-136` (age & recurring drill), `𖣂 nerv:F-137` (per-table retention & `nerv forget` lag) |
| **🪴 Grover hub SQLite** (Calvary / NERV-03 Pi SD card) | Grow rooms, pots, plants, harvest/ended history, sensor readings, feed/dose logs, schedules, alerts | On-demand `VACUUM INTO` command only ([apps/hub/src/backup.ts](https://github.com/voidbrain/Grover/blob/c7555eb/apps/hub/src/backup.ts)); **no schedule** | **None** (lives only on Pi SD card) | **Never** outside unit tests | `🪴 Grover:F-026` (`F-026-T01..T05`: schedule, restore test, off-host copy & Pi drill) |
| **🚁 FPVBuddy data** (browser IndexedDB today; server store planned) | Batteries, charge/IR logs, fleet, spares, crashes, builds | Offline PWA local storage today; server store & backup not yet deployed ([docs/work/records/F-016.md](https://github.com/voidbrain/FPVBuddy/blob/e8cfcdb/docs/work/records/F-016.md)) | **None** yet | **Never** | `🚁 FPVBuddy:F-016` (`F-016-T01..T04`: server snapshots, off-host/standby copy & drill before `F-017` import) |
| **🗺️ Hobo local server** (`server/data/` SQLite + place images) | Places, trips, settings, locally stored stripped place images | **None** ([server/store.ts](https://github.com/voidbrain/hobo/blob/e9e9410/server/store.ts), [server/images.ts](https://github.com/voidbrain/hobo/blob/e9e9410/server/images.ts)) | **None** | **Never** | `🗺️ hobo:F-019` (`F-019-T01..T03`: SQLite + images backup command, off-host schedule & owner drill) |
| **🏚️ OpenBando browser data** (client-side only) | Local bando scenes, flight replays, settings | Manual JSON export/import in browser ([src/app/core/backup.ts](https://github.com/voidbrain/openbando/blob/e6064d6/src/app/core/backup.ts)); no server store | Owner-saved export files only | Manual import | No server store; export/import owned by OpenBando client |
| **Git repositories** (all 9 repos) | Source code, docs, backlog records/tasks, Gauntlet packs and reviewed run ledgers | Git history pushed to GitHub `voidbrain/*` + local clones on Mac/bases | **Yes** (GitHub remote + local clones) | Verified continuously by fresh clones / CI | `🚦 coordinator:F-022` (GitHub security settings baseline) |

## Rebuildable caches (no backup required)

| Cache & holder | Location / source | How it is rebuilt | Notes |
|---|---|---|---|
| **🚦 Coordinator live index SQLite** | `~/.coordinator-index` ([src/live-index.mjs](https://github.com/voidbrain/coordinator/blob/ca9862b/src/live-index.mjs)) | Rebuilt from Git checkouts via `tools/backlog-index.mjs` (`pollOnce`) | Read-only cache; never authoritative. (Only the optional GitHub token used for PR checks is a credential, tracked in `🚦 coordinator:F-021-T02`.) |
| **🗺️ Hobo routing leg cache** | SQLite table in Hobo server ([server/ors-provider.ts](https://github.com/voidbrain/hobo/blob/e9e9410/server/ors-provider.ts)) | Re-fetched from OpenRouteService / OSRM on demand (30-day TTL) | Safe to drop; excluded from critical data loss |
| **🤖 Gauntlet local run caches & raw image/mesh outputs** | Local evidence cache dir & `~/gauntlet-*-runs` | Rebuilt by rerunning packs; reviewed summary ledgers live in Git | Never committed to Git |
| **🧱 Bricks & 🦺 Project-harness** | No runtime store | Git + npm registry (`@voidbrain/bricks`) | Pure source/package repos |
