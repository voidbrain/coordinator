# Cross-project audit, 2026-12-13

Third run of the [cross-project audit](../agents/cross-project-audit.md), at the owner's request (2026-12-13 ~23:40, "Gap review points too"), one day before it came due on its own; recorded on `coordinator:F-039-T03`. Scoped report: the cross-repository backlog and the solution documentation. Run with the [gap review](2026-12-13-gap-review.md) of the same day.

## Baseline

Components read at `origin/main` after `git fetch` (2026-12-13 ~21:20 UTC), local checkouts' working trees untouched; the live index snapshot (21:20 UTC) held the same commits:

| Component | Revision | Component | Revision |
|---|---|---|---|
| 🚦 coordinator | `4d5d3a6` | 🏚️ openbando | `6a8e1e9` |
| 𖣂 nerv | `960d510` | 🗺️ hobo | `e04bea9` |
| 🤖 gauntlet-protocol | `95513a7` | 🧱 bricks | `7a870df` |
| 🦺 project-harness | `ee73ff9` | 🗿 clay | `8af756b` |
| 🚁 fpvbuddy | `bb3b648` | 🏗️ blueprints | `28d65a7` |
| 🪴 grover | `79765f4` | | |

## Method

The gap review on a copy of the live index cache with its clones; each finding read at its step file on `main` with `git show origin/main:`, and in the open PRs it points to (`gh pr view`). `.harness.json` (`audit`, `reviews`, `workItems`, version) and `docs/audits/*.audit.json` per repository; `project_health` from the same index copy. Workflows with `gh workflow list --all` and the last scheduled runs. [BACKUPS](../BACKUPS.md) and [CREDENTIALS](../CREDENTIALS.md) row by row; repository secrets of this repository with `gh secret list`.

## Owner requests of 2026-12-13, added by hand

| Owner's words | Recorded | Now |
|---|---|---|
| "when Clay is working, I want to create a schema of the NERV ecosystem" | `clay:F-002-T05` (ecosystem schema board, project cards from `.solution.json`) and `clay:F-001` notes, on Clay `main`; its parts `bricks:F-054` | Landed in Clay. Bricks' F-054 is only in open bricks#317 (records), so Clay's prerequisites read as missing: proposal 1 |
| "openbando recreates 3d places and logs flies to rebuild in 3d. maybe can connect to JF Sebastian Army?" | [jf-sebastian-army.md](../ideas/jf-sebastian-army.md), "Owner note, 2026-12-13", and `coordinator:F-027-T06` ([#362](https://github.com/voidbrain/coordinator/pull/362)) | An idea note: 👺 J. F. Sebastian Army has no repository, and the evaluation names which repository owns the import. No component record is due yet; no proposal |
| "Clay to draft Blueprints" | `clay:F-008` (draft Blueprints' blueprint page in Clay) and `blueprints:F-004-T05` (the page compared with its Clay mock), both on `main` | Recorded; both wait on `bricks:F-053-T02`, in open bricks#316: proposal 1 |
| "a Blueprint style: paper, report, typewriter, technical drawings" | `bricks:F-053` (Blueprint theme, light and dark) | Only in open bricks#316 (also carried by #317 and #319): proposal 1 |
| "a draggable panel that minimizes on a title click; OpenBando has one not from Bricks; note it for the OpenBando refactoring" | `openbando:F-059` (replace app-panel with bx-floating-panel) on OpenBando `main`; the part `bricks:F-056-T01` | The Bricks part was F-055-T01 and became F-056-T01 in bricks#319, because bricks#318 took F-055 for its harness reconcile; openbando#321 and Clay#15 carry the new number: proposals 1 to 3 |

## Results per check

| Check | Result |
|---|---|
| 1. Cross-references | 18 gap findings read: 11 prerequisites in open bricks records PRs (#310, #316, #317, #319) and one ID collision between bricks#318 and #319, already renumbered (proposals 1 to 3); 6 waits on done work, 1 fixed here (`coordinator:F-041-T02`, delivered by B-027-T01, #355), 5 to their owners (proposals 4 to 6); 1 history sentence (false positive). 2026-12-07 proposals no longer found: N1, N2, N3, C1, H1, F1, B1, GP1 |
| 2. Decisions | One: the domain map's recorded skip "🏚️ openbando skips 🧱 bricks" (2026-11-26) against `openbando:F-059` (2026-12-13, adopt Bricks' floating panel; "Bricks first"). The plan is newer than the page: a question to the owner (proposal 8), the page not changed |
| 3. Contracts | No divergence: no pair runs end to end. The alert contract is written (`coordinator:F-018-T01`, `T04`) and waits on the owner's choice of sides (`coordinator:F-018-T03`); grover F-008 / nerv F-122-T02, fpvbuddy / nerv F-101-T08..T10 and hobo F-011 / nerv F-131-T03 are planned on both sides. New pairs recorded in the domain map and the procedure: 🏗️ blueprints' `blueprint_lookup` and `part_file` for 𖣂 nerv (`nerv:F-121-T05`), and `bom_check` against 🚁 fpvbuddy's `list_spares` |
| 4. Duplication | From the [gap review](2026-12-13-gap-review.md) and its hand checks (below, findings 20 to 24): UI: OpenBando's own app-panel duplicates the coming bx-floating-panel (recorded, `openbando:F-059`); 🪴 grover's client pins bricks `0.5.0` against 0.32.0 (proposal 6); clay, fpvbuddy and hobo adoption already planned. Domain logic: no extraction candidate (every Has cell names one project; the J. F. Sebastian Army note would read OpenBando's 3D places as files or over MCP, not import its code). Gauntlet: 🗿 clay's and 🏗️ blueprints' planned MCP servers have no case and no skip (proposals 9, 10); fpvbuddy, hobo, openbando and grover have their pack records |
| 5. Audit cadence | Last full audits: coordinator 2026-12-03 (**overdue**, 10 days; a scoped one 2026-12-10), nerv, fpvbuddy, openbando, clay, blueprints 2026-12-10, gauntlet-protocol and bricks 2026-12-09, project-harness 2026-12-08. 🪴 grover and 🗺️ hobo never fully audited (last scoped 2026-11-25), `enforce` off. 🗿 clay and 🏗️ blueprints have a full baseline (2026-12-10) and `enforce` off. Proposals 11 to 14 |
| 6. Dormant checks | Periodic procedures: 🗿 clay and 🏗️ blueprints declare no `reviews` (no token, architecture or skills review; proposal 12); token and skills reviews never run in grover and openbando (proposals 13, 15). Harness versions: openbando at 12.7.0 with `featurePlans` off (reconcile in open openbando#320), bricks at 13.0.0 (open bricks#318), the other nine at 13.1.1. CI: no workflow disabled. Daily "Maintenance freshness" failed on schedule 2026-12-11 to 12-13 in gauntlet-protocol, grover and hobo ("Maintenance review missing, stale or inputs changed"); each recorded its review on `main` at 21:47 on 2026-12-13, so the next scheduled run shows it: no proposal. 𖣂 nerv's weekly scheduled CI of 2026-12-07 failed on a cancelled `native-macos` job; push CI on `main` is green (2026-12-13): the 2026-12-14 run shows it. Tests that do not run or cannot fail, and security settings: not run (each repository's CI and settings read one by one; same as 2026-12-07) |
| 7. Backups and credentials | Stores never drilled: nerv, grover, fpvbuddy, hobo, each with its owning record (unchanged). Credentials with unknown rotation and no owning record: openbando AI key and token, hobo OpenRouteService key, grover agent MQTT tokens (proposal 16, repeated). `REFRESH_TOKEN` is still a secret of this repository (proposal 17, repeated) |

## Gap review findings, checked

| # | Finding | Checked |
|---|---|---|
| 1 | openbando:F-039 needs project-harness F-032 | False: a history sentence ("Earlier: blocked on …"); F-039's notes say it was unblocked 2026-11-26 by harness v3.3.0 |
| 2 | blueprints:F-004-T05 → bricks:F-053-T02 missing | Exists only in open bricks#316 (Blueprint theme). Proposal 1 |
| 3, 11 | clay:F-001-T04 → bricks:F-052-T02; clay:F-008-T01 → bricks:F-053-T02 | Both only in open bricks#316. Proposal 1 |
| 4, 5, 8, 9 | clay:F-001-T06, F-002-T02, F-002-T06 → bricks:F-055-T01, T02, T03 | bricks#319 renumbered its editor parts F-055 to F-056 (bricks#318 uses F-055 for its harness reconcile); Clay#15 carries the new IDs. Proposals 1, 2 |
| 6, 7, 10 | clay:F-002-T05, F-002-T06 → bricks:F-054-T02, T04, T05 | Only in open bricks#317 and #319. Proposal 1 |
| 12 | nerv:F-166-T40 → bricks:F-044-T04 | Only in open bricks#310. Proposal 1 |
| 13 | bricks:F-040-T01 waits on done work | Confirmed: project-harness:F-140-T01 closed, shipped in v13.0.0, and bricks is on 13.0.0. Proposal 4 |
| 14 | coordinator:F-041-T02 waits on done work | Confirmed and delivered: B-027-T01 (#355) made the views built. Fixed here: verified, `externalMet` |
| 15 | grover:F-020-T03 waits on done work | Confirmed (2026-12-07 G1, not yet acted on): bricks:F-003-T01 and F-008-T03 closed and published. Proposal 6 |
| 16, 17, 18 | nerv:B-326-T02, F-166-T32, F-207-T01 wait on done work | Confirmed: bricks:B-039-T01 and F-047-T01 closed and released in 0.25.0 (nerv pins `^0.31.0`); coordinator:F-033-T36 closed (#345, #358). Proposal 5 |
| 19 | openbando:F-057 owner's turn without a page | In part: the owner step is F-057-T03 (approve the pack), third in line; the index derives the record's Decision from it. Proposal 7 |
| 20 | clay: Angular without bricks | Planned: clay:F-001-T02 adds the `@voidbrain/bricks` dependency |
| 21, 23 | fpvbuddy, hobo: Angular without bricks | Planned: their `bricks-adoption` steps (fpvbuddy F-008, hobo F-010) |
| 22 | fpvbuddy: MCP tools without evaluation cases | Covered: fpvbuddy:F-022 (Gauntlet pack fpvbuddy-v1, open). The prompt reads only `.harness.json` `evaluations`, which F-022 does not set yet; the 2026-12-07 F2 was the same false positive |
| 24 | openbando: Angular without bricks, no skip | The skip is in the domain map (2026-11-26) but not in `.solution.json` `sharedAssets`, and openbando:F-059 now adopts a Bricks part. Proposal 8 (owner) |

## Proposals

Numbered for the owner; each to its owning repository. Nothing was changed in a component repository from here.

| # | Repository | Proposal |
|---|---|---|
| 1 | 🧱 bricks | Land the records PRs #316 (F-053 Blueprint theme, F-052-T02), #317 (F-054 board parts), #319 (F-056 editor parts, F-054-T05) and #310 (F-044-T04), and #318 (harness 13.1.1, F-055) after #319. Issue: Clay, Blueprints and NERV steps depend on IDs that are not on bricks `main` (gap findings 2 to 12). Check: `gap_review` reports no missing bricks prerequisite |
| 2 | 🗿 clay | Land Clay#15 (F-001-T06, F-002-T02, F-002-T06 → bricks:F-056) once bricks#319 is on `main`. Check: no clay prerequisite names bricks:F-055 |
| 3 | 🏚️ openbando | Land openbando#321 (F-059 → bricks:F-056-T01). Check: F-059-T01 names bricks:F-056-T01 |
| 4 | 🧱 bricks | F-040-T01: record `project-harness:F-140-T01` in `externalMet` (shipped in v13.0.0, bricks is on 13.0.0). Check: F-040-T01 is ready in `work_graph` |
| 5 | 𖣂 nerv | Record `externalMet`: B-326-T02 (bricks:B-039-T01), F-207-T01 (bricks:F-047-T01), F-166-T32 (coordinator:F-033-T36). Check: the three steps are ready in `work_graph` |
| 6 | 🪴 grover | F-020-T03: record bricks:F-003-T01 and F-008-T03 met and move the client from bricks `0.5.0` to the current release (repeats 2026-12-07 G1). Check: `apps/client/package.json` pins a current bricks; the step is ready |
| 7 | 🏚️ openbando | F-057-T03 (owner approves the openbando-v1 pack): its acceptance gives the exact command to run and the expected result. Check: `gap_review` no longer lists F-057 |
| 8 | owner | The domain map's skip "openbando skips bricks" (2026-11-26) against openbando:F-059 (2026-12-13, Bricks' floating panel): retire the skip (openbando adopts Bricks where a part exists), or keep it and record it in `.solution.json` `sharedAssets` with the F-059 exception |
| 9 | 🗿 clay | A step "Gauntlet cases for Clay's MCP server (clay-v1), Italian and English", beside F-001-T03, or a skip with its reason in `.solution.json`. Issue: agents will edit specs and boards through it; no case or skip. Check: `evals/gauntlet/clay-v1.json` validates in CI, or the skip is recorded |
| 10 | 🏗️ blueprints | A step "Gauntlet cases for blueprint_lookup and bom_check (blueprints-v1), Italian and English" in F-002 (`part_file` is covered by nerv:F-120-T21). Check: the pack validates in CI |
| 11 | 🚦 coordinator | A full audit: the last is 2026-12-03 (10 days, limit 7); 2026-12-10 was scoped. Check: `check:audits` shows a full audit within 7 days |
| 12 | 🗿 clay, 🏗️ blueprints | Turn `audit.enforce` on (full baselines of 2026-12-10 exist) and declare `reviews` token, architecture and skills (30 days) like the other nine. Check: `project_health` lists the three reviews for each |
| 13 | 🪴 grover | A full audit, then `audit.enforce` on; run the token and skills reviews (repeats G2, G3) |
| 14 | 🗺️ hobo | A full audit, then `audit.enforce` on (repeats H3) |
| 15 | 🏚️ openbando | Run the token and skills reviews (repeats O3); land the harness reconcile openbando#320 (12.7.0 → 13.1.1, which also turns `featurePlans` on: O5) |
| 16 | 🏚️ openbando, 🗺️ hobo, 🪴 grover | A record each for the credential with unknown rotation: the AI key and proxy token, the OpenRouteService key, the agent MQTT tokens (repeats O4, H4, G4) |
| 17 | owner | Delete the unused `REFRESH_TOKEN` repository secret of voidbrain/coordinator (repeats OW1) |

Changed here: `coordinator:F-041-T02` verified (gap finding 14); [DOMAINS](../DOMAINS.md): 🗿 clay and 🏗️ blueprints sections, the two blueprints contract rows, the bricks version (0.32.0); the new pairs in check 3 of the [procedure](../agents/cross-project-audit.md).

## Limits

- Checks 1 to 3 read text and can be wrong both ways; "no findings" does not prove the repositories agree.
- Check 6's test and security parts were not run; check 3 compared plans only, because no pair runs end to end.
- The open PRs named above were read at their heads of 2026-12-13 ~21:20 UTC; they may change before they land.
