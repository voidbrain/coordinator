# Backups and redundancy inventory

Answers *"where are backups and do we need redundancy?"* across the voidbrain solution (`🚦 coordinator:F-021-T01`, reviewed 2026-12-02; the off-host copies read again 2027-01-01). No new procedure is added here; each gap links to the owning repository's backlog record.

## Where the off-host copies go

**The home backup drive** (the owner's decision of 2027-01-01, for every NERV app that needs a backup; it replaces iCloud Drive, the answer of 2026-12-14). Each app has its own folder there, `<drive>/NERV-backups/<app>/`. A drive that is not connected is reported and nothing is created. The drive is at home: it covers a lost Mac or a dead SD card, not the loss of the home itself.

| App | When | State on 2027-01-01 |
|---|---|---|
| 🏗️ Blueprints | Nightly, 02:30 | Loaded, ran once: 72 files already there and checked, exit code 0 |
| 🗺️ Hobo | Nightly, 02:15 | Loaded and tested |
| 🚁 FPVBuddy | Nightly, from 03:30, by its service | The service file names the drive; it is in force after the service is loaded again (`fpvbuddy:F-016-T05`). Seven snapshots were copied by hand, one compared equal |
| 𖣂 NERV | After each nightly snapshot, encrypted | First copy made. Opening it is untested: only the owner has the key (`nerv:F-062-T07`) |
| 🪴 Grover | Daily, 04:00, encrypted on the Pi | Waits: the Pi needs the current version first (`grover:F-029-T03`), then the key pair and the load of the job (`grover:F-026-T06`) |

No copy on the drive has been restored yet.

## Short answer: do we need redundancy?

- **Code, docs and backlogs (Git):** **Already redundant** — every repository lives on GitHub (`voidbrain/*`) plus local clones on the Mac and home bases.
- **Rebuildable caches:** **No backup needed** — the coordinator live index (`~/.coordinator-index`), Hobo's routing leg cache, and Gauntlet's local evidence/pack caches can be rebuilt cleanly from Git or rerun.
- **Durable runtime stores (where data loss would actually hurt today):**
  1. **🪴 Grover hub SQLite on Calvary (Raspberry Pi SD card)** is the **highest-risk single point of failure today**: daily copies, the encrypted off-host copy and an automated restore test are on main, but the Pi has a version of November that makes **no daily backup, and no copy has left it** (`🪴 Grover:F-026`). A dead SD card loses all grow history.
  2. **𖣂 NERV SQLite (`~/.nerv`)** has nightly integrity-checked snapshots (`src/snapshots.ts`) and, since 2027-01-01, an encrypted copy of each on the home backup drive (`src/offhost.ts`), plus copies over the Kaji line (`PR #401`) and an automated drill (`test/restore-drill.test.ts`), **but the first real owner restore drill has not been run** (`𖣂 nerv:F-062-T07`), the age of a good backup is not shown everywhere yet (`𖣂 nerv:F-136`), and table retention / `nerv forget` backup lag is open (`𖣂 nerv:F-137`).
  3. **🚁 FPVBuddy data** is in the journal of its service on the Mac, with nightly checked snapshots there; the copy on the home backup drive is automatic once the service is loaded again, and the restore drill is open (`🚁 FPVBuddy:F-016`, gating `F-017`).
  4. **🗺️ Hobo local server SQLite & place images (`server/data/`)** have a nightly backup on the home backup drive since 2027-01-01; the owner's restore drill is open (`🗺️ hobo:F-019-T03`).
  5. **Do we need live multi-host database replication (HA redundancy) beyond encrypted off-host snapshots?** Only for **𖣂 NERV** when running a standby base (NERV-02 over the tailnet, `𖣂 nerv:F-016` / `F-062-T06` Kaji backup line). For **🪴 Grover**, **🚁 FPVBuddy** and **🗺️ Hobo**, **scheduled daily snapshots copied off-host (to the home backup drive) with a verified restore drill** are sufficient and much simpler than live DB replication.

## Durable data stores

| Store & holder | What is kept | Backup today (cited file @ commit) | Off-host copy | Last restore drill | Owning record(s) |
|---|---|---|---|---|---|
| **𖣂 NERV SQLite** (`~/.nerv` on NERV-01) | Reminders, memory, inbox, sortie ledger, enrollment, grants, recipes, lists, FPV data (until migrated) | Nightly verified SQLite snapshots implemented ([src/snapshots.ts](https://github.com/voidbrain/nerv/blob/8e681c25/src/snapshots.ts), 7 kept); age warning not yet built | Implemented ([src/offhost.ts](https://github.com/voidbrain/nerv/blob/8e681c25/src/offhost.ts), Kaji `/kaji/backup` PR #401), to the home backup drive, first copy 2027-01-01; opening it is untested, only the owner has the key | **Never** on a live base (unit test only: [test/restore-drill.test.ts](https://github.com/voidbrain/nerv/blob/8e681c25/test/restore-drill.test.ts)) | `𖣂 nerv:F-062` (`F-062-T07` owner setup & drill), `𖣂 nerv:F-136` (age & recurring drill), `𖣂 nerv:F-137` (per-table retention & `nerv forget` lag) |
| **🪴 Grover hub SQLite** (Calvary / NERV-03 Pi SD card) | Grow rooms, pots, plants, harvest/ended history, sensor readings, feed/dose logs, schedules, alerts | Daily copy, 7 kept, implemented ([apps/hub/src/backup-schedule.ts](https://github.com/voidbrain/Grover/blob/3b9318fb/apps/hub/src/backup-schedule.ts)); **not on the Pi yet**, which has a version of November | Implemented, encrypted on the Pi ([apps/hub/src/backup-pull.ts](https://github.com/voidbrain/Grover/blob/3b9318fb/apps/hub/src/backup-pull.ts)); **none yet**: waits for the Pi's update, the key pair and the load of the Mac's job | **Never** outside unit tests | `🪴 Grover:F-026` (`F-026-T06` owner setup, `F-026-T05` Pi drill), `🪴 Grover:F-029-T03` (the Pi's update) |
| **🚁 FPVBuddy data** (journal of its MCP service on the Mac) | Batteries, fleet, spares, crashes | Nightly checked snapshot, 7 kept ([tools/fpvbuddy-backup.ts](https://github.com/voidbrain/FPVBuddy/blob/9e769ec/tools/fpvbuddy-backup.ts)) | Home backup drive: seven snapshots copied by hand 2027-01-01, one compared equal; automatic after the service is loaded again | **Never** | `🚁 FPVBuddy:F-016` (`F-016-T05` load the service file, `F-016-T04` drill, before the `F-017` import) |
| **🗺️ Hobo local server** (`server/data/` SQLite + place images) | Places, trips, settings, locally stored stripped place images | Nightly, 02:15, loaded and tested 2027-01-01 ([server/schedule/hobo-backup.sh](https://github.com/voidbrain/hobo/blob/0d2d928/server/schedule/hobo-backup.sh)) | Home backup drive, in the same run | **Never** | `🗺️ hobo:F-019` (`F-019-T03` owner drill) |
| **🏗️ Blueprints files folder and data repository** (part files by SHA-256 on the Mac; records in the private `blueprints-data` repository) | Part files (STL, 3MF, STEP, GLB, PDFs, photos), never overwritten | Nightly copy checked by hash implemented ([F-003-T02](https://github.com/voidbrain/Blueprints/blob/6a297c6/docs/work/tasks/F-003-T02.json)); its launchd job is loaded, nightly at 02:30, and ran once 2027-01-01 | Home backup drive: 72 files there and checked 2027-01-01 | **Never** (owner drill F-003-T03) | `🏗️ blueprints:F-003`, `blueprints:B-003` (added 2026-12-21, cross-project audit) |
| **🏚️ OpenBando browser data** (client-side only) | Local bando scenes, flight replays, settings | Manual JSON export/import in browser ([src/app/core/backup.ts](https://github.com/voidbrain/openbando/blob/e6064d6/src/app/core/backup.ts)); no server store | Owner-saved export files only | Manual import | No server store; export/import owned by OpenBando client |
| **Git repositories** (all 9 repos) | Source code, docs, backlog records/tasks, Gauntlet packs and reviewed run ledgers | Git history pushed to GitHub `voidbrain/*` + local clones on Mac/bases | **Yes** (GitHub remote + local clones) | Verified continuously by fresh clones / CI | `🚦 coordinator:F-022` (GitHub security settings baseline) |

## Rebuildable caches (no backup required)

| Cache & holder | Location / source | How it is rebuilt | Notes |
|---|---|---|---|
| **🚦 Coordinator live index SQLite** | `~/.coordinator-index` ([src/live-index.mjs](https://github.com/voidbrain/coordinator/blob/ca9862b/src/live-index.mjs)) | Rebuilt from Git checkouts via `tools/backlog-index.mjs` (`pollOnce`) | Read-only cache; never authoritative. (Only the optional GitHub token used for PR checks is a credential, tracked in `🚦 coordinator:F-021-T02`.) |
| **🗺️ Hobo routing leg cache** | SQLite table in Hobo server ([server/ors-provider.ts](https://github.com/voidbrain/hobo/blob/e9e9410/server/ors-provider.ts)) | Re-fetched from OpenRouteService / OSRM on demand (30-day TTL) | Safe to drop; excluded from critical data loss |
| **🤖 Gauntlet local run caches & raw image/mesh outputs** | Local evidence cache dir & `~/gauntlet-*-runs` | Rebuilt by rerunning packs; reviewed summary ledgers live in Git | Never committed to Git |
| **🧱 Bricks & 🦺 Project-harness** | No runtime store | Git + npm registry (`@voidbrain/bricks`) | Pure source/package repos |
