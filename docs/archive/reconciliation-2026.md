# Reconciliation log 2026

Each entry: the main commit the backlog was reconciled against and the PRs merged since, with their CI. The newest entry is the ledger header.

## 2026-11-25 — main `f414f65`

PRs #1–#24 merged on green CI. F-001 and F-002 verified on that CI and closed; F-003, F-005 and F-008 were already closed; B-001, F-004 and F-009 updated in their own PRs.

Per PR: #1, #2: F-001 (and F-005, F-008); #3, #7, #9, #13, #15, #17, #20, #24: Refresh solution views, generated views only, no record; #4, #11: F-002 (#4 also F-008, gap proposals); #5, #12, #14: solution-order maintenance dropping closed items (B-001's trigger, fixed in #16), no record of their own; #6, #8: F-008; #10: F-004-T01; #16, #18: B-001; #19, #23: F-009 (#23 also F-004); #21, #22: F-003.

## 2026-11-25 — main `41faf38`

PR #25 (reconcile; F-001 and F-002 closed) merged on green CI. B-001 closed on its verified evidence: PRs #16 and #18, Refresh run 45575332245.

## 2026-11-25 — main `d4536ab`

PR #26 (B-001 closed) merged on green CI. Delivery audit of 2026-11-25 recorded; B-002 opened and B-003 opened in Investigate from its findings.

## 2026-11-25 — main `9706998`

PR #27 (delivery audit; B-002 and B-003 opened) merged on green CI. B-002 and B-003 now name it.

## 2026-11-25 — main `7c0e5b8`

PR #28 (B-002 and B-003 name PR #27) merged on green CI; no record change needed. Harness reconciled to v10.20.1 in the F-004-T02 PR.

## 2026-11-25 — main `b9615f0`

PRs #29 to #37 (F-004-T02 reconcile to 10.20.1, F-010 self-merging refresh PRs and their records, refresh PRs #30, #32, #34, #37) merged on green CI. Harness reconciled to v10.21.1 in the F-004-T05 PR.

## 2026-11-25 — main `69da441`

PRs #38 (F-006 coordination) and #39 (F-004-T05 reconcile to 10.21.1, overview retired) merged on green CI. Harness reconciled to v10.21.2 in the F-011 PR.

## 2026-11-26 — main `3955e40`

PRs #40 to #63 merged on green CI: harness v10.21.2 and v10.21.4 (F-011, F-015), bricks (F-012), openbando and hobo (F-013), screens via MCP, B-002 GH_TOKEN, B-004 hourly refresh, F-016 shared-assets plan; F-014, F-015, B-003 closed; refresh PRs.

## 2026-11-26 — main `6b42c66`

PRs #65 (solution:F-016 ordered at 7) and #66 (F-017 cross-project audit plan) merged on green CI.

## 2026-11-26 — main `bdc96c3`

PRs #67, #68 and #69 (F-017-T01 cross-project audit procedure and its close, solution:F-017 in the order) merged on green CI.

## 2026-11-26 — main `486b854`

PR #70 (F-016-T01 Shared assets section in the domain map) merged on green CI.

## 2026-11-26 — main `5cd7567`

PR #71 (F-016-T02 shared-asset checks in the gap review, F-016-T01 closed) merged on green CI.

## 2026-11-26 — main `7974408`

PR #72 (F-016-T02 closed) and PR #73 (refresh of the solution views) merged on green CI.

## 2026-11-26 — main `a747f9e`

PR #74 (F-017-T02 first cross-project audit run) merged on green CI; F-017-T02 closed.

## 2026-11-26 — main `4a7680c`

PR #75 (close F-017-T02) merged on green CI; nothing left to close from it.

## 2026-11-26 — main `86abbd7`

PR #76 (order note, audit proposal 5) and PR #77 (audit proposals 4, 6, 9, 16; F-017-T03) merged on green CI; F-017-T03 closed.

## 2026-11-26 — main `4ea4115`

PRs #78 (close F-017-T03), #79 (F-018-T01 alert contract) and #80 (F-017-T06 dormant checks) merged on green CI; F-018-T01 closed. The full audit (F-017-T04) closed B-002, F-009 and F-011 and the steps F-012-T04 and F-013-T01, and opened B-005, B-006 and B-007.

## 2026-11-26 — main `d139d48`

PR #81 (F-017-T04 full audit) merged on green CI; F-017-T04 closed.

## 2026-11-26 — main `4b843ac`

PR #82 (close F-017-T04) merged on green CI.

## 2026-11-26 — main `7a69164`

PRs #83 (F-017-T05, audit.enforce) and #84 (B-005, refresh guard reads the HTML order table) merged on green CI. F-017-T05 and B-005 closed in #85; B-005 replayed on refresh PR #73 (prints ok).

## 2026-11-26 — main `4cd62c3`

PR #86 (B-007, backlog-reader test rule reworded per owner option b) merged on green CI; B-007 closed in #87.

## 2026-11-26 — main `34f9688`

PRs #87–#93 merged on green CI (#87: close B-007; #88: F-019-T01/T02; #89, #91: F-020 plan and order; #90: F-017-T07; #92: F-018, F-020–F-023 transfer plan; #93: refresh views, no record). F-017-T06, F-017-T07 and F-017 closed; F-019-T01 and F-019-T02 closed.

## 2026-11-26 — main `837fb31`

PR #99 reconciles the harness to v10.24.1 (from 10.21.4); the owner authorised it in chat on 2026-11-26 ("ok to all") although the template backlog is not empty. CI pending at this entry.

## 2026-11-26 — harness v10.24.2

PR #104 reconciles to v10.24.2 (from 10.24.1; project-harness B-129). The owner approved on 2026-11-26 ("yep") that coordinator-only harness files are copied only into the coordinator: this repository keeps `docs/agents/solution-dashboard.md`, `docs/agents/solution-refresh.md`, `docs/agents/solution-gaps.md` and `tools/solution.mjs`; the copied tools and pages are byte-identical to the tag; AGENTS.md and `docs/SOLUTION.md` link the three pages. CI pending at this entry.

## 2026-11-26 — harness v10.24.3

Reconciles to v10.24.3 (from 10.24.2; project-harness B-130): `tools/solution.mjs`, `docs/agents/solution-profile.md` and `docs/agents/solution-dashboard.md` are byte-identical to the tag. The owner decided on 2026-11-26 ("NO! it's Coordinator") that this repository's records are `coordinator:ID`; `.solution.json` sets `id: "coordinator"`, `emoji: "🚦"` and `label: "Coordinator"`, and the live references are renamed. CI pending at this entry.

## 2026-11-26 — main `393663f`

PRs #99 to #114 merged with green CI (`npm run ci:status`): harness reconciles to v10.24.1 to v10.24.3, F-016 closed, F-020 decision work, F-024 opened and ordered at 7. No record waits on their CI; B-004 still waits on a day of scheduled runs (B-006).

## 2026-11-26 — main `7f361af`

PRs #115 and #116 merged with green CI (`npm run ci:status`): F-024-T01 and F-024-T06 proposals written and closed. No record waits on their CI; B-004 still waits on a day of scheduled runs (B-006).

## 2026-11-27 — main `2da3986`

PRs #117 to #120 merged with green CI (`npm run ci:status`): F-020-T03 closed (friction measurement), F-025-T01 and T02 decided. No record waits on their CI; B-004 still waits on a day of scheduled runs (B-006).

Same day, [#121](https://github.com/voidbrain/coordinator/pull/121): harness reconciled to v10.25.0 (live index builder); a corrected Components row and dated note added to coordinator:F-016 in the 2026 archive (it listed the step nerv:F-120-T09); nerv:F-125 left coordinator:F-020 Components.

## 2026-11-27 — main `9c9a916`

PRs #121 and #122 merged with green CI (`npm run ci:status`): #121 harness v10.25.0 (F-020, F-024), #122 dashboard refresh (no record: generated view only). No record waits on their CI; F-024-T02 starts in the next PR.

## 2026-11-27 — main `6c108c5`

PRs #123 to #125 merged with green CI: #123 F-024-T02 (closed in #125), #124 dashboard refresh (generated view only), #125 F-024-T03 poller (implemented).

Same day, harness reconciled to v10.25.3: v10.25.1 (project-harness:B-131: archived prerequisites resolve, archives with legacy tables are read, Components errors name the entry), v10.25.2 (B-127, `tools/behaviour.mjs`) and v10.25.3 (B-132: the 10.25.1 pre-scan stopped on a prerequisite in an unavailable repository, found by this PR's first CI run). `tools/solution.mjs`, `tools/behaviour.mjs` and `docs/agents/solution-refresh.md` copied byte-identical; no review: check-harness --strict matched v10.25.3. Dashboard refreshed in the same PR.

## 2026-11-27 — main `e447d47`

PR #126 merged with green CI: harness v10.25.3 and dashboard refresh (reconciled in #126 itself). F-024-T03 closed on #125's green CI; F-024-T04 starts in #127.

## 2026-11-27 — main `59b2d0d`

PR #127 merged with green CI: F-024-T04 MCP read tools (closed in #128). F-024-T05 follows in #128.

## 2026-11-27 — main `9e9752a`

PR #128 merged with green CI: F-024-T05 live screen and install steps (closed in #129, with a dashboard refresh). F-024-T07 is the owner's next, after nerv:F-147-T01.

## 2026-11-27 — harness v10.26.0

Reconciled from 10.25.3: `tools/work-items.mjs`, `tools/backlog-index.mjs`, `docs/agents/parallel-work.md` byte-identical from the tag, `docs/backlog/steps.md` takes the Runner line, maintenance review re-recorded. The coordinator now reads task files with the optional `runner`; the live index `steps` table gains a `runner` column (null everywhere today). Components may set `runner` from now on.

## 2026-12-02 — main `114da53`

PRs #129 to #166 merged, all green: F-020 closed (owner accepted C1–C14, C15 later; freeze lifted; #164, #165), B-006 closed (#166), F-026-T01 to T05 closed (#152, #155). B-004 and B-009 wait on their checks.

## 2026-12-09 — owner reorder

[#314](https://github.com/voidbrain/coordinator/pull/314): the owner's reorder of 2026-12-09 ("ok reorder", "mono before river", "old priority is fine"). Now pins merge trains (project-harness:F-136), mono (bricks:F-038, nerv:F-194), the forecast fixes (nerv:B-282, B-283), the batch river (nerv:F-181, bricks:F-033-T04), the calendar (bricks:F-029-T08, T11, T10; nerv:F-170-T16, T21, T15, T10) and nerv:F-196; everything else keeps its order.

## 2026-12-09 — areas pass

[#315](https://github.com/voidbrain/coordinator/pull/315): each open step without an area takes the area of its record (owner 2026-12-09, NERV chat); the lasting fix is project-harness:B-150.

## 2026-12-09 — templates before the dashboard

[#318](https://github.com/voidbrain/coordinator/pull/318): the owner's reorder of 2026-12-09 ("11 before 10"): project-harness:templates-and-rules moves before nerv:old-dashboard-migration in docs/solution-areas.json.

## 2026-12-10 — live index after templates

[#328](https://github.com/voidbrain/coordinator/pull/328): the owner's reorder of 2026-12-10: coordinator:live-index-migration moves after project-harness:templates-and-rules in docs/solution-areas.json (its last open step, F-024-T08, waits until 15 Dec).

## 2026-12-10 — harness v12.9.2

[#330](https://github.com/voidbrain/coordinator/pull/330) reconciles the harness to v12.9.2 (from 12.8.0) and closes B-025 (B-025-T01). The owner decided in chat on 2026-12-10 ("update the Coordinator") to reconcile now, as an exception to the rule that a reconcile waits until the template backlog is empty (16 open records). Eight copied files byte for byte from the tag; `docs/backlog/steps.md` and the ledger footer in `docs/work/layout.json` carry the template's ⏳ owner-cue wording by hand; `check:solution` passes again. Skipped: 12.8.2's `backlog-views.yml` pin bump (workflow not copied here). CI pending at this entry.
## 2026-12-10 — stale PR and branches

[#329](https://github.com/voidbrain/coordinator/pull/329): B-024 closed with the owner's OK: #243 closed, four stale branches deleted.

## 2026-12-10 — Blueprints evaluated

[#331](https://github.com/voidbrain/coordinator/pull/331): F-027-T05 closed with the 🏗️ Blueprints evaluation in docs/ideas/blueprints.md (owner 2026-12-10, "evaluate"); F-027-T03 gains the owner's Blueprints questions; F-027 stays open.

## 2026-12-10 — Clay joins the solution

[#332](https://github.com/voidbrain/coordinator/pull/332): 🗿 Clay (voidbrain/Clay) added to .solution.json, its areas at the end of the order (owner: "plan but dont change priority"), macro-area UI & Bricks.

## 2026-12-10 — Blueprints joins the solution

[#334](https://github.com/voidbrain/coordinator/pull/334): 🏗️ Blueprints (voidbrain/Blueprints) added to .solution.json, its areas after nerv:models-and-pilots (owner: "Blueprints earlier"), macro-area Domain & Hardware.

## 2026-12-10 — Blueprints CAD and aero areas

[#336](https://github.com/voidbrain/coordinator/pull/336): blueprints:cad and blueprints:aero after blueprints:wiring; first owner answers on the J. F. Sebastian Army idea.

## 2026-12-10 — Blueprints areas normalized

[#337](https://github.com/voidbrain/coordinator/pull/337): Blueprints areas normalized to four (designs-and-mcp, app, cad-and-analysis, maintenance), same place in the order (voidbrain/Blueprints#4); corrects the blueprints:cad and blueprints:aero refs of #336.

## 2026-12-10 — Clay areas normalized; J. F. Sebastian Army answers

[#338](https://github.com/voidbrain/coordinator/pull/338): Clay areas normalized to four (mocks-and-mcp, app, bricks-adoption, maintenance; voidbrain/Clay#4); the owner's answers on 👺 J. F. Sebastian Army recorded in its idea note.

## 2026-12-10 — J. F. Sebastian Army evaluated

[#339](https://github.com/voidbrain/coordinator/pull/339): F-027-T06 implemented with the 👺 J. F. Sebastian Army evaluation in docs/ideas/jf-sebastian-army.md (owner 2026-12-10, "evaluate"); F-027-T03 gains the owner's questions J0 to J6; F-027 stays open.

## 2026-12-11 — River v2, agenda and Summary table pinned

[#342](https://github.com/voidbrain/coordinator/pull/342): owner "ok reorder. river v2, agenda and summary table and their dependecies": nerv:F-181-T12, nerv:F-171-T03, nerv:F-166-T33, bricks:F-044-T01, nerv:F-166-T30, bricks:F-003-T08 and nerv:F-198-T05 pinned at the top of docs/solution-positions.json.

## 2026-12-11 — Calendar pinned after the agenda

[#343](https://github.com/voidbrain/coordinator/pull/343): owner "i told to prioritiza agenda but i meant calendar too": nerv:B-297-T01, F-181-T07, F-181-T10, F-170-T16, F-170-T09, F-170-T10 and F-170-T30 pinned after nerv:F-171-T03; nerv:F-170-T26 after bricks:F-003-T08.

## 2026-12-11 — Queue A batch 19

[#347](https://github.com/voidbrain/coordinator/pull/347): B-019-T02 gets its same-repository test (fails on the 12.8.0 backlog-index copy, passes on 12.9.2); F-043-T01 split as its note proposed, the store changes recorded as F-043-T04; F-043-T01 and F-043-T03 not started (agent context).

## 2026-12-11 — Queue A batch 20

[#348](https://github.com/voidbrain/coordinator/pull/348): F-043-T04, the trend store: merged_prs keeps created_at, a runs table keeps the CI runs the poller reads, step_hours keeps baseline and actual agent hours (one git cat-file --batch), step_dates keeps the last close day; tests failing first.

## 2026-12-11 — Queue A batch 21

[#349](https://github.com/voidbrain/coordinator/pull/349): F-043-T01, trend_stats per week and repository on the F-043-T04 store (steps closed in their last close week, baseline hours, accuracy, merged PRs and lead time, CI runs; weeks a number or all); F-043-T03, audits over time and when an enforced audit went due; tests failing first. Finding classes matched by words: an assumption, owner question in F-043-T03.

## 2026-12-11 — main `b7482fa`

PRs #167 to #349 (182) merged on green CI; main CI run 48723979860 green. Closed B-020, B-022, B-023, F-038, F-042 and 9 steps; B-016, B-018, B-021, F-037, F-039 verified, waiting on a P1 review; F-040-T03, F-043-T01, T03, T04 not yet live.

[#350](https://github.com/voidbrain/coordinator/pull/350): Queue A batch 22 reconcile (`npm run reconcile:draft`: every PR green, none failed). Live checks read the running live index read-only (service started 2026-12-10 19:51 on `7daf397`, snapshot 2026-12-11T06:27Z): work_graph sends its 2.19 MB answer once in structuredContent (B-022-T01), serves 433 records with step counts (F-033-T34), F-024-T08 Waiting on its date (F-033-T15); project_health serves findings (F-033-T33); solution_areas counts implemented steps apart (B-021-T01); record_lookup serves proposals (F-042-T01). Steps closed in open records: F-007-T01, F-012-T05, F-027-T06, F-033-T15, F-033-T30, F-033-T33, F-033-T34, F-040-T01, F-041-T01.

P1 records left open with every step verified: B-016, B-018, B-021, F-037, F-039 have no fresh-context review recorded for their code (pull requests, "Independent review"); each closes after one, or the owner's "No review". B-019 (P3, both steps verified) stays open: the 2026-12-10 maintenance review has an open outcome linking it, so it closes with the next maintenance review. F-042 closed on #323's design review; B-023 is documentation only. Not live yet: #326 (F-040-T03), #348 and #349 (F-043-T04, T01, T03): the service checkout is at `ad76ef1` but the process still runs `7daf397`; they close once the owner restarts it on main.

Named by no record, and needing none: view refreshes (#168, #191, #205, #213), order and position changes (#177, #182, #221, #262, #264, #279, #280), dependency bumps (#252, #288), documentation and record-only PRs (#187, #214, #218, #233, #274, #277, #278). `check:freshness` also lists `review/pr246`: no such branch is on GitHub; it is a leftover local ref (`refs/remotes/review/pr246`, already in main) in the shared repository, not created by this batch, left for the owner.

## 2026-12-11 — main `174a810`

PR #350 merged on green CI (main CI run 48729841913). Closed B-018, B-021, F-037 after a fresh-context review; B-016 waits on the owner, F-039 on its 2026-12-14 run; opened B-026.

[#351](https://github.com/voidbrain/coordinator/pull/351): records the 2026-12-11 fresh-context design review (main session, origin/main `174a810`, full suite 221/221). No findings on B-018 (#305: the test fails with a UTC default today and passes under UTC, Los Angeles and Kiritimati), B-021 (#322, #324: the test fails with the old hours sum) and F-037 (#281, #319: check-harness --strict exits 0 at 12.9.2); all three closed and archived. B-016 (#281, #308, #319): no code findings, stays open: the owner's answer on the order (template 🦺 project-harness:F-135 first) was "ok? dunno", not a clear yes, so closing waits for the owner to confirm the Coordinator going first. F-039 stays open for its due run (2026-12-14); its finding is B-026 (P3): project_health reads review folders and dates differently from check:freshness (src/health.mjs:148 dotted dirs, :149 case-sensitive flat names, runsOf :107 impossible dates and any date-prefixed file).

[#352](https://github.com/voidbrain/coordinator/pull/352) (Queue A batch 23): B-026-T01 implemented (failing test first, then `src/health.mjs` reads review dirs, flat names and dates by check:freshness's rules); F-012's Components links to bricks:F-001, F-002, F-004 dropped, since Bricks closed and archived them (its batch 22 reconcile), which made `check:solution` fail.

[#353](https://github.com/voidbrain/coordinator/pull/353): owner priority "river v2" (2026-12-11), after the owner answered the second design pass: bricks:F-033-T07, T08, T09, T10, T11, T12, T05, then nerv:F-181-T13, T14, T16, T17, T15, T18, T21, T19 pinned right after nerv:F-181-T12.

[#354](https://github.com/voidbrain/coordinator/pull/354): owner reorder "Reorder this way" (2026-12-11): project-harness:F-140-T01 (built backlog views by default, every project) and coordinator:B-027-T01 pinned right after bricks:F-033-T05, because every project but NERV still commits docs/BACKLOG.md and parallel record PRs conflict on it.

## 2026-12-11 — main `ce714ad`

PRs #351, #352, #353, #354 merged on green CI (main CI run 48777827580). #351: B-016, B-018, B-021, B-026, F-037, F-039; #352: B-026, F-012; #354: B-027 (described in the `174a810` entry above). #353 is an owner reorder (river v2), named by no record and needing none.

Queue B batch 12: Harness 12.9.2 → 13.0.0 reconcile with built backlog views (B-027-T01 implemented): docs/BACKLOG.md leaves git and is published on `backlog-views` from the first push to main after this PR.

2026-12-11: PR #357, Clay's six current areas replace its four old ones in docs/solution-areas.json, at the end of the order (the live index reported clay:specs missing; owner report).

2026-12-13: PR [#360](https://github.com/voidbrain/coordinator/pull/360), idea note only: 👺 J. F. Sebastian Army gains a house world, real-world control proposals and a Coral Edge TPU on board (owner answers in chat); the name stays.

## 2026-12-13 — main `c8f4baa`

Health sweep #363: PRs #355–#360 (6) merged with no failing check; 2 implemented steps closed on green main CI, 1 records archived. Harness reconcile not done here.

[#363](https://github.com/voidbrain/coordinator/pull/363), records only, solution health sweep of 2026-12-13 on main `c8f4baa`: the CI of every PR merged since the previous entry was read (none failed).

Closed, each with its PRs and the green main run of its last PR's landing commit on the step: B-026-T01, F-033-T36. Archived: B-026.

Kept implemented: F-040-T03, F-043-T01, F-043-T03, F-043-T04 (held by their own notes).

Recorded: B-029 (the serve-loop test fails under machine load; passed alone 3 of 3). The merged branch review/pr246 is still on the remote: not deleted here (not created by this sweep), left to the owner.

## 2026-12-13 — main `e3e57b2`

Coordinator queue sweep [#366](https://github.com/voidbrain/coordinator/pull/366), records only: PRs #361–#364 merged on green CI; 6 implemented steps closed, 4 records archived. Harness reconcile not done here.

PRs read: #361 F-044; #362 F-027, idea note; #363 the previous sweep, records only; #364 F-039, F-041.

Closed, each with its PRs and the green main run on the step: F-044-T01, F-039-T03, and F-040-T03, F-043-T01, F-043-T03, F-043-T04, now live (the service runs on 4d5d3a6 since 2026-12-13 22:12; checked on a copy of its index). Archived: F-044, F-040, F-041, B-019.

Kept open: B-016-T01 (waits on the owner's clear yes on the order), F-039-T01 (closes when its due run comes up on its own, 2026-12-14). The merged branch review/pr246 is still on the remote: not deleted (not created by this sweep), left to the owner.

## 2026-12-13 — merge train #370

Merge train #370: #366, #367, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-13 — merge train #373

Merge train #373: #368, #369, #371, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — main `a0f780b`

Backlog reconciliation sweep [#387](https://github.com/voidbrain/coordinator/pull/387), records only: PRs #365–#385 merged on green CI; 15 implemented steps closed, 7 records archived. Main CI run 49238669007 green at a0f780b.

PRs read: #365 F-039; #370 train (#366, #367: B-029); #372 F-007; #373 train (#368 B-030, #369 audit, #371 F-033), named by its own entry above; #374, #377, #380, #381, #383, #384 B-030; #375 B-028; #376, #385 F-043; #378 F-012; #379 B-028, B-030, F-043; #382 F-045.

Closed, each with its PRs and the green main run on the step: B-028-T01, B-029-T01, B-030-T01 to B-030-T07, F-007-T02, F-012-T02, F-033-T35, F-043-T02, F-043-T05, F-045-T01. The service steps are live: the service runs a0f780b since 2026-12-14 08:50, checked through its MCP tools (work_graph answers the open part; second calls of project_health, gap_review and trend_stats under 300 ms; project_health serves harnessOptIns and the sweep debt). Archived: B-028, B-029, B-030, F-007, F-033, F-043, F-045.

Kept open: B-016-T01 (waits on the owner's clear yes on the order), F-039-T01 (closes when its due run comes up on its own), F-039-T02 (verified, waits with F-039-T01); F-012-T03 is in review in its own PR (#386). The merged branch review/pr246 is still on the remote: not deleted (not created by this sweep), left to the owner.

## 2026-12-14 — merge train #388

Merge train #388: #386, #387, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-14 — main `810cfe7`

PRs #388, #389, #390 merged on green CI. #388: no record; #389: F-018, F-027, F-028; #390: F-046. Records PR #392: F-027-T03 and F-027 close, every idea decided.

Owner decisions of 2026-12-14 on the last three ideas, all kept as ideas: the small robots read as two ideas (the robot duck, the camera robot), the solar patrol wing after the Gremlin flies, the underwater drone after the CPS 5 design.

[#393](https://github.com/voidbrain/coordinator/pull/393): docs only, no product record (F-027 closed in #392). [docs/ideas](../ideas/README.md) gains an "Evaluated tools" table so a turned-down tool is not proposed again: XERJ on trial (𖣂 NERV:F-219), OpenCLI and mcpfs not adopted, with reasons.

## 2026-12-14 — main `78a1af1`

Coordinator queue closing sweep [#394](https://github.com/voidbrain/coordinator/pull/394), records only. PRs #391, #392, #393 merged on green CI (main CI green at 78a1af1); #391: F-047; #392: F-027; #393: named in the entry above.

Closed: B-016-T01 and B-016 (archived): ci.yml runs `check:archive-recap` and it passes at 78a1af1; the order question is settled, the template shipped the check first (🦺 project-harness:F-135-T01, v10.0.0) and this project is on v14.1.0. F-039-T01 and F-039-T02: evidence holds; F-039 stays open until the due run of 2026-12-20 comes up on its own. The remote branch review/pr246 is already gone; its stale tracking ref was pruned.

## 2026-12-14 — step categories (🦺 Harness:F-127-T03)

[#397](https://github.com/voidbrain/coordinator/pull/397), records only: every step names its category, from `work-items.mjs categories` and the owner's answer of 2026-12-14 (only the rows without a proposal named); `workItems.categoryRequired: true` records the project as migrated. 13 open steps: 9 code, 4 owner-check. 172 verified and closed steps: 139 code, 23 owner-check, 6 evaluation, 4 docs.

## 2026-12-14 — main `1ce63e8`

Closing sweep, records only ([#402](https://github.com/voidbrain/coordinator/pull/402)): PRs #391–#401 merged on green CI. Closed F-046, F-047, F-048 and F-049.

## 2026-12-14 — DOMAINS "Spares for a BOM"

Docs only ([#403](https://github.com/voidbrain/coordinator/pull/403)): the row's contract is written (blueprints:F-002-T02, merged as Blueprints#35; consumer nerv:F-159-T07, nerv#1695); no coordinator record changes.

## 2026-12-14 — Instructed reorders: areas, Workshop pin, Blocks after Bricks

Docs only, owner in chat 2026-12-14, no coordinator record changes: [#405](https://github.com/voidbrain/coordinator/pull/405) moves project-harness:templates-and-rules before nerv:workshop-and-planning ("7 9 10 if they are not blocked"; coordinator:live-index-migration stays, every open step waits on 15 Dec or the owner); [#406](https://github.com/voidbrain/coordinator/pull/406) pins nerv:F-174-T11, the Coding page (nerv#1703), first in `now` ("coding page up"); [#407](https://github.com/voidbrain/coordinator/pull/407) puts the 🧊 Blocks areas right after 🧱 Bricks (after F-050, #404).

## 2026-12-14 — merge train #409

Merge train #409: #404, #405, #406, #407, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — main `89871fe`

Closed F-051 (F-051-T01) on its merged PR #410 and green CI: the 14.2.2 reconcile is on main. Closed in #411, the 14.4.0 reconcile, because `check:overlap` read the two reconcile steps as alike.

## 2026-12-15 — main `581db02`

Closed F-052 (F-052-T01) on its merged PR #411 and green CI: the 14.4.0 reconcile is on main. Closed in the 14.5.0 reconcile (F-053), because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-15 — main `28d969a`

Closed F-053 (F-053-T01) on its merged PR #412: the 14.5.0 reconcile is on main. Closed in the 14.5.1 reconcile (F-054), because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-15 — main `b21b1b9`

Closed F-054 (F-054-T01) on its merged PR #413: the 14.5.1 reconcile is on main. Closed in the 14.5.2 reconcile (F-055), because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-15 — merge train #417

Merge train #417: #416, #415, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #424

Merge train #424: #421, #422, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #427

Merge train #427: #418, #423, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #428

Merge train #428: #425, #426, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-15 — merge train #432

Merge train #432: #429, #431, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-16 — main `19dc959`

PRs #414, #417, #419, #424, #427, #428, #432 merged on green CI. #414: F-055; #419: F-056; the rest are merge trains, logged above.

Closed F-055 (F-055-T01) on its merged PR #414: the 14.5.2 reconcile is on main. Closed in the 14.8.1 reconcile (F-057), because `check:overlap` reads the two reconcile steps as alike.

## 2026-12-16 — night sweep #434, main `b6ed4ab`

#419 (records-only for F-056) names F-056-T01 to T04 as "recorded": they stay planned. F-056-T01 is the owner's decision, which waits until the Mosaico arrives (#421), and T02 to T04 depend on it. `check:freshness` warns about #419 until it leaves the 14-day window (2026-12-29).

Closed steps on merged PRs with green CI, flake history read (the branch CI failures of 2026-12-14 to 12-16 are the record-naming check, plus the B-032 tests on the 14.8.0 reconcile branch, fixed in 14.8.1 by #433; no test failed on main): B-031-T01 (#418), B-032-T01 (#423), B-032-T02 (#429), F-006-T03 (#408), F-024-T08 (#416), F-034-T01 (#426), F-034-T05 (#430), F-050-T01 (#404), F-057-T01 (#433). Closed records: B-032, F-024, F-050, F-057. B-033-T01 (#431) stays implemented: 0 `.next` copies at 01:47Z, but its Check reads the live folder a day after the release (2026-12-15 23:24Z).

Removed merged, clean worktrees and their branches: queue/xb-1215, docs/domains-spares-bom-contract, chore/harness-14.2.2, queue/cp-1215; the remote branch review/pr246 was already gone (stale tracking ref pruned).

## 2026-12-16 — Instructed reorder: doable areas with under 10 h left

Docs only, owner in chat 2026-12-16 ("move up all the areas where remaining hours are less than 10, if they are doable"), no coordinator record changes: [#441](https://github.com/voidbrain/coordinator/pull/441) moves coordinator:live-index-migration, nerv:ci-and-tests, blueprints:app, grover:alerts, nerv:grover-alerts, fpvbuddy:bricks-adoption, nerv:multi-node, gauntlet-protocol:runner-and-tools and nerv:gauntlet-coverage right after project-harness:templates-and-rules (agent-ready hours at least half of the hours left, live index 2026-12-16 19:30).

## 2026-12-17 — Instructed reorder: the River first, then the Coding page

Docs only, owner in chat 2026-12-17 ("complete all river tasks. after that all code page tasks"; "reorder now"), no coordinator record changes: [#443](https://github.com/voidbrain/coordinator/pull/443) pins first, in docs/solution-positions.json's now list, the open River steps (nerv:B-435, nerv:F-221, nerv:F-238, nerv:B-356-T01, nerv:B-368, nerv:B-434-T02, nerv:F-185-T33, nerv:F-181-T41/T46/T47, nerv:B-352-T02, bricks:B-074-T01, bricks:B-075-T01), then the open Coding page steps (nerv:F-174); the earlier pins follow unchanged.

## 2026-12-17 — Area order readable again; maintenance area

Docs only, owner in chat 2026-12-17 (pasted index problems): [#444](https://github.com/voidbrain/coordinator/pull/444) shortens item 9's note in docs/solution-areas.json to the 300-character limit (the index refused the whole area order since #441) and adds the maintenance area that coordinator:F-051-T01 to F-055-T01 name to docs/areas.json.

## 2026-12-17 — River pins: the Bricks pool and card fixes, the stuck card and the night card

Docs only, owner in chat 2026-12-17 ("complete all river tasks"; the night allow card): [#445](https://github.com/voidbrain/coordinator/pull/445) pins bricks:B-076-T01 and B-077-T01 (found by nerv#1878 and #1879), nerv:B-435-T04 (the stuck card) and nerv:F-185-T35 (the global night allow card) after bricks:B-075-T01, with the River steps.

## 2026-12-17 — merge train #446

Merge train #446: #445, #442, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

Pin nerv:B-439 after the River steps (#447): owner 2026-12-17 "yes pin B-439 after river".
Pin nerv:B-364-T03 and nerv:B-441 above the River (#447): owner 2026-12-17 "nerv:B-441 ok if solves".
Pin nerv:F-239-T01 first (#448): owner 2026-12-18 "F-239 top, F-087 no".
Pin nerv:B-437-T01 after F-239-T01 (#449): API queue jobs cannot report progress; queues A and B on claude-sdk since owner 2026-12-18.
Pin nerv:F-240-T01 first, above nerv:F-239-T01 (#450): owner 2026-12-18 "ok" (F-240: steps awaiting verification are verified automatically).
Pin nerv:F-178-T18 first, above nerv:F-240-T01 (#452): owner 2026-12-19 "move NERV:F-178-T18 top" (NERV may pin Bricks to a next build).
- Pin nerv:B-441-T06 first, above nerv:F-178-T18 (#453): owner 2026-12-19 "NERV:B-441-T06 move up yes"; the River shows each queue's state and wait reason.
- Pin nerv:B-459-T01, bricks:F-033-T40, nerv:F-181-T50, bricks:F-033-T42, nerv:F-241-T03 after nerv:B-441-T06 (#454): owner 2026-12-19 "y" (River groups A-C: CI flake, train CI segments, review state).
- Idea added: HaloOS on the DJI Goggles 2, live video out (#455): owner 2026-12-20 in chat; awaiting the owner's decision, not adopted.
- Idea amended: the three Halo apps corrected (CosmoStreamer and SquirrelCast are receivers, HaloOS is the only goggles-side option and a mod on stock firmware) and the research/RE spike added, native video-out is the DJI-Fly USB protocol (#456): owner 2026-12-20 in chat; awaiting the owner's decision, not adopted.

## 2026-12-20 — Full audit, coordinator

Full periodic audit at baseline `dd74f12` (all eight areas were stale since 2026-12-13, so `check:audits` with `audit.enforce` blocked open Coordinator PRs): [#457](https://github.com/voidbrain/coordinator/pull/457) adds [the dated report](../audits/2026-12-20-coordinator-full.md) and its scope manifest. 322/322 tests pass; both code-scanning alerts fixed, Dependabot 0, no secrets; B-031 loopback-auth fix verified live; no new confirmed defects and no new IDs — the five findings are report-only or already tracked (F-012 over budget, template-doc scripts, a closed-PR branch, B-031-T02, B-033-T01 live check). The audit freshness block on Coordinator PRs is lifted on merge.

## 2026-12-21 — Reconcile sweep (records only)

[#459](https://github.com/voidbrain/coordinator/pull/459). Live views: no ledger header; `check:freshness` on main dffba98 matched the merged PRs to their steps. Main CI green on every merge since 2026-12-15, no failed run. Closed B-035 (B-035-T01): #439 merged on green CI, checked live in the service log (2026-12-19 08:48Z). Kept implemented: B-033-T01. Its live check fails again: a `.next` copy from a rebuild cut by the 2026-12-19 restart is about 40 h old, and no restart has run since to clean it. The step says what to read after the next restart. Stays open, reason recorded: F-034-T03 (owner step, named by #435). The signs that the write token is in place are noted on F-034, and the owner confirms. F-056-T01 to F-056-T04 (named by #419, which only opened them; T01 waits for the device). Also noted on B-037: a false positive of the derived closer. Not done here: the cross-project audit and gap review are due (F-039; last run 2026-12-13), and so is the F-012 record-budget move named by the #457 audit. Run as part of the owner's 2026-12-20 order "Full sweep, all repos but dont need to hurry and clog everything. can be distribuited."
## 2026-12-21 — Harness 14.8.1 → 14.9.0

F-058-T01 ([#458](https://github.com/voidbrain/coordinator/pull/458)): reconciled to Harness 14.9.0 (with 14.8.2). Copied from the tag: tools/merge-when-green.mjs (records-only PRs land in their own trains before code trains; fork PRs never join a train), tools/work-items.mjs, tools/rule-load.mjs and nine pages under docs/agents/ (audit-outputs.md takes text moved out of audit.md and audit-findings.md). Adapted from the template diff, project lines kept: the AGENTS.md ask-first worktree-sweep exception, the F-154-T01 closing rule (a closed record stays in place from F-154-T02; the year archive is frozen) in BACKLOG-RULES, the archive README, the layout's Closed row and the backlog pages, and the later-checks paragraph in step-fields.md. Skipped: the Angular files (no Angular stack). Run as part of the owner's 2026-12-20 order "Full sweep, all repos but dont need to hurry and clog everything. can be distribuited.", although the template backlog is not empty.

## 2026-12-21 — Closing sweep (records only)

[#461](https://github.com/voidbrain/coordinator/pull/461). Main CI green on every merge since #458. Closed F-058 (F-058-T01): #458 merged on green CI (run 50702151902), `check-harness --strict` matches v14.9.0 on main 1b69569. Kept implemented: B-033-T01, a live check: after the 10:26Z service restart the live folder holds no `.next` copy; close at the next sweep if it still holds none a day on. F-034-T03 and F-056-T01..T04 stay open as recorded in #459.

## 2026-12-21 — merge train #463

Merge train #463: #461, #462, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — Harness 14.9.0 → 14.9.1

[#466](https://github.com/voidbrain/coordinator/pull/466): reconciled to Harness 14.9.1 (Harness B-201-T01: a claim never holds the AGENTS.md placeholder resource `npm run new` writes, so two steps whose only resource is the placeholder can both be claimed; a real shared resource still conflicts). Copied from the tag byte for byte: tools/task-claims.mjs, tools/work-items.mjs, docs/agents/parallel-work-tasks.md (each was byte-equal to its v14.9.0 source before). No adapted file changed in the release; the release's Angular check-conventions fix does not apply (no Angular stack). Nothing forked. Maintenance review recorded (inputs changed by template copies only).
## 2026-12-21 — Sweep 2 (records only)

#465. Main CI green since #461. F-034-T03 marked implemented: daily bot PRs open in every repository since 2026-12-16 (coordinator#436 first); the owner's ok stays open. F-056-T01 to T04 stay planned (#419, owner and device, above).

## 2026-12-21 — Coordinator lane triage (records only)

[#468](https://github.com/voidbrain/coordinator/pull/468). Main CI green at 7f70808. Closed F-039 (F-039-T04): the cross-project audit and gap review ran on their own due date (2026-12-20), #462 merged on green CI; the record's closing condition was met. Kept implemented: B-033-T01, two `.next` copies from the 11:13Z and 13:31Z service restarts, neither a day old. B-037-T01 left planned: coding-job draft #451 (green CI) holds its work and waits for a review. The other open steps wait on the owner or on component steps.

## 2026-12-21 — merge train #471

Merge train #471: #469, #470, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-21 — Coordinator lane triage 2 (records only)

[#476](https://github.com/voidbrain/coordinator/pull/476). F-059-T01 set ready: no prerequisites, no owner question, a docs page only. B-039-T01 stays ready, not closed: #473 only recorded B-039, and NERV coding job #475 (green CI, open) holds the fix. F-006-T01 waits on grover:F-008-T03 and nerv:F-122-T02, F-012-T06 on nerv:F-130-T13, hobo:F-010-T02, grover:F-020-T07 and fpvbuddy:F-008-T06 (all planned on their main branches today); F-056-T02 on the owner's F-056-T01 and F-056-T04.

## 2026-12-21 — B-039-T01 closed, B-040 opened (records in #477)

[#477](https://github.com/voidbrain/coordinator/pull/477). B-039-T01 closed: #475 merged on green CI, main CI run 50851838414 green at cc7f8bf. B-040 opened (P3): live-index-install.md says nine repositories in sections 1 and 8, but the live index reads twelve; B-040-T01 ready (0.25 h, docs).

## 2026-12-21 — merge train #478

Merge train #478: #477, #474, merged together from main and tested by one CI run; each PR keeps its own merge commit and its own record names.

## 2026-12-22 — Closing sweep (records only)

[#484](https://github.com/voidbrain/coordinator/pull/484). Main CI green on every merge since #478 (last: run 50992720950 at 72adbe5). Closed B-037 (#451), B-040 (#481) and the step F-059-T01 (#477); archived B-036, B-038 and B-039, whose steps were already closed. Kept implemented: B-033-T01, five `.next` copies from 2026-12-21 in the live folder, none a day old yet. F-059-T02 and T03 got the area their first step has. B-043-T01 was implemented by #482, merged during this sweep, and is not verified here. `check:freshness` also names F-056-T01 to T04: #419 only opened them and they wait for the device, so they stay open.

## 2026-12-22 — Archive entries B-025 and B-024 whole again (#488)

Records only: a merge of two entries added at the same place had moved the closing lines of B-025 into B-024 (project-harness B-219). Both are back as they were, B-025 from 818acfd477dd and B-024 from 36a9e068c415, with every line main had since kept.

## 2026-12-23 — main `f497c32`

Closing sweep #500, records only: B-044-T01, F-061-T03, F-061-T07 and F-062-T02 closed (B-044, F-062). Left implemented: B-033-T01 (live check fails), F-064-T01 (live read).

## 2026-12-24 — main `2d79024`

Idea only, no record: the DJI ROMO commanded by NERV ([docs/ideas/dji-romo.md](../ideas/dji-romo.md)), lowest priority, owner 2026-12-24 ([#506](https://github.com/voidbrain/coordinator/pull/506)).

## 2026-12-28 — Full audit on main `3400592`

[#515](https://github.com/voidbrain/coordinator/pull/515): [the report](../audits/2026-12-28-coordinator-full.md), all eight areas. Opened B-051, B-052, B-053, F-069 and the step B-033-T02 from its findings; F-006-T04 planned beside it. Records only.

## 2026-12-28 — main `3012dfc`

Records whose steps were all closed, read again on main by a reader who did not build them, records only ([#521](https://github.com/voidbrain/coordinator/pull/521)): B-031, B-043, B-046, F-034, F-060 and F-064 archived.
