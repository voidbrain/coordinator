# <a id="top"></a>Coordinator backlog

Current work ledger, reviewed 16 December 2026 against main `19dc959`. PRs #414, #417, #419, #424, #427, #428, #432 merged on green CI. #414: F-055; #419: F-056; the rest are merge trains, logged above.
Cross-repository work only; each component's work lives in its own backlog. [Rules](BACKLOG-RULES.md) · [Archive 2026](archive/backlog-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 25.5 h agent + 3 h owner across 22 open steps of 8 features and 3 other records. 0.25 h of actual effort recorded on 1 step. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-031"></a>[🐞 B-031](#top)

**A NERV coding job's code reads the live index on 127.0.0.1:7380 without authentication**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h agent + 0.25 h owner | — | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: B-031-T01 — Failing tests first, then a token on the live index's /mcp and screen, read by NERV and Claude Code from a file job code cannot read (Implemented; verification pending).

| | |
|---|---|
| **Issue** | The live index (F-024-T04) answers its MCP read tools and screen on 127.0.0.1:7380 with no authentication, by design (loopback only). NERV's coding jobs keep loopback open in their sandbox (owner decision nerv:B-378-T03, C: NERV's own loopback services get a token, the rest stays open), so a job's code can call record_lookup, waiting_on_me or blocked_by and read every repository's record titles, private ones included, and commit them to its branch. Found by the security review of NERV PR #1758 (nerv:B-378), 2026-12-15. |
| **Reproduce** | From any local process (as a job's sandboxed code is): curl -s -X POST http://127.0.0.1:7380/mcp -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' answers the tool list without a token |
| **Check** | A call to /mcp or / without the index's token is refused; NERV and the owner's Claude Code still read it with the token, kept in a file a NERV job cannot read (outside its sandbox allow list); failing-first tests for no token, a wrong one and the right one |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="b-031-t01"></a>B-031-T01 — Failing tests first, then a token on the live index's /mcp and screen, read by NERV and Claude Code from a file job code cannot read | — | 0 h | 3 h | Implemented; verification pending | — | [B-031-T02](#b-031-t02) | security-baseline | 🤖 | [PR #415](https://github.com/voidbrain/coordinator/pull/415) recorded; [PR #418](https://github.com/voidbrain/coordinator/pull/418) implemented |
| 🟢 Small | <a id="b-031-t02"></a>B-031-T02 — Owner: give NERV and Claude Code the live index token after the update | — | 0 h | 0 h agent + 0.25 h owner | Planned | [B-031-T01](#b-031-t01) | — | security-baseline | ⏳ 🧑‍🔧 | [PR #418](https://github.com/voidbrain/coordinator/pull/418) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 3 h agent + 0.25 h owner | 0 of 2 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-031.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-031-T01: [PR #415](https://github.com/voidbrain/coordinator/pull/415) recorded; [PR #418](https://github.com/voidbrain/coordinator/pull/418) implemented · B-031-T02: [PR #418](https://github.com/voidbrain/coordinator/pull/418) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-032"></a>[🐞 B-032](#top)

**record_document omits a record's note fragments (docs/work/notes/<ID>/*) since harness 14.6.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟡 Medium | 3.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-032-T01 — record&#95;document returns the record's note fragments in harness order, with a test across the index build and the tool (consumer nerv:B-425-T01) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | project-harness v14.6.0 (B-189) moved record notes into one fragment file per note under docs/work/notes/<ID>/. The live index's record_document returns the raw record file at the index commit, so a record's notes are missing from its text. First consumer: nerv:B-425-T01 (NERV PR #1805), which reads a record's text through record_document. Searched 2026-12-15: no existing record on record_document or note fragments (F-031-T01 built the tool; open PRs #418 #421 #422 do not touch it). |
| **Reproduce** | Take a record whose notes are fragments under docs/work/notes/<ID>/ in an indexed repository; call record_document {ref: repo:ID}; the text holds no note |
| **Check** | record_document also returns the record's note fragments (docs/work/notes/<ID>/*, in the order the harness defines); a test across the index build and the tool |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-032-t01"></a>B-032-T01 — record&#95;document returns the record's note fragments in harness order, with a test across the index build and the tool (consumer nerv:B-425-T01) | — | 0 h | 2 h | Implemented; verification pending | live-index-migration | [PR #423](https://github.com/voidbrain/coordinator/pull/423) record and fix |
| 🟡 Medium | <a id="b-032-t02"></a>B-032-T02 — record&#95;document rewrites relative links inside note fragments and names skipped note files | — | 0 h | 1.5 h | Implemented; verification pending | live-index-migration | [PR #429](https://github.com/voidbrain/coordinator/pull/429) tests and fix |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 3.5 h | 0 of 2 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-032.md) · [Notes](work/notes/B-032/)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-032-T01: [PR #423](https://github.com/voidbrain/coordinator/pull/423) record and fix · B-032-T02: [PR #429](https://github.com/voidbrain/coordinator/pull/429) tests and fix. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="b-033"></a>[🐞 B-033](#top)

**Rebuilds leave index.sqlite.*.next files in the live data folder**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-033-T01 — Failing test, then remove .next copies of stopped rebuilds (Implemented; verification pending).

| | |
|---|---|
| **Issue** | On 2026-12-15 the live index's data folder held 15 index.sqlite.<uuid>.next files (about 3 MB each, dated 2026-12-13 to 12-14): rebuild copies that were never moved over the cache nor removed. Likely cause, unconfirmed: a rebuild stopped by the B-030 timeout (the worker is terminated) never reaches rebuildOne's finally that removes its .next copy. |
| **Reproduce** | ls ~/.coordinator-index/*.next on the base that runs the index (read only; never touch the live folder from a session). |
| **Check** | A failing test first: a rebuild stopped mid-way (timeout or worker exit) leaves no .next file; serve removes leftover .next files older than a day at start; the live folder holds none a day after the release. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="b-033-t01"></a>B-033-T01 — Failing test, then remove .next copies of stopped rebuilds | — | 0 h | 1.5 h | Implemented; verification pending | live-index-migration | [PR #426](https://github.com/voidbrain/coordinator/pull/426) record only; [PR #431](https://github.com/voidbrain/coordinator/pull/431) implemented |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-033.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-033-T01: [PR #426](https://github.com/voidbrain/coordinator/pull/426) record only; [PR #431](https://github.com/voidbrain/coordinator/pull/431) implemented. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-006"></a>[✨ F-006](#top)

**NERV delivers Grover alerts end to end**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.25 h agent + 0.5 h owner | `grover:F-008-T03`, `nerv:F-122-T02` | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-006-T03 — Update Grover's rows: context.probeKind sent, its own notice path built (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Coordinates Grover alert delivery end to end: Grover raises alerts (grover:F-008), NERV connects to Grover's hub over MCP (nerv:F-123) and delivers the alerts to the owner (nerv:F-122). This record owns the `grover_alerts` contract and the end-to-end check. |
| **Reproduce** | Grover `docs/DESIGN.md`, "Alerts" and "NERV"; NERV `docs/decisions/grover-alert-delivery.md` (nerv#747); raise an out-of-range reading on a running hub once grover:F-008-T03 and nerv:F-122-T02 land. |
| **Check** | An alert raised on a running Grover hub reaches the owner through NERV; the contract and the check are in docs/SOLUTION.md. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-006-t03"></a>F-006-T03 — Update Grover's rows: context.probeKind sent, its own notice path built | — | 0 h | 0.25 h | Implemented; verification pending | — | — | grover-alerts | 🤖 | [PR #400](https://github.com/voidbrain/coordinator/pull/400) record |
| 🟢 Small | <a id="f-006-t01"></a>F-006-T01 — Record the grover&#95;alerts contract and its end-to-end check in docs/SOLUTION.md (waits on grover:F-008-T03 and nerv:F-122-T02) | 1 h | 0 h | 1 h | Planned | `grover:F-008-T03`, `nerv:F-122-T02` | [F-006-T02](#f-006-t02) | grover-alerts | ⏳ 🤖 | [PR #38](https://github.com/voidbrain/coordinator/pull/38) dependsOn grover:F-008-T03, nerv:F-122-T02 |
| 🟢 Small | <a id="f-006-t02"></a>F-006-T02 — Owner sees a Grover alert arrive through NERV | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-006-T01](#f-006-t01) | — | grover-alerts | ⏳ 🧑‍🔧 | — |
| 🟡 Medium | **Total** | 1 h (1 of 3 steps) | 0 h (0 of 3 steps recorded) | 1.25 h agent + 0.5 h owner | 0 of 3 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #38](https://github.com/voidbrain/coordinator/pull/38) dependsOn grover:F-008-T03, nerv:F-122-T02 · F-006-T03: [PR #400](https://github.com/voidbrain/coordinator/pull/400) record. — |
| Components | grover:F-008, nerv:F-122 |
| Decisions | — |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="f-012"></a>[✨ F-012](#top)

**Bricks 🧱: shared UI library for the voidbrain projects**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h agent + 0.5 h owner | `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | — | ⏳ | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-012-T06 — Integration acceptance: the UI projects on one library release (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. Every UI project is Angular: NERV `web/src` (22), Grover `apps/client` (22), FPVBuddy (21). Each styles and builds its own status rows, cards, approval cards and fleet and battery views. NERV's dashboard migration ([nerv:F-130](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-130)) is about to produce these as Angular components, so the solution needs one contract for versions, tokens and shared components before each project copies them. |
| **Reproduce** | Compare the three projects' `package.json` (`@angular/core` 22, 22, 21) and their style sheets: no shared tokens or components. |
| **Check** | docs/SOLUTION.md records the Angular 22 contract, the design tokens (CSS custom properties matching nerv `docs/STYLE-GUIDE.md`) and the shared component contract; `voidbrain/bricks` is a solution component with its first release; the three projects pin the same release; the owner's side-by-side check. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-012-t06"></a>F-012-T06 — Integration acceptance: the UI projects on one library release | 1 h | 0 h | 1 h | Planned | `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | [F-012-T07](#f-012-t07) | solution-planning | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-012-t07"></a>F-012-T07 — Owner: look at the three apps side by side | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-012-T06](#f-012-t06) | — | solution-planning | ⏳ 🧑‍🔧 | — |
| 🟢 Small | **Total** | 6 h | 0 h (0 of 7 steps recorded) | 1 h agent + 0.5 h owner | 5 of 7 completed | | | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-012-t01"></a>F-012-T01 — Angular version contract: every UI component on Angular 22 | 0.5 h | 0 h | Completed | [PR #244](https://github.com/voidbrain/coordinator/pull/244) Angular 22 row in SOLUTION Version compatibility |
| — | <a id="f-012-t02"></a>F-012-T02 — Design-token contract matching NERV's style guide | 2 h | 0 h | Completed | [PR #378](https://github.com/voidbrain/coordinator/pull/378) implemented |
| — | <a id="f-012-t03"></a>F-012-T03 — Shared component contract from what the NERV dashboard migration produced | 2 h | 0 h | Completed | [PR #386](https://github.com/voidbrain/coordinator/pull/386) implemented; [PR #399](https://github.com/voidbrain/coordinator/pull/399) closed in the 2026-12-14 closing sweep |
| — | <a id="f-012-t04"></a>F-012-T04 — Owner: create the voidbrain/bricks library repository | 0 h | 0 h | Completed | — |
| — | <a id="f-012-t05"></a>F-012-T05 — Add voidbrain/bricks to the solution and propose its adoption | 0.5 h | 0 h | Completed | [PR #306](https://github.com/voidbrain/coordinator/pull/306); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-012-T01: [PR #244](https://github.com/voidbrain/coordinator/pull/244) Angular 22 row in SOLUTION Version compatibility · F-012-T02: [PR #378](https://github.com/voidbrain/coordinator/pull/378) implemented · F-012-T03: [PR #386](https://github.com/voidbrain/coordinator/pull/386) implemented; [PR #399](https://github.com/voidbrain/coordinator/pull/399) closed in the 2026-12-14 closing sweep · F-012-T05: [PR #306](https://github.com/voidbrain/coordinator/pull/306); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile. — |
| Components | nerv:F-130, hobo:F-010, grover:F-020, fpvbuddy:F-007, fpvbuddy:F-008 |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="f-024"></a>[✨ F-024](#top)

**Live index, phase 1 (status)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 1 h | — | [F-034-T01](#f-034-t01), [F-034-T02](#f-034-t02), [F-034-T05](#f-034-t05) | 🤖 | — | — |

💻 **→** Next: F-024-T08 — S8: two weeks of measurements, report to F-020 (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Backlogs and the dashboard trail git by hours, bookkeeping PRs are 18% of the merges of 2026-11-26, parallel agents collide on IDs and cross-repository questions need nine fresh clones ([decision page](decisions/live-index.md), "Problem"). Owner decision 2026-11-26 in chat: "2" (start the read-only live index, phase 1, steps S1 to S8) and "coordinator" (the coordinator owns the service). |
| **Reproduce** | Read the [decision page](decisions/live-index.md): its Problem section measures the lag and the bookkeeping; its "Steps, if approved" table lists S1 to S8. |
| **Check** | A read-only index, its builder a project-harness tool, its service in this repository, rebuilt from git into a `node:sqlite` cache, polls the nine repositories and serves MCP read tools and a bricks screen (F-024-T01 to T05); NERV shows it through MCP surface cards, built by nerv (F-024-T06); the owner installs it under its own launchd job on the base holding NERV's coordinator role, today NERV-01 (F-024-T07); two weeks of measurements are reported to F-020 (F-024-T08). Git stays the only truth: the index never writes a record. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-024-t08"></a>F-024-T08 — S8: two weeks of measurements, report to F-020 | 1 h | 0 h | 1 h | Implemented; verification pending | — | [F-034-T01](#f-034-t01), [F-034-T02](#f-034-t02), [F-034-T05](#f-034-t05) | live-index-migration | 🤖 | [PR #241](https://github.com/voidbrain/coordinator/pull/241) not before 2026-12-15; [PR #416](https://github.com/voidbrain/coordinator/pull/416) measurements |
| 🟢 Small | **Total** | 13.75 h | 0 h (0 of 9 steps recorded) | 1 h | 8 of 9 completed | | | | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-024-t01"></a>F-024-T01 — S1: propose the index builder to project-harness | 0.5 h | 0 h | Completed | [PR #115](https://github.com/voidbrain/coordinator/pull/115) |
| — | <a id="f-024-t02"></a>F-024-T02 — S2: service skeleton in the coordinator (node:sqlite cache, rebuild from git, service files) | 3 h | 0 h | Completed | [PR #123](https://github.com/voidbrain/coordinator/pull/123) |
| — | <a id="f-024-t03"></a>F-024-T03 — S3: poller for the nine repositories (main, PRs, CI, harness versions, audit dates) | 3 h | 0 h | Completed | [PR #125](https://github.com/voidbrain/coordinator/pull/125) |
| — | <a id="f-024-t04"></a>F-024-T04 — S4: MCP read tools (record lookup, waiting on me, blocked by X) | 2 h | 0 h | Completed | [PR #127](https://github.com/voidbrain/coordinator/pull/127) |
| — | <a id="f-024-t05"></a>F-024-T05 — S5: live dashboard screen with bricks, and the owner's install page | 3 h | 0 h | Completed | [PR #128](https://github.com/voidbrain/coordinator/pull/128) |
| — | <a id="f-024-t06"></a>F-024-T06 — S6: propose the MCP surface card to nerv | 0.25 h | 0 h | Completed | [PR #115](https://github.com/voidbrain/coordinator/pull/115) |
| — | <a id="f-024-t07"></a>F-024-T07 — S7: owner installs the index on the base holding NERV's coordinator role and places the token | 0 h | 0 h | Completed | — |
| — | <a id="f-024-t09"></a>F-024-T09 — Harness versions and audit dates in the live index cache | 1 h | 0 h | Completed | [PR #130](https://github.com/voidbrain/coordinator/pull/130) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-024.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-024-T01: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T02: [PR #123](https://github.com/voidbrain/coordinator/pull/123) · F-024-T03: [PR #125](https://github.com/voidbrain/coordinator/pull/125) · F-024-T04: [PR #127](https://github.com/voidbrain/coordinator/pull/127) · F-024-T05: [PR #128](https://github.com/voidbrain/coordinator/pull/128) · F-024-T06: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T08: [PR #241](https://github.com/voidbrain/coordinator/pull/241) not before 2026-12-15; [PR #416](https://github.com/voidbrain/coordinator/pull/416) measurements · F-024-T09: [PR #130](https://github.com/voidbrain/coordinator/pull/130). — |
| Components | nerv:F-016, nerv:F-132 |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### <a id="f-025"></a>[✨ F-025](#top)

**Reorder the solution order by drag and drop, landed as a reviewed PR**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | `nerv:F-150-T01` | — | — | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-025-T04 — Owner reorders in NERV's card and merges the PR (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-26 (late evening): reorder the working list, `docs/solution-order.md` (shown on `SOLUTION-DASHBOARD.md`), by drag and drop. The coordinator has no UI; a UI belongs to the live index phase (F-024; harness F-110 released in v10.25.0; NERV's card 𖣂 nerv:F-147). Three parts: a 🧱 bricks sortable list (bricks:F-015), the NERV live index card using it (nerv:F-150), and here the write path. The rule stays: a reorder is an owner instruction landed as a small PR that changes only the list (solution-order.md, "Rules"), and git is the only truth; a drag never writes `main` silently. F-024's phase 1 is read-only ("the index never writes a record"), so the write path is a new decision. Depends on F-024 phase work: the service and MCP tools (F-024-T02 to T04) and the card (nerv:F-147). |
| **Reproduce** | Today a reorder is a hand-edited PR to `docs/solution-order.md`; the live index (F-024) reads but cannot propose a change. |
| **Check** | A decision on how a reorder becomes a PR (F-025-T01, T02); the chosen path takes an ordered list of references, rejects unknown references and a stale base (the list changed since the card loaded it), changes only the lines between the order markers, passes `node tools/solution.mjs check`, opens a PR the owner reviews and never merges it itself, with tests (T03); the owner reorders in NERV's card, merges the PR and sees the new order on the dashboard after a refresh (T04). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-025-t04"></a>F-025-T04 — Owner reorders in NERV's card and merges the PR | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | `nerv:F-150-T01` | — | live-index-migration | ⏳ 🧑‍🔧 | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan |
| 🟢 Small | **Total** | 3.75 h | 0.25 h (1 of 5 steps recorded) | 0.25 h owner | 4 of 5 completed | | | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-025-t01"></a>F-025-T01 — Decision note: NERV opens the reorder PR (write path and guard rails) | 0.25 h | 0.25 h (stated) | Completed | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision |
| — | <a id="f-025-t02"></a>F-025-T02 — Owner decides the reorder write path | 0 h | 0 h | Completed | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision |
| — | <a id="f-025-t03"></a>F-025-T03 — The chosen write path: a reorder proposal opens a PR to the solution order | 2.5 h | 0 h | Completed | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #154](https://github.com/voidbrain/coordinator/pull/154) T03 |
| — | <a id="f-025-t05"></a>F-025-T05 — The reorder job accepts new records added to the end of the draft | 1 h | 0 h | Completed | [PR #174](https://github.com/voidbrain/coordinator/pull/174) T05 |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision · F-025-T02: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision · F-025-T03: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #154](https://github.com/voidbrain/coordinator/pull/154) T03 · F-025-T04: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan · F-025-T05: [PR #174](https://github.com/voidbrain/coordinator/pull/174) T05. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### <a id="f-034"></a>[✨ F-034](#top)

**Live index, phase 2: IDs, derived step closing, decisions pending, no header catch-up**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 7.5 h agent + 0.5 h owner | [F-024-T08](#f-024-t08) | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-034-T01 — S9: ID reservation tool, with expiry (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Planned in the decision page (decisions/live-index.md, "Steps, if approved", S9 to S11) but not a record yet. Owner 2026-12-03 in a 𖣂 nerv session agreed to record it, with one addition: the backlog header move and reconciliation log, bookkeeping the phase-1 measurements count, are not covered by S9 to S11. |
| **Reproduce** | Read decisions/live-index.md: phase 2 is a table row with no record; 𖣂 nerv's 2026-12-03 reconciliation still moved the header and listed 48 PRs by hand. |
| **Check** | S9 ID reservation, S10 derived step closing with one batched bot PR per repository per day, and the header rule (freshness warns only on a merged PR whose step is still open; project-harness:F-123), each released and in use; starts after F-024-T08's measurements and F-020-T04/T05 accept the rule changes. S11 (decisions pending) is not built: 𖣂 NERV's Your turn tab is the place (owner, 2026-12-15). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-034-t01"></a>F-034-T01 — S9: ID reservation tool, with expiry | 3 h | 0 h | 3 h | Implemented; verification pending | [F-024-T08](#f-024-t08) | — | live-index-migration | 🤖 | [PR #418](https://github.com/voidbrain/coordinator/pull/418) skipped: waits on F-034-T06; [PR #426](https://github.com/voidbrain/coordinator/pull/426) reserve&#95;id |
| 🟡 Medium | <a id="f-034-t02"></a>F-034-T02 — S10: derived step closing on green merge, one batched bot PR per repository per day | 4 h | 0 h | 4 h | Planned | [F-024-T08](#f-024-t08) | [F-034-T03](#f-034-t03) | live-index-migration | ⏳ 🤖 | [PR #418](https://github.com/voidbrain/coordinator/pull/418) skipped: waits on F-034-T06 |
| 🟢 Small | <a id="f-034-t03"></a>F-034-T03 — Owner: write token for the bot PRs | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-034-T02](#f-034-t02) | — | live-index-migration | ⏳ 🧑‍🔧 | [PR #422](https://github.com/voidbrain/coordinator/pull/422) S10 accepted; token setup stays here |
| 🟢 Small | <a id="f-034-t05"></a>F-034-T05 — Header rule: no header catch-up for projects on the live index | 0.5 h | 0 h | 0.5 h | Planned | [F-024-T08](#f-024-t08) | — | live-index-migration | ⏳ 🤖 | — |
| 🔴 Large | **Total** | 10.5 h | 0 h (0 of 6 steps recorded) | 7.5 h agent + 0.5 h owner | 2 of 6 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-034-t04"></a>F-034-T04 — S11: decisions-pending tool, cleared when a PR records the decision | 3 h | 0 h | Completed | [PR #418](https://github.com/voidbrain/coordinator/pull/418) skipped: waits on F-034-T06 |
| — | <a id="f-034-t06"></a>F-034-T06 — Owner: decide phase 2 (S9 ID reservation, S10 derived closing, S11 decisions pending) from the F-024-T08 measurements | 0 h | 0 h | Completed | [PR #418](https://github.com/voidbrain/coordinator/pull/418) recorded; [PR #426](https://github.com/voidbrain/coordinator/pull/426) closed on the owner's answer |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-034.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-034-T01: [PR #418](https://github.com/voidbrain/coordinator/pull/418) skipped: waits on F-034-T06; [PR #426](https://github.com/voidbrain/coordinator/pull/426) reserve&#95;id · F-034-T02: [PR #418](https://github.com/voidbrain/coordinator/pull/418) skipped: waits on F-034-T06 · F-034-T03: [PR #422](https://github.com/voidbrain/coordinator/pull/422) S10 accepted; token setup stays here · F-034-T04: [PR #418](https://github.com/voidbrain/coordinator/pull/418) skipped: waits on F-034-T06 · F-034-T06: [PR #418](https://github.com/voidbrain/coordinator/pull/418) recorded; [PR #426](https://github.com/voidbrain/coordinator/pull/426) closed on the owner's answer. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### <a id="f-039"></a>[✨ F-039](#top)

**The cross-project audit and gap review run on a cadence, come due like the other reviews, and run now**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session): "schedule procedures too". The cross-project audit and gap review (docs/agents/cross-project-audit.md, gap-review.md) last ran 2026-11-26 and have no interval, so nothing makes them due; in those eleven days 𖣂 NERV grew 13 step-card templates and twelve overlapping queue steps (nerv docs/entities.json). nerv docs/periodic-procedures.md lists them as "Periodic" with a wrong path (solution-gaps.md). |
| **Reproduce** | See Issue. |
| **Check** | `F-039-T01`: declared as a harness periodic review (`reviews.crossProject.days`, 7), so `check:freshness` and `project_health` report it due like the other reviews; `F-039-T02`: a run now, recorded with its findings as proposals to their owning repositories. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 5 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-039-t01"></a>F-039-T01 — The cross-project audit and gap review have an interval and come due | 0.5 h | 0 h | Completed | [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #284](https://github.com/voidbrain/coordinator/pull/284); [PR #290](https://github.com/voidbrain/coordinator/pull/290); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #351](https://github.com/voidbrain/coordinator/pull/351) 2026-12-11 fresh-context review; [PR #369](https://github.com/voidbrain/coordinator/pull/369) full audit; [PR #394](https://github.com/voidbrain/coordinator/pull/394) closing sweep |
| — | <a id="f-039-t02"></a>F-039-T02 — Run the cross-project audit and gap review now | 2.5 h | 0 h | Completed | [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #286](https://github.com/voidbrain/coordinator/pull/286); [PR #291](https://github.com/voidbrain/coordinator/pull/291); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #394](https://github.com/voidbrain/coordinator/pull/394) closing sweep |
| — | <a id="f-039-t03"></a>F-039-T03 — Run the cross-project audit and gap review of 2026-12-13 | 2 h | 0 h | Completed | [PR #364](https://github.com/voidbrain/coordinator/pull/364); [PR #365](https://github.com/voidbrain/coordinator/pull/365) proposal 8 answered; [PR #366](https://github.com/voidbrain/coordinator/pull/366) queue sweep: proposals 17 and the rest answered, closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-039.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-039-T01: [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #284](https://github.com/voidbrain/coordinator/pull/284); [PR #290](https://github.com/voidbrain/coordinator/pull/290); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #351](https://github.com/voidbrain/coordinator/pull/351) 2026-12-11 fresh-context review; [PR #369](https://github.com/voidbrain/coordinator/pull/369) full audit; [PR #394](https://github.com/voidbrain/coordinator/pull/394) closing sweep · F-039-T02: [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #286](https://github.com/voidbrain/coordinator/pull/286); [PR #291](https://github.com/voidbrain/coordinator/pull/291); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #394](https://github.com/voidbrain/coordinator/pull/394) closing sweep · F-039-T03: [PR #364](https://github.com/voidbrain/coordinator/pull/364); [PR #365](https://github.com/voidbrain/coordinator/pull/365) proposal 8 answered; [PR #366](https://github.com/voidbrain/coordinator/pull/366) queue sweep: proposals 17 and the rest answered, closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### <a id="f-050"></a>[✨ F-050](#top)

**🧊 Blocks joins the solution**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-050-T01 — Add 🧊 Blocks to .solution.json and DOMAINS.md (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner on grover:F-008-T09 (chat, 2026-12-14): "a. you create blocks". voidbrain/blocks exists (MIT, harness 14.2.1) with its first package @voidbrain/web-push (blocks:F-001, voidbrain/blocks#1), imported by NERV (nerv:F-230) and Grover (grover:F-008-T07). The manifest and DOMAINS.md did not list it. |
| **Reproduce** | .solution.json had no blocks repository or logic shared asset; DOMAINS.md said blocks is created with its first package. |
| **Check** | .solution.json lists blocks (🧊 Blocks, skips of Bricks and Gauntlet with reasons) and the logic shared asset @voidbrain/web-push; DOMAINS.md has the 🧊 blocks section and the Web Push shared-domain row; npm run check:solution passes. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-050-t01"></a>F-050-T01 — Add 🧊 Blocks to .solution.json and DOMAINS.md | — | 0 h | 0.25 h | Implemented; verification pending | one-version | [PR #404](https://github.com/voidbrain/coordinator/pull/404) opened |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.25 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-050.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-050-T01: [PR #404](https://github.com/voidbrain/coordinator/pull/404) opened. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-056"></a>[✨ F-056](#top)

**Mosaico: FPV compass and NERV companion on an ESP32-S31 device**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 6 h agent + 1 h owner | — | — | ⏳ | ⏳ 🧑‍🔧 | 🤔 |

🧑 **→** Next: [🤔](ideas/mosaico.md#owner-decision-f-056-t01) F-056-T01 — Owner: choose where the Mosaico firmware lives, which use comes first and the GPS module (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-15 in chat: ordered an ESP Mosaico (ESP32-S31) for an FPV compass (own heading from its magnetometers, drone position from ELRS backpack telemetry) and a NERV companion (push-to-talk voice, quick buttons, status cards); asked whether to fork esp-claw. The idea, connection design and recommendation (no fork at first) are in docs/ideas/mosaico.md |
| **Reproduce** | Read docs/ideas/mosaico.md; nothing is built and the device has not arrived |
| **Check** | The owner has chosen where the firmware lives and which use comes first, and a spike on the real device has measured battery life, received the ELRS backpack's telemetry over UDP and ESP-NOW with BLE to an iPhone, and read the Mosaico's own GPS module, with the result recorded in docs/ideas/mosaico.md |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-056-t01"></a>F-056-T01 — Owner: choose where the Mosaico firmware lives, which use comes first and the GPS module | — | 0 h | 0 h agent + 0.25 h owner | Planned | — | [F-056-T02](#f-056-t02), [F-056-T04](#f-056-t04) | solution-planning | [🤔](ideas/mosaico.md#owner-decision-f-056-t01) | [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded; [PR #421](https://github.com/voidbrain/coordinator/pull/421) owner answer 2026-12-15 |
| 🟢 Small | <a id="f-056-t04"></a>F-056-T04 — Owner: fit the chosen GPS module to the Mosaico's expansion connector | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-056-T01](#f-056-t01) | [F-056-T02](#f-056-t02) | solution-planning | ⏳ 🧑‍🔧 | [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded |
| 🔴 Large | <a id="f-056-t02"></a>F-056-T02 — Spike on the device: flash esp-claw, receive telemetry over UDP and ESP-NOW with BLE to an iPhone, read the GPS, measure the battery, report | — | 0 h | 6 h | Planned | [F-056-T01](#f-056-t01), [F-056-T04](#f-056-t04) | [F-056-T03](#f-056-t03) | solution-planning | ⏳ 🤖 | [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded |
| 🟢 Small | <a id="f-056-t03"></a>F-056-T03 — Owner: radio check, the device receives the ELRS backpack's telemetry over UDP and ESP-NOW | — | 0 h | 0 h agent + 0.25 h owner | Planned | [F-056-T02](#f-056-t02) | — | solution-planning | ⏳ 🧑‍🔧 | [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 4 steps recorded) | 6 h agent + 1 h owner | 0 of 4 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-056.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-056-T01: [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded; [PR #421](https://github.com/voidbrain/coordinator/pull/421) owner answer 2026-12-15 · F-056-T02: [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded · F-056-T03: [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded · F-056-T04: [PR #419](https://github.com/voidbrain/coordinator/pull/419) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### <a id="f-057"></a>[✨ F-057](#top)

**Reconcile Harness 14.5.2 -> 14.8.1**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-057-T01 — Copy the changed files from v14.8.1, reconcile the adapted ones and move the stamp (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Harness v14.8.1 (2026-12-16) is out; this repository is on 14.5.2. Between them: 14.5.3/14.5.4 read git and gh answers over 1 MiB (B-188), 14.6.0 note fragments and style entries (B-189), 14.6.1 gate rerun (B-191), 14.7.0 a newer PR push cancels its older CI run (F-149-T02), 14.8.0 new.mjs record takes the live index's reserved number (F-150-T01), records-json.md split out (F-148), 14.8.1 a refused note leaves only its record out of the index (B-195) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted files to reconcile |
| **Check** | check-harness --strict matches v14.8.1; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-057-t01"></a>F-057-T01 — Copy the changed files from v14.8.1, reconcile the adapted ones and move the stamp | — | 0 h | 0.5 h | Implemented; verification pending | one-version | [PR #433](https://github.com/voidbrain/coordinator/pull/433) recorded |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-057.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-057-T01: [PR #433](https://github.com/voidbrain/coordinator/pull/433) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

## Other changes

Reconciliation history: [reconciliation log 2026](archive/reconciliation-2026.md).

## How to use this file

| Status | Requirements | Next statuses and conditions | Priority cue |
|---|---|---|---|
| **🔴 Open** | Reproducible bug or agreed capability; scope and next action recorded. | - **Investigate** if cause/scope is uncertain<br>- **Implemented** when code is complete<br>- **Blocked** if a named dependency prevents progress<br>- **Closed** if cancelled/superseded, with reason. | Coloured |
| **🟠 Investigate** | Report and unanswered question recorded; next diagnostic identified. | - **Open** when scope/cause is established<br>- **Implemented** when fixed<br>- **Blocked** if evidence/dependency is unavailable<br>- **Closed** if duplicate/not reproducible after documented investigation, with reason. | Coloured |
| **🟡 Implemented** | Code exists; required verification remains pending. | - **Verified** when all acceptance checks pass (automated ones: the merged PR's green CI run)<br>- Open or Investigate if a check fails<br>- **Blocked** if a required check cannot proceed. | Coloured |
| **🟢 Verified** | All acceptance checks passed; date, method and evidence recorded, including human/device checks when required. | - **Closed** when no action remains and resolution is recorded<br>- **Open** or **Investigate** if new evidence invalidates verification. Do not leave completed items here indefinitely. | Coloured |
| **🟣 Blocked** | Specific blocker, affected work/check and resume condition recorded. | - Return to **Open**, **Investigate** or **Implemented** when unblocked<br>- **Verified** only after all checks pass<br>- **Closed** if cancelled/superseded, with reason. | Grey ◻️ |
| **🔵 Closed** | Resolution recorded and item archived. | - **Open** or **Investigate** if reopened by new evidence<br>Retain ID, original Opened date and historical closure record. | Grey ◻️ |

Follow [Backlog rules](BACKLOG-RULES.md) for updating records, reconciling PR/CI evidence, stale-state review, closure/archiving, human dependencies and table validation. Preserve stable IDs and existing user edits.

Each item shows its ID and title, a summary table (status with its colour, priority, effort size; with source-owned records also remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action, ⏳ before the face while that owner step still waits on earlier steps (B-156); an answered decision that outlives its record gets a page in [docs/decisions/](decisions/README.md)), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
