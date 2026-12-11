# Cross-project audit, 2026-12-07

Second run of the [cross-project audit](../agents/cross-project-audit.md), now every 7 days (`coordinator:F-039-T01`); recorded on `coordinator:F-039-T02`. Scoped report: the cross-repository backlog and the solution documentation. Run with the [gap review](2026-12-07-gap-review.md) of the same day.

## Baseline

Components read at `origin/main` after `git fetch`, local checkouts untouched:

| Component | Revision | Component | Revision |
|---|---|---|---|
| 🚦 coordinator | `2b08163` | 🪴 grover | `b710fa9` |
| 𖣂 nerv | `c3b0b8c8` (index at `2d1702f`) | 🏚️ openbando | `23c2a8c` |
| 🤖 gauntlet-protocol | `229073a` | 🗺️ hobo | `7199e60` |
| 🦺 project-harness | `9c016d2` | 🧱 bricks | `823b6ed` |
| 🚁 fpvbuddy | `46ec55d` | | |

## Method

The gap review on a copy of the live index cache with its clones; each finding checked against the task and record files at the revisions above. Audit manifests, `.harness.json` (`audit`, `reviews`, `maintenance`, `workItems`) and review folders read per repository with `git show origin/main:`. Workflows with `gh workflow list --all` and the last scheduled runs. [BACKUPS](../BACKUPS.md) and [CREDENTIALS](../CREDENTIALS.md) read row by row.

## Earlier findings

| 2026-12-07 finding (owner chat) | Now |
|---|---|
| 𖣂 nerv step cards repeat across layouts and against 🧱 bricks (nerv `docs/entities.json`) | Confirmed; planned: `bricks:F-031` (one step card), `nerv:F-164-T48` waits on `bricks:F-031-T02` |
| Queue steps overlapping across nerv records | Confirmed; merged into `nerv:F-164-T12` (queue model), dependants moved there |
| Macro-areas guessed in nerv from area names | Confirmed; the solution file exists (`coordinator:F-038-T01`, #285); `nerv:F-184-T06` reads it next |

## Results per check

| Check | Result |
|---|---|
| 1. Cross-references | 8 findings: 4 waits on done work (2 fixed here), 1 wrong ID, 1 stale blocker in prose, 1 closed record in the solution order (fixed here), and the index blind to 🦺 project-harness (C1), which made 3 gap findings false |
| 2. Decisions | No new contradiction. The 2026-12-07 decisions (one version of each thing first; macro-areas owned here; queue data as JSON; the step card from bricks) each have their records; the three known findings above are planned |
| 3. Contracts | No divergence: every pair (grover F-008 / nerv F-122, fpvbuddy MCP / nerv F-101-T08..T10, hobo F-011 / nerv F-131-T03) is still planned on both sides, and the producer-neutral alert contract `coordinator:F-018` is still open. Nothing runs end to end yet, so nothing can be compared in code |
| 4. Duplication | From the gap review's shared-asset checks: 🏚️ openbando uses Angular with no 🧱 bricks plan (O2); fpvbuddy and hobo adoption already planned (their `bricks-adoption` steps); fpvbuddy's MCP tools have no evaluation cases (F2) |
| 5. Audit cadence | Every full audit within its 7 days except 🪴 grover and 🗺️ hobo: never fully audited, `audit.enforce` off (expected without a baseline; proposals G3, H3) |
| 6. Dormant checks | Periodic procedures: token and skills reviews never run in grover and openbando (G2, O3); 𖣂 nerv's 30-day models review is not declared in `reviews` (N3, found by project-harness F-131-T01); this repository's cross-project and gap reviews were due (this run). No workflow disabled; daily maintenance runs current. Tests and security settings: not run this time (they need each repository's CI and settings read one by one; next run) |
| 7. Backups and credentials | Stores never drilled: nerv, grover, fpvbuddy, hobo, each with its owning record (nerv F-138 area, grover F-026, fpvbuddy F-016, hobo F-019). Credentials with unknown rotation and no owning record: openbando AI key and token (O4), hobo OpenRouteService key (H4), grover agent MQTT tokens (G4). Correction made here: `@voidbrain/bricks` is published (CREDENTIALS row) |

## Gap review findings, checked

| # | Finding | Checked |
|---|---|---|
| 1 | openbando:F-039 still cites project-harness F-032 (PR #59) as a blocker | Confirmed: F-032 closed long ago (archived). O1 |
| 2 | coordinator:F-033-T15 waits on project-harness:F-126-T01 "missing" | False: the step is planned on harness main; the index reads no harness step (C1) |
| 3 | coordinator:F-033-T30 waits on project-harness:F-127-T01 "missing" | False: implemented on harness main (C1) |
| 4 | coordinator:F-034-T05 waits on project-harness:F-123-T03 | Confirmed: closed. Fixed here (externalMet) |
| 5 | nerv:F-184-T12 waits on project-harness:F-130-T03 | Confirmed: no such step (F-130 has T01 and T02). N1 |
| 6 | nerv:F-184-T12 waits on project-harness:F-129-T02 "missing" | False: implemented, merged as harness#420 (C1) |
| 7 | coordinator:F-007-T01 waits on done work | Confirmed: nerv:F-120-T02 closed. Fixed here (externalMet) |
| 8 | grover:F-020-T03 waits on done work | Confirmed: bricks:F-008-T03 closed, and bricks is published (0.14.1). G1 |
| 9 | nerv:F-004-T11 waits on done work | Confirmed: its bricks:F-021 steps closed. N2 |
| 10 | nerv:F-130-T20 waits on done work | Confirmed: bricks:F-022-T02 closed. N2 |
| 11, 12 | bricks:F-003, F-004 open with no open step | Confirmed. B1 (F-004: bricks is now published) |
| 13 | fpvbuddy:F-019 open with no open step | Confirmed. F1 |
| 14 | gauntlet-protocol:B-010 open with no open step | Confirmed. GP1 |
| 15, 16 | hobo:F-002, F-003 open with no open step | Confirmed. H1 |
| 17 | project-harness:F-119 in the solution order but not in its backlog | Confirmed in part: closed on v12.0.0 and archived; the index missed the archive (C1). Removed from the order here |
| 18, 20 | fpvbuddy and hobo depend on Angular, not on bricks | Already planned: their `bricks-adoption` steps (fpvbuddy 9, hobo 2) |
| 19 | fpvbuddy exposes MCP tools with no evaluation cases | Confirmed. F2 |
| 21 | openbando depends on Angular, not on bricks, no skip | Confirmed: no bricks plan. O2 |

## Proposals

Each to its owning repository; the owner decides. Nothing was changed in a component repository from here.

| # | Repository | Proposal |
|---|---|---|
| C1 | 🚦 coordinator | **B-: the live index reads no 🦺 project-harness step.** Its copied reader (harness 11.0.0 `work-items.mjs`) refuses `F-127-T04.json` for the `category` field added in harness 12.1.0, and the whole repository then indexes as empty (problem row "Invalid task identity/status"). The dashboard shows no harness work, and gap findings 2, 3 and 6 are false. Check: after adopting harness 12.2.0 (which also brings `relates`), `work_graph` has harness steps. Recorded as `coordinator:B-017` |
| HA1 | 🦺 project-harness | A reader refuses a whole repository for one step with a field newer than itself: an older solution reads newer component steps. Proposal: the backlog index skips that step with a problem row and indexes the rest; minor releases say which readers they need |
| N1 | 𖣂 nerv | F-184-T12 depends on `project-harness:F-130-T03`, which does not exist: depend on the 12.2.0 release (F-130-T02, F-129-T02, F-131-T01, F-132-T01) |
| N2 | 𖣂 nerv | F-004-T11 and F-130-T20 wait on closed bricks steps: record them in `externalMet` |
| N3 | 𖣂 nerv | Declare the 30-day models review: `reviews.models` with `doc: docs/agents/models-review.md` |
| G1 | 🪴 grover | F-020-T03 waits on closed `bricks:F-008-T03`: record it met (bricks 0.14.1 is published) |
| G2 | 🪴 grover | Token and skills reviews never run: run them, or say why they do not apply |
| G3 | 🪴 grover | No full audit yet: run one, then turn `audit.enforce` on |
| G4 | 🪴 grover | A record for the agent MQTT tokens: where they are listed, how to rotate |
| O1 | 🏚️ openbando | F-039 still names project-harness F-032 as a blocker: it closed; drop the sentence or the step |
| O2 | 🏚️ openbando | No bricks plan though it is an Angular app: a `bricks-adoption` record, or a skip with its reason recorded in this repository's `.solution.json` |
| O3 | 🏚️ openbando | Token and skills reviews never run |
| O4 | 🏚️ openbando | A record for the AI key and proxy token: rotation and where the date is kept |
| O5 | 🏚️ openbando | `workItems.featurePlans` is off: its 47 step files are outside its own plan and the index reads none of them. Turn it on, as the other eight repositories do |
| H1 | 🗺️ hobo | F-002 and F-003 open with no open step: add the next step or verify and close |
| H3 | 🗺️ hobo | No full audit yet: run one, then turn `audit.enforce` on |
| H4 | 🗺️ hobo | A record for the OpenRouteService key |
| F1 | 🚁 fpvbuddy | F-019 open with no open step |
| F2 | 🚁 fpvbuddy | MCP tools with no evaluation cases: write them for the gauntlet, or a skip with its reason |
| B1 | 🧱 bricks | F-003 and F-004 open with no open step; F-004 (publishing) looks done now that 0.14.1 is on npm: verify and close |
| GP1 | 🤖 gauntlet-protocol | B-010 open with no open step |
| OW1 | owner | `REFRESH_TOKEN` is unused since `coordinator:F-033-T06`: delete the repository secret |

## Limits

- Checks 1 to 3 read text and can be wrong both ways; "no findings" does not prove the repositories agree.
- Check 6's test and security parts were not run this time; check 3 compared plans only, because no pair runs end to end.
- The index read 𖣂 nerv a few merges behind `main` and reads no 🦺 project-harness or 🏚️ openbando steps (C1, O5): gap kinds that need their steps saw nothing there.
