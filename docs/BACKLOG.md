# <a id="top"></a>Coordinator backlog

Current work ledger, reviewed 14 December 2026 against main `a0f780b`. Backlog reconciliation sweep [#387](https://github.com/voidbrain/coordinator/pull/387), records only: PRs #365–#385 merged on green CI; 15 implemented steps closed, 7 records archived. Main CI run 49238669007 green at a0f780b.
Cross-repository work only; each component's work lives in its own backlog. [Rules](BACKLOG-RULES.md) · [Archive 2026](archive/backlog-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 19.5 h agent + 2.25 h owner across 19 open steps of 10 features and 1 other record. 0.25 h of actual effort recorded on 1 step. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-016"></a>[🐞 B-016](#top)

**check:archive-recap fails on main, and CI does not run it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-07, seen while checking F-033-T30: `npm run check:archive-recap` reports "Archive recaps differ in 1 file(s)" on main; no workflow runs it, so main stays green. |
| **Reproduce** | On main: `npm run check:archive-recap`. |
| **Check** | B-016-T01: the recap is regenerated with `node tools/archive-recap.mjs`, the check passes, and CI runs it so drift fails a PR. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="b-016-t01"></a>B-016-T01 — Regenerate the archive recap and run its check in CI | 0.5 h | 0 h | Verified | [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #308](https://github.com/voidbrain/coordinator/pull/308); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9; [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #351](https://github.com/voidbrain/coordinator/pull/351) 2026-12-11 fresh-context review |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-016-T01: [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #308](https://github.com/voidbrain/coordinator/pull/308); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9; [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #351](https://github.com/voidbrain/coordinator/pull/351) 2026-12-11 fresh-context review. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### <a id="f-006"></a>[✨ F-006](#top)

**NERV delivers Grover alerts end to end**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h agent + 0.5 h owner | `grover:F-008-T03`, `nerv:F-122-T02` | — | ⏳ | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-006-T01 — Record the grover&#95;alerts contract and its end-to-end check in docs/SOLUTION.md (waits on grover:F-008-T03 and nerv:F-122-T02) (Planned).

| | |
|---|---|
| **Issue** | Coordinates Grover alert delivery end to end: Grover raises alerts (grover:F-008), NERV connects to Grover's hub over MCP (nerv:F-123) and delivers the alerts to the owner (nerv:F-122). This record owns the `grover_alerts` contract and the end-to-end check. |
| **Reproduce** | Grover `docs/DESIGN.md`, "Alerts" and "NERV"; NERV `docs/decisions/grover-alert-delivery.md` (nerv#747); raise an out-of-range reading on a running hub once grover:F-008-T03 and nerv:F-122-T02 land. |
| **Check** | An alert raised on a running Grover hub reaches the owner through NERV; the contract and the check are in docs/SOLUTION.md. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-006-t01"></a>F-006-T01 — Record the grover&#95;alerts contract and its end-to-end check in docs/SOLUTION.md (waits on grover:F-008-T03 and nerv:F-122-T02) | 1 h | 0 h | 1 h | Planned | `grover:F-008-T03`, `nerv:F-122-T02` | [F-006-T02](#f-006-t02) | grover-alerts | ⏳ 🤖 | [PR #38](https://github.com/voidbrain/coordinator/pull/38) dependsOn grover:F-008-T03, nerv:F-122-T02 |
| 🟢 Small | <a id="f-006-t02"></a>F-006-T02 — Owner sees a Grover alert arrive through NERV | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-006-T01](#f-006-t01) | — | grover-alerts | ⏳ 🧑‍🔧 | — |
| 🟢 Small | **Total** | 1 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 1 h agent + 0.5 h owner | 0 of 2 completed | | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #38](https://github.com/voidbrain/coordinator/pull/38) dependsOn grover:F-008-T03, nerv:F-122-T02. — |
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
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h agent + 0.5 h owner | `nerv:F-130-T02`, `nerv:F-130-T05`, `nerv:F-130-T09`, `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | — | 🤖 | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-012-T03 — Shared component contract from what the NERV dashboard migration produced (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. Every UI project is Angular: NERV `web/src` (22), Grover `apps/client` (22), FPVBuddy (21). Each styles and builds its own status rows, cards, approval cards and fleet and battery views. NERV's dashboard migration ([nerv:F-130](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-130)) is about to produce these as Angular components, so the solution needs one contract for versions, tokens and shared components before each project copies them. |
| **Reproduce** | Compare the three projects' `package.json` (`@angular/core` 22, 22, 21) and their style sheets: no shared tokens or components. |
| **Check** | docs/SOLUTION.md records the Angular 22 contract, the design tokens (CSS custom properties matching nerv `docs/STYLE-GUIDE.md`) and the shared component contract; `voidbrain/bricks` is a solution component with its first release; the three projects pin the same release; the owner's side-by-side check. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-012-t03"></a>F-012-T03 — Shared component contract from what the NERV dashboard migration produced | 2 h | 0 h | 2 h | Implemented; verification pending | `nerv:F-130-T02`, `nerv:F-130-T05`, `nerv:F-130-T09` | — | solution-planning | 🤖 | [PR #386](https://github.com/voidbrain/coordinator/pull/386) implemented |
| 🟢 Small | <a id="f-012-t06"></a>F-012-T06 — Integration acceptance: the UI projects on one library release | 1 h | 0 h | 1 h | Planned | `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | [F-012-T07](#f-012-t07) | solution-planning | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-012-t07"></a>F-012-T07 — Owner: look at the three apps side by side | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-012-T06](#f-012-t06) | — | solution-planning | ⏳ 🧑‍🔧 | — |
| 🟡 Medium | **Total** | 6 h | 0 h (0 of 7 steps recorded) | 3 h agent + 0.5 h owner | 4 of 7 completed | | | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-012-t01"></a>F-012-T01 — Angular version contract: every UI component on Angular 22 | 0.5 h | 0 h | Completed | [PR #244](https://github.com/voidbrain/coordinator/pull/244) Angular 22 row in SOLUTION Version compatibility |
| — | <a id="f-012-t02"></a>F-012-T02 — Design-token contract matching NERV's style guide | 2 h | 0 h | Completed | [PR #378](https://github.com/voidbrain/coordinator/pull/378) implemented |
| — | <a id="f-012-t04"></a>F-012-T04 — Owner: create the voidbrain/bricks library repository | 0 h | 0 h | Completed | — |
| — | <a id="f-012-t05"></a>F-012-T05 — Add voidbrain/bricks to the solution and propose its adoption | 0.5 h | 0 h | Completed | [PR #306](https://github.com/voidbrain/coordinator/pull/306); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-012-T01: [PR #244](https://github.com/voidbrain/coordinator/pull/244) Angular 22 row in SOLUTION Version compatibility · F-012-T02: [PR #378](https://github.com/voidbrain/coordinator/pull/378) implemented · F-012-T03: [PR #386](https://github.com/voidbrain/coordinator/pull/386) implemented · F-012-T05: [PR #306](https://github.com/voidbrain/coordinator/pull/306); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile. — |
| Components | nerv:F-130, hobo:F-010, grover:F-020, fpvbuddy:F-007, fpvbuddy:F-008 |
| Decisions | — |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="f-018"></a>[✨ F-018](#top)

**Producer-neutral alert contract: one shape for any producer NERV delivers**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h agent + 0.25 h owner | — | — | 🤖 | — | 🤔 |

💻 **→** Next: F-018-T06 — Night class for Grover timer: alerts (Planned).

| | |
|---|---|
| **Issue** | Cross-project audit 2026-11-26, proposal 9, accepted by the owner 2026-11-26. fpvbuddy:F-013 (battery storage alerts) and nerv:F-101-T09 reuse "nerv:F-122's contract", but [F-122's design](https://github.com/voidbrain/nerv/blob/353fe20/docs/decisions/grover-alert-delivery.md) is Grover-only: entries without `roomId` are skipped, config and ledger are `grover`, and night classes come from Grover key shapes. [fpvbuddy:F-013-T01](https://github.com/voidbrain/FPVBuddy/blob/13a259d/docs/work/tasks/F-013-T01.json) already asks what replaces `roomId`. [DOMAINS](DOMAINS.md#distributed-contracts) says the alert contract generalises when a second producer sends alerts. |
| **Reproduce** | Read nerv's `docs/decisions/grover-alert-delivery.md` and fpvbuddy:F-013-T01: no written shape covers a producer other than Grover; [SOLUTION](SOLUTION.md) names `grover_alerts` only. |
| **Check** | [SOLUTION](SOLUTION.md) has one alert contract for any producer: key, level, message, since, an optional scope that replaces `roomId`, and a serious/minor table per producer (grover, fpvbuddy), with the DOMAINS "Distributed contracts" Alerts row pointing at it (F-018-T01); the nerv step that generalises the poller, and any producer change, is proposed to its owning repository through the gap review (F-018-T02), and the owner decides which side moves (F-018-T03). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-018-t06"></a>F-018-T06 — Night class for Grover timer: alerts | 0.5 h | 0 h | 0.5 h agent + 0.25 h owner | Planned | grover-alerts | 🤖 [🤔](proposals/alert-contract-side-changes.md#summary-for-the-decision) | — |
| 🟢 Small | **Total** | 5 h | 0 h (0 of 6 steps recorded) | 0.5 h agent + 0.25 h owner | 5 of 6 completed | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-018-t01"></a>F-018-T01 — Write the producer-neutral alert contract in SOLUTION | 1.5 h | 0 h | Completed | [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #79](https://github.com/voidbrain/coordinator/pull/79) contract; [PR #81](https://github.com/voidbrain/coordinator/pull/81) close |
| — | <a id="f-018-t02"></a>F-018-T02 — Write the side-change proposals for the eight differences from nerv:F-122 | 0.5 h | 0 h | Completed | [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #249](https://github.com/voidbrain/coordinator/pull/249) proposals page docs/proposals/alert-contract-side-changes.md |
| — | <a id="f-018-t03"></a>F-018-T03 — Owner: decide which side moves for each alert-contract proposal | 0 h | 0 h | Completed | [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #309](https://github.com/voidbrain/coordinator/pull/309) recorded; [PR #389](https://github.com/voidbrain/coordinator/pull/389) decided |
| — | <a id="f-018-t04"></a>F-018-T04 — Add a heartbeat and the producer fallback to the alert contract | 2 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #250](https://github.com/voidbrain/coordinator/pull/250) SOLUTION Heartbeat and producer fallback; no schema change |
| — | <a id="f-018-t05"></a>F-018-T05 — Write the heartbeat and fallback proposals for the producers and NERV | 0.5 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-018.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-018-T01: [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #79](https://github.com/voidbrain/coordinator/pull/79) contract; [PR #81](https://github.com/voidbrain/coordinator/pull/81) close · F-018-T02: [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #249](https://github.com/voidbrain/coordinator/pull/249) proposals page docs/proposals/alert-contract-side-changes.md · F-018-T03: [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #309](https://github.com/voidbrain/coordinator/pull/309) recorded; [PR #389](https://github.com/voidbrain/coordinator/pull/389) decided · F-018-T04: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #250](https://github.com/voidbrain/coordinator/pull/250) SOLUTION Heartbeat and producer fallback; no schema change · F-018-T05: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan. — |
| Components | nerv:F-122, nerv:F-101, fpvbuddy:F-013, grover:F-008 |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### <a id="f-024"></a>[✨ F-024](#top)

**Live index, phase 1 (status)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | [F-034-T01](#f-034-t01), [F-034-T02](#f-034-t02), [F-034-T04](#f-034-t04), [F-034-T05](#f-034-t05) | ⏳ | — | — |

💻 **→** Next: F-024-T08 — S8: two weeks of measurements, report to F-020 (Planned).

| | |
|---|---|
| **Issue** | Backlogs and the dashboard trail git by hours, bookkeeping PRs are 18% of the merges of 2026-11-26, parallel agents collide on IDs and cross-repository questions need nine fresh clones ([decision page](decisions/live-index.md), "Problem"). Owner decision 2026-11-26 in chat: "2" (start the read-only live index, phase 1, steps S1 to S8) and "coordinator" (the coordinator owns the service). |
| **Reproduce** | Read the [decision page](decisions/live-index.md): its Problem section measures the lag and the bookkeeping; its "Steps, if approved" table lists S1 to S8. |
| **Check** | A read-only index, its builder a project-harness tool, its service in this repository, rebuilt from git into a `node:sqlite` cache, polls the nine repositories and serves MCP read tools and a bricks screen (F-024-T01 to T05); NERV shows it through MCP surface cards, built by nerv (F-024-T06); the owner installs it under its own launchd job on the base holding NERV's coordinator role, today NERV-01 (F-024-T07); two weeks of measurements are reported to F-020 (F-024-T08). Git stays the only truth: the index never writes a record. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-024-t08"></a>F-024-T08 — S8: two weeks of measurements, report to F-020 | 1 h | 0 h | 1 h | Planned | not before 2026-12-15 | [F-034-T01](#f-034-t01), [F-034-T02](#f-034-t02), [F-034-T04](#f-034-t04), [F-034-T05](#f-034-t05) | live-index-migration | ⏳ 🤖 | [PR #241](https://github.com/voidbrain/coordinator/pull/241) not before 2026-12-15 |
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
| PR / evidence | Steps: F-024-T01: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T02: [PR #123](https://github.com/voidbrain/coordinator/pull/123) · F-024-T03: [PR #125](https://github.com/voidbrain/coordinator/pull/125) · F-024-T04: [PR #127](https://github.com/voidbrain/coordinator/pull/127) · F-024-T05: [PR #128](https://github.com/voidbrain/coordinator/pull/128) · F-024-T06: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T08: [PR #241](https://github.com/voidbrain/coordinator/pull/241) not before 2026-12-15 · F-024-T09: [PR #130](https://github.com/voidbrain/coordinator/pull/130). — |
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

### <a id="f-027"></a>[✨ F-027](#top)

**Project ideas: evaluate before they become work**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | — | 🤔 |

🧑 **→** Next: [🤔](ideas/README.md) F-027-T03 — Owner: decide each idea (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-11-29 in the 𖣂 nerv chat: "new section, sort of notes, projects i'd like to build", with two ideas and a request to evaluate feasibility, effort, price, buy or build, the best way and a bill of materials. The notes are in [docs/ideas](ideas/README.md); no repository owns these projects yet. |
| **Reproduce** | Before this record no page held the owner's build ideas. |
| **Check** | One written evaluation per idea in docs/ideas (feasibility, effort, cost range in EUR with sources, buy or build, recommended approach, bill of materials marking parts the owner already has, risks and legal limits), and the owner's decision per idea: drop, keep as an idea, or open work in a named repository. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-027-t03"></a>F-027-T03 — Owner: decide each idea | — | 0 h | 0.25 h owner | Planned | solution-planning | [🤔](ideas/README.md) | [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan; [PR #331](https://github.com/voidbrain/coordinator/pull/331) Blueprints decisions; [PR #333](https://github.com/voidbrain/coordinator/pull/333) Blueprints decisions; [PR #339](https://github.com/voidbrain/coordinator/pull/339) J. F. Sebastian Army decisions; [PR #340](https://github.com/voidbrain/coordinator/pull/340) J0 to J6 answered; [PR #389](https://github.com/voidbrain/coordinator/pull/389) J. F. Sebastian Army confirmed |
| 🟢 Small | **Total** | 9.75 h (5 of 6 steps) | 0 h (0 of 6 steps recorded) | 0.25 h owner | 5 of 6 completed | | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-027-t01"></a>F-027-T01 — Evaluate the DIY water drone: buy or build, approach and bill of materials | 1.25 h | 0 h | Completed | [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |
| — | <a id="f-027-t02"></a>F-027-T02 — Evaluate the solar patrol flying wing brief: numbers, risks, bill of materials | 2.25 h | 0 h | Completed | [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |
| — | <a id="f-027-t04"></a>F-027-T04 — Evaluate the small robots: camera robot, wheel-leg robot, robot duck | 1.25 h | 0 h | Completed | [PR #149](https://github.com/voidbrain/coordinator/pull/149); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |
| — | <a id="f-027-t05"></a>F-027-T05 — Evaluate 🏗️ Blueprints: one place for designs, builds and ideas | 2 h | 0 h | Completed | [PR #192](https://github.com/voidbrain/coordinator/pull/192) plan; [PR #196](https://github.com/voidbrain/coordinator/pull/196) Plan; [PR #331](https://github.com/voidbrain/coordinator/pull/331) evaluated |
| — | <a id="f-027-t06"></a>F-027-T06 — Evaluate J. F. Sebastian Army: simulation, training and control for the bots | 3 h | 0 h | Completed | [PR #335](https://github.com/voidbrain/coordinator/pull/335) recorded; [PR #339](https://github.com/voidbrain/coordinator/pull/339) evaluated; [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #362](https://github.com/voidbrain/coordinator/pull/362) idea note: OpenBando source |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-027-T01: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T02: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T03: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan; [PR #331](https://github.com/voidbrain/coordinator/pull/331) Blueprints decisions; [PR #333](https://github.com/voidbrain/coordinator/pull/333) Blueprints decisions; [PR #339](https://github.com/voidbrain/coordinator/pull/339) J. F. Sebastian Army decisions; [PR #340](https://github.com/voidbrain/coordinator/pull/340) J0 to J6 answered; [PR #389](https://github.com/voidbrain/coordinator/pull/389) J. F. Sebastian Army confirmed · F-027-T04: [PR #149](https://github.com/voidbrain/coordinator/pull/149); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T05: [PR #192](https://github.com/voidbrain/coordinator/pull/192) plan; [PR #196](https://github.com/voidbrain/coordinator/pull/196) Plan; [PR #331](https://github.com/voidbrain/coordinator/pull/331) evaluated · F-027-T06: [PR #335](https://github.com/voidbrain/coordinator/pull/335) recorded; [PR #339](https://github.com/voidbrain/coordinator/pull/339) evaluated; [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #362](https://github.com/voidbrain/coordinator/pull/362) idea note: OpenBando source. — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-29 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### <a id="f-034"></a>[✨ F-034](#top)

**Live index, phase 2: IDs, derived step closing, decisions pending, no header catch-up**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 10.5 h agent + 0.5 h owner | [F-024-T08](#f-024-t08) | — | ⏳ | ⏳ 🧑‍🔧 | — |

💻 **→** Next: F-034-T01 — S9: ID reservation tool, with expiry (Planned).

| | |
|---|---|
| **Issue** | Planned in the decision page (decisions/live-index.md, "Steps, if approved", S9 to S11) but not a record yet. Owner 2026-12-03 in a 𖣂 nerv session agreed to record it, with one addition: the backlog header move and reconciliation log, bookkeeping the phase-1 measurements count, are not covered by S9 to S11. |
| **Reproduce** | Read decisions/live-index.md: phase 2 is a table row with no record; 𖣂 nerv's 2026-12-03 reconciliation still moved the header and listed 48 PRs by hand. |
| **Check** | S9 ID reservation, S10 derived step closing with one batched bot PR per repository per day, S11 decisions pending, and the header rule (freshness warns only on a merged PR whose step is still open; project-harness:F-123), each released and in use; starts after F-024-T08's measurements and F-020-T04/T05 accept the rule changes. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who |
|---|---|---|---|---|---|---|---|---|:---:|
| 🟡 Medium | <a id="f-034-t01"></a>F-034-T01 — S9: ID reservation tool, with expiry | 3 h | 0 h | 3 h | Planned | [F-024-T08](#f-024-t08) | — | live-index-migration | ⏳ 🤖 |
| 🟡 Medium | <a id="f-034-t02"></a>F-034-T02 — S10: derived step closing on green merge, one batched bot PR per repository per day | 4 h | 0 h | 4 h | Planned | [F-024-T08](#f-024-t08) | [F-034-T03](#f-034-t03) | live-index-migration | ⏳ 🤖 |
| 🟢 Small | <a id="f-034-t03"></a>F-034-T03 — Owner: write token for the bot PRs | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-034-T02](#f-034-t02) | — | live-index-migration | ⏳ 🧑‍🔧 |
| 🟡 Medium | <a id="f-034-t04"></a>F-034-T04 — S11: decisions-pending tool, cleared when a PR records the decision | 3 h | 0 h | 3 h | Planned | [F-024-T08](#f-024-t08) | — | live-index-migration | ⏳ 🤖 |
| 🟢 Small | <a id="f-034-t05"></a>F-034-T05 — Header rule: no header catch-up for projects on the live index | 0.5 h | 0 h | 0.5 h | Planned | [F-024-T08](#f-024-t08) | — | live-index-migration | ⏳ 🤖 |
| 🟣 Very large | **Total** | 10.5 h | 0 h (0 of 5 steps recorded) | 10.5 h agent + 0.5 h owner | 0 of 5 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-034.md)

| Field | Value |
|---|---|
| PR / evidence | — |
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
| 🟢 Small | **Total** | 5 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-039-t01"></a>F-039-T01 — The cross-project audit and gap review have an interval and come due | 0.5 h | 0 h | Verified | [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #284](https://github.com/voidbrain/coordinator/pull/284); [PR #290](https://github.com/voidbrain/coordinator/pull/290); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #351](https://github.com/voidbrain/coordinator/pull/351) 2026-12-11 fresh-context review; [PR #369](https://github.com/voidbrain/coordinator/pull/369) full audit |
| 🟢 Small | <a id="f-039-t02"></a>F-039-T02 — Run the cross-project audit and gap review now | 2.5 h | 0 h | Verified | [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #286](https://github.com/voidbrain/coordinator/pull/286); [PR #291](https://github.com/voidbrain/coordinator/pull/291); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile |
| — | <a id="f-039-t03"></a>F-039-T03 — Run the cross-project audit and gap review of 2026-12-13 | 2 h | 0 h | Completed | [PR #364](https://github.com/voidbrain/coordinator/pull/364); [PR #365](https://github.com/voidbrain/coordinator/pull/365) proposal 8 answered; [PR #366](https://github.com/voidbrain/coordinator/pull/366) queue sweep: proposals 17 and the rest answered, closed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-039.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-039-T01: [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #284](https://github.com/voidbrain/coordinator/pull/284); [PR #290](https://github.com/voidbrain/coordinator/pull/290); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile; [PR #351](https://github.com/voidbrain/coordinator/pull/351) 2026-12-11 fresh-context review; [PR #369](https://github.com/voidbrain/coordinator/pull/369) full audit · F-039-T02: [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #286](https://github.com/voidbrain/coordinator/pull/286); [PR #291](https://github.com/voidbrain/coordinator/pull/291); [PR #350](https://github.com/voidbrain/coordinator/pull/350) Queue A batch 22 reconcile · F-039-T03: [PR #364](https://github.com/voidbrain/coordinator/pull/364); [PR #365](https://github.com/voidbrain/coordinator/pull/365) proposal 8 answered; [PR #366](https://github.com/voidbrain/coordinator/pull/366) queue sweep: proposals 17 and the rest answered, closed. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### <a id="f-046"></a>[✨ F-046](#top)

**solution.mjs add <owner/name> writes and checks a repositories entry**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h | — | — | 🤖 | — | — |

💻 **→** Next: F-046-T01 — solution.mjs add &lt;owner/name&gt;: write and check the repositories entry, tests first (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-14 in chat: "F-142 all", accepting the five proposed steps of project-harness:F-142 (evaluation docs/evaluations/2026-12-14-new-project-wiring.md in voidbrain/project-harness, step 2). A new ecosystem repository joins the solution by a hand edit of the manifest's repositories entry (and a sharedAssets skip when it has none), which the live index misses when forgotten. One command makes Harness's join-the-ecosystem checklist (project-harness:F-142) one line. |
| **Reproduce** | Add a new repository to the solution: today it is a hand edit of the manifest's repositories entry and, when asked, a sharedAssets skip |
| **Check** | node tools/solution.mjs add <owner/name> writes the repositories entry (and a sharedAssets skip with its reason when asked), refuses an invalid or duplicate name, and the solution check passes after it; tests first, including the refused inputs |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-046-t01"></a>F-046-T01 — solution.mjs add &lt;owner/name&gt;: write and check the repositories entry, tests first | — | 0 h | 3 h | Planned | solution-planning | [PR #390](https://github.com/voidbrain/coordinator/pull/390) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-046.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-046-T01: [PR #390](https://github.com/voidbrain/coordinator/pull/390) recorded. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### <a id="f-047"></a>[✨ F-047](#top)

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔶 P2 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-047-T01 — Copy the changed files from v14.1.0, carry the adapted diffs, move the stamp (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-047-t01"></a>F-047-T01 — Copy the changed files from v14.1.0, carry the adapted diffs, move the stamp | — | 0 h | 0.5 h | Implemented; verification pending | one-version | [PR #391](https://github.com/voidbrain/coordinator/pull/391) Harness v14.1.0 reconcile |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-047.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-047-T01: [PR #391](https://github.com/voidbrain/coordinator/pull/391) Harness v14.1.0 reconcile. — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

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
