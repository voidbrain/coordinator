# Cross-project audit, 2026-12-21

Fourth run of the [cross-project audit](../agents/cross-project-audit.md), the first that came due on its own (due 2026-12-20, reported overdue by `check:freshness`); recorded on `coordinator:F-039-T04`. Scoped report: the cross-repository backlog and the solution documentation. Run with the [gap review](2026-12-21-gap-review.md) of the same day.

## Baseline

Components read at `origin/main` after `git fetch` (2026-12-21 ~10:50 UTC), local working trees untouched. The live index snapshot (10:48 UTC) held the same commits, except 🏚️ openbando, where the index held `13ffa2f` and `main` moved to `e695a49` at 10:47 UTC (#338, one derived step closing: no finding changes).

| Component | Revision | Component | Revision |
|---|---|---|---|
| 🚦 coordinator | `1b69569` | 🏚️ openbando | `e695a49` |
| 𖣂 nerv | `da46e29` | 🗺️ hobo | `63a058e` |
| 🤖 gauntlet-protocol | `12ee5ca` | 🧱 bricks | `cef245a` |
| 🦺 project-harness | `bd7de00` | 🗿 clay | `ac5e959` |
| 🚁 fpvbuddy | `d58f91a` | 🏗️ blueprints | `6a297c6` |
| 🪴 grover | `31efd26` | 🧊 blocks | `6680f68` |

## Method

The gap review and `project_health` on a file copy of the live index cache (`cp`, with the index's clones linked read-only); each finding read at its step file with `git show origin/main:` and in the open PRs it points to (`gh pr list`). `.harness.json` (`version`, `audit`, `reviews`, `evaluations`) and `docs/audits/*.audit.json` per repository, counted by manifest `kind`. Workflows with `gh workflow list --all` and the last scheduled runs, failed runs read with `gh run view --log-failed`. Shared-package pins from each `package.json`. [BACKUPS](../BACKUPS.md) and [CREDENTIALS](../CREDENTIALS.md) row by row against the holders' `main`.

## Owner requests of 2026-12-21, added by hand

| Owner's words | Recorded | Now |
|---|---|---|
| "Every step claims AGENTS.md as its resource, can't be not reserved, only read?" | `project-harness:B-201` (task-claims placeholder resource serializes all claims), only in open project-harness#635 (records) | Not on Harness `main`: proposal 1. The same placeholder was written by `new.mjs step` here and corrected by hand on F-039-T04 |
| Option (a) on the lander: the service-event wait goes in the Harness template | `project-harness:F-160` (landing.waitService), only in open project-harness#634; `nerv:F-173-T07` depends on `project-harness:F-160-T01` | Gap finding 9: proposal 1 |

## Results per check

| Check | Result |
|---|---|
| 1. Cross-references | 24 gap findings read: 1 prerequisite only in an open records PR (`project-harness:F-160-T01`, #634: proposal 1); 12 waits on done work, every prerequisite closed in its own backlog (1 fixed here: `coordinator:F-025-T04` records `nerv:F-150-T01` met; 11 to their owners: proposals 2 to 4); 8 text-heuristic needs, all false positives (below). The 2026-12-13 bricks, clay and openbando records PRs all landed: no bricks prerequisite is missing any more. In-repo: `openbando:F-055-T03` (first token and skills reviews) is still planned, but `docs/reviews/token/2026-12-13.md` and `docs/reviews/skills/2026-12-13.md` are on `main` (proposal 5) |
| 2. Decisions | No findings. Dated decisions since 2026-12-13 read: the alert contract, project goals and J. F. Sebastian Army (2026-12-14), 🧊 blocks created with `@voidbrain/web-push` (grover:F-008-T09, option A), the order changes of 2026-12-21. 🪴 grover's hub pins `@voidbrain/web-push` `0.1.0` and F-008-T07 follows option A; 𖣂 nerv pins the same version |
| 3. Contracts | One finding. `bom_check`: NERV's fixture `test/fixtures/blueprints-bom-check-answer.json` is byte-identical to Blueprints' `test/fixtures/bom-check-answer.json` (same SHA-1). Alerts: NERV's `src/alerts.ts` reads `alerts/1` and Grover's bare list; `probeKind` on both sides (grover:F-008-T06, nerv:F-122-T07); the end-to-end owner checks (grover:F-008-T03, nerv:F-122-T02/T03) are open. Hobo MCP (hobo:F-011 closed, tool table in Hobo's `docs/DESIGN.md`): nerv:F-131-T03 planned. **Divergence**: Blueprints' `part_file` `bytesOf` returns a file up to 20 MiB (Blueprints README, "Getting the file"), while 𖣂 nerv takes about 3 MB through its tools reply bound (`MAX_TOOL_REPLY_BYTES` 4 MiB as base64; nerv:F-121-T05, `src/blueprint-print.ts:431`) and refuses larger files with a clear message. The domain map's contract cell was silent on size: proposal 6 (coordination, owner decides which side moves) |
| 4. Duplication | From the [gap review](2026-12-21-gap-review.md), findings 22 to 24, and the hand checks: UI: 🗺️ hobo's move to bricks is planned (hobo:F-010-T02), 🏚️ openbando's in openbando:F-060 (the skip was retired 2026-12-14). Bricks pins spread from 0.33.0 to ^0.38.0 (latest v0.38.0): nerv `^0.38.0`, clay `^0.34.0`, fpvbuddy `0.34.1`, grover client and blueprints `0.33.0`; `coordinator:F-012-T06` (UI projects on one library release) is the open record for it, no new proposal. Gauntlet: `@voidbrain/gauntlet-protocol` 0.13.0 is tagged (2026-12-15); nerv and fpvbuddy vendor 0.12.0, grover, hobo, clay and blueprints 0.11.1, and none of the four has a step to move (proposal 7). Domain logic: no extraction candidate beyond `@voidbrain/web-push`, already in blocks. fpvbuddy's evaluation prompt is a false positive for the third time (proposal 8) |
| 5. Audit cadence | Every repository has a full audit and `audit.enforce` on (since 2026-12-13: clay, blueprints, grover, hobo turned it on). Last full: bricks 2026-12-21; coordinator, gauntlet-protocol, grover, hobo, clay, blueprints, blocks 2026-12-20; nerv 2026-12-17; project-harness 2026-12-15 (due 12-22); fpvbuddy 2026-12-14 (due today). **Overdue**: 🏚️ openbando, last full 2026-12-10 (due 2026-12-17), no step to run it (proposal 9) |
| 6. Dormant checks | Periodic reviews overdue: 𖣂 nerv token and architecture (last 2026-11-16, due 2026-12-16; proposal 10). Due within a week: gauntlet-protocol token and architecture (12-22), nerv and gauntlet-protocol skills (12-24), architecture in coordinator, fpvbuddy, grover, hobo, bricks and openbando (12-26). Harness versions: latest v14.9.0; nerv, clay, gauntlet-protocol, grover, hobo, blocks, project-harness and coordinator on it; bricks 14.8.2 (bricks:F-085-T03 planned), fpvbuddy and blueprints 14.8.1, 🏚️ openbando 14.2.2 (seven releases behind, proposal 9). CI: no workflow disabled. Daily "Maintenance freshness" fails on schedule in openbando (2026-12-18 to 12-20: audit evidence stale, proposal 9) and clay (12-18 to 12-20: stale baseline; its full audit landed 2026-12-20 23:35 UTC, after the 15:02 run, so the 12-21 run shows it: no proposal). Coordinator's "Refresh solution views" last ran 2026-12-05 and its file is gone from `main` (retired in F-033-T06): expected. Tests that do not run or cannot fail, and security settings: not run (each repository's CI and settings read one by one; same as 2026-12-13) |
| 7. Backups and credentials | Stores never drilled: nerv, grover, fpvbuddy, hobo, each with its owning record (unchanged); 🏗️ blueprints' files folder was missing from the page: added here with its records (blueprints:F-003-T03, B-003). Credentials: the 2026-12-13 proposal 16 is done (openbando:F-061, hobo:F-021, grover:F-100), rows corrected here; `REFRESH_TOKEN` deleted 2026-12-14 (row corrected). Missing rows added here: the live index write token (`coordinator:F-034`), 🧊 blocks' `NPM_TOKEN` (blocks:F-001-T07 moves it to trusted publishing), 🪴 grover's Web Push signing key (grover:F-008-T07; no rotation record: proposal 11) |

## Gap review findings, checked

| # | Finding | Checked |
|---|---|---|
| 1 | fpvbuddy:F-022 needs grover | False: an answered owner question (owner 2026-12-15 "gauntlet 0.12: ok", F-022-T04 notes) |
| 2, 3, 7 | nerv:B-108, B-424, F-193 need blocks | False: "blocks" is the verb in each sentence (the heuristic matches the repository name 🧊 blocks) |
| 4 | nerv:B-483 needs blueprints | False: the Reproduce text names Blueprints as a granted server; the defect is NERV's taint rule (B-163-T04) |
| 5, 6 | nerv:F-121, F-159 need blueprints | False: history of delivered work (F-121-T05, F-159-T06/T07) |
| 8 | openbando:F-039 needs project-harness F-032 | False: a history sentence (same as 2026-12-13) |
| 9 | nerv:F-173-T07 → project-harness:F-160-T01 missing | Exists only in open project-harness#634 (owner 2026-12-21, option a). Proposal 1 |
| 10 | coordinator:F-025-T04 waits on done work | Confirmed: nerv:F-150-T01 closed. Fixed here: `externalMet` |
| 11 | fpvbuddy:F-027-T02 | Confirmed: coordinator:F-027-T05 closed. Proposal 2 |
| 12 to 19 | nerv:B-326-T01, F-101-T08, F-130-T24, F-130-T25, F-166-T40, F-166-T42, F-175-T04, F-199-T01 | Confirmed: bricks:B-039-T01, B-044-T01/T02, F-006-T19, F-006-T20, F-044-T04; fpvbuddy:F-009-T02, F-010-T04 (verified), F-016-T03, F-017-T03; clay:F-001-T02, F-002-T01; coordinator:F-043-T01/T02 all closed. Proposal 3 |
| 20, 21 | openbando:B-062-T01, F-058-T02 | Confirmed: project-harness:B-142-T01, F-139-T04, F-140-T01 closed. Proposal 4 |
| 22 | fpvbuddy: MCP tools without evaluation cases | False: fpvbuddy:F-022 pack `fpvbuddy-v1` exists; `.harness.json` declares no `evaluations`. Proposal 8 |
| 23 | hobo: Angular without bricks | Planned: hobo:F-010-T02 |
| 24 | openbando: Angular without bricks | Planned: openbando:F-060 (skip retired 2026-12-14) |

## Proposals

Numbered for the owner; each to its owning repository. Nothing was changed in a component repository from here.

| # | Repository | Proposal |
|---|---|---|
| 1 | 🦺 project-harness | Land the records PRs #634 (F-160, lander waits on service events) and #635 (B-201, placeholder resource). Issue: nerv:F-173-T07 depends on an ID not on Harness `main`, and the owner's 2026-12-21 question on reserved AGENTS.md has no record on `main`. Check: `gap_review` reports no missing project-harness prerequisite |
| 2 | 🚁 fpvbuddy | F-027-T02: record `coordinator:F-027-T05` in `externalMet`. Check: the step is ready in `work_graph` |
| 3 | 𖣂 nerv | Record `externalMet` on B-326-T01, F-101-T08 (add the four FPVBuddy steps), F-130-T24, F-130-T25, F-166-T40, F-166-T42, F-175-T04, F-199-T01. Check: none is listed as waiting on done work |
| 4 | 🏚️ openbando | Record `externalMet` on B-062-T01 (project-harness:B-142-T01) and F-058-T02 (project-harness:F-139-T04, F-140-T01). Check: both ready in `work_graph` |
| 5 | 🏚️ openbando | F-055-T03: mark implemented with the 2026-12-13 token and skills reviews as evidence. Check: the step reads implemented |
| 6 | 🚦 coordinator (owner decides) | A coordination record "part_file's size limit matches what NERV can take", `Components` blueprints:F-002-T04, nerv:F-121-T05. Issue: Blueprints serves up to 20 MiB, NERV takes about 3 MB. Options: Blueprints caps `bytesOf` at NERV's bound, or NERV reads larger files (a chunked `bytesOf` or a raised bound). Check: one written limit, both sides' tests at it |
| 7 | 🪴 grover, 🗺️ hobo, 🗿 clay, 🏗️ blueprints | A step each "Vendor gauntlet-protocol 0.13.0" (as fpvbuddy:F-022-T04 did for 0.12.0). Check: `npm run check:gauntlet` passes on the new tarball |
| 8 | 🚁 fpvbuddy | Declare `evaluations` in `.harness.json` for the fpvbuddy-v1 pack, so the gap review stops prompting (third repeat). Check: `gap_review` no longer lists fpvbuddy |
| 9 | 🏚️ openbando | A full audit (overdue since 2026-12-17, its daily Maintenance freshness red since 12-18), then the harness reconcile 14.2.2 → 14.9.0. Check: `check:audits` within 7 days; scheduled Maintenance freshness green; stamp 14.9.0 |
| 10 | 𖣂 nerv | The token and architecture reviews (overdue since 2026-12-16). Check: `project_health` shows both current |
| 11 | 🪴 grover | Add the Web Push signing key to F-100 (rotation date) or a new record. Check: CREDENTIALS' row names its owning record |

Changed here: `coordinator:F-025-T04` records `nerv:F-150-T01` met (gap finding 10); [CREDENTIALS](../CREDENTIALS.md) owning records, `REFRESH_TOKEN` deleted, three rows added; [BACKUPS](../BACKUPS.md) Blueprints' files folder; [DOMAINS](../DOMAINS.md) the Blueprint parts contract row and the bricks version; [SOLUTION](../SOLUTION.md) version compatibility read 2026-12-21.

## Limits

- Checks 1 to 3 read text and can be wrong both ways; "no findings" does not prove the repositories agree.
- Check 6's test and security parts were not run; check 3 compared written contracts, fixtures and code bounds, not a live run.
- The open PRs named above were read at their heads of 2026-12-21 ~10:50 UTC.
