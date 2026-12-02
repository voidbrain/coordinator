# <a id="top"></a>Coordinator backlog

Current work ledger, reviewed 27 November 2026 against main `9e9752a`. PR #128 merged with green CI: F-024-T05 live screen and install steps (closed in #129, with a dashboard refresh). F-024-T07 is the owner's next, after nerv:F-147-T01.
Cross-repository work only; each component's work lives in its own backlog ([dashboard](SOLUTION-DASHBOARD.md)). [Rules](BACKLOG-RULES.md) · [Archive 2026](archive/backlog-2026.md) · [Reading the records](#how-to-use-this-file).

<!-- totals:start -->
**Remaining effort:** 18.25 h agent + 2.75 h owner across 35 open steps of 15 features and 3 other records. 0.25 h of actual effort recorded on 1 step. Generated from the task files.
<!-- totals:end -->

## Work items

Bugs (B-) and features (F-) in one list, most urgent first.

### <a id="b-004"></a>[🐞 B-004](#top)

**An hourly refresh would open a PR every hour: the coordinator's own revision row was not ignored**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: from tasks; closes on green CI and a day of scheduled runs that open no PR without a component change.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-25: refresh the solution views hourly instead of daily (F-005's daily schedule of 2026-11-24). The workflow's "did anything change" check ignored the snapshot and the coordinator's rows by the label `solution`; since the 10.21.2 reconcile (F-011) the source row reads `coordinator`, so each merged refresh PR moved that row and made the next run open another PR: hourly, a PR every hour. |
| **Reproduce** | `git diff -I '^Snapshot' -I '^\| solution \|' -I '^\| \[solution:' -I '^\| 🧭' -I '^\| [0-9]+ \| 🧭' --stat 615c443^ 615c443` (refresh PR #41) still shows one changed line, the `\| coordinator \|` source row. |
| **Check** | `test/views-changed.test.mjs` passes; the workflow runs `tools/views-changed.mjs` on cron `17 * * * *`; `gh pr list -R voidbrain/coordinator --state all --search 'refresh solution views'` shows no refresh PR whose only change is the snapshot and the coordinator's revision. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status |
|---|---|---|---|---|---|
| 🟢 Small | <a id="b-004-t01"></a>B-004-T01 — Refresh hourly; a run with only the snapshot and the coordinator's revision opens no PR | 0.5 h | 0 h | 0 h | Implemented; verification pending |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0 h | 0 of 1 completed |

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/B-004.md)

| Field | Value |
|---|---|
| PR / evidence | [#43](https://github.com/voidbrain/coordinator/pull/43) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---
### <a id="b-006"></a>[🐞 B-006](#top)

**The hourly refresh schedule fires about once a day**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟠 Investigate | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: B-006-T01 — Count scheduled runs over 48 hours and report (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Full audit 2026-11-26 ([report](audits/2026-11-26-coordinator-full.md), finding 2). Since the hourly cron `17 * * * *` landed (PR #43, 2026-11-25 18:13 UTC) to 2026-11-26 09:33 UTC, about 15 hourly slots, Refresh solution views ran on `schedule` once (01:49 UTC); every other run was by hand. Maintenance freshness (`0 9 * * *`) last ran on schedule 2026-11-25 18:57. A hypothesis, not a confirmed bug: GitHub may drop or delay schedules under load. B-004 cannot close on "a day of scheduled runs" until this is understood. |
| **Reproduce** | `gh run list -R voidbrain/coordinator --workflow refresh-views.yml --event schedule --limit 50 --json createdAt -q '.[].createdAt'` and compare with the hours since 2026-11-25 18:13 UTC. |
| **Check** | Scheduled runs counted over 48 h here and in one sibling repository with a schedule, with the Actions state of the workflow; the record states whether the schedule fires as configured, and the owner chooses (accept, another minute, or another trigger) if it does not. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="b-006-t01"></a>B-006-T01 — Count scheduled runs over 48 hours and report | 0.5 h | 0 h | 0.5 h | Implemented; verification pending | [PR #163](https://github.com/voidbrain/coordinator/pull/163) 48 h count |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/B-006.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-006-T01: [PR #163](https://github.com/voidbrain/coordinator/pull/163) 48 h count. [#81](https://github.com/voidbrain/coordinator/pull/81) (opened); [full audit 2026-11-26](audits/2026-11-26-coordinator-full.md) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="b-009"></a>[🐞 B-009](#top)

**The live index stops updating silently: one unbounded rebuild blocks the whole poll chain**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🟡 Implemented | 🔺 P1 | 🟢 Small | 0.25 h owner | — | — | 🤖 | 🧑‍🔧 | — |

🧑 **→** Once this branch is merged, update the served checkout and kickstart the service ([install steps](live-index-install.md#update-stop-remove)); expect `rebuilt … from GitHub` lines to resume in index.log.

| | |
|---|---|
| **Issue** | Owner report 2026-12-02 (qwen-queue item 0a). The live index stopped updating: index.log's last rebuild is 2026-12-02T02:08:37Z while nerv PRs merged later (#908 at 06:21Z); the process stayed alive. `serve` reschedules the next poll only after `poll()` settles (src/cli.mjs), and `poll()` awaits `rebuildOne` with no timeout (src/poller.mjs). A rebuild makes sequential GitHub fetches for every PR its backlog references, each with a 60 s abort, and per-PR failures become problem rows, not log lines; on a degraded network one poll blocks for an hour or more, logging nothing, and no further poll runs. Evidence: the 06:38:19Z kickstart's first full poll ended 07:39:38Z (61 min; healthy full rebuilds took 18–22 min: 11-27 12:29→12:51, 11-28 10:13→10:31) on about 21 s of CPU; the killed process left an orphan `index.sqlite.79915aeb-….next` (mtime 06:36:35Z). A throw in the failure log itself also skips the `.catch(…).then(setTimeout)` reschedule. |
| **Reproduce** | `node --test test/poller.test.mjs test/serve-loop.test.mjs`: without the fix the two B-009 tests fail — an injected `rebuildOne` that never resolves leaves `poll()` pending forever, and a `cli serve` child whose tarball fetch hangs logs nothing after its start line and never runs a second poll. Live pickup after the merge: [install steps](live-index-install.md#update-stop-remove). |
| **Check** | Both B-009 tests pass unedited; `npm run check:fast` green; a hung rebuild is logged (`<repo>: rebuild timed out after … ms`), its ETags are kept and the next poll retries it. The live service picks the fix up only through the owner's update/kickstart ([install steps](live-index-install.md#update-stop-remove)); on this machine the served checkout is `~/Projects/NERV/coordinator`, not the doc's `~/Projects/coordinator`. |

**Steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who | PRs |
|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="b-009-t01"></a>B-009-T01 — Bound one repository's rebuild and always reschedule the next poll | 1 h | 0 h | 0 h agent + 0.25 h owner | Implemented; verification pending | — | [B-009-T02](#b-009-t02) | [🧑‍🔧](live-index-install.md#update-stop-remove) | [PR #160](https://github.com/voidbrain/coordinator/pull/160) B-009-T01 |
| 🟢 Small | <a id="b-009-t02"></a>B-009-T02 — The snapshot label explains partial polls | 0.25 h | 0 h | 0 h | Implemented; verification pending | [B-009-T01](#b-009-t01) | — | 🤖 | [PR #160](https://github.com/voidbrain/coordinator/pull/160) B-009-T02 |
| 🟢 Small | **Total** | 1.25 h | 0 h (0 of 2 steps recorded) | 0.25 h owner | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/B-009.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: B-009-T01: [PR #160](https://github.com/voidbrain/coordinator/pull/160) B-009-T01 · B-009-T02: [PR #160](https://github.com/voidbrain/coordinator/pull/160) B-009-T02. — (no PR per owner instruction: branch `fix/b-poller-hang`, worktree only). Test: test/poller.test.mjs "a rebuild that never resolves is timed out and logged…"; test/serve-loop.test.mjs "serve keeps polling after a rebuild that never settles…" |
| Opened | 2026-12-02 |
| Verification | Unit/integration 2026-12-02: pass (`npm test` 86/86, both B-009 tests unedited; `check:fast`). Human Pending: the live index after the owner's update/kickstart. |
| Reviewed | 2026-12-02 |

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

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who | PRs |
|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-006-t01"></a>F-006-T01 — Record the grover&#95;alerts contract and its end-to-end check in docs/SOLUTION.md (waits on grover:F-008-T03 and nerv:F-122-T02) | 1 h | 0 h | 1 h | Planned | `grover:F-008-T03`, `nerv:F-122-T02` | [F-006-T02](#f-006-t02) | ⏳ 🤖 | [PR #38](https://github.com/voidbrain/coordinator/pull/38) dependsOn grover:F-008-T03, nerv:F-122-T02 |
| 🟢 Small | <a id="f-006-t02"></a>F-006-T02 — Owner sees a Grover alert arrive through NERV | — | 0 h | 0 h agent + 0.5 h owner | Planned | [F-006-T01](#f-006-t01) | — | ⏳ 🧑‍🔧 | — |
| 🟢 Small | **Total** | 1 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 1 h agent + 0.5 h owner | 0 of 2 completed | | | | |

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
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h | `nerv:F-120-T02` | — | ⏳ | — | — |

💻 **→** Next: F-007-T01 — Name the Gauntlet release NERV needs for its new cases in docs/SOLUTION.md (waits on nerv:F-120) (Planned).

| | |
|---|---|
| **Issue** | nerv:F-120 waits on domain packs requested from gauntlet-protocol the same day; gauntlet-protocol has no open record for them (gap review, kind 1). |
| **Reproduce** | nerv F-120 Issue; gauntlet-protocol backlog: no open records on 2026-11-24. |
| **Check** | The required gauntlet-protocol release and NERV's vendored version are named in docs/SOLUTION.md, and a Gauntlet run of the new NERV cases is linked. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | PRs |
|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-007-t01"></a>F-007-T01 — Name the Gauntlet release NERV needs for its new cases in docs/SOLUTION.md (waits on nerv:F-120) | 0.5 h | 0 h | 0.5 h | Planned | `nerv:F-120-T02` | [F-007-T02](#f-007-t02) | [PR #39](https://github.com/voidbrain/coordinator/pull/39) dependsOn nerv:F-120 open steps; [PR #77](https://github.com/voidbrain/coordinator/pull/77) externalMet nerv:F-120-T01, T03 |
| 🟢 Small | <a id="f-007-t02"></a>F-007-T02 — Link a Gauntlet run of the new NERV cases as acceptance | 0.5 h | 0 h | 0.5 h | Planned | [F-007-T01](#f-007-t01) | — | — |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 2 steps recorded) | 1 h | 0 of 2 completed | | | |

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-007.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-007-T01: [PR #39](https://github.com/voidbrain/coordinator/pull/39) dependsOn nerv:F-120 open steps; [PR #77](https://github.com/voidbrain/coordinator/pull/77) externalMet nerv:F-120-T01, T03. — |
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
| 🔴 Open | 🔹 P3 | 🔴 Large | 6 h agent + 0.5 h owner | `nerv:F-130-T02`, `nerv:F-130-T05`, `nerv:F-130-T09`, `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | — | 🤖 | — | — |

💻 **→** Next: F-012-T01 — Angular version contract: every UI component on Angular 22 (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. Every UI project is Angular: NERV `web/src` (22), Grover `apps/client` (22), FPVBuddy (21). Each styles and builds its own status rows, cards, approval cards and fleet and battery views. NERV's dashboard migration ([nerv:F-130](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-130)) is about to produce these as Angular components, so the solution needs one contract for versions, tokens and shared components before each project copies them. |
| **Reproduce** | Compare the three projects' `package.json` (`@angular/core` 22, 22, 21) and their style sheets: no shared tokens or components. |
| **Check** | docs/SOLUTION.md records the Angular 22 contract, the design tokens (CSS custom properties matching nerv `docs/STYLE-GUIDE.md`) and the shared component contract; `voidbrain/bricks` is a solution component with its first release; the three projects pin the same release; the owner's side-by-side check. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who |
|---|---|---|---|---|---|---|---|:---:|
| 🟢 Small | <a id="f-012-t01"></a>F-012-T01 — Angular version contract: every UI component on Angular 22 | 0.5 h | 0 h | 0.5 h | Planned | — | [F-012-T02](#f-012-t02) | 🤖 |
| 🟢 Small | <a id="f-012-t05"></a>F-012-T05 — Add voidbrain/bricks to the solution and propose its adoption | 0.5 h | 0 h | 0.5 h | Ready | — | [F-012-T06](#f-012-t06) | 🤖 |
| 🟡 Medium | <a id="f-012-t02"></a>F-012-T02 — Design-token contract matching NERV's style guide | 2 h | 0 h | 2 h | Planned | [F-012-T01](#f-012-t01) | [F-012-T03](#f-012-t03) | ⏳ 🤖 |
| 🟡 Medium | <a id="f-012-t03"></a>F-012-T03 — Shared component contract from what the NERV dashboard migration produced | 2 h | 0 h | 2 h | Planned | [F-012-T02](#f-012-t02), `nerv:F-130-T02`, `nerv:F-130-T05`, `nerv:F-130-T09` | — | ⏳ 🤖 |
| 🟢 Small | <a id="f-012-t06"></a>F-012-T06 — Integration acceptance: the UI projects on one library release | 1 h | 0 h | 1 h | Planned | [F-012-T05](#f-012-t05), `nerv:F-130-T13`, `hobo:F-010-T02`, `grover:F-020-T07`, `fpvbuddy:F-008-T06` | [F-012-T07](#f-012-t07) | ⏳ 🤖 |
| 🟢 Small | <a id="f-012-t07"></a>F-012-T07 — Owner: look at the three apps side by side | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-012-T06](#f-012-t06) | — | ⏳ 🧑‍🔧 |
| 🔴 Large | **Total** | 6 h | 0 h (0 of 7 steps recorded) | 6 h agent + 0.5 h owner | 1 of 7 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status |
|---|---|---|---|---|
| — | <a id="f-012-t04"></a>F-012-T04 — Owner: create the voidbrain/bricks library repository | 0 h | 0 h | Completed |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-012.md)

| Field | Value |
|---|---|
| PR / evidence | [#44](https://github.com/voidbrain/coordinator/pull/44), [#45](https://github.com/voidbrain/coordinator/pull/45) (Bricks name); grover [#40](https://github.com/voidbrain/Grover/pull/40), fpvbuddy [#12](https://github.com/voidbrain/FPVBuddy/pull/12) (adoption records), [#48](https://github.com/voidbrain/coordinator/pull/48), [#49](https://github.com/voidbrain/coordinator/pull/49) (bricks added), bricks [#1](https://github.com/voidbrain/bricks/pull/1); owner request 2026-11-25; nerv:F-130 is planned in [voidbrain/nerv#770](https://github.com/voidbrain/nerv/pull/770), so `check:solution` reports it missing until that merges |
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
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-013-T02 — First gap review against the domain map (Planned).

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. voidbrain/openbando is not a solution component, so the dashboard does not show its work, and nothing says which domains the projects share (maps and geo, Blackbox telemetry, 3D, UI components, fleet and batteries), so two projects can build the same thing twice or extract a package nobody shares. |
| **Reproduce** | `.solution.json` on main before this record has no `openbando`; no page lists the projects' domains. |
| **Check** | `openbando` is in `.solution.json` with emoji 🏚️ and its backlog reads in the dashboard; [docs/DOMAINS.md](DOMAINS.md) lists every component's modules with code links and the shared domains with who has or needs them, and states that a shared package is extracted only when two projects really share the code; the gap review reads the page (F-013-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-013-t02"></a>F-013-T02 — First gap review against the domain map | 0.5 h | 0 h | 0.5 h | Planned | — |
| 🟢 Small | **Total** | 1.5 h | 0 h (0 of 2 steps recorded) | 0.5 h | 1 of 2 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-013-t01"></a>F-013-T01 — Add openbando to the solution and write the domain map | 1 h | 0 h | Completed | [PR #46](https://github.com/voidbrain/coordinator/pull/46) |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-013.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-013-T01: [PR #46](https://github.com/voidbrain/coordinator/pull/46). [#46](https://github.com/voidbrain/coordinator/pull/46); owner request and approval 2026-11-25. No review: documentation only, a few lines in adapted files (`.solution.json`, AGENTS.md, docs/SOLUTION.md), no behaviour |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---
### <a id="f-018"></a>[✨ F-018](#top)

**Producer-neutral alert contract: one shape for any producer NERV delivers**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 3 h agent + 0.25 h owner | — | — | 🤖 | — | — |

💻 **→** Next: F-018-T02 — Write the side-change proposals for the eight differences from nerv:F-122 (Planned).

| | |
|---|---|
| **Issue** | Cross-project audit 2026-11-26, proposal 9, accepted by the owner 2026-11-26. fpvbuddy:F-013 (battery storage alerts) and nerv:F-101-T09 reuse "nerv:F-122's contract", but [F-122's design](https://github.com/voidbrain/nerv/blob/353fe20/docs/decisions/grover-alert-delivery.md) is Grover-only: entries without `roomId` are skipped, config and ledger are `grover`, and night classes come from Grover key shapes. [fpvbuddy:F-013-T01](https://github.com/voidbrain/FPVBuddy/blob/13a259d/docs/work/tasks/F-013-T01.json) already asks what replaces `roomId`. [DOMAINS](DOMAINS.md#distributed-contracts) says the alert contract generalises when a second producer sends alerts. |
| **Reproduce** | Read nerv's `docs/decisions/grover-alert-delivery.md` and fpvbuddy:F-013-T01: no written shape covers a producer other than Grover; [SOLUTION](SOLUTION.md) names `grover_alerts` only. |
| **Check** | [SOLUTION](SOLUTION.md) has one alert contract for any producer: key, level, message, since, an optional scope that replaces `roomId`, and a serious/minor table per producer (grover, fpvbuddy), with the DOMAINS "Distributed contracts" Alerts row pointing at it (F-018-T01); the nerv step that generalises the poller, and any producer change, is proposed to its owning repository through the gap review (F-018-T02), and the owner decides which side moves (F-018-T03). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who | PRs |
|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-018-t02"></a>F-018-T02 — Write the side-change proposals for the eight differences from nerv:F-122 | 0.5 h | 0 h | 0.5 h | Planned | — | [F-018-T03](#f-018-t03) | 🤖 | [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #85](https://github.com/voidbrain/coordinator/pull/85) split |
| 🟡 Medium | <a id="f-018-t04"></a>F-018-T04 — Add a heartbeat and the producer fallback to the alert contract | 2 h | 0 h | 2 h | Planned | — | [F-018-T05](#f-018-t05) | 🤖 | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |
| 🟢 Small | <a id="f-018-t05"></a>F-018-T05 — Write the heartbeat and fallback proposals for the producers and NERV | 0.5 h | 0 h | 0.5 h | Planned | [F-018-T04](#f-018-t04) | [F-018-T03](#f-018-t03) | ⏳ 🤖 | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |
| 🟢 Small | <a id="f-018-t03"></a>F-018-T03 — Owner: decide which side moves for each alert-contract proposal | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | [F-018-T02](#f-018-t02), [F-018-T05](#f-018-t05) | — | ⏳ 🤔 | [PR #85](https://github.com/voidbrain/coordinator/pull/85) split |
| 🟡 Medium | **Total** | 4.5 h | 0 h (0 of 5 steps recorded) | 3 h agent + 0.25 h owner | 1 of 5 completed | | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-018-t01"></a>F-018-T01 — Write the producer-neutral alert contract in SOLUTION | 1.5 h | 0 h | Completed | [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #79](https://github.com/voidbrain/coordinator/pull/79) contract; [PR #81](https://github.com/voidbrain/coordinator/pull/81) close |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-018.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-018-T01: [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #79](https://github.com/voidbrain/coordinator/pull/79) contract; [PR #81](https://github.com/voidbrain/coordinator/pull/81) close · F-018-T02: [PR #77](https://github.com/voidbrain/coordinator/pull/77) plan; [PR #85](https://github.com/voidbrain/coordinator/pull/85) split · F-018-T03: [PR #85](https://github.com/voidbrain/coordinator/pull/85) split · F-018-T04: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan · F-018-T05: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan. [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [#77](https://github.com/voidbrain/coordinator/pull/77) (plan); [#79](https://github.com/voidbrain/coordinator/pull/79) (F-018-T01 contract); [#81](https://github.com/voidbrain/coordinator/pull/81) (close F-018-T01); [#85](https://github.com/voidbrain/coordinator/pull/85) (split F-018-T02 and F-018-T03); [NERV practices transfer report](reviews/2026-11-26-nerv-practices-transfer.md) (proposal 2); cross-project audit [2026-11-26](audits/2026-11-26-cross-project.md), proposal 9; owner acceptance 2026-11-26 |
| Components | nerv:F-122, nerv:F-101, fpvbuddy:F-013, grover:F-008 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-019"></a>[✨ F-019](#top)

**Turn on the dormant procedure settings: reviews, work usage, behaviour runner**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-019-T03 — First token and skills reviews (Planned).

| | |
|---|---|
| **Issue** | The 2026-11-26 dormant-checks sweep (`docs/audits/2026-11-26-dormant-checks.md`, rows S1, S2, S3, S5) found no periodic reviews (`reviews` unset), work-usage measurement off and no `behaviour.runner` here; this repository measures no coverage. |
| **Reproduce** | `.harness.json` on `main` `2f93786`: no `reviews`, `workUsage.enabled: false`, `behaviour` `{times: 3}`, no `coverage`. |
| **Check** | `.harness.json` sets `reviews` (token, architecture, skills at 30 days), `workUsage.enabled: true` and `behaviour.runner`; the first architecture review with its outside-landscape comparison and the owner's seven leads of 2026-11-26 is `docs/reviews/architecture/2026-11-26.md`. Coverage stays unmeasured (decision below). First token and skills reviews: F-019-T03. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-019-t03"></a>F-019-T03 — First token and skills reviews | 1 h | 0 h | 1 h | Planned | — |
| 🟢 Small | **Total** | 1.75 h | 0 h (0 of 3 steps recorded) | 1 h | 2 of 3 completed | |

<details><summary>Done steps (2)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-019-t01"></a>F-019-T01 — Reviews, work usage and behaviour runner settings | 0.25 h | 0 h | Completed | [PR #88](https://github.com/voidbrain/coordinator/pull/88) settings on |
| — | <a id="f-019-t02"></a>F-019-T02 — First architecture review with outside-landscape comparison and the owner's leads | 0.5 h | 0 h | Completed | [PR #88](https://github.com/voidbrain/coordinator/pull/88) first architecture review |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-019.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-019-T01: [PR #88](https://github.com/voidbrain/coordinator/pull/88) settings on · F-019-T02: [PR #88](https://github.com/voidbrain/coordinator/pull/88) first architecture review. [#88](https://github.com/voidbrain/coordinator/pull/88); [#94](https://github.com/voidbrain/coordinator/pull/94) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-020"></a>[✨ F-020](#top)

**Coherence review: docs and procedures consistent, clear and fluent, per repo and across repos**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.25 h | — | — | 🤖 | — | — |

💻 **→** Next: F-020-T06 — Lift the freeze on new procedures here and record the outcome (Implemented; verification pending).

| | |
|---|---|
| **Issue** | On 2026-11-26 about 15 records and 3 procedures were added across project-harness, the coordinator and the projects in one day. Evidence that the rule set grew faster than it was kept coherent: size warnings (project-harness `rule-review.md` about 2,300 of 2,000 tokens; records over budget: project-harness F-096, nerv F-125, coordinator F-016); the same topic in several places (audit cadence: project-harness F-104-T03 and F-105, [cross-project audit](agents/cross-project-audit.md) check 5, per-project audit settings); agent slips the same day (a silently forked copied harness file, a reversed battery-core wording, a skipped failing-first test, an edit in NERV's primary checkout); the owner needed plain-language re-explanations of decision questions (project-harness F-102-T01, coordinator B-007, nerv F-132-T04 options). |
| **Reproduce** | `npm run check:backlog` and `npm run check:rules` in project-harness, nerv and the coordinator at 2026-11-26 report the size warnings above; grep the audit cadence in the three places named; the slips and the re-explanations are in the 2026-11-26 sessions' PR threads and chat. |
| **Check** | One page per repository and one cross-repository page under `docs/reviews/2026-11-coherence/` list contradictions, duplicate rules, dead links, terms used two ways, procedures unreachable from AGENTS.md, pages and records over budget and decision questions the owner cannot answer as written (F-020-T01, T02); the friction evidence names the behaviour runs used (F-020-T03); numbered consolidation proposals keep every requirement (F-020-T04); the owner decided each (F-020-T05); the freeze in the Next action is lifted (F-020-T06). |
| **Note** | 2026-11-26, owner approval in chat ("ok"): a decision proposal, [live index for backlogs and dashboard](decisions/live-index.md), options A (small fixes), B (live index in NERV, git stays the source; recommended, read-only phase 1 first) and C (records in a database); the owner's choice is recorded there and here: "2" and "coordinator" (2026-11-26), planned as [F-024](work/records/F-024.md). 2026-11-26, owner instruction (the freeze does not block a review row): the Tiiny AI Pocket Lab is a watch lead in the [architecture review](work/records/reviews/architecture/2026-11-26.md), [PR #107](https://github.com/voidbrain/coordinator/pull/107). Revisit triggers are listed there. 2026-11-26, F-020-T05 (friction proposals), owner answered in chat "F-020-T05 suggestions ok": 1 yes, [nerv B-174](https://github.com/voidbrain/nerv/pull/848) (`name-the-pr` 0 of 3, first step reruns it 10 times); 2 yes, `ambiguous-request` joins that rerun, own record only if it keeps missing; 3 yes, project-harness already holds the fix as B-127 (no duplicate; [project-harness#322](https://github.com/voidbrain/project-harness/pull/322)); 4 to 6 yes after the freeze, planned as project-harness F-111 (three scenarios, blocked by coordinator:F-020-T06); 7 yes, drop the friction logs as evidence, removal planned as project-harness F-112-T01 after the freeze; 8 yes, the behaviour-run rule (only for real rule changes, the PR says which) is a governing-rule change planned as F-112-T02 to land with the F-020 consolidation, not now. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-020-t06"></a>F-020-T06 — Lift the freeze on new procedures here and record the outcome | 0.25 h | 0 h | 0.25 h | Implemented; verification pending | 🤖 | [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #164](https://github.com/voidbrain/coordinator/pull/164) owner decision, freeze lifted |
| 🟢 Small | <a id="f-020-t07"></a>F-020-T07 — Make the coordinator's accepted proposals C2, C3, C6, C8 and C9 | 1 h | 0 h | 1 h | Implemented; verification pending | 🤖 | [PR #164](https://github.com/voidbrain/coordinator/pull/164) plan; [PR #165](https://github.com/voidbrain/coordinator/pull/165) C2, C3, C6, C8, C9 |
| 🟡 Medium | **Total** | 13.25 h | 0 h (0 of 7 steps recorded) | 1.25 h | 5 of 7 completed | | |

<details><summary>Done steps (5)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-020-t01"></a>F-020-T01 — Per-repo coherence read by a fresh-context agent, one checklist item per repository (9) | 4 h | 0 h | Completed | [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #95](https://github.com/voidbrain/coordinator/pull/95) coherence read, nine pages; [PR #96](https://github.com/voidbrain/coordinator/pull/96) close |
| — | <a id="f-020-t02"></a>F-020-T02 — Cross-repo pass: rules that differ without a project marker, one owner per topic | 2 h | 0 h | Completed | [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #105](https://github.com/voidbrain/coordinator/pull/105) cross-repository pass; [PR #106](https://github.com/voidbrain/coordinator/pull/106) close |
| — | <a id="f-020-t03"></a>F-020-T03 — Measure friction: behaviour checks in 2 or 3 representative repositories plus the friction logs | 3 h | 0 h | Completed | [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #117](https://github.com/voidbrain/coordinator/pull/117) friction measurement |
| — | <a id="f-020-t04"></a>F-020-T04 — Consolidation proposals per repository, as proposals to each owning repository | 3 h | 0 h | Completed | [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #133](https://github.com/voidbrain/coordinator/pull/133); [PR #162](https://github.com/voidbrain/coordinator/pull/162) consolidation proposals |
| — | <a id="f-020-t05"></a>F-020-T05 — Owner: accept or reject each proposal; decide the freeze lines for the other repositories | 0 h | 0 h | Completed | [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-020.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-020-T01: [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #95](https://github.com/voidbrain/coordinator/pull/95) coherence read, nine pages; [PR #96](https://github.com/voidbrain/coordinator/pull/96) close · F-020-T02: [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #105](https://github.com/voidbrain/coordinator/pull/105) cross-repository pass; [PR #106](https://github.com/voidbrain/coordinator/pull/106) close · F-020-T03: [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #117](https://github.com/voidbrain/coordinator/pull/117) friction measurement · F-020-T04: [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #133](https://github.com/voidbrain/coordinator/pull/133); [PR #162](https://github.com/voidbrain/coordinator/pull/162) consolidation proposals · F-020-T05: [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan · F-020-T06: [PR #89](https://github.com/voidbrain/coordinator/pull/89) plan; [PR #164](https://github.com/voidbrain/coordinator/pull/164) owner decision, freeze lifted · F-020-T07: [PR #164](https://github.com/voidbrain/coordinator/pull/164) plan; [PR #165](https://github.com/voidbrain/coordinator/pull/165) C2, C3, C6, C8, C9. [#126](https://github.com/voidbrain/coordinator/pull/126) (project-harness:B-127 leaves Components); [#121](https://github.com/voidbrain/coordinator/pull/121) (nerv:F-125 leaves Components; F-020-T03 closed); [#117](https://github.com/voidbrain/coordinator/pull/117) (F-020-T03 friction measurement); [#110](https://github.com/voidbrain/coordinator/pull/110) (live index decision proposal); [#105](https://github.com/voidbrain/coordinator/pull/105) (F-020-T02 cross-repository pass); [#102](https://github.com/voidbrain/coordinator/pull/102) (hidden-code sweep, proposal P-HC1); [#101](https://github.com/voidbrain/coordinator/pull/101) (item image attach row, owner instructions 2026-11-26); [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [#89](https://github.com/voidbrain/coordinator/pull/89) (plan); [#91](https://github.com/voidbrain/coordinator/pull/91) (order position, owner instruction 2026-11-26); owner approval 2026-11-26 (chat "ok"); [#94](https://github.com/voidbrain/coordinator/pull/94); [#95](https://github.com/voidbrain/coordinator/pull/95) (F-020-T01 coherence read); [#108](https://github.com/voidbrain/coordinator/pull/108); [#109](https://github.com/voidbrain/coordinator/pull/109); [#113](https://github.com/voidbrain/coordinator/pull/113); [#118](https://github.com/voidbrain/coordinator/pull/118) |
| Components | project-harness:F-096, project-harness:F-104, project-harness:F-105, project-harness:F-111, project-harness:F-112, nerv:F-132, nerv:B-174 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-021"></a>[✨ F-021](#top)

**Solution-wide inventories of durable data and of credentials**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟡 Medium | 1.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-021-T02 — Table of credentials (Planned).

| | |
|---|---|
| **Issue** | Durable data lives in several components with different backup states (nerv F-062: snapshots, off-host copies, owner drill pending; grover F-010: backup command, no schedule, SD card; fpvbuddy data until it moves; the hobo server), and credentials are spread over components (Telegram, APNs, Gmail OAuth, GitHub token, `OPENBANDO_AI_KEY`, hobo routing keys, bricks npm trusted publishing). No page lists them, so the owner cannot see which data has no restore drill or which credential has no revocation path. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class C items C4 and C5; situation-gap rows X3 and X4; missing practice M8. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 15). |
| **Reproduce** | Read [SOLUTION](https://github.com/voidbrain/coordinator/blob/main/docs/SOLUTION.md): no table of durable data, backup schedule, off-host copy or restore drill, and no list of credentials. |
| **Check** | SOLUTION has a table of durable data (holder, what, backup schedule, off-host copy, last restore drill with a link or "never") (F-021-T01) and a table of credentials (name, holder component, place, rotation date, how to revoke; never a value) (F-021-T02); each row cites the record that owns the fix; unknown cells say unknown; the tables are linked from DOMAINS and the cross-project audit page reads them. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟡 Medium | <a id="f-021-t02"></a>F-021-T02 — Table of credentials | 1.5 h | 0 h | 1.5 h | Planned | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |
| 🟡 Medium | **Total** | 3 h | 0 h (0 of 2 steps recorded) | 1.5 h | 1 of 2 completed | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-021-t01"></a>F-021-T01 — Table of durable data and backups | 1.5 h | 0 h | Completed | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #159](https://github.com/voidbrain/coordinator/pull/159) docs/BACKUPS.md durable data and backups inventory |

</details>

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-021.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-021-T01: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan; [PR #159](https://github.com/voidbrain/coordinator/pull/159) docs/BACKUPS.md durable data and backups inventory · F-021-T02: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan. [#159](https://github.com/voidbrain/coordinator/pull/159) (F-021-T01 backups inventory); [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-022"></a>[✨ F-022](#top)

**GitHub security settings baseline for the nine repositories**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔶 P2 | 🟢 Small | 1 h agent + 0.5 h owner | — | — | 🤖 | — | — |

💻 **→** Next: F-022-T01 — Write the baseline and the cross-project audit check (Planned).

| | |
|---|---|
| **Issue** | Secret scanning and push protection are on in five of the nine repositories and missing in project-harness, coordinator, gauntlet-protocol and grover (all public, so free); Dependabot alerts are on in three and security updates in two; CodeQL runs in nerv and openbando only. A pushed token in a public repository, or a known CVE, goes unseen. Repository settings are the owner's to change. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class C item C6; missing practices M1, M2, M7; situation-gap row X2; N3. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 7). |
| **Reproduce** | `gh api repos/voidbrain/<repo> --jq .security_and_analysis` for each of the nine repositories shows the gaps listed in the report. |
| **Check** | SOLUTION states one baseline (secret scanning, push protection, Dependabot alerts and security updates, CodeQL default setup where code exists) and the cross-project audit checks it per repository (F-022-T01); the owner applies it with copy-paste commands and the audit shows no gap (F-022-T02). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who | PRs |
|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-022-t01"></a>F-022-T01 — Write the baseline and the cross-project audit check | 1 h | 0 h | 1 h | Planned | — | [F-022-T02](#f-022-t02) | 🤖 | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |
| 🟢 Small | <a id="f-022-t02"></a>F-022-T02 — Owner: apply the security baseline to the repositories | 0 h | 0 h | 0 h agent + 0.5 h owner | Planned | [F-022-T01](#f-022-t01) | — | ⏳ 🧑‍🔧 | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |
| 🟢 Small | **Total** | 1 h | 0 h (0 of 2 steps recorded) | 1 h agent + 0.5 h owner | 0 of 2 completed | | | | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-022.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-022-T01: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan · F-022-T02: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan. [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-023"></a>[✨ F-023](#top)

**SBOM as a CI artifact in the coordinator**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.5 h | — | — | 🤖 | — | — |

💻 **→** Next: F-023-T01 — SBOM step in the coordinator CI (Planned).

| | |
|---|---|
| **Issue** | Seven of the nine repositories attach a CycloneDX SBOM generated from the lock file to CI; the coordinator and gauntlet-protocol do not. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class A item A8; missing practice M6. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 16). |
| **Reproduce** | Read `.github/workflows/ci.yml`: no SBOM step. |
| **Check** | CI generates a CycloneDX SBOM from `package-lock.json` and uploads it as an artifact, the same way as the Angular template step (F-023-T01). |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | PRs |
|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-023-t01"></a>F-023-T01 — SBOM step in the coordinator CI | 0.5 h | 0 h | 0.5 h | Planned | [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan |
| 🟢 Small | **Total** | 0.5 h | 0 h (0 of 1 steps recorded) | 0.5 h | 0 of 1 completed | |

<details>
<summary>Next action, estimates and evidence</summary>

[Full notes & evidence](work/records/F-023.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-023-T01: [PR #92](https://github.com/voidbrain/coordinator/pull/92) plan. [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-024"></a>[✨ F-024](#top)

**Live index, phase 1 (status)**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 1 h | — | — | 🤖 | — | — |

💻 **→** Next: F-024-T08 — S8: two weeks of measurements, report to F-020 (Planned).

| | |
|---|---|
| **Issue** | Backlogs and the dashboard trail git by hours, bookkeeping PRs are 18% of the merges of 2026-11-26, parallel agents collide on IDs and cross-repository questions need nine fresh clones ([decision page](decisions/live-index.md), "Problem"). Owner decision 2026-11-26 in chat: "2" (start the read-only live index, phase 1, steps S1 to S8) and "coordinator" (the coordinator owns the service). |
| **Reproduce** | Read the [decision page](decisions/live-index.md): its Problem section measures the lag and the bookkeeping; its "Steps, if approved" table lists S1 to S8. |
| **Check** | A read-only index, its builder a project-harness tool, its service in this repository, rebuilt from git into a `node:sqlite` cache, polls the nine repositories and serves MCP read tools and a bricks screen (F-024-T01 to T05); NERV shows it through MCP surface cards, built by nerv (F-024-T06); the owner installs it under its own launchd job on the base holding NERV's coordinator role, today NERV-01 (F-024-T07); two weeks of measurements are reported to F-020 (F-024-T08). Git stays the only truth: the index never writes a record. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-024-t08"></a>F-024-T08 — S8: two weeks of measurements, report to F-020 | 1 h | 0 h | 1 h | Planned | 🤖 | — |
| 🟢 Small | **Total** | 13.75 h | 0 h (0 of 9 steps recorded) | 1 h | 8 of 9 completed | | |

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
| PR / evidence | Steps: F-024-T01: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T02: [PR #123](https://github.com/voidbrain/coordinator/pull/123) · F-024-T03: [PR #125](https://github.com/voidbrain/coordinator/pull/125) · F-024-T04: [PR #127](https://github.com/voidbrain/coordinator/pull/127) · F-024-T05: [PR #128](https://github.com/voidbrain/coordinator/pull/128) · F-024-T06: [PR #115](https://github.com/voidbrain/coordinator/pull/115) · F-024-T09: [PR #130](https://github.com/voidbrain/coordinator/pull/130). [decision page](decisions/live-index.md); [evidence archive](archive/evidence-2026.md#f-024); owner decision 2026-11-26 in chat ("2", "coordinator"); [#113](https://github.com/voidbrain/coordinator/pull/113); [#115](https://github.com/voidbrain/coordinator/pull/115); [#116](https://github.com/voidbrain/coordinator/pull/116); [#123](https://github.com/voidbrain/coordinator/pull/123); [#125](https://github.com/voidbrain/coordinator/pull/125); [#126](https://github.com/voidbrain/coordinator/pull/126); [#127](https://github.com/voidbrain/coordinator/pull/127); [#128](https://github.com/voidbrain/coordinator/pull/128); [#129](https://github.com/voidbrain/coordinator/pull/129); T07 close: [#156](https://github.com/voidbrain/coordinator/pull/156) |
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

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | Who | PRs |
|---|---|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-025-t04"></a>F-025-T04 — Owner reorders in NERV's card and merges the PR | 0 h | 0 h | 0 h agent + 0.25 h owner | Planned | `nerv:F-150-T01` | — | ⏳ 🧑‍🔧 | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan |
| 🟢 Small | **Total** | 2.75 h | 0.25 h (1 of 4 steps recorded) | 0.25 h owner | 3 of 4 completed | | | | |

<details><summary>Done steps (3)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-025-t01"></a>F-025-T01 — Decision note: NERV opens the reorder PR (write path and guard rails) | 0.25 h | 0.25 h (stated) | Completed | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision |
| — | <a id="f-025-t02"></a>F-025-T02 — Owner decides the reorder write path | 0 h | 0 h | Completed | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision |
| — | <a id="f-025-t03"></a>F-025-T03 — The chosen write path: a reorder proposal opens a PR to the solution order | 2.5 h | 0 h | Completed | [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #154](https://github.com/voidbrain/coordinator/pull/154) T03 |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-025.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-025-T01: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision · F-025-T02: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #120](https://github.com/voidbrain/coordinator/pull/120) decision · F-025-T03: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan; [PR #154](https://github.com/voidbrain/coordinator/pull/154) T03 · F-025-T04: [PR #119](https://github.com/voidbrain/coordinator/pull/119) plan. Plan: [#119](https://github.com/voidbrain/coordinator/pull/119). Decision T01, T02: [#120](https://github.com/voidbrain/coordinator/pull/120). T03: [#154](https://github.com/voidbrain/coordinator/pull/154) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---
### <a id="f-026"></a>[✨ F-026](#top)

**Work graph: critical path and slack from the live index**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0 h | — | — | 🤖 | — | — |

💻 **→** Next: F-026-T01 — Decision note: what the graph, the critical path and the slack mean here (Implemented; verification pending).

| | |
|---|---|
| **Issue** | Owner request 2026-11-27 (chat, "ok" to record it across three repositories): one view of the solution's work as a dependency graph, the critical path highlighted and each step's slack shown, laid out in swimlanes by who acts, with two looks (plain, and an Eva "skill tree" skin where finishing a step "unlocks" what depends on it). Explicitly not a Gantt (no calendar dates: work starts when an agent slot frees or the owner has time) and not PERT (no three-point estimates: one estimate per step, plus the recorded actual time). No equivalent record existed in the three repositories (searched `critical path`, `dependency graph`, `swimlane`, `skill tree` in docs on origin/main). Three records: 🚦 coordinator:F-026 (the computation and its read contract), 🧱 bricks:F-017 (the graph component), 𖣂 nerv:F-160 (the view on the "Work across projects" card, nerv:F-147, and the skin). This record is the computation: the critical path and the slack from the live index (depends_on, step estimates, recorded actuals), exposed through the read MCP tools additively and on the index screen. Depends on F-024 (done through T09) and, for the drag rule, F-025. Related: [F-024](work/records/F-026.md#f-024), [F-025](work/records/F-026.md#f-025), bricks:F-017, nerv:F-160. |
| **Reproduce** | The live index holds every step's dependsOn, estimate and actual hours, and its screen lists open work by repository, but nothing computes a critical path or slack, and no tool returns the dependencies as a graph. |
| **Check** | A pure function computes nodes, edges, the critical path and slack from the index's rows, with tests for each edge case (F-026-T02); a `work_graph` read tool returns it additively (T03); the screen lists it as text (T04); the reorder path refuses a move across a dependency (T05); the definitions are fixed first (T01). No dates, no PERT. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Depends on | Unlocks | PRs |
|---|---|---|---|---|---|---|---|---|
| 🟢 Small | <a id="f-026-t01"></a>F-026-T01 — Decision note: what the graph, the critical path and the slack mean here | 0.5 h | 0 h | 0 h | Implemented; verification pending | — | [F-026-T02](#f-026-t02) | [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #135](https://github.com/voidbrain/coordinator/pull/135) lane source; [PR #152](https://github.com/voidbrain/coordinator/pull/152) |
| 🟢 Small | <a id="f-026-t02"></a>F-026-T02 — Compute the graph, critical path and slack from the index, failing test first | 3 h | 0 h | 0 h | Implemented; verification pending | [F-026-T01](#f-026-t01) | [F-026-T03](#f-026-t03), [F-026-T04](#f-026-t04), [F-026-T05](#f-026-t05) | [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #152](https://github.com/voidbrain/coordinator/pull/152) |
| 🟢 Small | <a id="f-026-t03"></a>F-026-T03 — Expose the graph through a read MCP tool and the contract (additive) | 2.5 h | 0 h | 0 h | Implemented; verification pending | [F-026-T02](#f-026-t02) | — | [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #152](https://github.com/voidbrain/coordinator/pull/152) |
| 🟢 Small | <a id="f-026-t04"></a>F-026-T04 — Show the critical path and slack on the index screen | 1.5 h | 0 h | 0 h | Implemented; verification pending | [F-026-T02](#f-026-t02) | — | [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #152](https://github.com/voidbrain/coordinator/pull/152) |
| 🟢 Small | <a id="f-026-t05"></a>F-026-T05 — The reorder write path refuses a move that contradicts a dependency | 1.5 h | 0 h | 0 h | Implemented; verification pending | [F-026-T02](#f-026-t02) | — | [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #155](https://github.com/voidbrain/coordinator/pull/155) T05 |
| 🟢 Small | **Total** | 11 h | 0 h (0 of 6 steps recorded) | 0 h | 1 of 6 completed | | | |

<details><summary>Done steps (1)</summary>

| Effort | Step | Estimate | Actual | Status | PRs |
|---|---|---|---|---|---|
| — | <a id="f-026-t06"></a>F-026-T06 — A Coordinator panel in the owner's herdr app | 2 h | 0 h | Completed | [PR #137](https://github.com/voidbrain/coordinator/pull/137); [PR #139](https://github.com/voidbrain/coordinator/pull/139) |

</details>

<details>
<summary>Next action, estimates and PR history</summary>

[Full notes & evidence](work/records/F-026.md)

| Field | Value |
|---|---|
| PR / evidence | Steps: F-026-T01: [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #135](https://github.com/voidbrain/coordinator/pull/135) lane source; [PR #152](https://github.com/voidbrain/coordinator/pull/152) · F-026-T02: [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #152](https://github.com/voidbrain/coordinator/pull/152) · F-026-T03: [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #152](https://github.com/voidbrain/coordinator/pull/152) · F-026-T04: [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #152](https://github.com/voidbrain/coordinator/pull/152) · F-026-T05: [PR #134](https://github.com/voidbrain/coordinator/pull/134) plan; [PR #155](https://github.com/voidbrain/coordinator/pull/155) T05 · F-026-T06: [PR #137](https://github.com/voidbrain/coordinator/pull/137); [PR #139](https://github.com/voidbrain/coordinator/pull/139). Plan: [#134](https://github.com/voidbrain/coordinator/pull/134); T01–T04 + harness 10.27.0: [#152](https://github.com/voidbrain/coordinator/pull/152); T05: [#155](https://github.com/voidbrain/coordinator/pull/155) |
| Opened | 2026-11-27 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---
### <a id="f-027"></a>[✨ F-027](#top)

**Project ideas: evaluate before they become work**

| Status | Priority | Effort | Remaining | Depends on | Unlocks | Agent | Procedures | Decisions |
|---|---|---|---|---|---|:---:|:---:|:---:|
| 🔴 Open | 🔹 P3 | 🟢 Small | 0.25 h owner | — | — | — | — | 🤔 |

🧑 **→** Next: `F-027-T03` — owner reads the three evaluations in [docs/ideas](ideas/README.md) and decides per idea (drop, keep as idea, or open work in a named repository).

| | |
|---|---|
| **Issue** | Owner 2026-11-29 in the 𖣂 nerv chat: "new section, sort of notes, projects i'd like to build", with two ideas and a request to evaluate feasibility, effort, price, buy or build, the best way and a bill of materials. The notes are in [docs/ideas](ideas/README.md); no repository owns these projects yet. |
| **Reproduce** | Before this record no page held the owner's build ideas. |
| **Check** | One written evaluation per idea in docs/ideas (feasibility, effort, cost range in EUR with sources, buy or build, recommended approach, bill of materials marking parts the owner already has, risks and legal limits), and the owner's decision per idea: drop, keep as an idea, or open work in a named repository. |

**Feature steps**

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-027-t03"></a>F-027-T03 — Owner: decide each idea | — | 0 h | 0.25 h owner | Planned | [🤔](ideas/README.md) | [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan |
| 🟢 Small | **Total** | 4.75 h (3 of 4 steps) | 0 h (0 of 4 steps recorded) | 0.25 h owner | 3 of 4 completed | | |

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
| PR / evidence | Steps: F-027-T01: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T02: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T03: [PR #146](https://github.com/voidbrain/coordinator/pull/146); [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan · F-027-T04: [PR #149](https://github.com/voidbrain/coordinator/pull/149); [PR #157](https://github.com/voidbrain/coordinator/pull/157) evaluated; [PR #161](https://github.com/voidbrain/coordinator/pull/161) plan. [#161](https://github.com/voidbrain/coordinator/pull/161) (plan); [#157](https://github.com/voidbrain/coordinator/pull/157) (F-027-T01, T02, T04 evaluations); [#149](https://github.com/voidbrain/coordinator/pull/149) (robots, simple wing); Plan: [#146](https://github.com/voidbrain/coordinator/pull/146) |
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

| Effort | Step | Estimate | Actual | Remaining | Status | Who | PRs |
|---|---|---|---|---|---|:---:|---|
| 🟢 Small | <a id="f-028-t02"></a>F-028-T02 — Owner: review and approve per-project goal lists in docs/SOLUTION.md | — | 0 h | 0.25 h owner | Planned | [🤔](SOLUTION.md) | — |
| 🟢 Small | **Total** | 0.5 h (1 of 2 steps) | 0 h (0 of 2 steps recorded) | 0.25 h owner | 1 of 2 completed | | |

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
