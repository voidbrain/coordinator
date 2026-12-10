# <a id="top"></a>Coordinator backlog

Current work ledger, reviewed 2 December 2026 against main `114da53`. PRs #129 to #166 merged, all green: F-020 closed (owner accepted C1–C14, C15 later; freeze lifted; #164, #165), B-006 closed (#166), F-026-T01 to T05 closed (#152, #155). B-004 and B-009 wait on their checks.
Cross-repository work only; each component's work lives in its own backlog. [Rules](BACKLOG-RULES.md) · [Archive 2026](archive/backlog-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 42 h agent + 2.75 h owner across 39 open steps of 17 features and 3 other records. 1.75 h of actual effort recorded on 2 steps. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-011"></a>[🐞 B-011](#top)

**A task's PR on another repository shows as a GitHub 404 source problem**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | The NERV owner saw five Source problems in the Workshop on 2026-12-04, among them Coordinator "#974: GitHub returned HTTP 404" and "#350". `addPrStates` in `src/clones.mjs` checks every number in a task's `prs` as a PR of the task's own repository; F-035-T05 lists NERV #974 and Harness #350 as bare numbers (the repository is only in the note), so GitHub answers 404. |
| **Reproduce** | Read `solution_areas` or the runway's problems: Coordinator `#974` and `#350` answer HTTP 404; `gh pr view 974 -R voidbrain/coordinator` has no such PR, `-R voidbrain/nerv` does. |
| **Check** | B-011-T01: a test fails first; the problems list no longer names those numbers. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-011-t01"></a>B-011-T01 — A task's PR on another repository is checked there, not as a 404 on its own | 1.5 h | 0 h | Completed | [PR #216](https://github.com/voidbrain/coordinator/pull/216) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-011.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-011-T01: [PR #216](https://github.com/voidbrain/coordinator/pull/216) implemented. Recorded in [#210](https://github.com/voidbrain/coordinator/pull/210); [#276](https://github.com/voidbrain/coordinator/pull/276) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-012"></a>[🐞 B-012](#top)

**Inside an area, steps without a dragged position are ordered by ID instead of by priority**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-05 in the 𖣂 NERV chat: "why the fuck is order alphabetical if we always talked about priority?!?" and "if task has global priority, area priority can ereditate, no?". The agreed order (nerv's docs/decisions/workshop-v2.md, "One order"): records in solution-order order, then inside a record its steps in dependency order, ties by ID. F-035-T06's `placeNodes` (`src/positions.mjs`) places, inside each area, the steps with no dragged position by ID only, and every node outside the listed areas by ID, so the solution order's record ranks (each node's `rank`) no longer reach the Workshop numbering. The owner's 2026-12-04 "Option 1" chose only where unpositioned work goes (the end of its own area), not ID over priority. |
| **Reproduce** | `work_graph` on 2026-12-05: in "Live index replaces the files" the placements run B-011-T01, F-024-T08, F-032-T04, … by ID, though F-032 ranks 1 and F-024 is unranked. |
| **Check** | B-012-T01: a test fails first; inside an area, unpositioned steps follow their rank (own, else their record's; unranked last), then dependency order, then ID; the same for nodes outside the listed areas. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-012-t01"></a>B-012-T01 — Inside an area, unpositioned steps follow the solution order's priority, then dependencies, then ID | 1.5 h | 0 h | Completed | [PR #223](https://github.com/voidbrain/coordinator/pull/223) implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-012-T01: [PR #223](https://github.com/voidbrain/coordinator/pull/223) implemented. [#223](https://github.com/voidbrain/coordinator/pull/223) |
| Opened | 2026-12-05 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-014"></a>[🐞 B-014](#top)

**The live index's clones are shallow: coverage reads the tip's day and backlog freshness reads unknown**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Found 2026-12-05 by the agent after F-033-T22 landed (#237): `syncClone` fetches `--depth=1`, so each clone in `~/.coordinator-index/clones` holds one commit. `localReader.changed` (F-033-T21 coverage) then answers the tip's day, not the day `docs/agents/coverage.json` last changed: a false `fine`. `localReader.landed` (F-033-T22 backlog freshness) cannot find the header's commit, so it reads `unknown` for every repository. On local checkouts both are right (NERV coverage 2026-12-02, the live answer 2026-12-04). |
| **Reproduce** | `git -C ~/.coordinator-index/clones/nerv.git rev-parse --is-shallow-repository` prints `true`; the `project_health` answer shows coverage `last` equal to each repository's newest commit day and backlog-freshness `unknown`. |
| **Check** | The clones hold the history these activities read (an existing shallow clone is deepened once), and a clone build answers the coverage day and backlog freshness the same as a local checkout of the same commit; test committed failing first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-014-t01"></a>B-014-T01 — Clones keep the history project&#95;health reads | 1 h | 0 h | Completed | [PR #238](https://github.com/voidbrain/coordinator/pull/238) recorded; [PR #242](https://github.com/voidbrain/coordinator/pull/242) fix and test failing first |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-014.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-014-T01: [PR #238](https://github.com/voidbrain/coordinator/pull/238) recorded; [PR #242](https://github.com/voidbrain/coordinator/pull/242) fix and test failing first. Recorded in #238; fix #242 |
| Opened | 2026-12-05 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-015"></a>[🐞 B-015](#top)

**Search matches a word inside another word: "fixed wing" finds a step that says "fixed" and "showing"**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-05 in chat: searching "fixed wing" (or fixed+wing) lists "Re-measure gemma4:12b on the fixed pack and record it" (gauntlet:B-006-T03). `search` tests each word with `text.includes(w)` (src/read-tools.mjs), so "wing" matches inside "showing". |
| **Reproduce** | `search` with query "fixed wing": gauntlet:B-006-T03 is a hit. |
| **Check** | B-015-T01: a word matches only at the start of a word in the text ("wing" finds "wing" and "wings", never "showing"); a quoted query matches the words next to each other; test committed failing first. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| — | **Total** | 1 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status |
|---|---|---|---|---|
| — | <a id="b-015-t01"></a>B-015-T01 — search: a word matches at the start of a word, and a quoted phrase matches as written | 1 h | 0 h | Completed |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-015.md)

| Field | Value |
|---|---|
| PR / evidence | Owner report in the NERV chat 2026-12-05; [#269](https://github.com/voidbrain/coordinator/pull/269); [#270](https://github.com/voidbrain/coordinator/pull/270) |
| Opened | 2026-12-05 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="b-016"></a>[🐞 B-016](#top)

**check:archive-recap fails on main, and CI does not run it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-016-T01 — Regenerate the archive recap and run its check in CI (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-07, seen while checking F-033-T30: `npm run check:archive-recap` reports "Archive recaps differ in 1 file(s)" on main; no workflow runs it, so main stays green. |
| **Reproduce** | On main: `npm run check:archive-recap`. |
| **Check** | B-016-T01: the recap is regenerated with `node tools/archive-recap.mjs`, the check passes, and CI runs it so drift fails a PR. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-016-t01"></a>B-016-T01 — Regenerate the archive recap and run its check in CI | — | 0 h | 0.5 h | Implemented; verification pending | one-version | [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #308](https://github.com/voidbrain/coordinator/pull/308); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9 |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-016.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-016-T01: [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #308](https://github.com/voidbrain/coordinator/pull/308); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9. — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="b-018"></a>[🐞 B-018](#top)

**Backlog freshness reads unknown from local midnight until UTC midnight: today is the UTC day, commit days are local**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: B-018-T01 — Backlog freshness reads unknown from local midnight until UTC midnight: today is the UTC day, commit days are local (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-08 00:20 CET, found reconciling harness 12.2.1 (B-017): test/clones.test.mjs B-014-T01 fails on a clean main with the machine clock in Europe/Rome and passes with TZ=UTC. src/health.mjs sets today from new Date().toISOString() (UTC) while the commit days it compares come from git in local time, so for the hour after local midnight project_health answers backlog-freshness unknown. The live service runs in CET. |
| **Reproduce** | Between 00:00 and 01:00 CET: node --test --test-name-pattern=B-014-T01 test/clones.test.mjs fails; TZ=UTC passes |
| **Check** | B-018-T01: a test with a fixed clock just after local midnight fails first; both days come from one clock; the test passes in any time zone |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-018-t01"></a>B-018-T01 — Backlog freshness reads unknown from local midnight until UTC midnight: today is the UTC day, commit days are local | — | 0 h | 1 h | Implemented; verification pending | [PR #305](https://github.com/voidbrain/coordinator/pull/305) |
| 🟢 Small | **Total** | — | 0 h (0 of 1 steps recorded) | 1 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-018.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-018-T01: [PR #305](https://github.com/voidbrain/coordinator/pull/305). — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="b-019"></a>[🐞 B-019](#top)

**One record that fails the record check drops every step of its repository from the index**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟡 Medium | 3 h | `project-harness:B-151-T01` | — | 🤖 | — | — |

💻 **→** Next: B-019-T01 — Adopt harness 12.4.0 so the Harness records read again (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Found 2026-12-08 from the owner's Workshop (NERV F-187): the index holds 0 Harness steps. Its only problem row is project-harness docs/work/records 'F-125.md: prose holds a status line or details block' from tools/work-items.mjs (harness 12.3.0), which flags a details tag written inside inline code; harness main fixed that check in F-125-T04 (unreleased). Because the whole repository is dropped, every step depending on a Harness step reports an unknown reference (coordinator:F-033-T15 on project-harness:F-126-T01, coordinator:F-034-T05 on project-harness:F-123-T03). |
| **Reproduce** | Copy ~/.coordinator-index/index.sqlite; select repo, count(*) from steps group by repo: no project-harness rows; problems holds the F-125.md line |
| **Check** | B-019-T01: adopt harness 12.4.0 (its record check ignores a details tag written as inline code) so the Harness steps return; B-019-T02: a test where one record fails the check fails first; the index then keeps every other record and step of that repository and reports the failing record as the problem; work_graph reports the repository's unreadable record once, not one unknown reference per dependent |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-019-t01"></a>B-019-T01 — Adopt harness 12.4.0 so the Harness records read again | — | 0 h | 1 h | Implemented; verification pending | — | [B-019-T02](#b-019-t02) | live-index-migration | [PR #298](https://github.com/voidbrain/coordinator/pull/298); [PR #299](https://github.com/voidbrain/coordinator/pull/299) |
| 🟡 Medium | <a id="b-019-t02"></a>B-019-T02 — One failing record no longer drops its repository | — | 0 h | 2 h | Planned | [B-019-T01](#b-019-t01), `project-harness:B-151-T01` | — | live-index-migration | [PR #298](https://github.com/voidbrain/coordinator/pull/298); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9 |
| 🟡 Medium | **Total** | — | 0 h (0 of 2 steps recorded) | 3 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-019.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-019-T01: [PR #298](https://github.com/voidbrain/coordinator/pull/298); [PR #299](https://github.com/voidbrain/coordinator/pull/299) · B-019-T02: [PR #298](https://github.com/voidbrain/coordinator/pull/298); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9. — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---
### <a id="b-020"></a>[🐞 B-020](#top)

**A blocker in another area stays far down the order: pull it before what waits on it**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟡 Medium | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 2026-12-09, found answering the 𖣂 NERV owner ("are we sure about the tasks dispositions, opening / closing dates and blockers are correct?"): placeNodes (src/positions.mjs) orders each area by rank, then dependency depth, so a blocker comes before what waits on it only inside the same area. In the 2026-12-09 graph 46 open steps come before a blocker placed later, for example coordinator:F-033-T15 (#72) needs project-harness:F-126-T01 (#1404) and nerv:F-164-T48 needs nerv:B-210-T01 (#1293, area misc). Owner 2026-12-09: pulling blockers forward "should be the default order". |
| **Reproduce** | work_graph on the 2026-12-09 index: coordinator:F-033-T15 placement 72, its prerequisite project-harness:F-126-T01 placement 1404. |
| **Check** | B-020-T01: a failing test first; every open blocker gets a placement before every step that waits on it (it takes the earliest place of what waits on it, keeping the order inside its group); Now pins and dragged positions keep their order otherwise; no open step comes before an open blocker in the 2026-12-09 fixture. Measured with 𖣂 NERV's forecast on that graph: area ends move 0 to 3 days later than today's (which ignore those blockers), and agent work ends a day sooner (27 Feb against 28 Feb). |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 2 h | 1.5 h | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="b-020-t01"></a>B-020-T01 — work&#95;graph: an open blocker is placed before everything that waits on it | 2 h | 1.5 h (stated) | Completed | [PR #311](https://github.com/voidbrain/coordinator/pull/311) recorded, Now pins; [PR #312](https://github.com/voidbrain/coordinator/pull/312) batch 6; [PR #320](https://github.com/voidbrain/coordinator/pull/320) recorded |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/B-020.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-020-T01: [PR #311](https://github.com/voidbrain/coordinator/pull/311) recorded, Now pins; [PR #312](https://github.com/voidbrain/coordinator/pull/312) batch 6; [PR #320](https://github.com/voidbrain/coordinator/pull/320) recorded. — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-006"></a>[✨ F-006](#top)

**NERV delivers Grover alerts end to end**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h agent + 0.5 h owner | `grover:F-008-T03`, `nerv:F-122-T02` | — | ⏳ | — | — |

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
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-006-T01: [PR #38](https://github.com/voidbrain/coordinator/pull/38) dependsOn grover:F-008-T03, nerv:F-122-T02. #38 (2026-11-25): Issue, Components and F-006-T01 cross-repository prerequisites updated |
| Components | grover:F-008, nerv:F-122 |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### <a id="f-007"></a>[✨ F-007](#top)

**NERV capability coverage in the Gauntlet across both repositories**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-007-T01 — Name the Gauntlet release NERV needs for its new cases in docs/SOLUTION.md (waits on nerv:F-120) (Implemented; verification pending).

| | |
|---|---|
| **Issue** | nerv:F-120 waits on domain packs requested from gauntlet-protocol the same day; gauntlet-protocol has no open record for them (gap review, kind 1). |
| **Reproduce** | nerv F-120 Issue; gauntlet-protocol backlog: no open records on 2026-11-24. |
| **Check** | The required gauntlet-protocol release and NERV's vendored version are named in docs/SOLUTION.md, and a Gauntlet run of the new NERV cases is linked. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-007-t01"></a>F-007-T01 — Name the Gauntlet release NERV needs for its new cases in docs/SOLUTION.md (waits on nerv:F-120) | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | — | [F-007-T02](#f-007-t02) | solution-planning | [PR #39](https://github.com/voidbrain/coordinator/pull/39) dependsOn nerv:F-120 open steps; [PR #77](https://github.com/voidbrain/coordinator/pull/77) externalMet nerv:F-120-T01, T03; [PR #307](https://github.com/voidbrain/coordinator/pull/307) |
| 🟢 Small | <a id="f-007-t02"></a>F-007-T02 — Link a Gauntlet run of the new NERV cases as acceptance | 0.5 h | 0 h | 0.5 h | Planned | [F-007-T01](#f-007-t01) | — | solution-planning | — |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 2 steps recorded) | 1 h | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #39](https://github.com/voidbrain/coordinator/pull/39) dependsOn nerv:F-120 open steps; [PR #77](https://github.com/voidbrain/coordinator/pull/77) externalMet nerv:F-120-T01, T03; [PR #307](https://github.com/voidbrain/coordinator/pull/307). — |
| Components | nerv:F-120 |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-24 |

</details>

---

### <a id="f-012"></a>[✨ F-012](#top)

**Bricks 🧱: shared UI library for the voidbrain projects**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🔴 Large | 5.5 h agent + 0.5 h owner | `nerv:F-130-T02`, `nerv:F-130-T05`, `nerv:F-130-T09`, `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | — | 🤖 | — | — |

💻 **→** Next: F-012-T02 — Design-token contract matching NERV's style guide (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. Every UI project is Angular: NERV `web/src` (22), Grover `apps/client` (22), FPVBuddy (21). Each styles and builds its own status rows, cards, approval cards and fleet and battery views. NERV's dashboard migration ([nerv:F-130](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-130)) is about to produce these as Angular components, so the solution needs one contract for versions, tokens and shared components before each project copies them. |
| **Reproduce** | Compare the three projects' `package.json` (`@angular/core` 22, 22, 21) and their style sheets: no shared tokens or components. |
| **Check** | docs/SOLUTION.md records the Angular 22 contract, the design tokens (CSS custom properties matching nerv `docs/STYLE-GUIDE.md`) and the shared component contract; `voidbrain/bricks` is a solution component with its first release; the three projects pin the same release; the owner's side-by-side check. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟡 Medium | <a id="f-012-t02"></a>F-012-T02 — Design-token contract matching NERV's style guide | 2 h | 0 h | 2 h | Planned | — | [F-012-T03](#f-012-t03) | solution-planning | 🤖 | — |
| 🟢 Small | <a id="f-012-t05"></a>F-012-T05 — Add voidbrain/bricks to the solution and propose its adoption | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | — | [F-012-T06](#f-012-t06) | solution-planning | 🤖 | [PR #306](https://github.com/voidbrain/coordinator/pull/306) |
| 🟡 Medium | <a id="f-012-t03"></a>F-012-T03 — Shared component contract from what the NERV dashboard migration produced | 2 h | 0 h | 2 h | Planned | [F-012-T02](#f-012-t02), `nerv:F-130-T02`, `nerv:F-130-T05`, `nerv:F-130-T09` | — | solution-planning | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-012-t06"></a>F-012-T06 — Integration acceptance: the UI projects on one library release | 1 h | 0 h | 1 h | Planned | [F-012-T05](#f-012-t05), `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | [F-012-T07](#f-012-t07) | solution-planning | ⏳ 🤖 | — |
| 🟢 Small | <a id="f-012-t07"></a>F-012-T07 — Owner: look at the three apps side by side | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-012-T06](#f-012-t06) | — | solution-planning | ⏳ 🧑‍🔧 | — |
| 🔴 Large | **Total** | 6 h | 0 h (0 of 7 steps recorded) | 5.5 h agent + 0.5 h owner | 2 of 7 completed | | | | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-012-t01"></a>F-012-T01 — Angular version contract: every UI component on Angular 22 | 0.5 h | 0 h | Completed | [PR #244](https://github.com/voidbrain/coordinator/pull/244) Angular 22 row in SOLUTION Version compatibility |
| — | <a id="f-012-t04"></a>F-012-T04 — Owner: create the voidbrain/bricks library repository | 0 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-012.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-012-T01: [PR #244](https://github.com/voidbrain/coordinator/pull/244) Angular 22 row in SOLUTION Version compatibility · F-012-T05: [PR #306](https://github.com/voidbrain/coordinator/pull/306). [#44](https://github.com/voidbrain/coordinator/pull/44), [#45](https://github.com/voidbrain/coordinator/pull/45) (Bricks name); grover [#40](https://github.com/voidbrain/Grover/pull/40), fpvbuddy [#12](https://github.com/voidbrain/FPVBuddy/pull/12) (adoption records), [#48](https://github.com/voidbrain/coordinator/pull/48), [#49](https://github.com/voidbrain/coordinator/pull/49) (bricks added), bricks [#1](https://github.com/voidbrain/bricks/pull/1); owner request 2026-11-25; nerv:F-130 is planned in [voidbrain/nerv#770](https://github.com/voidbrain/nerv/pull/770), so `check:solution` reports it missing until that merges; [#244](https://github.com/voidbrain/coordinator/pull/244) |
| Components | nerv:F-130, hobo:F-010, grover:F-020, fpvbuddy:F-007, fpvbuddy:F-008, bricks:F-001, bricks:F-002, bricks:F-004 |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---
### <a id="f-013"></a>[✨ F-013](#top)

**OpenBando 🏚️ in the solution, and a domain map**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. voidbrain/openbando is not a solution component, so the dashboard does not show its work, and nothing says which domains the projects share (maps and geo, Blackbox telemetry, 3D, UI components, fleet and batteries), so two projects can build the same thing twice or extract a package nobody shares. |
| **Reproduce** | `.solution.json` on main before this record has no `openbando`; no page lists the projects' domains. |
| **Check** | `openbando` is in `.solution.json` with emoji 🏚️ and its backlog reads in the dashboard; [docs/DOMAINS.md](DOMAINS.md) lists every component's modules with code links and the shared domains with who has or needs them, and states that a shared package is extracted only when two projects really share the code; the gap review reads the page (F-013-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 1.5 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-013-t01"></a>F-013-T01 — Add openbando to the solution and write the domain map | 1 h | 0 h | Completed | [PR #46](https://github.com/voidbrain/coordinator/pull/46) |
| — | <a id="f-013-t02"></a>F-013-T02 — First gap review against the domain map | 0.5 h | 0 h | Completed | [PR #300](https://github.com/voidbrain/coordinator/pull/300); [PR #301](https://github.com/voidbrain/coordinator/pull/301); [PR #302](https://github.com/voidbrain/coordinator/pull/302); [PR #303](https://github.com/voidbrain/coordinator/pull/303) closed |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-013-T01: [PR #46](https://github.com/voidbrain/coordinator/pull/46) · F-013-T02: [PR #300](https://github.com/voidbrain/coordinator/pull/300); [PR #301](https://github.com/voidbrain/coordinator/pull/301); [PR #302](https://github.com/voidbrain/coordinator/pull/302); [PR #303](https://github.com/voidbrain/coordinator/pull/303) closed. [#46](https://github.com/voidbrain/coordinator/pull/46); owner request and approval 2026-11-25. No review: documentation only, a few lines in adapted files (`.solution.json`, AGENTS.md, docs/SOLUTION.md), no behaviour |
| Opened | 2026-11-25 |
| Verification | Green CI on #301 |
| Reviewed | 2026-11-25 |

</details>

---
### <a id="f-018"></a>[✨ F-018](#top)

**Producer-neutral alert contract: one shape for any producer NERV delivers**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h agent + 0.5 h owner | — | — | 🤖 | — | 🤔 |

💻 **→** Next: F-018-T06 — Night class for Grover timer: alerts (Planned).

| | |
|---|---|
| **Issue** | Cross-project audit 2026-11-26, proposal 9, accepted by the owner 2026-11-26. fpvbuddy:F-013 (battery storage alerts) and nerv:F-101-T09 reuse "nerv:F-122's contract", but [F-122's design](https://github.com/voidbrain/nerv/blob/353fe20/docs/decisions/grover-alert-delivery.md) is Grover-only: entries without `roomId` are skipped, config and ledger are `grover`, and night classes come from Grover key shapes. [fpvbuddy:F-013-T01](https://github.com/voidbrain/FPVBuddy/blob/13a259d/docs/work/tasks/F-013-T01.json) already asks what replaces `roomId`. [DOMAINS](DOMAINS.md#distributed-contracts) says the alert contract generalises when a second producer sends alerts. |
| **Reproduce** | Read nerv's `docs/decisions/grover-alert-delivery.md` and fpvbuddy:F-013-T01: no written shape covers a producer other than Grover; [SOLUTION](SOLUTION.md) names `grover_alerts` only. |
| **Check** | [SOLUTION](SOLUTION.md) has one alert contract for any producer: key, level, message, since, an optional scope that replaces `roomId`, and a serious/minor table per producer (grover, fpvbuddy), with the DOMAINS "Distributed contracts" Alerts row pointing at it (F-018-T01); the nerv step that generalises the poller, and any producer change, is proposed to its owning repository through the gap review (F-018-T02), and the owner decides which side moves (F-018-T03). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-018-t03"></a>F-018-T03 — Owner: decide which side moves for each alert-contract proposal | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | grover-alerts | [🤔](proposals/alert-contract-side-changes.md#summary-for-the-decision) | [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #309](https://github.com/voidbrain/coordinator/pull/309) recorded |
| 🟢 Small | <a id="f-018-t06"></a>F-018-T06 — Night class for Grover timer: alerts | 0.5 h | 0 h | 0.5 h agent + 0.25 h owner | Planned | grover-alerts | 🤖 [🤔](proposals/alert-contract-side-changes.md#summary-for-the-decision) | — |
| 🟢 Small | **Total** | 5 h | 0 h (0 of 6 steps recorded) | 0.5 h agent + 0.5 h owner | 4 of 6 completed | | | |

<details><summary>Done steps (4)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-018-t01"></a>F-018-T01 — Write the producer-neutral alert contract in SOLUTION | 1.5 h | 0 h | Completed | [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #79](https://github.com/voidbrain/coordinator/pull/79) contract; [PR #81](https://github.com/voidbrain/coordinator/pull/81) close |
| — | <a id="f-018-t02"></a>F-018-T02 — Write the side-change proposals for the eight differences from nerv:F-122 | 0.5 h | 0 h | Completed | [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #249](https://github.com/voidbrain/coordinator/pull/249) proposals page docs/proposals/alert-contract-side-changes.md |
| — | <a id="f-018-t04"></a>F-018-T04 — Add a heartbeat and the producer fallback to the alert contract | 2 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #250](https://github.com/voidbrain/coordinator/pull/250) SOLUTION Heartbeat and producer fallback; no schema change |
| — | <a id="f-018-t05"></a>F-018-T05 — Write the heartbeat and fallback proposals for the producers and NERV | 0.5 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-018.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-018-T01: [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #79](https://github.com/voidbrain/coordinator/pull/79) contract; [PR #81](https://github.com/voidbrain/coordinator/pull/81) close · F-018-T02: [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #249](https://github.com/voidbrain/coordinator/pull/249) proposals page docs/proposals/alert-contract-side-changes.md · F-018-T03: [PR #85](https://github.com/voidbrain/coordinator/pull/85) split; [PR #309](https://github.com/voidbrain/coordinator/pull/309) recorded · F-018-T04: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #250](https://github.com/voidbrain/coordinator/pull/250) SOLUTION Heartbeat and producer fallback; no schema change · F-018-T05: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan. [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [#77](https://github.com/voidbrain/coordinator/pull/77) (plan); [#79](https://github.com/voidbrain/coordinator/pull/79) (F-018-T01 contract); [#81](https://github.com/voidbrain/coordinator/pull/81) (close F-018-T01); [#85](https://github.com/voidbrain/coordinator/pull/85) (split F-018-T02 and F-018-T03); [NERV practices transfer report](reviews/2026-11-26-nerv-practices-transfer.md) (proposal 2); cross-project audit [2026-11-26](audits/2026-11-26-cross-project.md), proposal 9; owner acceptance 2026-11-26; [#249](https://github.com/voidbrain/coordinator/pull/249); [#250](https://github.com/voidbrain/coordinator/pull/250); [#257](https://github.com/voidbrain/coordinator/pull/257); [#275](https://github.com/voidbrain/coordinator/pull/275) |
| Components | nerv:F-122, nerv:F-101, fpvbuddy:F-013, grover:F-008 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-022"></a>[✨ F-022](#top)

**GitHub security settings baseline for the nine repositories**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Secret scanning and push protection are on in five of the nine repositories and missing in project-harness, coordinator, gauntlet-protocol and grover (all public, so free); Dependabot alerts are on in three and security updates in two; CodeQL runs in nerv and openbando only. A pushed token in a public repository, or a known CVE, goes unseen. Repository settings are the owner's to change. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class C item C6; missing practices M1, M2, M7; situation-gap row X2; N3. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 7). |
| **Reproduce** | `gh api repos/voidbrain/<repo> --jq .security_and_analysis` for each of the nine repositories shows the gaps listed in the report. |
| **Check** | SOLUTION states one baseline (secret scanning, push protection, Dependabot alerts and security updates, CodeQL default setup where code exists) and the cross-project audit checks it per repository (F-022-T01); the owner applies it with copy-paste commands and the audit shows no gap (F-022-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | 1 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-022-t01"></a>F-022-T01 — Write the baseline and the cross-project audit check | 1 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #248](https://github.com/voidbrain/coordinator/pull/248) baseline in SOLUTION, audit check 6, owner command page |
| — | <a id="f-022-t02"></a>F-022-T02 — Owner: apply the security baseline to the repositories | 0 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-022.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-022-T01: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #248](https://github.com/voidbrain/coordinator/pull/248) baseline in SOLUTION, audit check 6, owner command page · F-022-T02: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan. [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#248](https://github.com/voidbrain/coordinator/pull/248); [#253](https://github.com/voidbrain/coordinator/pull/253) |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-023"></a>[✨ F-023](#top)

**SBOM as a CI artifact in the coordinator**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Seven of the nine repositories attach a CycloneDX SBOM generated from the lock file to CI; the coordinator and gauntlet-protocol do not. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class A item A8; missing practice M6. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 16). |
| **Reproduce** | Read `.github/workflows/ci.yml`: no SBOM step. |
| **Check** | CI generates a CycloneDX SBOM from `package-lock.json` and uploads it as an artifact, the same way as the Angular template step (F-023-T01). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-023-t01"></a>F-023-T01 — SBOM step in the coordinator CI | 0.5 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #246](https://github.com/voidbrain/coordinator/pull/246) SBOM step in ci.yml; package.json gets version 0.0.0 (npm sbom needs it) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-023.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-023-T01: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #246](https://github.com/voidbrain/coordinator/pull/246) SBOM step in ci.yml; package.json gets version 0.0.0 (npm sbom needs it). [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#246](https://github.com/voidbrain/coordinator/pull/246) |
| Opened | 2026-11-26 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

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
| PR / evidence | Steps: F-024-T01: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T02: [PR #123](https://github.com/voidbrain/coordinator/pull/123) · F-024-T03: [PR #125](https://github.com/voidbrain/coordinator/pull/125) · F-024-T04: [PR #127](https://github.com/voidbrain/coordinator/pull/127) · F-024-T05: [PR #128](https://github.com/voidbrain/coordinator/pull/128) · F-024-T06: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T08: [PR #241](https://github.com/voidbrain/coordinator/pull/241) not before 2026-12-15 · F-024-T09: [PR #130](https://github.com/voidbrain/coordinator/pull/130). [decision page](decisions/live-index.md); [evidence archive](archive/evidence-2026.md#f-024); owner decision 2026-11-26 in chat ("2", "coordinator"); [#113](https://github.com/voidbrain/coordinator/pull/113); [#115](https://github.com/voidbrain/coordinator/pull/115); [#116](https://github.com/voidbrain/coordinator/pull/116); [#123](https://github.com/voidbrain/coordinator/pull/123); [#125](https://github.com/voidbrain/coordinator/pull/125); [#126](https://github.com/voidbrain/coordinator/pull/126); [#127](https://github.com/voidbrain/coordinator/pull/127); [#128](https://github.com/voidbrain/coordinator/pull/128); [#129](https://github.com/voidbrain/coordinator/pull/129); T07 close: [#156](https://github.com/voidbrain/coordinator/pull/156) |
| Components | nerv:F-016, nerv:F-132 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---
### <a id="f-025"></a>[✨ F-025](#top)

**Reorder the solution order by drag and drop, landed as a reviewed PR**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | `nerv:F-150-T01` | — | — | — | — |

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
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision · F-025-T02: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision · F-025-T03: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #154](https://github.com/voidbrain/coordinator/pull/154) T03 · F-025-T04: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan · F-025-T05: [PR #174](https://github.com/voidbrain/coordinator/pull/174) T05. Plan: [#119](https://github.com/voidbrain/coordinator/pull/119). Decision T01, T02: [#120](https://github.com/voidbrain/coordinator/pull/120). T03: [#154](https://github.com/voidbrain/coordinator/pull/154). T05: [#174](https://github.com/voidbrain/coordinator/pull/174) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-027"></a>[✨ F-027](#top)

**Project ideas: evaluate before they become work**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 2 h agent + 0.25 h owner | — | — | 🤖 | — | 🤔 |

🧑 **→** Next: `F-027-T03` — owner reads the three evaluations in [docs/ideas](ideas/README.md) and decides per idea (drop, keep as idea, or open work in a named repository).

| | |
|---|---|
| **Issue** | Owner 2026-11-29 in the 𖣂 nerv chat: "new section, sort of notes, projects i'd like to build", with two ideas and a request to evaluate feasibility, effort, price, buy or build, the best way and a bill of materials. The notes are in [docs/ideas](ideas/README.md); no repository owns these projects yet. |
| **Reproduce** | Before this record no page held the owner's build ideas. |
| **Check** | One written evaluation per idea in docs/ideas (feasibility, effort, cost range in EUR with sources, buy or build, recommended approach, bill of materials marking parts the owner already has, risks and legal limits), and the owner's decision per idea: drop, keep as an idea, or open work in a named repository. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-027-t03"></a>F-027-T03 — Owner: decide each idea | — | 0 h | 0.25 h owner | Planned | solution-planning | [🤔](ideas/README.md) | [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |
| 🟡 Medium | <a id="f-027-t05"></a>F-027-T05 — Evaluate 🏗️ Blueprints: one place for designs, builds and ideas | 2 h | 0 h | 2 h | Planned | solution-planning | 🤖 | [PR #192](https://github.com/voidbrain/coordinator/pull/192) plan; [PR #196](https://github.com/voidbrain/coordinator/pull/196) Plan |
| 🟡 Medium | **Total** | 6.75 h (4 of 5 steps) | 0 h (0 of 5 steps recorded) | 2 h agent + 0.25 h owner | 3 of 5 completed | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-027-t01"></a>F-027-T01 — Evaluate the DIY water drone: buy or build, approach and bill of materials | 1.25 h | 0 h | Completed | [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |
| — | <a id="f-027-t02"></a>F-027-T02 — Evaluate the solar patrol flying wing brief: numbers, risks, bill of materials | 2.25 h | 0 h | Completed | [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |
| — | <a id="f-027-t04"></a>F-027-T04 — Evaluate the small robots: camera robot, wheel-leg robot, robot duck | 1.25 h | 0 h | Completed | [PR #149](https://github.com/voidbrain/coordinator/pull/149); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-027.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-027-T01: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T02: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T03: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T04: [PR #149](https://github.com/voidbrain/coordinator/pull/149); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T05: [PR #192](https://github.com/voidbrain/coordinator/pull/192) plan; [PR #196](https://github.com/voidbrain/coordinator/pull/196) Plan. [#161](https://github.com/voidbrain/coordinator/pull/161) (plan); [#157](https://github.com/voidbrain/coordinator/pull/157) (F-027-T01, T02, T04 evaluations); [#149](https://github.com/voidbrain/coordinator/pull/149) (robots, simple wing); Plan: [#146](https://github.com/voidbrain/coordinator/pull/146); [#261](https://github.com/voidbrain/coordinator/pull/261) |
| Opened | 2026-11-29 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---
### <a id="f-028"></a>[✨ F-028](#top)

**Solution architecture (triple loop) and per-project goal lists in docs/SOLUTION.md**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | — | 🤔 |

🧑 **→** Next: `F-028-T02` — owner reviews and approves or edits the drafted per-project goal lists in [docs/SOLUTION.md](SOLUTION.md#project-goals-draft-for-owner-approval).

| | |
|---|---|
| **Issue** | `docs/SOLUTION.md` listed components and contracts without one concise picture of how the three loops (🦺 harness = rules for all, 🚦 coordinator = the work of all, 𖣂 nerv = doing over MCP; plus 🧱 bricks = shared UI and 🤖 gauntlet = choosing models on evidence) fit together or a short owner-approved goal list per project. |
| **Reproduce** | `docs/SOLUTION.md` jumped directly from the intro paragraph to the component contract table. |
| **Check** | `docs/SOLUTION.md` has a concise "The triple loop" architecture section and a short drafted goal list for all nine repositories derived from their active backlog records; the owner approves or edits the goal lists. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | Who | PRs |
|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-028-t02"></a>F-028-T02 — Owner: review and approve per-project goal lists in docs/SOLUTION.md | — | 0 h | 0.25 h owner | Planned | solution-planning | [🤔](SOLUTION.md) | — |
| 🟢 Small | **Total** | 0.5 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 0.25 h owner | 1 of 2 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-028-t01"></a>F-028-T01 — Draft the triple-loop architecture and per-project goal lists in docs/SOLUTION.md | 0.5 h | 0 h | Completed | [PR #158](https://github.com/voidbrain/coordinator/pull/158) triple loop and drafted project goals in docs/SOLUTION.md |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-028.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-028-T01: [PR #158](https://github.com/voidbrain/coordinator/pull/158) triple loop and drafted project goals in docs/SOLUTION.md. [#158](https://github.com/voidbrain/coordinator/pull/158) |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---
### <a id="f-032"></a>[✨ F-032](#top)

**Live index serves the solution order: rank per item from docs/solution-order.json**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: the final solution has only the live index, and serving the order is high priority. Today the order lives only in `docs/solution-order.md`; 𖣂 NERV reads it from a local coordinator checkout and derives its own queue ("the coordinator serves no rank yet"). |
| **Reproduce** | Ask the live index MCP tools for the solution order: no tool answers it, and work_graph nodes carry no rank. |
| **Check** | The order becomes data, `docs/solution-order.json` (owner 2026-12-03: data in JSON, prose in Markdown; F-032-T04 after project-harness:F-124); the live index reads it at the cached coordinator commit and serves each item's rank and note (a `solution_order` read tool, and `rank` on work_graph nodes), with the commit and link; an unknown reference is flagged, not dropped; the live screen lists the order; tests on fixture repositories; 𖣂 nerv:F-164-T15 reads it instead of the checkout. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | 5 h | 0 h (0 of 5 steps recorded) | 0 h | 5 of 5 completed | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-032-t01"></a>F-032-T01 — Cache the solution order and serve it: solution&#95;order tool and rank on work&#95;graph nodes | 2 h | 0 h | Completed | [PR #180](https://github.com/voidbrain/coordinator/pull/180) |
| — | <a id="f-032-t02"></a>F-032-T02 — The live screen shows the solution order | 1 h | 0 h | Completed | [PR #181](https://github.com/voidbrain/coordinator/pull/181) |
| — | <a id="f-032-t03"></a>F-032-T03 — Owner: the order on the live screen matches a just-merged reorder | 0 h | 0 h | Completed | [PR #203](https://github.com/voidbrain/coordinator/pull/203) owner answers 2026-12-04 |
| — | <a id="f-032-t04"></a>F-032-T04 — The solution order as JSON: docs/solution-order.json, the Markdown file removed | 1.5 h | 0 h | Completed | [PR #178](https://github.com/voidbrain/coordinator/pull/178) |
| — | <a id="f-032-t05"></a>F-032-T05 — solution&#95;order serves the reorder base | 0.5 h | 0 h | Completed | [PR #190](https://github.com/voidbrain/coordinator/pull/190) Implemented |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-032.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-032-T01: [PR #180](https://github.com/voidbrain/coordinator/pull/180) · F-032-T02: [PR #181](https://github.com/voidbrain/coordinator/pull/181) · F-032-T03: [PR #203](https://github.com/voidbrain/coordinator/pull/203) owner answers 2026-12-04 · F-032-T04: [PR #178](https://github.com/voidbrain/coordinator/pull/178) · F-032-T05: [PR #190](https://github.com/voidbrain/coordinator/pull/190) Implemented. Plan: [#176](https://github.com/voidbrain/coordinator/pull/176) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.; No review: records-only verify sweep closing already-merged automated steps |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-033"></a>[✨ F-033](#top)

**Retire SOLUTION-DASHBOARD.md: every section on the live index full page**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | `project-harness:F-126-T01`, `project-harness:F-134-T01` | — | 🤖 | — | — |

💻 **→** Next: F-033-T15 — work&#95;graph: a step whose notBefore date is ahead reads Waiting until that date, not Available (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: "the final solution has only the live index. yes, all the info in SOLUTION-DASHBOARD working in full page with live data. retire page and procedures". The generated dashboard trails git by hours (coordinator:B-006 refresh) and costs refresh PRs. |
| **Reproduce** | Compare SOLUTION-DASHBOARD.md with the live screen: the source table and status are live, but the owner view, agent runway, remaining effort, audits/reviews/harness and gap review exist only in the generated file. |
| **Check** | The live index full page (its own screen) shows every section of SOLUTION-DASHBOARD.md from live data; the owner confirms it; then the file, its scheduled refresh workflow, `solution:refresh`/`dashboard --write` use and this repository's copies of the dashboard procedures are removed and every link points to the live page; 🦺 project-harness:F-122 retires the template side; the decision page (decisions/live-index.md) records that the file view is retired. |

**Section map (F-033-T01, 2026-12-03).** Every section of `docs/SOLUTION-DASHBOARD.md` against the live index today: the screen (`src/screen.mjs`, its own page) and the read tools (`src/read-tools.mjs`).

| Dashboard section | Live index today | Missing, and the data it needs | Step |
|---|---|---|---|
| Summary | Partly: screen Summary (open records, agent and owner hours in open steps, problems, harness version, last audit) | Doable agent hours (the runway) and each project's state: step states from dependsOn across repositories | T02 |
| Solution order | Served: screen Solution order; `solution_order` tool (F-032) | The ▶ marker on the next item and each item's Ready, Owner or Waiting state | T02 |
| Blocked | Missing (`blocked_by` answers one ID; the screen lists graph problems only) | Per project, the first block each chain reaches: an owner step, a prerequisite here or in another repository, an unknown prerequisite | T02 |
| Nothing to do | Missing | Projects with no doable agent work and why, derived from the runway | T02 |
| Waiting for the owner | Served: screen section; `waiting_on_me` tool (step, kind, owner hours) | Record-level owner time beside the steps | T02 |
| Agent runway | Missing | Agent hours that can run before a block, per project, as the harness views define them | T02 |
| Audits, reviews and harness | Partly: Summary has the harness version and the last audit | Each audit and periodic review against its interval, and the latest template release to compare with | T03 |
| Gap review | Missing | The harness gap kinds computed from the cache, as numbered proposals naming the owning repository | T04 |
| Open work by repository | Served: screen section (record, title, status, next) | Each backlog's own order and the Ready, Owner or Waiting state per record | T02 |
| Remaining effort | Partly: Summary hours in open steps | The Total line across projects | T03 |
| Integration outcomes | Missing; not covered by T02 to T04 | This repository's outcome records with status, human action, effort and component links | T07 |
| Component work | Missing; not covered by T02 to T04 | This repository's component items with status, human action, effort and reviewed date | T07 |
| Source and link problems | Served: screen Sources and Source problems | Nothing | — |

The screen also has Areas and Critical path, which the dashboard does not.

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | Who | PRs |
|---|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-033-t15"></a>F-033-T15 — work&#95;graph: a step whose notBefore date is ahead reads Waiting until that date, not Available | 1 h | 0 h | 0 h | Implemented; verification pending | `project-harness:F-126-T01` | — | live-index-migration | 🤖 | [PR #215](https://github.com/voidbrain/coordinator/pull/215) recorded; [PR #293](https://github.com/voidbrain/coordinator/pull/293) |
| 🟡 Medium | <a id="f-033-t33"></a>F-033-T33 — project&#95;health serves each review's findings as items (id, text, evidence) | — | 0 h | 2 h | Planned | `project-harness:F-134-T01` | — | live-index-migration | ⏳ 🤖 | [PR #295](https://github.com/voidbrain/coordinator/pull/295) |
| 🟡 Medium | **Total** | 47.75 h (30 of 33 steps) | 0 h (0 of 33 steps recorded) | 2 h | 31 of 33 completed | | | | | |

<details><summary>Done steps (31)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-033-t01"></a>F-033-T01 — Map each dashboard section to the live index: served, or missing | 0.5 h | 0 h | Completed | [PR #193](https://github.com/voidbrain/coordinator/pull/193) implemented |
| — | <a id="f-033-t02"></a>F-033-T02 — Full page: owner view (Ready, Owner, Waiting) and agent runway | 2 h | 0 h | Completed | [PR #194](https://github.com/voidbrain/coordinator/pull/194) implemented |
| — | <a id="f-033-t03"></a>F-033-T03 — Full page: remaining effort and audits, reviews and harness versions | 2 h | 0 h | Completed | [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope |
| — | <a id="f-033-t04"></a>F-033-T04 — Full page: gap review proposals | 2 h | 0 h | Completed | [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope |
| — | <a id="f-033-t05"></a>F-033-T05 — Check that every dashboard section is shown in 𖣂 NERV, and list the gaps | 1.5 h | 0 h | Completed | [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope; [PR #203](https://github.com/voidbrain/coordinator/pull/203) owner answers 2026-12-04; [PR #204](https://github.com/voidbrain/coordinator/pull/204) section mapping |
| — | <a id="f-033-t06"></a>F-033-T06 — Remove SOLUTION-DASHBOARD.md, its refresh and this repository's dashboard procedures | 1.5 h | 0 h | Completed | [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope |
| — | <a id="f-033-t07"></a>F-033-T07 — Full page: integration outcomes and component work | 2 h | 0 h | Completed | [PR #193](https://github.com/voidbrain/coordinator/pull/193) planned; [PR #194](https://github.com/voidbrain/coordinator/pull/194) scope from T02; [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope |
| — | <a id="f-033-t08"></a>F-033-T08 — Serve the owner view as data: states and blocks on work&#95;graph nodes, runway and project&#95;health tools | 1.5 h | 0 h | Completed | [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope; [PR #198](https://github.com/voidbrain/coordinator/pull/198) implemented |
| — | <a id="f-033-t09"></a>F-033-T09 — project&#95;health: latest template release and each periodic review against its interval | 1.5 h | 0 h | Completed | [PR #198](https://github.com/voidbrain/coordinator/pull/198) split from T08; [PR #199](https://github.com/voidbrain/coordinator/pull/199) implemented |
| — | <a id="f-033-t10"></a>F-033-T10 — gap&#95;review: serve the Gap review proposals as a read tool | 2 h | 0 h | Completed | [PR #204](https://github.com/voidbrain/coordinator/pull/204) recorded; [PR #212](https://github.com/voidbrain/coordinator/pull/212) implemented |
| — | <a id="f-033-t11"></a>F-033-T11 — work&#95;graph names each repository with its icon and label from the manifest | 0.5 h | 0 h | Completed | [PR #207](https://github.com/voidbrain/coordinator/pull/207) Repository icons and labels |
| — | <a id="f-033-t12"></a>F-033-T12 — work&#95;graph nodes carry their earliest start: the unfinished hours on the longest chain of prerequisites | 0.5 h | 0 h | Completed | [PR #208](https://github.com/voidbrain/coordinator/pull/208) Earliest start |
| — | <a id="f-033-t13"></a>F-033-T13 — work&#95;graph nodes carry their PRs with state and CI | 0.5 h | 0 h | Completed | [PR #209](https://github.com/voidbrain/coordinator/pull/209) PRs on nodes |
| — | <a id="f-033-t14"></a>F-033-T14 — gap&#95;review: the three kinds that need record text (cross-repository need, waits on done work, owner's turn without a page) | 1.5 h | 0 h | Completed | [PR #212](https://github.com/voidbrain/coordinator/pull/212) recorded; [PR #226](https://github.com/voidbrain/coordinator/pull/226) implemented |
| — | <a id="f-033-t16"></a>F-033-T16 — project&#95;health: each review's result document | 1.5 h | 0 h | Completed | [PR #220](https://github.com/voidbrain/coordinator/pull/220) implemented |
| — | <a id="f-033-t17"></a>F-033-T17 — gap&#95;review: shared-asset checks (UI library, shared domain logic, model evaluation cases) | 4 h | 0 h | Completed | [PR #222](https://github.com/voidbrain/coordinator/pull/222) plan; [PR #231](https://github.com/voidbrain/coordinator/pull/231) decision asked; [PR #234](https://github.com/voidbrain/coordinator/pull/234) implemented |
| — | <a id="f-033-t18"></a>F-033-T18 — Steps that only wait for verification count no remaining work in the critical path and runway | 1.5 h | 0 h | Completed | [PR #224](https://github.com/voidbrain/coordinator/pull/224) plan; [PR #225](https://github.com/voidbrain/coordinator/pull/225) implemented |
| — | <a id="f-033-t19"></a>F-033-T19 — project&#95;health: every periodic activity per project and for the solution, with last, next, state and evidence | 0.25 h | 0 h | Completed | [PR #228](https://github.com/voidbrain/coordinator/pull/228) plan; [PR #229](https://github.com/voidbrain/coordinator/pull/229) implemented |
| — | <a id="f-033-t20"></a>F-033-T20 — project&#95;health activities: the shared shape, rule review and behaviour checks | 2 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #231](https://github.com/voidbrain/coordinator/pull/231) note; [PR #235](https://github.com/voidbrain/coordinator/pull/235) implemented |
| — | <a id="f-033-t21"></a>F-033-T21 — project&#95;health activities: coverage and estimate calibration | 2 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #236](https://github.com/voidbrain/coordinator/pull/236) implemented |
| — | <a id="f-033-t22"></a>F-033-T22 — project&#95;health activities: work-usage measurement and backlog freshness | 2 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #237](https://github.com/voidbrain/coordinator/pull/237) implemented |
| — | <a id="f-033-t23"></a>F-033-T23 — project&#95;health activities: CI health, flaky tests and security alerts from GitHub | 2 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #238](https://github.com/voidbrain/coordinator/pull/238) implemented |
| — | <a id="f-033-t24"></a>F-033-T24 — project&#95;health activities: dependency currency, housekeeping and owner queue | 2 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #239](https://github.com/voidbrain/coordinator/pull/239) implemented |
| — | <a id="f-033-t25"></a>F-033-T25 — project&#95;health: the solution row | 2 h | 0 h | Completed | [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #240](https://github.com/voidbrain/coordinator/pull/240) implemented |
| — | <a id="f-033-t26"></a>F-033-T26 — Owner: where shared assets and their skips are declared (for F-033-T17) | — | 0 h | Completed | [PR #231](https://github.com/voidbrain/coordinator/pull/231) plan; [PR #234](https://github.com/voidbrain/coordinator/pull/234) decision recorded |
| — | <a id="f-033-t27"></a>F-033-T27 — Owner: let the live index's token read code-scanning and Dependabot alerts (for F-033-T23) | — | 0 h | Completed | [PR #238](https://github.com/voidbrain/coordinator/pull/238) recorded |
| — | <a id="f-033-t28"></a>F-033-T28 — work&#95;graph: each node carries the day it was implemented and the day it was closed | 2 h | 0 h | Completed | [PR #260](https://github.com/voidbrain/coordinator/pull/260) implemented |
| — | <a id="f-033-t29"></a>F-033-T29 — work&#95;graph: serve steps closed in the last 7 days as done nodes | 1 h | 0 h | Completed | — |
| 🟢 Small | <a id="f-033-t30"></a>F-033-T30 — work&#95;graph: each node carries its category and who is working on it | 2 h | 0 h | Verified | [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #290](https://github.com/voidbrain/coordinator/pull/290) |
| — | <a id="f-033-t31"></a>F-033-T31 — project&#95;health: each project's Bricks version and the newest Bricks release | 1 h | 0 h | Completed | — |
| — | <a id="f-033-t32"></a>F-033-T32 — Serve per-run review measures: tokens per session, skills used, findings still open | 2 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-033.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-033-T01: [PR #193](https://github.com/voidbrain/coordinator/pull/193) implemented · F-033-T02: [PR #194](https://github.com/voidbrain/coordinator/pull/194) implemented · F-033-T03: [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope · F-033-T04: [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope · F-033-T05: [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope; [PR #203](https://github.com/voidbrain/coordinator/pull/203) owner answers 2026-12-04; [PR #204](https://github.com/voidbrain/coordinator/pull/204) section mapping · F-033-T06: [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope · F-033-T07: [PR #193](https://github.com/voidbrain/coordinator/pull/193) planned; [PR #194](https://github.com/voidbrain/coordinator/pull/194) scope from T02; [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope · F-033-T08: [PR #195](https://github.com/voidbrain/coordinator/pull/195) re-scope; [PR #198](https://github.com/voidbrain/coordinator/pull/198) implemented · F-033-T09: [PR #198](https://github.com/voidbrain/coordinator/pull/198) split from T08; [PR #199](https://github.com/voidbrain/coordinator/pull/199) implemented · F-033-T10: [PR #204](https://github.com/voidbrain/coordinator/pull/204) recorded; [PR #212](https://github.com/voidbrain/coordinator/pull/212) implemented · F-033-T11: [PR #207](https://github.com/voidbrain/coordinator/pull/207) Repository icons and labels · F-033-T12: [PR #208](https://github.com/voidbrain/coordinator/pull/208) Earliest start · F-033-T13: [PR #209](https://github.com/voidbrain/coordinator/pull/209) PRs on nodes · F-033-T14: [PR #212](https://github.com/voidbrain/coordinator/pull/212) recorded; [PR #226](https://github.com/voidbrain/coordinator/pull/226) implemented · F-033-T15: [PR #215](https://github.com/voidbrain/coordinator/pull/215) recorded; [PR #293](https://github.com/voidbrain/coordinator/pull/293) · F-033-T16: [PR #220](https://github.com/voidbrain/coordinator/pull/220) implemented · F-033-T17: [PR #222](https://github.com/voidbrain/coordinator/pull/222) plan; [PR #231](https://github.com/voidbrain/coordinator/pull/231) decision asked; [PR #234](https://github.com/voidbrain/coordinator/pull/234) implemented · F-033-T18: [PR #224](https://github.com/voidbrain/coordinator/pull/224) plan; [PR #225](https://github.com/voidbrain/coordinator/pull/225) implemented · F-033-T19: [PR #228](https://github.com/voidbrain/coordinator/pull/228) plan; [PR #229](https://github.com/voidbrain/coordinator/pull/229) implemented · F-033-T20: [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #231](https://github.com/voidbrain/coordinator/pull/231) note; [PR #235](https://github.com/voidbrain/coordinator/pull/235) implemented · F-033-T21: [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #236](https://github.com/voidbrain/coordinator/pull/236) implemented · F-033-T22: [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #237](https://github.com/voidbrain/coordinator/pull/237) implemented · F-033-T23: [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #238](https://github.com/voidbrain/coordinator/pull/238) implemented · F-033-T24: [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #239](https://github.com/voidbrain/coordinator/pull/239) implemented · F-033-T25: [PR #229](https://github.com/voidbrain/coordinator/pull/229) plan; [PR #240](https://github.com/voidbrain/coordinator/pull/240) implemented · F-033-T26: [PR #231](https://github.com/voidbrain/coordinator/pull/231) plan; [PR #234](https://github.com/voidbrain/coordinator/pull/234) decision recorded · F-033-T27: [PR #238](https://github.com/voidbrain/coordinator/pull/238) recorded · F-033-T28: [PR #260](https://github.com/voidbrain/coordinator/pull/260) implemented · F-033-T30: [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #290](https://github.com/voidbrain/coordinator/pull/290) · F-033-T33: [PR #295](https://github.com/voidbrain/coordinator/pull/295). Plan: [#176](https://github.com/voidbrain/coordinator/pull/176); [#253](https://github.com/voidbrain/coordinator/pull/253); [#258](https://github.com/voidbrain/coordinator/pull/258); [#259](https://github.com/voidbrain/coordinator/pull/259); [#260](https://github.com/voidbrain/coordinator/pull/260); [#263](https://github.com/voidbrain/coordinator/pull/263); [#265](https://github.com/voidbrain/coordinator/pull/265); [#266](https://github.com/voidbrain/coordinator/pull/266); [#267](https://github.com/voidbrain/coordinator/pull/267); [#268](https://github.com/voidbrain/coordinator/pull/268) |
| Opened | 2026-12-03 |
| Verification | F-033-T05 (2026-12-04, agent, from the code at main): each SOLUTION-DASHBOARD.md section, the live-index tool that serves it, and the 𖣂 NERV view. Summary: work_stats, work_graph → nerv:F-166-T02 Summary tab (planned). Solution order: solution_order → Order tab (shown). Blocked: runway, work_graph block → nerv:F-164-T31 (planned). Nothing to do: runway → nerv:F-164-T31 (planned). Waiting for the owner: waiting_on_me, work_graph → Your turn list (shown). Agent runway: runway → nerv:F-164-T31 (planned). Audits, reviews and harness: project_health → nerv:F-166-T02 (planned). Gap review: no tool → F-033-T10, then nerv:F-166-T05 (gap, recorded). Open work by repository: work_graph → Workshop graph, tree and list with the repository filter (shown). Remaining effort: work_stats → nerv:F-166-T02 (planned). Integration outcomes and Component work: their records and steps in work_graph and record_document → Workshop and task panel (shown). Source and link problems: work_graph problems, sourceProblems → nerv:F-164-T31 (planned). F-033-T06 waits on F-033-T10, nerv:F-164-T31, nerv:F-166-T02 and nerv:F-166-T05; a browser screenshot of the finished set is taken when they land. |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-034"></a>[✨ F-034](#top)

**Live index, phase 2: IDs, derived step closing, decisions pending, no header catch-up**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟣 Very large | 10.5 h agent + 0.5 h owner | [F-024-T08](#f-024-t08) | — | ⏳ | — | — |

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
| PR / evidence | Plan: [#176](https://github.com/voidbrain/coordinator/pull/176); [#251](https://github.com/voidbrain/coordinator/pull/251); [#255](https://github.com/voidbrain/coordinator/pull/255) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---
### <a id="f-035"></a>[✨ F-035](#top)

**Areas: each project's ordered area list, and the solution order of areas**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P2 | 🟡 Medium | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 (in a 𖣂 NERV session): progress should follow ordered areas across every project ("first Coordinator migration, then backlog integrations in NERV, then the old dashboard migration…"), labelled PROJ:area. Only 𖣂 NERV, 🚁 FPVBuddy and 🤖 Gauntlet have a roadmap, kept by hand; six projects have none; the step `areas` field (harness 10.27.0) is used by no step; 𖣂 NERV's Workshop puts the ~290 records missing from the solution order first, sorted by repository name. Owner decisions: each project owns its own ordered list (`docs/areas.json`, which replaces its ROADMAP.md); the coordinator owns only the order across projects (`docs/solution-areas.json`); steps tag `areas` from their project's list; unranked work is placed by area order (option B); a one-time exception reconciles the six projects below 10.27.0 although the harness backlog is not empty. |
| **Reproduce** | `grep -l '"areas"' */docs/work/tasks/*.json` across the nine repositories finds no step; 𖣂 NERV's Workshop graph starts with 🧱 Bricks:B-002-T01. |
| **Check** | Every project has `docs/areas.json` and every open step names one of its areas; the coordinator reads them at the indexed commit, checks unknown or missing tags and areas absent from the order as problems, serves area, area rank and progress per node and per area, and shows areas on the live screen; 𖣂 NERV places unranked work by area order; the three roadmaps are areas and their files are gone; the owner confirms the lists. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| — | **Total** | 20 h | 0 h (0 of 8 steps recorded) | 0 h | 8 of 8 completed | | |

<details><summary>Done steps (8)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-035-t01"></a>F-035-T01 — Reconcile the six projects below harness 10.27.0 (one-time owner exception) | 3.5 h | 0 h | Completed | — |
| — | <a id="f-035-t02"></a>F-035-T02 — Read each project's areas.json and the solution area order; checks, progress, live screen | 3.5 h | 0 h | Completed | [PR #184](https://github.com/voidbrain/coordinator/pull/184) Areas in the live index |
| — | <a id="f-035-t03"></a>F-035-T03 — Write each project's areas.json and tag its open steps | 4 h | 0 h | Completed | [PR #185](https://github.com/voidbrain/coordinator/pull/185) Solution area order and this repository area list |
| — | <a id="f-035-t04"></a>F-035-T04 — Owner: confirm the area lists and their order | 0 h | 0 h | Completed | [PR #189](https://github.com/voidbrain/coordinator/pull/189) Owner confirmed the area lists; [PR #211](https://github.com/voidbrain/coordinator/pull/211) closed |
| — | <a id="f-035-t05"></a>F-035-T05 — Roadmaps become areas: 𖣂 NERV, 🚁 FPVBuddy and 🤖 Gauntlet | 2 h | 0 h | Completed | [PR #188](https://github.com/voidbrain/coordinator/pull/188) Step implemented |
| — | <a id="f-035-t06"></a>F-035-T06 — Area positions and Now pins in a coordinator-owned file; the reorder job writes them | 3 h | 0 h | Completed | [PR #186](https://github.com/voidbrain/coordinator/pull/186) Planned; [PR #200](https://github.com/voidbrain/coordinator/pull/200) option B; [PR #202](https://github.com/voidbrain/coordinator/pull/202) Positions file and placement; [PR #203](https://github.com/voidbrain/coordinator/pull/203) owner answers 2026-12-04 |
| — | <a id="f-035-t07"></a>F-035-T07 — Area-edit job: rename, add, remove an area; move a step to another area | 3 h | 0 h | Completed | [PR #186](https://github.com/voidbrain/coordinator/pull/186) Planned; [PR #201](https://github.com/voidbrain/coordinator/pull/201) Area-edit job |
| — | <a id="f-035-t08"></a>F-035-T08 — The reorder job rewrites the area order | 1 h | 0 h | Completed | [PR #206](https://github.com/voidbrain/coordinator/pull/206) Area-order job |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-035.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-035-T02: [PR #184](https://github.com/voidbrain/coordinator/pull/184) Areas in the live index · F-035-T03: [PR #185](https://github.com/voidbrain/coordinator/pull/185) Solution area order and this repository area list · F-035-T04: [PR #189](https://github.com/voidbrain/coordinator/pull/189) Owner confirmed the area lists; [PR #211](https://github.com/voidbrain/coordinator/pull/211) closed · F-035-T05: [PR #188](https://github.com/voidbrain/coordinator/pull/188) Step implemented · F-035-T06: [PR #186](https://github.com/voidbrain/coordinator/pull/186) Planned; [PR #200](https://github.com/voidbrain/coordinator/pull/200) option B; [PR #202](https://github.com/voidbrain/coordinator/pull/202) Positions file and placement; [PR #203](https://github.com/voidbrain/coordinator/pull/203) owner answers 2026-12-04 · F-035-T07: [PR #186](https://github.com/voidbrain/coordinator/pull/186) Planned; [PR #201](https://github.com/voidbrain/coordinator/pull/201) Area-edit job · F-035-T08: [PR #206](https://github.com/voidbrain/coordinator/pull/206) Area-order job. Plan: [#183](https://github.com/voidbrain/coordinator/pull/183); T02: [#184](https://github.com/voidbrain/coordinator/pull/184); T03: [#185](https://github.com/voidbrain/coordinator/pull/185); T07: [#201](https://github.com/voidbrain/coordinator/pull/201); T06: [#202](https://github.com/voidbrain/coordinator/pull/202); T08: [#206](https://github.com/voidbrain/coordinator/pull/206) and one PR per project (𖣂 NERV#969, 🦺 Harness#347, 🪴 Grover#82, 🧱 Bricks#76, 🚁 FPVBuddy#62, 🤖 Gauntlet#155, 🗺️ Hobo#37, 🏚️ OpenBando#310); T01: 𖣂 NERV#968, 🤖 Gauntlet#154, 🧱 Bricks#75, 🪴 Grover#81, 🗺️ Hobo#36, 🏚️ OpenBando#309; [#276](https://github.com/voidbrain/coordinator/pull/276) |
| Opened | 2026-12-03 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-036"></a>[✨ F-036](#top)

**Search: text across every repository's open records and steps**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔵 Closed | ◻️ P3 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-169 (owner 2026-12-03 and 2026-12-04 in chat): a search box on NERV's Work across projects section that searches every repository's records and steps. Its step says to choose the smallest change: the live index already holds every repository's clone at the indexed commit (record_document reads it), so it serves the search and NERV only shows the results. |
| **Reproduce** | The live index has no tool that finds a record or step by its text; NERV can only filter by ID and title. |
| **Check** | A read-only `search` tool: text, ignoring case, over every indexed repository's open records and steps at the cached commit; hits name repo:ID, kind, title and the matching line; a short query and bad arguments are refused; tests on local fixture repositories. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| — | **Total** | 5.5 h | 0 h (0 of 3 steps recorded) | 0 h | 3 of 3 completed | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-036-t01"></a>F-036-T01 — search: text across every repository's open records and steps | 1.5 h | 0 h | Completed | [PR #217](https://github.com/voidbrain/coordinator/pull/217) implemented |
| — | <a id="f-036-t02"></a>F-036-T02 — search: every word matches on its own, punctuation ignored, with area, hours and state on each hit | 2 h | 0 h | Completed | [PR #227](https://github.com/voidbrain/coordinator/pull/227) plan; [PR #230](https://github.com/voidbrain/coordinator/pull/230) implemented |
| — | <a id="f-036-t03"></a>F-036-T03 — search: ideas too (docs/ideas), with the evaluation they link | 2 h | 0 h | Completed | — |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-036.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-036-T01: [PR #217](https://github.com/voidbrain/coordinator/pull/217) implemented · F-036-T02: [PR #227](https://github.com/voidbrain/coordinator/pull/227) plan; [PR #230](https://github.com/voidbrain/coordinator/pull/230) implemented. T01: [#217](https://github.com/voidbrain/coordinator/pull/217); [#269](https://github.com/voidbrain/coordinator/pull/269); [#271](https://github.com/voidbrain/coordinator/pull/271) |
| Opened | 2026-12-04 |
| Verification | Automated CI · 2026-12-06 · Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. |
| Reviewed | 2026-12-06 |

</details>

---
### <a id="f-037"></a>[✨ F-037](#top)

**Reconcile with project-harness 12.1.0**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-037-T01 — Apply the 12.0.0 and 12.1.0 upgrade notes (Implemented; verification pending).

| | |
|---|---|
| **Issue** | 2026-12-07: the coordinator is on harness 11.0.0. 12.0.0 (major: the solution dashboard retires, unpinned actions fail check:tooling) and 12.1.0 (step category, JSON records, batches rules) are out. F-033-T30 copied only `tools/backlog-index.mjs` from 12.1.0, for the `steps.category` column. |
| **Reproduce** | `.harness.json` reads `"version": "11.0.0"`; `npm run check:freshness` names the newer release. |
| **Check** | F-037-T01: every 12.0.0 and 12.1.0 upgrade note done (CHANGELOG), `.harness.json` at 12.1.0, all checks and tests pass. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-037-t01"></a>F-037-T01 — Apply the 12.0.0 and 12.1.0 upgrade notes | — | 0 h | 1.5 h | Implemented; verification pending | one-version | [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9 |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 1.5 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-037.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-037-T01: [PR #281](https://github.com/voidbrain/coordinator/pull/281); [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9. — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-038"></a>[✨ F-038](#top)

**Each component area names its solution macro-area, served by work_graph**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | 𖣂 NERV's Summary groups areas into the five owner-approved macro-areas (UI & Bricks, Ops & Security, Domain & Hardware, Index & Planning, Agents & Models; nerv F-164-T95) by guessing from area names with keyword patterns. The solution owns that vocabulary; nerv F-184-T06 (owner "approve all", 2026-12-07) reads it from here instead. |
| **Reproduce** | See Issue. |
| **Check** | `F-038-T01`: `docs/macro-areas.json` lists the five and maps each component area (`repo:area`, a fallback per repository); work_graph nodes carry `macroArea`; a test fails on an area with no macro-area. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | **Total** | 1.5 h | 0 h (0 of 1 steps recorded) | 0 h | 1 of 1 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-038-t01"></a>F-038-T01 — Macro-areas in one solution file, carried by work&#95;graph nodes | 1.5 h | 0 h | Verified | [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #285](https://github.com/voidbrain/coordinator/pull/285); [PR #290](https://github.com/voidbrain/coordinator/pull/290) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-038.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-038-T01: [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #285](https://github.com/voidbrain/coordinator/pull/285); [PR #290](https://github.com/voidbrain/coordinator/pull/290). [#282](https://github.com/voidbrain/coordinator/pull/282) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-039"></a>[✨ F-039](#top)

**The cross-project audit and gap review run on a cadence, come due like the other reviews, and run now**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔺 P1 | 🟢 Small | 0 h | — | — | — | — | — |

💻 **→** Next: all steps closed; verify and close the record.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session): "schedule procedures too". The cross-project audit and gap review (docs/agents/cross-project-audit.md, gap-review.md) last ran 2026-11-26 and have no interval, so nothing makes them due; in those eleven days 𖣂 NERV grew 13 step-card templates and twelve overlapping queue steps (nerv docs/entities.json). nerv docs/periodic-procedures.md lists them as "Periodic" with a wrong path (solution-gaps.md). |
| **Reproduce** | See Issue. |
| **Check** | `F-039-T01`: declared as a harness periodic review (`reviews.crossProject.days`, 7), so `check:freshness` and `project_health` report it due like the other reviews; `F-039-T02`: a run now, recorded with its findings as proposals to their owning repositories. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | **Total** | 3 h | 0 h (0 of 2 steps recorded) | 0 h | 2 of 2 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-039-t01"></a>F-039-T01 — The cross-project audit and gap review have an interval and come due | 0.5 h | 0 h | Verified | [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #284](https://github.com/voidbrain/coordinator/pull/284); [PR #290](https://github.com/voidbrain/coordinator/pull/290) |
| 🟢 Small | <a id="f-039-t02"></a>F-039-T02 — Run the cross-project audit and gap review now | 2.5 h | 0 h | Verified | [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #286](https://github.com/voidbrain/coordinator/pull/286); [PR #291](https://github.com/voidbrain/coordinator/pull/291) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-039.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-039-T01: [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #284](https://github.com/voidbrain/coordinator/pull/284); [PR #290](https://github.com/voidbrain/coordinator/pull/290) · F-039-T02: [PR #282](https://github.com/voidbrain/coordinator/pull/282); [PR #283](https://github.com/voidbrain/coordinator/pull/283); [PR #286](https://github.com/voidbrain/coordinator/pull/286); [PR #291](https://github.com/voidbrain/coordinator/pull/291). [#282](https://github.com/voidbrain/coordinator/pull/282), [#286](https://github.com/voidbrain/coordinator/pull/286) |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---
### <a id="f-040"></a>[✨ F-040](#top)

**Queues and Parked in the solution positions file**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-040-T03 — Queues and parked move to docs/solution-positions.json (Planned).

| | |
|---|---|
| **Issue** | NERV F-185-T02 (owner adopted 2026-12-08, from nerv F-164-T12): queue membership and the Parked container are part of the order the reorder job writes (nerv docs/decisions/workshop-v2.md 5c); docs/solution-order.json has items only. |
| **Reproduce** | docs/solution-order.json: no queues, no parked section; solution_order and work_graph serve neither |
| **Check** | F-040-T01: the file takes optional queues (each a list of refs) and parked (refs); the reader validates both (a ref in two queues, or queued and parked, is refused); solution_order and work_graph nodes carry queue and parked; tests failing first |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-040-t03"></a>F-040-T03 — Queues and parked move to docs/solution-positions.json | — | 0 h | 1.5 h | Planned | solution-planning | [PR #297](https://github.com/voidbrain/coordinator/pull/297) |
| 🟡 Medium | **Total** | — | 0 h (0 of 3 steps recorded) | 1.5 h | 2 of 3 completed | | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| 🟢 Small | <a id="f-040-t01"></a>F-040-T01 — Optional queues and parked in docs/solution-order.json, validated and served | — | 0 h | Verified | [PR #292](https://github.com/voidbrain/coordinator/pull/292); [PR #294](https://github.com/voidbrain/coordinator/pull/294); [PR #296](https://github.com/voidbrain/coordinator/pull/296) |
| — | <a id="f-040-t02"></a>F-040-T02 — The order check takes queues and parked: harness template change, then adopt | — | 0 h | Completed | [PR #297](https://github.com/voidbrain/coordinator/pull/297) |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-040.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-040-T01: [PR #292](https://github.com/voidbrain/coordinator/pull/292); [PR #294](https://github.com/voidbrain/coordinator/pull/294); [PR #296](https://github.com/voidbrain/coordinator/pull/296) · F-040-T02: [PR #297](https://github.com/voidbrain/coordinator/pull/297) · F-040-T03: [PR #297](https://github.com/voidbrain/coordinator/pull/297). — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---
### <a id="f-041"></a>[✨ F-041](#top)

**Records as JSON and prose: migrate this repository's records**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 2 h | — | — | 🤖 | — | — |

💻 **→** Next: F-041-T01 — Reconcile to 🦺 Harness 12.7.0 or later and migrate the records to JSON and prose (Planned).

| | |
|---|---|
| **Issue** | Owner 2026-12-09: the record Markdown still holds tables, icons and status lines, while NERV reads the data. 🦺 Harness 12.4.0 added work-items migrate (JSON fields plus a short Markdown file of prose) and 12.5.0 makes new records follow it (🦺 Harness:F-125); no repository has migrated yet. The Coordinator goes first because 𖣂 NERV reads records through its live index. |
| **Reproduce** | Open docs/work/records/F-018.md: a Signal/Priority/Status/Effort table, a Human action line and a details block that repeat what the steps hold. |
| **Check** | F-041-T01: harness at 12.5.0 or later; node tools/work-items.mjs migrate run; every record is <ID>.json plus prose-only <ID>.md; check:work and check:fast pass; the live index and work_graph answer the same records, owner cues and hours before and after (a before/after dump compared); 𖣂 NERV:F-190 is told the format changed. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Areas | PRs |
|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-041-t01"></a>F-041-T01 — Reconcile to 🦺 Harness 12.7.0 or later and migrate the records to JSON and prose | — | 0 h | 2 h | Planned | live-index-migration | [PR #310](https://github.com/voidbrain/coordinator/pull/310) recorded; [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9; [PR #320](https://github.com/voidbrain/coordinator/pull/320) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 2 h | 0 of 1 completed | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-041.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-041-T01: [PR #310](https://github.com/voidbrain/coordinator/pull/310) recorded; [PR #319](https://github.com/voidbrain/coordinator/pull/319) batch 9; [PR #320](https://github.com/voidbrain/coordinator/pull/320) recorded. — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-042"></a>[✨ F-042](#top)

**Serve each step's open proposals to NERV**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟡 Medium | 3 h | `project-harness:F-137-T01` | — | ⏳ | — | — |

💻 **→** Next: F-042-T01 — Read the proposals blocks into the index and serve them per step (Planned).

| | |
|---|---|
| **Issue** | 𖣂 NERV docs/decisions/workshop-v2.md §7 (decided): proposals live in a ```proposals block in a record or document (🦺 project-harness:F-137), then the coordinator serves the open proposals per step, then 𖣂 NERV:F-164-T11 shows them in the task panel with Accept, Decline, Postpone and Inspect more. No coordinator step reads the blocks. |
| **Reproduce** | work_graph and the read tools return no proposals for any step. |
| **Check** | The live index reads every repository's proposals blocks (and tasks' proposals field) and a read tool returns a step's proposals with their status; a malformed block is reported, not served; tests committed failing first |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-042-t01"></a>F-042-T01 — Read the proposals blocks into the index and serve them per step | — | 0 h | 3 h | Planned | `project-harness:F-137-T01` | — | live-index-migration | [PR #313](https://github.com/voidbrain/coordinator/pull/313) recorded |
| 🟡 Medium | **Total** | — | 0 h (0 of 1 steps recorded) | 3 h | 0 of 1 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-042.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-042-T01: [PR #313](https://github.com/voidbrain/coordinator/pull/313) recorded. — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---
### <a id="f-043"></a>[✨ F-043](#top)

**Trends: serve speed, accuracy, lead time, CI health and audit results over time, with the solution's events**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🔴 Large | 6 h | — | — | 🤖 | — | — |

💻 **→** Next: F-043-T01 — trend&#95;stats: per week and repository, steps closed, agent hours closed, actual against baseline, PR lead time and CI failure rate, up to 26 weeks (Planned).

| | |
|---|---|
| **Issue** | 2026-12-09, NERV owner in chat: "roi, kpi, trends. using steps data and audits results, can we build some graphs about speed / tokens / else? with some keypoints: here new format adopted, here new rule, to visually see". Today work_stats serves merged PRs per day and week (at most 92 days) and open counts; nothing serves step throughput, estimate accuracy, lead time, CI health or audit results over time, and no file names the solution's events (harness releases, rule changes, format adoptions such as the JSON records or merge trains). |
| **Reproduce** | Call work_stats: it has no series for closed steps, hours, accuracy, CI or audits, and no events. |
| **Check** | F-043-T01 trend_stats, F-043-T02 the events file served with it, F-043-T03 audit results per repository; each with tests; NERV's F-199 draws them |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Areas | PRs |
|---|---|---|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-043-t01"></a>F-043-T01 — trend&#95;stats: per week and repository, steps closed, agent hours closed, actual against baseline, PR lead time and CI failure rate, up to 26 weeks | — | 0 h | 3 h | Planned | — | [F-043-T02](#f-043-t02) | solution-planning | [PR #316](https://github.com/voidbrain/coordinator/pull/316) recorded; [PR #317](https://github.com/voidbrain/coordinator/pull/317) recorded |
| 🟡 Medium | <a id="f-043-t03"></a>F-043-T03 — Audit results over time: per repository and audit, its kind, areas and findings by class | — | 0 h | 1.5 h | Planned | — | — | solution-planning | [PR #316](https://github.com/voidbrain/coordinator/pull/316) recorded |
| 🟡 Medium | <a id="f-043-t02"></a>F-043-T02 — Solution events: the dated changes a trend chart marks, served with trend&#95;stats | — | 0 h | 1.5 h | Planned | [F-043-T01](#f-043-t01) | — | solution-planning | [PR #316](https://github.com/voidbrain/coordinator/pull/316) recorded; [PR #317](https://github.com/voidbrain/coordinator/pull/317) recorded |
| 🔴 Large | **Total** | — | 0 h (0 of 3 steps recorded) | 6 h | 0 of 3 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-043.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-043-T01: [PR #316](https://github.com/voidbrain/coordinator/pull/316) recorded; [PR #317](https://github.com/voidbrain/coordinator/pull/317) recorded · F-043-T02: [PR #316](https://github.com/voidbrain/coordinator/pull/316) recorded; [PR #317](https://github.com/voidbrain/coordinator/pull/317) recorded · F-043-T03: [PR #316](https://github.com/voidbrain/coordinator/pull/316) recorded. — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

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

Each item shows its ID and title, a summary table (status with its colour, priority, effort size; with source-owned records also remaining time, Depends on, Unlocks and Procedures and Decisions, 🧑 where the record or one of its ready steps waits on that kind of human action), the human or next action, and Issue / Reproduce / Check. Expand the closed details for next actions, estimate rationale, PR history, dates and verification. Effort, from the remaining agent hours (owner time apart): 🟢 Small ≤1 h · 🟡 Medium ≤4 h · 🔴 Large ≤8 h · 🟣 Very large more; work still estimated in days: 🟢 Small ≤1 day · 🟡 Medium 2–3 days · 🔴 Large ≥4 days. Status and verification evidence describe progress; effort is an estimate of work still required. A `---` line ends every item.
