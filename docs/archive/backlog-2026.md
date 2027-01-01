# Backlog archive 2026

Closed records of the [backlog](../BACKLOG.md), in closing-date order. History, not current status.

<!-- archive-recap:start -->
## Weekly closure recaps

Closed records in this archive, grouped by closing date (Monday–Sunday). Links open the first section for that week; current status stays in the active backlog.

| Closing week | Features closed | Bugs closed |
|---|---:|---:|
| [2026-12-28 – 2027-01-03](#archive-week-2026-12-28) | 3 | 10 |
| [2026-12-21 – 2026-12-27](#archive-week-2026-12-21) | 4 | 7 |
| [2026-12-14 – 2026-12-20](#archive-week-2026-12-14) | 19 | 5 |
| [2026-12-07 – 2026-12-13](#archive-week-2026-12-07) | 12 | 15 |
| [2026-11-30 – 2026-12-06](#archive-week-2026-11-30) | 7 | 5 |
| [2026-11-23 – 2026-11-29](#archive-week-2026-11-23) | 13 | 5 |
<!-- archive-recap:end -->

<a id="archive-week-2026-11-23"></a>
## Closed 2026-11-24

### F-005

**Decide how often the views are refreshed**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | 🔶 P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-24: the owner decided (b), a daily refresh proposed as a PR; the workflow and its first run are tracked in F-008.

| | |
|---|---|
| **Issue** | The views are snapshots; nothing refreshes them between sessions. A scheduled refresh needs a workflow with `contents: write` and `pull-requests: write` on this repository (a repository setting the owner approves). |
| **Reproduce** | Compare the snapshot time at the top of `docs/SOLUTION-OVERVIEW.md` with the latest merge in any component. |
| **Check** | The owner's choice is recorded here; for (b) or (c) a workflow refreshes and opens a PR, and its first run is linked. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Owner decision 2026-11-24, in the owner's words: "F-005 decided: refresh the views DAILY; automatic refresh APPROVED, including the repository setting it needs." The owner also asked for a PR "chore: refresh solution views" rather than a direct push to main, with only the permissions the workflow needs and CI kept read-only. The repository setting "Allow GitHub Actions to create and approve pull requests" was enabled the same day on the owner's approval (`can_approve_pull_request_reviews: true`, default workflow permissions left at read). Implementation and its first run: F-008 ([PR #1](https://github.com/voidbrain/coordinator/pull/1)).

**Estimates:** Small remaining effort. Estimated 2026-11-24; not acceptance evidence.

| Field | Value |
|---|---|
| PR / evidence | [#1](https://github.com/voidbrain/coordinator/pull/1) |
| Opened | 2026-11-24 |
| Verification | Owner decision recorded 2026-11-24 |
| Reviewed | 2026-11-24 |

</details>

---

## Closed 2026-11-25

### F-008

**Daily refresh of the solution views as a PR**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: PR #6 merged on green CI; dispatched refresh run 45507081422 opened PR #7 with REFRESH_TOKEN, whose pull_request CI (run 45507149360) started by itself and showed as its check; PR #7 landed with merge-when-green on 2026-11-24.

| | |
|---|---|
| **Issue** | The owner decided a daily refresh proposed as a PR (F-005). |
| **Reproduce** | `.github/workflows/refresh-views.yml`: daily at 05:30 UTC and on demand. |
| **Check** | A run regenerates both views from GitHub, runs the offline checks, and when anything besides the snapshot time and this repository's own revision changed, pushes `chore/refresh-solution-views` (no force-push), opens or updates the PR "chore: refresh solution views" with `REFRESH_TOKEN`, so CI runs on it by itself; an unchanged day opens nothing. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #6 merged on green CI; dispatched refresh run 45507081422 opened PR #7 with REFRESH_TOKEN, whose pull_request CI (run 45507149360) started by itself and showed as its check; PR #7 landed with merge-when-green on 2026-11-24. Workflow added in PR #1 and fixed in PR #2 with `contents: write`, `pull-requests: write` and `actions: write` only; CI stays `contents: read`. A scheduled or dispatched workflow runs only from the default branch, so the first run follows the merge of PR #2 (the copy merged with PR #1 lacks the re-review fixes; until then a scheduled run of it can open a refresh PR that CI does not check). A push or PR made with the workflow token starts no workflow, so the refresh workflow starts CI on its branch with `gh workflow run` (CI has `workflow_dispatch`); the lander merges the refresh PR on green CI like any PR. Re-review of PR #1: an open refresh branch is brought up to date by merging main, taking main's copy when only the generated views conflict (`tools/refresh-branch.mjs`, tested on throwaway repositories); any other conflict fails the run; with no open refresh PR the branch starts again from main. Only main's tools run with write access, since main cannot be branch-protected on this plan. The repository setting that lets Actions create PRs also lets them approve, which has no effect while no review is required. A refresh with source problems fails the run and opens no PR. Closes on the first successful run, linked here. First run 2026-11-24 (run 45503340953): the branch started from main and PR #3 opened; the dispatched CI run passed on the branch head, but PR #3 shows no checks and its own pull_request run waits for approval because a bot opened the PR. The owner approved that run; it passed and the owner merged PR #3. The owner then chose option B ([decision page](../decisions/refresh-pr-checks.md), F-008-T02): the branch is pushed and the PR opened with the repository secret `REFRESH_TOKEN`, so CI starts by itself; the workflow token is read-only and the dispatch step is gone (F-008-T03, PR #6).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#1](https://github.com/voidbrain/coordinator/pull/1) |
| Opened | 2026-11-24 |
| Verification | Owner decisions F-005 (daily refresh as a PR) and F-008-T02 (option B) applied; first manual run and a refresh PR landed on its own CI check, 2026-11-24. |
| Reviewed | 2026-11-24 |

</details>

---

### F-003

**Owner accepts or rejects the first gap-review proposals**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: Owner disposition F-003-T01 (accept all, 2026-11-24); F-003-T02: gaps 2 to 7 gone in the 2026-11-25 09:32 UTC refresh (coordinator PR #21); gap 1 resolved by owner decision 2026-11-25 (gauntlet-protocol v0.10.0 and v0.11.0, NERV adopts in nerv:F-120-T03, nerv PR #749).

| | |
|---|---|
| **Issue** | The first gap review (2026-11-24) found missing cross-repository records, missing estimates and owner checks without a procedure page. The coordinator never edits a component, so each accepted proposal is created in its owning repository. |
| **Reproduce** | `npm run solution:refresh`, then the "Gap review (proposals)" section of `docs/SOLUTION-OVERVIEW.md`. |
| **Check** | Every proposal is accepted or rejected by the owner; accepted ones exist in their owning backlogs (the next refresh no longer lists them); rejected ones are recorded here with the reason. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-25: Owner disposition F-003-T01 (accept all, 2026-11-24); F-003-T02: gaps 2 to 7 gone in the 2026-11-25 09:32 UTC refresh (coordinator PR #21); gap 1 resolved by owner decision 2026-11-25 (gauntlet-protocol v0.10.0 and v0.11.0, NERV adopts in nerv:F-120-T03, nerv PR #749). Waits on the owner's choice. Accepted proposals are created by sessions in their owning repositories; this record only tracks the owner's disposition and the refresh that shows them gone. 2026-11-25 (F-003-T02, refresh 09:32 UTC): proposals 2 to 7 are gone; proposal 1 remains, because gauntlet-protocol's open records (B-003, F-021, F-022) never name nerv, so nerv:F-120 still has no counterpart.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-001

**Coordinator repository with harness v10.9.0, the solution profile, the solution order and the gap review**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: PR #1 and PR #2 merged on green CI (ci:status 2026-11-25); refresh runs since regenerate both views (PR #24); check:freshness reports the harness on v10.20.0, past the v10.9.0 the check names (F-009).

| | |
|---|---|
| **Issue** | The owner (2026-11-24) asked for one private repository where all work of all projects is seen and steered, with records left in their own repositories. |
| **Reproduce** | `npm run check:fast`; `npm run solution:refresh` regenerates `docs/SOLUTION-OVERVIEW.md` and `docs/SOLUTION-DASHBOARD.md` from GitHub. |
| **Check** | CI passes on the first PR; the overview lists every component's open work, owner checks, blocked work, effort, the solution order with live state and the gap review; `check:freshness` ends with the harness on v10.9.0. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #1 and PR #2 merged on green CI (ci:status 2026-11-25); refresh runs since regenerate both views (PR #24); check:freshness reports the harness on v10.20.0, past the v10.9.0 the check names (F-009). Applied core and the solution profile from template v10.9.0 on `harness/agent-harness`; manifest with five components; project tool `tools/solution-overview.mjs` for the order, owner, blocked, effort and gap sections the template dashboard does not have (proposed for the template, F-004). Review fixes on the same PR: unknown headings, summary tables and statuses are reported as problems (failing tests first), Prettier and ESLint on the project's own tools and tests, fixture tests for the generated, authored and empty layouts run in CI and in `--check`. Re-review fixes and the owner's additions on the same PR: refresh branch preparation and CI on the refresh PR, Blocked records in the runway, hours for this backlog (task files), and the overview of all projects (summary, order table, blocked, nothing to do, audits, harness, emojis). PR #1 merged 2026-11-24 (1c69fee); the re-review fixes and these additions are in PR #2. Closes on PR #2's green CI.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#1](https://github.com/voidbrain/coordinator/pull/1); [#2](https://github.com/voidbrain/coordinator/pull/2) |
| Opened | 2026-11-24 |
| Verification | 2026-11-25: ci:status #1 and #2 green; Refresh solution views merged as PR #24; check:freshness on harness v10.20.0. Review: independent review of PR #1, its findings fixed in PR #2 (record evidence above). Closed 2026-11-25 |
| Reviewed | 2026-11-24 |

</details>

---

### F-002

**Owner sets the first solution order**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: PR #4 (owner's order, dated 2026-11-24 in docs/solution-order.md) and PR #11 (owner's reorder of 2026-11-25) merged on green CI (ci:status 2026-11-25).

| | |
|---|---|
| **Issue** | The seeded order is a proposal from the components' P1 and P2 work, not the owner's order. |
| **Reproduce** | Open `docs/solution-order.md`: its Order section says "Proposal of 2026-11-24". |
| **Check** | The owner's order is landed in a small PR and the "Proposal" sentence is replaced by the date the owner set it. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #4 (owner's order, dated 2026-11-24 in docs/solution-order.md) and PR #11 (owner's reorder of 2026-11-25) merged on green CI (ci:status 2026-11-25). Waits on the owner's reorder; then one PR that changes only the list.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#4](https://github.com/voidbrain/coordinator/pull/4); [#11](https://github.com/voidbrain/coordinator/pull/11) |
| Opened | 2026-11-24 |
| Verification | 2026-11-25: ci:status #4 and #11 green; docs/solution-order.md says 'Set by the owner on 2026-11-24'. No review: order-list and record changes only, no behaviour. Closed 2026-11-25 |
| Reviewed | 2026-11-24 |

</details>

---

### B-001

**The daily refresh fails when a solution-order item closed in its own repository**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: PR #16 (fix, failing-first tests) and PR #18 (verification) merged on green CI; Refresh solution views run 45575332245 green and PR #17 merged.

| | |
|---|---|
| **Issue** | The Refresh solution views workflow failed twice on 2026-11-25 with "X is not in Y's active backlog; remove it or fix the ID": nerv:B-121 (run 45561411464) and gauntlet-protocol:F-015, F-016 and F-017 (run 45573198859). Each had closed and moved to its repository's archive; nothing refreshed until the order was edited by hand. |
| **Reproduce** | Order an item, close and archive it in its repository, run `npm run solution:refresh`: it exits 1 with the problem above. |
| **Check** | An order item found in its repository's archive (or closed in its work-item data) shows ✅ Done with where it closed and the refresh succeeds; the refresh drops it from docs/solution-order.md and renumbers (the order's rule "A closed or archived item is removed in the next reorder or refresh PR"); an ID in neither the active backlog nor the archive still fails. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #16 (fix, failing-first tests) and PR #18 (verification) merged on green CI; Refresh solution views run 45575332245 green and PR #17 merged. Close and archive at the next reconciliation. 2026-11-25: verified after PR #16 merged on green CI: [Refresh solution views run 45575332245](https://github.com/voidbrain/coordinator/actions/runs/45575332245) on main succeeded (0 problems) and its PR [#17](https://github.com/voidbrain/coordinator/pull/17) merged on green CI; no Done items were in the order that day, so the drop path was shown by the live local check below. 2026-11-25 (B-001-T01): an order item missing from its active backlog is looked up in its repository's archive (`docs/archive/backlog-*.md`, the manifest's `archives`) and work-item data; found, it shows ✅ Done with where it closed (linked) and is no problem, and `--write` drops it from docs/solution-order.md and renumbers (the order's rule allows removal in a refresh PR). The workflow commits the order with the views; refresh-branch takes main's order on a conflict. An ID in neither place still fails. Test first: 732d553 failed (no `closedIn` export; order conflict aborted the merge). One earlier expectation changed deliberately: the gap-review evidence for a missing order item now reads "not in X's active backlog or its archive". Review: design-reviewer in a fresh context, no blocker; should-fix 1 (a mistyped step of an archived record passed as Done) fixed test first: the archived section must name the step; should-fix 2 (no test across build and --write) answered: needs GitHub, covered by the live check below and the Refresh run on main; minors: refresh-branch comment says the refresh step re-prunes, Done rows keep their old number in the view by design. Live check: `--remote --write` with nerv:B-121, gauntlet-protocol:F-015 and F-016-T02 and a bogus nerv:F-998 appended: three ✅ Done and dropped, F-998 the one problem.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [PR #16](https://github.com/voidbrain/coordinator/pull/16) (Test: test/solution-overview.test.mjs, closed order items; test/refresh-branch.test.mjs, order conflict) |
| Opened | 2026-11-25 |
| Verification | Unit 2026-11-25: npm test 27/27 (Test: test/solution-overview.test.mjs, closed order items; test/refresh-branch.test.mjs, order conflict). Refresh run on main 2026-11-25: run 45575332245 green, PR #17 merged. Review: design-reviewer in a fresh context on PR #16, no blocker. Closed 2026-11-25 |
| Reviewed | 2026-11-25 |

</details>

---

### F-010

**Refresh PRs merge themselves on green**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: PR #31 merged on green CI; refresh PR #32 merged itself on green; after the owner turned on delete_branch_on_merge, dispatched run 45625090928 opened PR #34, which merged itself after `check` passed and its branch was deleted (404).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-25: refresh PRs merge themselves once every check passes, then their branch is deleted. The lander had to merge each one by hand (F-008). The repository is public since 2026-11-25 (owner), so main can be branch-protected. |
| **Reproduce** | The Refresh solution views workflow opens `chore: refresh solution views` and stops; nothing merges it until an agent runs merge-when-green. |
| **Check** | main's branch protection requires the CI check `check` (PR required, 0 approvals, admins included, no force-push or deletion); `allow_auto_merge` is on and Actions-can-approve stays off; a dispatched refresh opens a PR that merges itself after `check` passes and its branch is deleted; a refresh PR that changes another file gets a comment and no auto-merge (`test/refresh-guard.test.mjs`). |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #31 merged on green CI; refresh PR #32 merged itself on green; after the owner turned on delete_branch_on_merge, dispatched run 45625090928 opened PR #34, which merged itself after `check` passed and its branch was deleted (404). 2026-11-25: owner applied branch protection (required check `check`) and allow_auto_merge; PR #31 merged on green. Dispatched refresh run 45624037674: guard ok, auto-merge enabled on PR #32, which merged itself after `check` passed (13:30:19Z). Not deleted: `chore/refresh-solution-views`, because `gh pr merge --auto --delete-branch` deletes nothing when GitHub merges later and `delete_branch_on_merge` is false. Owner decision: turn on "Automatically delete head branches" (`gh api -X PATCH repos/voidbrain/coordinator -F delete_branch_on_merge=true`), or accept that the next run's `tools/refresh-branch.mjs` deletes the leftover branch. Then dispatch one more refresh and close F-010-T02. 2026-11-25: owner turned on delete_branch_on_merge (`gh api repos/voidbrain/coordinator -q .delete_branch_on_merge` prints true). Dispatched refresh run 45625090928: guard ok, auto-merge enabled on PR #34, which merged itself at 13:36:31Z after `check` passed; `gh api repos/voidbrain/coordinator/branches/chore/refresh-solution-views` then returned 404.

**Estimates:** No remaining effort. Baseline 2026-11-25: T01 1 h agent, T02 0.25 h agent; actual (stated) T01 1.5 h, T02 0.25 h.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [PR #33](https://github.com/voidbrain/coordinator/pull/33); [PR #31](https://github.com/voidbrain/coordinator/pull/31) merged; refresh [PR #32](https://github.com/voidbrain/coordinator/pull/32) merged itself; refresh [PR #34](https://github.com/voidbrain/coordinator/pull/34) merged itself and its branch was deleted |
| Closed in | 2026-11-25 (dated correction): [PR #35](https://github.com/voidbrain/coordinator/pull/35) recorded F-010-T02 and closed F-010 |
| Components | — |
| Opened | 2026-11-25 |
| Verification | 2026-11-25: self-merge verified (PR #32, PR #34); branch deletion verified (PR #34, branch 404). Closed 2026-11-25 |
| Reviewed | 2026-11-25 |

</details>

---

### F-004

**Propose the solution order, hours, runway, gap review, cross-repository dependencies and on-demand backlog views to the template**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-25: PR #39 reconciled to harness v10.21.1, whose dashboard carries the overview's layout (Proposals 1–4 taken to the template: project-harness F-095, F-096, F-097, B-057, B-058, F-099, B-059); the project overview tool, its tests, scripts, CI steps and page are removed (F-004-T05, parity compared on the same component commits; remaining differences in F-004-T05). Closes on PR #39's green CI.

| | |
|---|---|
| **Issue** | The solution order, the overview sections and the gap review are project content here because the template has none; two proposals for every project are written down for the owner. |
| **Reproduce** | Read `docs/proposals/solution-order-in-template.md`. |
| **Check** | The owner has taken the proposal to the template; once a template release covers it, this repository reconciles to it and removes `tools/solution-overview.mjs` or keeps only what the release leaves project-specific. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-25: PR #39 reconciled to harness v10.21.1, whose dashboard carries the overview's layout (Proposals 1–4 taken to the template: project-harness F-095, F-096, F-097, B-057, B-058, F-099, B-059); the project overview tool, its tests, scripts, CI steps and page are removed (F-004-T05, parity compared on the same component commits; remaining differences in F-004-T05). Closes on PR #39's green CI. 2026-11-25: reconciled to 10.20.1, which fixes both Proposal 3 defects (project-harness B-057, B-058); F-004-T03 and F-004-T02 closed. The refresh runs the template's `dashboard --write --prune-order`; the overview's own pruning is gone. The overview stays for its layout only (Proposal 4 in `docs/proposals/solution-order-in-template.md`): F-004-T04, the owner takes Proposal 4 to the template; F-004-T05 then retires the overview. Review: design-reviewer in a fresh context on PR #29, no blockers; F-004-T02 retitled and the prune record documented in the area notes; the record's own cue stays No while T04's 🧑‍🔧 shows (steps rule). The template change itself is the template's work and record, never this backlog's. Earlier, 2026-11-25: reconciled to 10.20.0 (with F-009-T01); the order uses the template's format.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#23](https://github.com/voidbrain/coordinator/pull/23); [#29](https://github.com/voidbrain/coordinator/pull/29); [#39](https://github.com/voidbrain/coordinator/pull/39) |
| Opened | 2026-11-24 |
| Verification | Parity of the template dashboard with the retired overview compared 2026-11-25 on the same component commits (F-004-T05) |
| Reviewed | 2026-11-25 |

</details>

---

## Closed 2026-11-26

### F-015

**Reconcile project-harness v10.21.2 → v10.21.4; dashboard display names and layout**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: PR #54 merged on green CI; refresh PR #55 merged; dashboard on main shows display names, Total row with empty Harness cell, U+2011 dates, top-aligned HTML rows and <br>/collapsed multi-value cells.

| | |
|---|---|
| **Issue** | `.harness.json` names v10.21.2 while the template released v10.21.3. Gap review 2026-11-26, proposal 11 ("Behind the harness"), accepted by the owner (F-014). 2026-11-26: the owner asked for display names per project, a Total row, unbroken dates, top-aligned cells and short lists in the dashboard; the template shipped them in v10.21.4 (project-harness:F-101), so this reconcile goes to v10.21.4. |
| **Reproduce** | `npm run check:freshness` on `main`: it reports the harness template v10.21.3. |
| **Check** | `.harness.json` names v10.21.4; `check:freshness` reports no harness update; `check:fast` and CI on the PR pass; after the next refresh the dashboard shows the display names (Coordinator, NERV, Gauntlet, Harness, FPVBuddy, Grover, OpenBando, Hobo, Bricks), a Total row with an empty Harness cell, dates that do not wrap, top-aligned cells and multi-value cells one item per line. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: PR #54 merged on green CI; refresh PR #55 merged; dashboard on main shows display names, Total row with empty Harness cell, U+2011 dates, top-aligned HTML rows and <br>/collapsed multi-value cells. Opened 2026-11-26 from the gap review (proposal 11). F-015-T01 does the reconcile under APPLY.md. 2026-11-26: F-015-T01 implemented to v10.21.4: copied `tools/solution.mjs`, `tools/work-items.mjs`, `docs/agents/solution-dashboard.md` from the tag; `docs/agents/pull-requests.md` (adapted) takes the template's publish-hooks sentence. F-015-T02 implemented: `.solution.json` sets `label` per project and `htmlTables: true`; `tools/views-changed.mjs` also ignores the coordinator's own rows in HTML form (tests in `test/views-changed.test.mjs`, the last one failing first). Review (mechanical reviewer, fresh context, 2026-11-26): five checks pass (copies byte-identical to v10.21.4, labels and htmlTables only, four HTML patterns, 7 tests pass). Remaining: merge, the refresh, and checking the dashboard.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Opened in [PR #51](https://github.com/voidbrain/coordinator/pull/51); owner decision 2026-11-26; [#54](https://github.com/voidbrain/coordinator/pull/54) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### B-003

**Neither scheduled workflow has run on its schedule yet**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: Both workflows have schedule runs: Maintenance freshness 45680400603 (2026-11-25 18:57 UTC, about 10 h after its 09:00 cron), Refresh solution views 45649633770 (2026-11-25 15:54 UTC) and 45738334912 (2026-11-26 01:49 UTC); GitHub schedule delay, not a defect.

| | |
|---|---|
| **Issue** | Maintenance freshness (`0 9 * * *`) and Refresh solution views (`30 5 * * *`) are on `main` since 2026-11-24 21:53 UTC; at 11:36 UTC on 2026-11-25 neither had a `schedule` run (Maintenance 0 runs; Refresh 10, all `workflow_dispatch`). The same cron in voidbrain/nerv, gauntlet-protocol and project-harness starts 8–12 hours late, so this is probably delay, not a fault. Found by the delivery audit of 2026-11-25 (finding 2). |
| **Reproduce** | `gh run list -R voidbrain/coordinator --event schedule` lists no run. |
| **Check** | After 2026-11-26 12:00 UTC the same command lists at least one `schedule` run of each workflow: close as delay, not a defect. If either is still missing, record the cause (Actions schedule state of the repository) and move this record to Open. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: Both workflows have schedule runs: Maintenance freshness 45680400603 (2026-11-25 18:57 UTC, about 10 h after its 09:00 cron), Refresh solution views 45649633770 (2026-11-25 15:54 UTC) and 45738334912 (2026-11-26 01:49 UTC); GitHub schedule delay, not a defect. Opened 2026-11-25 in Investigate from the delivery audit ([report](../audits/2026-11-25-delivery.md)). A hypothesis, not a confirmed bug.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Audit [2026-11-25 delivery](../audits/2026-11-25-delivery.md), opened in [#27](https://github.com/voidbrain/coordinator/pull/27) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-014

**Owner accepts or rejects the 2026-11-26 gap-review proposals**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: 2026-11-26 refresh (06:28 UTC): proposals 1-10 and 15 gone from the gap review; 12-14 remain as 'Behind the harness' rows until their reconcile records (gauntlet-protocol:F-075, fpvbuddy:F-102, grover:F-099) are done there; new v10.21.4 rows are a separate gap.

| | |
|---|---|
| **Issue** | The gap review of 2026-11-26 listed 15 proposals: one cross-repository need (nerv:F-120), nine openbando records waiting on the owner without a page, and five projects behind harness v10.21.3. The coordinator never edits a component, so each accepted proposal is created in its owning repository. |
| **Reproduce** | `npm run solution:refresh`, then the "Gap review" section of `docs/SOLUTION-DASHBOARD.md`. |
| **Check** | Every proposal is accepted or rejected by the owner; accepted ones exist in their owning backlogs (the next refresh no longer lists them); rejected ones are recorded here with the reason. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: 2026-11-26 refresh (06:28 UTC): proposals 1-10 and 15 gone from the gap review; 12-14 remain as 'Behind the harness' rows until their reconcile records (gauntlet-protocol:F-075, fpvbuddy:F-102, grover:F-099) are done there; new v10.21.4 rows are a separate gap. 2026-11-26: the owner accepted all 15 proposals (F-014-T01; outcomes per proposal in its task file). Created in the owning repositories: nerv PR #780 (1), openbando PR #291 (2-10), F-015 here (11), gauntlet-protocol PR #110 (12), FPVBuddy PR #16 (13), Grover PR #43 (14). Proposal 15, openbando's harness reconcile, is accepted and in progress in another openbando session. F-014-T02 confirms on the refresh that the gaps are gone.

2026-11-26 (F-014-T02, refresh of 06:28 UTC, `npm run solution:refresh`): the gap review (`docs/SOLUTION-DASHBOARD.md`, "Gap review", lines 224-237) lists only seven "Behind the harness" rows (lines 230-236) and no cross-repository or owner-check-page row. Proposal 1 (nerv:F-120 without a counterpart) and 2-10 (openbando records without an owner page) are gone; 11 is F-015 (closed). Proposal 15 is gone too: openbando#292 merged 2026-11-25 23:53 UTC (reconcile v10.8.1 to v10.21.3), so openbando is no longer behind v10.21.3. What is left is not a proposal that was lost: 12-14 (gauntlet-protocol, fpvbuddy, grover on v10.20.0, lines 231-233) stay listed until their reconcile records (gauntlet-protocol:F-075, fpvbuddy:F-102, grover:F-099) are done in those repositories; and since template v10.21.4 nerv, openbando, hobo and bricks (v10.21.3, lines 230, 234-236) show as one release behind, a new gap for the gap review to propose, not part of the 15 accepted here.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Opened in [PR #51](https://github.com/voidbrain/coordinator/pull/51); owner decision 2026-11-26 |
| Components | nerv:F-120, openbando:B-009, openbando:F-026, gauntlet-protocol:F-075, fpvbuddy:F-102, grover:F-099 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### B-002

**check:fast fails with a bare HTTP 403 when GH_TOKEN is unset**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: PR #59 merged on green CI (run of check 2026-11-26); check:fast passes with gh logged in (full audit 2026-11-26).

| | |
|---|---|
| **Issue** | `npm run check:fast` runs `check:solution` (`tools/solution.mjs check --remote`), which reads GitHub without a token unless `GH_TOKEN` is set. Once the unauthenticated limit (60 requests an hour) is spent, every component reports "GitHub returned HTTP 403" and the check exits 1. AGENTS.md lists both commands with no token; only the refresh line in README and the solution-refresh guide name `GH_TOKEN`. Found by the delivery audit of 2026-11-25. |
| **Reproduce** | With `GH_TOKEN` unset and `curl -s https://api.github.com/rate_limit` showing core remaining 0, run `npm run check:solution`: five "GitHub returned HTTP 403" lines; `npm run check:fast` exits 1. |
| **Check** | An agent following AGENTS.md runs `check:fast` with a token (the check lines or the project's `check:solution` script supply `GH_TOKEN=$(gh auth token)`), and it passes; without `gh` logged in, the documented command says what is missing instead of a bare 403. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: PR #59 merged on green CI (run of check 2026-11-26); check:fast passes with gh logged in (full audit 2026-11-26). Opened 2026-11-25 from the delivery audit ([report](../audits/2026-11-25-delivery.md), finding 1). The 403 message itself lives in the template's copied `tools/solution.mjs`; improving it is the template's, for the owner to take there, never edited here. 2026-11-26: `check:solution` now runs through the project's `tools/with-gh-token.mjs` (`GH_TOKEN`, else `GITHUB_TOKEN`, else `gh auth token`; none: runs unauthenticated and a failure names the missing token); `test/with-gh-token.test.mjs` failed first (module absent). Closes on green CI.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Audit [2026-11-25 delivery](../audits/2026-11-25-delivery.md), opened in [#27](https://github.com/voidbrain/coordinator/pull/27); [#59](https://github.com/voidbrain/coordinator/pull/59) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-009

**Reconcile to the latest harness and read built backlog views**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: F-009-T01: PR #19 merged on green CI; harness at v10.21.4 (F-015); the 2026-11-26 dashboard reads NERV from its backlog-views publication (view published on backlog-views at 847b80d8309e), so nerv:F-125's built views are read (full audit 2026-11-26).

| | |
|---|---|
| **Issue** | Owner decision 2026-11-25: the project-harness major release that stops committing backlog views (project-harness:F-096-T06) ships only when the template backlog is empty and every project has reconciled to the latest release, and NERV has run with built views for about 10 merged PRs (nerv:F-125). The coordinator is on harness 10.9.0 and reads committed ledgers. |
| **Reproduce** | `.harness.json` names version 10.9.0; `tools/solution.mjs` predates 10.14.0 and reads a component's committed `docs/BACKLOG.md` only. |
| **Check** | The coordinator is reconciled to the latest harness release; `tools/solution.mjs` and `docs/agents/solution-profile.md` are at 10.14.0 or later, and `npm run solution:refresh` reads NERV's built views (the `backlog-views` publication) without a missing or stale view. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: F-009-T01: PR #19 merged on green CI; harness at v10.21.4 (F-015); the 2026-11-26 dashboard reads NERV from its backlog-views publication (view published on backlog-views at 847b80d8309e), so nerv:F-125's built views are read (full audit 2026-11-26). 2026-11-25: reconciled to harness 10.20.0 (owner approval 2026-11-25; the template backlog had no open step but F-096, whose T06 waits on the projects). `tools/solution.mjs` and the solution guides are at 10.20.0; the dashboard read every component as a committed snapshot, since voidbrain/nerv has no `backlog-views` branch yet. Verify on the first refresh after NERV switches. Earlier: opened at the owner's decision. F-009-T01 starts only once the project-harness template backlog is empty (external prerequisite, stated in prose: harness 10.9.0 has no cross-repository `dependsOn`; the reconcile brings it). Adoption notes: the harness `docs/apply/built-views.md` (10.14.0). A coordinator misreading a built view is a view incident for nerv:F-125; add nerv:F-125 to Components once voidbrain/nerv#748 lands on NERV main (the check reads main).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Opened in [PR #19](https://github.com/voidbrain/coordinator/pull/19).; [#23](https://github.com/voidbrain/coordinator/pull/23) |
| Components | project-harness:F-096 |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-011

**Reconcile to harness 10.21.2: the dashboard's five overview gaps and the coordinator label**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: F-011-T01: PR #40 merged on green CI; superseded by the 10.21.4 reconcile (F-015, closed 2026-11-26); refreshes since read every source with 0 source/link problems (run 45785986150) (full audit 2026-11-26).

| | |
|---|---|
| **Issue** | The 10.21.1 dashboard that replaced the retired overview (F-004-T05) left five differences the owner relies on: ▶ picked nerv:F-016 although its next open step is the owner's; a scoped audit did not count; no per-record open-work table with state; gap proposals were not numbered; this repository's rows read `solution`, not `coordinator`. project-harness:B-060 fixes them in 10.21.2. |
| **Reproduce** | `.harness.json` names 10.21.1; the dashboard of `69da441` marks nerv:F-016 ▶ and lists open steps only, collapsed. |
| **Check** | `.harness.json` names 10.21.2; the three solution files match the tag byte for byte; `.solution.json` sets `"label": "coordinator"`; the regenerated dashboard shows ▶ past nerv:F-016, scoped audits, Open work by repository, numbered gaps and 🧭 coordinator rows. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: F-011-T01: PR #40 merged on green CI; superseded by the 10.21.4 reconcile (F-015, closed 2026-11-26); refreshes since read every source with 0 source/link problems (run 45785986150) (full audit 2026-11-26). 2026-11-26: project-harness:B-060 closed and archived (released in v10.21.2), so it leaves Components: the link checker reads active records only and the refresh failed on it. 2026-11-25: reconciled and regenerated; see F-011-T01 for what still differs from the owner's needs (reported, not fixed here: the template owns it).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#40](https://github.com/voidbrain/coordinator/pull/40); [#52](https://github.com/voidbrain/coordinator/pull/52) B-060 leaves Components |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### B-005

**The refresh guard cannot read the HTML dashboard, so a refresh that drops a Done order item never merges itself**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: PR #84 merged (7a69164) with check `check` green; the failing-first test f664bf5 passes; tools/refresh-guard.mjs from main replayed on refresh PR #73 (head fffbc98, base 5cd7567) prints ok where the old guard refused nerv:B-118.

| | |
|---|---|
| **Issue** | Full audit 2026-11-26 ([report](../audits/2026-11-26-coordinator-full.md), finding 1). Since the 10.21.4 reconcile (`5209733`, `.solution.json` `htmlTables: true`) the dashboard's order table is HTML, but `closedRefs` in `tools/refresh-guard.mjs` reads only Markdown rows starting with a pipe. It finds no Closed item, so any refresh that drops a Done order item has auto-merge refused (refresh PR #73: "nerv:B-118 was removed but the dashboard does not show it Closed"). It fails safe: a person must land the PR. |
| **Reproduce** | In a checkout at `22744b2`: `node -e` importing `orderReasons` from `tools/refresh-guard.mjs`, with the committed dashboard where item 1's status cell reads `Closed: ✅ Done: closed` and the order without item 1: it returns the reason above; the same row as a Markdown table returns none. |
| **Check** | `test/refresh-guard.test.mjs` has a case with an HTML order table (`<tr><td>` cells, the item as a link) that fails before the fix; the guard accepts dropping a Done item from either layout and still refuses an item that is not Closed; the next refresh that drops a Done item merges itself. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: PR #84 merged (7a69164) with check `check` green; the failing-first test f664bf5 passes; tools/refresh-guard.mjs from main replayed on refresh PR #73 (head fffbc98, base 5cd7567) prints ok where the old guard refused nerv:B-118. 2026-11-26: B-005-T01 implemented: `closedRefs` in `tools/refresh-guard.mjs` reads the order table as Markdown or HTML rows (`<tr>` cells with their tags stripped, so a linked item reads as its text); the failing-first test (`f664bf5`) has an HTML order table where dropping a Done item is allowed, dropping a Ready one is refused, and numbered rows of a later HTML table are not read. Checked against the committed dashboard: dropping item 1 is refused while it is open and allowed once its status cell reads Done. No review: P3 bug, one small project-tool function with its tests, no harness file. Next: close on PR #84's green CI; the next refresh that drops a Done item shows the live check. 2026-11-26: opened from the coordinator's full audit (solution:F-017-T04). Next: from tasks.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#81](https://github.com/voidbrain/coordinator/pull/81) (opened); [#84](https://github.com/voidbrain/coordinator/pull/84) (fix); [full audit 2026-11-26](../audits/2026-11-26-coordinator-full.md) |
| Opened | 2026-11-26 |
| Verification | Verified 2026-11-26: PR #84 green CI; the fixed guard replayed on refresh PR #73's real HTML dashboard and order allows the Done drop; the live auto-merge is observed on the next refresh that drops a Done item |
| Reviewed | 2026-11-26 |

</details>

---

### B-007

**AGENTS.md asks for backlog-reader fixtures that no longer exist**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-11-26: Merged PR #86 (2026-11-26), all CI green; owner decision option (b) applied to AGENTS.md; maintenance receipt refreshed.

| | |
|---|---|
| **Issue** | Full audit 2026-11-26 ([report](../audits/2026-11-26-coordinator-full.md), finding 3). The AGENTS.md project line "A change to a backlog reader adds a fixture to `test/fixtures/` and its expected result to `expected.json`" names files that went with the project's own overview in F-004-T05; the backlog readers are now the copied template `tools/solution.mjs`, which this repository may not edit and the template tests. Changing a governing rule needs the owner (rule review). |
| **Reproduce** | `ls test/fixtures` fails; `git log --diff-filter=D --name-only -- test/fixtures` shows the removal; docs/agents/areas.md "Retired (F-004-T05)". |
| **Check** | The owner picks (a) drop the line, (b) reword it for a project-owned reader only ("a project tool that reads a backlog adds a test with invented data; an unknown layout shows as a problem, never as no work"; recommended), or (c) restore fixtures for the template reader; the decision and its date are recorded here and AGENTS.md changes in one PR under the rule review. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: Merged PR #86 (2026-11-26), all CI green; owner decision option (b) applied to AGENTS.md; maintenance receipt refreshed. 2026-11-26: opened from the coordinator's full audit (solution:F-017-T04). Next: from tasks.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#86](https://github.com/voidbrain/coordinator/pull/86) (opened); Review: fresh-context mechanical-reviewer, one blocker (dropped maintenance outcomes) fixed; [full audit 2026-11-26](../audits/2026-11-26-coordinator-full.md) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-017

**Cross-project audit: the repositories agree with each other**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-11-26: PRs #67, #68 (T01), #74 (T02), #77 (T03), #81 (T04), #83 (T05), #80 (T06) and #90 (T07) merged on green CI (check job passed); owner accepted all T02, T06 and T07 proposals 2026-11-26.

| | |
|---|---|
| **Issue** | Per-project audits exist in all 9 components (7-day cadence; only project-harness and openbando enforce it), and the gap review finds missing steps and harness lag, but nothing checks that the repositories agree with each other. Evidence 2026-11-26: nerv:F-101-T05 had NERV import the FPV core, contradicting the 2026-11-25 screens/domain decision in docs/DOMAINS.md; fpvbuddy:F-005 waited on nerv:F-101-T04 although its own PR (FPVBuddy#17) delivered that step; the owner caught both and no check did (fixed in nerv#792, FPVBuddy#17, coordinator#63). Audit freshness 2026-11-26: nerv last full audit 2026-11-20; fpvbuddy, hobo and bricks only baseline audits; gauntlet-protocol only a reconcile audit. |
| **Reproduce** | Read docs/agents/gap-review.md and docs/agents/solution-gaps.md: no kind compares a plan with a later decision, a producer with its consumer, or reports a component's audit age; a step that depends on a closed or cancelled step of another repository shows only when the step is missing from its backlog. |
| **Check** | docs/agents/cross-project-audit.md exists and is linked from AGENTS.md and docs/agents/procedures.md, covering cross-references, decisions, contracts, duplication and audit cadence (F-017-T01); the first run is recorded with evidence and its proposals are listed for the owner (F-017-T02); project-harness has a proposal to automate cross-references and audit cadence in the solution tool (F-017-T03); the coordinator's part of accepted proposal 16: a full audit by manifest kind (F-017-T04), then `audit.enforce` on (F-017-T05, only after T04). |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: PRs #67, #68 (T01), #74 (T02), #77 (T03), #81 (T04), #83 (T05), #80 (T06) and #90 (T07) merged on green CI (check job passed); owner accepted all T02, T06 and T07 proposals 2026-11-26. 2026-11-26: F-017-T07 implemented at the owner's request ("are all [nerv's] procedures / audits / checks mapped ... is nerv still missing something", widened the same day to situation-based gaps): [NERV practices transfer and situation gaps](../reviews/2026-11-26-nerv-practices-transfer.md) classifies 23 NERV practices (A 12, B 6, C 6, D 6), lists 15 practices missing across the nine and 12 NERV plus 5 solution situation gaps, and numbers 22 proposals for the owner (PR #90); read-only, nothing changed in a component. Verification is the PR's green CI. 2026-11-26: F-017-T05 closed on PR #83's green CI (check `check` passed; merged `64424fb`). 2026-11-26: F-017-T05 implemented: `.harness.json` sets `audit.enforce` to `true`, a project setting (the plan's acceptance; no template change), after the full audit's PR #81 merged and F-017-T04 closed (PR #82); `npm run check:audits` and `check:fast` pass with it, so a due area now fails the check instead of warning. Next: F-017-T05 closes on PR #83's green CI. Review: fresh-context mechanical reviewer (Sonnet) on PR #83, no findings: one-line diff, F-017-T04 closed, check:audits exits 0 with all eight areas fresh; the first area falls due after 2026-12-03T09:40Z, after which check:audits fails until a new audit lands. 2026-11-26: F-017-T04 closed on PR #81's green CI (merged `d139d48`). Next: F-017-T05 (`audit.enforce` on) in its own PR. 2026-11-26: F-017-T04 implemented: [full audit 2026-11-26](../audits/2026-11-26-coordinator-full.md), manifest kind full, all eight areas checked at main `22744b2`; `npm run check:audits` passes. 12 findings: 1 confirmed defect opened as [B-005](../work/records/B-005.md) (refresh guard cannot read the HTML dashboard), 1 hypothesis as [B-006](../work/records/B-006.md) (hourly schedule fires about once a day), 1 rule defect for the owner as [B-007](../work/records/B-007.md) (AGENTS.md fixture rule), 2 fixed in the PR (SOLUTION version table; closable work: B-002, F-009, F-011 closed, F-012-T04, F-013-T01, F-018-T01 closed), 1 improvement proposal and 6 annotations report only. Next: F-017-T04 closes on PR #81's green CI; then F-017-T05 in a follow-up PR. No review: documentation and backlog only. 2026-11-26: F-017-T06 implemented at the owner's request ("check for other untracked forgotten procedures, audits, tests"): [dormant checks 2026-11-26](../audits/2026-11-26-dormant-checks.md) read all nine repositories at origin/main and found 5 procedure, 9 test-wiring, 5 cannot-fail and 2 CI findings (false positives listed); check 6 added to the [cross-project audit](../agents/cross-project-audit.md) and named in the gap review. Proposals for the owner to accept or reject, each made in its owning repository:

| # | Repo | Proposal |
|---|---|---|
| 1 | nerv | B- record: run the darwin-only Node tests (EVA sandbox, egress proxy, job user, desktop driver) on the macOS runner |
| 2 | nerv | B- record: the B-102 user-text scan covers `web/src`; the dashboard shell stops showing step IDs |
| 3 | gauntlet-protocol | B- record: type-check `test/**/*.ts` |
| 4 | project-harness | 🧑 Choose a behaviour runner; B- record for the overdue rerun (F-096, F-102) and a `behaviour.runner` setting per repository |
| 5 | openbando | B- record: `tsconfig.e2e.json` in the CI type check |
| 6 | nerv | B- record: axe `incomplete` colour-contrast results fail or are listed |
| 7 | fpvbuddy, grover, hobo, bricks, coordinator, openbando | Enable `reviews` (token, architecture, skills; 30 days) and write the first of each |
| 8 | nerv, grover, openbando, fpvbuddy, hobo, bricks | 🧑 Decide `coverage.enforce` per repository |
| 9 | fpvbuddy, grover, openbando | Add the spec `tsconfig` (and fpvbuddy's core specs) to `typecheck` |
| 10 | nerv | B- record: type-check `test/*.mjs` |
| 11 | project-harness | B- record: reconcile adds the npm scripts a copied procedure names (`work:pr`, `behaviour`, `coverage`), or the procedure says when they apply |
| 12 | hobo, bricks | Run the maintenance workflow once by hand; confirm the schedule |
| 13 | nerv | B- record: scheduled CI runs in their own concurrency group |
| 14 | bricks | B- record: the contrast helper accounts for alpha |
| 15 | grover | Alert hysteresis test iterates the contract's probe kinds |
| 16 | fpvbuddy, grover, hobo, bricks, coordinator, openbando | 🧑 Record whether work-usage measurement stays off |

2026-11-26: F-017-T03 closed on PR #77's green CI (PR #78); #76 and #77 merged on green CI. Next: F-017-T04 (full audit), then T05. 2026-11-26: the owner accepted all 17 proposals in chat on 2026-11-26 ("accept all 17 proposals"). Each is made by a session in its owning repository: nerv #1, #11, #12, #13, #17; bricks #2, #16; hobo #3, #7, #16; fpvbuddy #8, #15, #17; grover #10, #16; openbando #14; gauntlet-protocol #17; coordinator #4, #5, #6, #9, #16. Coordinator part, done in PR #77: #4 nerv:F-120-T01 and T03 in F-007-T01's `externalMet`; #6 DOMAINS (hobo modules, Maps and Routing rows, bricks published 0.3.0, Telemetry and FPV data tools rows, Hobo MCP contract row), AGENTS.md component list, hobo pair in check 3; #9 new record [F-018](../work/records/F-018.md) (producer-neutral alert contract); #16 planned as F-017-T04 (full audit) and F-017-T05 (`audit.enforce` on, only after T04). #5, the order note on fpvbuddy:F-005, is its own order PR, #76. F-017-T03 implemented in the same PR: [proposal to project-harness](../proposals/cross-project-audit-checks.md) (gap kinds for a met but unrecorded prerequisite, a prerequisite that was cancelled, and audit cadence with `audit.enforce`; delivered-but-open stays a hand check), for the owner to take to a project-harness session; no harness file edited, nothing pushed there. Next: F-017-T03 closes on PR #77's green CI; then T04 and T05. No review: the only harness-file change is AGENTS.md's component list (one line, a fact, no behaviour; documentation-only and small). 2026-11-26: F-017-T02 implemented: the first run is recorded in [cross-project audit 2026-11-26](../audits/2026-11-26-cross-project.md) (revisions read, the five checks, an evidence link per finding, false positives, audit cadence per repository). Both 2026-11-26 findings are confirmed fixed on their side (nerv:F-101-T05 cancelled; fpvbuddy:F-005-T02 waits on nothing in NERV); NERV's own F-101-T04 is still open (proposal 1). Correction to the Issue: by manifest kind fpvbuddy and gauntlet-protocol have full audits (2026-11-22); grover, hobo, bricks and this repository have none. Proposals for the owner, to accept or reject one by one; an accepted one is made by a session in its owning repository. F-017-T02 closed on PR #74's green CI. Next: the owner's disposition of the 17 proposals, then F-017-T03.

| # | Repo | Proposal |
|---|---|---|
| 1 | nerv | Close F-101-T04 as met by fpvbuddy:F-005-T02 (FPVBuddy#17); F-101-T07/T08 depend on that; owner decides on F-098-T04 and F-008-T12 |
| 2 | bricks | F-004-T05 done (0.3.0 published by trusted publishing); F-004-T06 rewritten as the 0.3.0 install check; close implemented F-003 steps |
| 3 | hobo | F-010-T02 depends on bricks:F-007-T03, not the prose wait on solution:F-012 |
| 4 | coordinator | F-007-T01: nerv:F-120-T01 and T03 in `externalMet` |
| 5 | coordinator | Order note for fpvbuddy:F-005 (owner-instructed order PR) |
| 6 | coordinator | DOMAINS and AGENTS.md: hobo modules and rows, bricks published, Telemetry and FPV contract rows, Hobo MCP pair |
| 7 | hobo | F-012-T01: a shared geo package goes to blocks under the blocks criterion |
| 8 | fpvbuddy | F-009-T03 validates against bricks' surface schemas |
| 9 | coordinator | New record: producer-neutral alert contract (nerv:F-122, nerv:F-101-T09, fpvbuddy:F-013, grover:F-008) |
| 10 | grover | New step F-008-T04: alert shape, key grammar and levels written in DESIGN.md and pinned by a test |
| 11 | nerv | F-101-T08/T09/T10 depend on the FPVBuddy steps they wait on; writes pass a request id |
| 12 | nerv | F-122-T03 (and F-123-T02) depend on grover:F-005-T01; paired checks named |
| 13 | nerv | Render surfaces with bricks `bx-surface` or record a skip |
| 14 | openbando | Record `Skip: bricks` or an adoption record |
| 15 | fpvbuddy | F-014-T01 compares openbando's Blackbox parser first |
| 16 | grover, hobo, bricks, coordinator | Next audit as `kind: full`, then `audit.enforce` on |
| 17 | nerv, fpvbuddy, gauntlet-protocol | `audit.enforce` on; nerv full audit due 2026-11-27 |

2026-11-26: F-017-T01 implemented: [cross-project audit](../agents/cross-project-audit.md) written, linked from the AGENTS.md procedures table and the gap review; verification is the PR's green CI. No review: documentation-only and small (one table row, no behaviour). 2026-11-26: the first version also forked the copied `docs/agents/procedures.md` for a row; that was unnecessary (the owner's brief asked for it by mistake) and is undone: the procedure is listed in the AGENTS.md procedures table only, like gap-review, and procedures.md is a copied file again. F-017-T01 closed on PR #67's green CI. Next: F-017-T02, the first run. 2026-11-26: planned at the owner's request (approved 2026-11-26). Planning and coordination only: the procedure runs together with the gap review, its findings become proposals to the owning repositories under the gap-review procedure (the owner decides which are created), and the coordinator edits no component. Check 4 (duplication) reuses the F-016-T02 checks by reference and does not repeat them. The solution-tool automation is a proposal to project-harness (F-017-T03); no harness file is edited here.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#66](https://github.com/voidbrain/coordinator/pull/66) (plan); [#67](https://github.com/voidbrain/coordinator/pull/67) (F-017-T01 procedure); [#68](https://github.com/voidbrain/coordinator/pull/68) (undo the procedures.md fork, close F-017-T01); owner approval 2026-11-26; evidence: nerv#792, FPVBuddy#17, [#63](https://github.com/voidbrain/coordinator/pull/63) · [#69](https://github.com/voidbrain/coordinator/pull/69) (order: solution:F-017 at 8) · [#74](https://github.com/voidbrain/coordinator/pull/74) (F-017-T02 first run); [#75](https://github.com/voidbrain/coordinator/pull/75) (close F-017-T02) · owner accepted all 17 proposals 2026-11-26; [#76](https://github.com/voidbrain/coordinator/pull/76) (order note, proposal 5); [#77](https://github.com/voidbrain/coordinator/pull/77) (proposals 4, 6, 9, 16 and the dispositions); [#78](https://github.com/voidbrain/coordinator/pull/78) (close F-017-T03); [#81](https://github.com/voidbrain/coordinator/pull/81) (F-017-T04 full audit); [#82](https://github.com/voidbrain/coordinator/pull/82) (close F-017-T04); [#83](https://github.com/voidbrain/coordinator/pull/83) (F-017-T05 audit.enforce) · [#80](https://github.com/voidbrain/coordinator/pull/80) (F-017-T06 dormant checks) · [#90](https://github.com/voidbrain/coordinator/pull/90) (F-017-T07 NERV practices transfer); owner accepted all T06 and T07 proposals 2026-11-26 |
| Components | nerv:F-101, nerv:F-122, fpvbuddy:F-005, grover:F-008, hobo:F-011 |
| Opened | 2026-11-26 |
| Verification | Documentation and Unit/integration: 2026-11-26 passed on merged PRs #67, #68, #74, #77, #80, #81, #83 and #90 green CI (check job) |
| Reviewed | 2026-11-26 |

</details>

---

### F-016

**Shared assets pattern: bricks, blocks and the Gauntlet (model qualification per domain)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-11-26: Owner 'ok to all' 2026-11-26 accepted all 15 proposals; records merged: nerv#821, Grover#54, FPVBuddy#31, hobo#17, openbando#300, gauntlet-protocol#126, all on green CI; closing PR coordinator#100 (check:fast).

| | |
|---|---|
| **Issue** | Owner request 2026-11-26. The solution has three shared assets: 🧱 bricks (UI: tokens, themes, components, genUI surfaces), 🧊 blocks (shared domain logic; the repository is created when its first package is really shared) and the Gauntlet (gauntlet-protocol: model qualification). Nothing states, the same way for all three, who owns what, that new work checks the shared asset first and proposes what is missing there rather than writing a private copy, and how a project records a deliberate skip. For the Gauntlet the gap is concrete: only NERV's own features have domain cases ([nerv:F-120](https://github.com/voidbrain/nerv/blob/main/docs/BACKLOG.md#f-120), `evals/gauntlet/system-v1.json`, 8 flows) besides the general packs (coding, embedded, cad-3d, logic-math, italian-quality, long-context, tool-use, structured-output, multi-step-agent and others); the model-facing domains of grover (readings, alerts and feed through MCP: nerv:F-122, nerv:F-123), fpvbuddy (FPV batteries; printed parts, nerv:F-121), hobo (trips, routes and times; scheduling-time is a missing area in gauntlet-protocol:F-022) and openbando (a site-edit assistant over small local models; corrected 2026-11-26 by F-016-T07: openbando is about FPV bandos, not tenders) have none. Bricks and blocks are not model-facing (a recorded skip). |
| **Reproduce** | docs/DOMAINS.md has rules for shared code and screens but no common rule for the three assets; docs/agents/gap-review.md checks none of them per project; only nerv has an `evals/gauntlet/` directory. |
| **Check** | docs/DOMAINS.md has one "Shared assets" section giving, for each of bricks, blocks and the Gauntlet, who owns what, the check-first rule and the recorded skip (F-016-T01); the gap review flags UI duplicating or missing from bricks, domain logic in two or more projects that is not in blocks, and a model-facing feature or MCP tool with no Gauntlet case and no recorded skip (F-016-T02); the bricks inventories are bricks:F-006 to bricks:F-009, referenced, not repeated; one Gauntlet inventory proposal per project (F-016-T03 to F-016-T07) and a consolidated packs and graders proposal for gauntlet-protocol (F-016-T09); a shared-logic inventory proposing whether to create blocks and its first package, the hobo and openbando maps domain being the candidate (F-016-T08). All reported to the owner through the gap review. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-11-26: Owner 'ok to all' 2026-11-26 accepted all 15 proposals; records merged: nerv#821, Grover#54, FPVBuddy#31, hobo#17, openbando#300, gauntlet-protocol#126, all on green CI; closing PR coordinator#100 (check:fast). 2026-11-26: owner decision in chat (gap review), relayed by the coordinator: "ok to all", accepting all 15 proposals of [the shared-asset review](../reviews/2026-11-shared-assets/README.md), and a new requirement, "nerv and all modules will need to work with Italian": every model-facing pack and case set includes Italian phrasings (recorded on each record below and in docs/DOMAINS.md, Shared assets). Records created in the owning backlogs, each naming the owner's words: nerv: F-120-T09 (nerv-planner-v1, Italian and English; 2.5 h agent + 0.25 h owner), F-120-T10 (0.5 h), F-120-T11 (1.5 h), F-120-T12 (0.5 h per release), [nerv#821](https://github.com/voidbrain/nerv/pull/821); grover: F-027 (grover-v1, T01 to T03; 3.25 h), [Grover#54](https://github.com/voidbrain/Grover/pull/54); fpvbuddy: F-022 (fpvbuddy-v1, T01 to T03; 3 h), F-015-T06 (wiring answers from cited sources; 1 h), F-023 (decide the on-device assistant and vision demo: owner decision with options A retire, B make real, C keep as experiments; 0.5 h agent + 0.25 h owner), [FPVBuddy#31](https://github.com/voidbrain/FPVBuddy/pull/31); hobo: F-011-T03 (hobo-v1; 1.75 h), F-007-T05 (one [lng, lat] pair parser; 0.5 h), F-012-T01 and F-012 closed "not yet" with the trigger moved to F-013-T02, [hobo#17](https://github.com/voidbrain/hobo/pull/17); openbando: F-057 (openbando-v1, T01 to T04; 3 h agent + 0.25 h owner), [openbando#300](https://github.com/voidbrain/openbando/pull/300); gauntlet-protocol: F-032 (json-match grader; 2 h + 0.25 h owner release), F-033 (`gauntlet validate --tools`; 1.5 h), F-034 (guide for a project pack, with the Italian rule; 0.75 h), [gauntlet-protocol#126](https://github.com/voidbrain/gauntlet-protocol/pull/126). blocks: not created (verdict "not yet"). The DOMAINS.md Gauntlet row now says project packs include Italian phrasings; an owner instruction, so the F-020 freeze does not block it (noted on F-020). 2026-11-26: F-016-T03 to F-016-T09 closed on PR #97's green CI (PR #98). Next: the owner accepts or rejects each of the 15 proposals in the gap review (about 0.25 h each); the record closes when every proposal is decided and the decisions are recorded here. 2026-11-26: F-016-T03 to F-016-T09 implemented in PR #97 (fpvbuddy:F-005 dropped from Components: closed and archived in fpvbuddy), [shared-asset inventories](../reviews/2026-11-shared-assets/README.md) (components read at origin/main, nothing created in another repository): nerv 4 proposals, all steps of nerv:F-120 (T09 nerv-planner-v1, a model-layer pack on Misato's own tool index; T10 a Gauntlet line or skip on each open model-facing record; T11 run the grover, fpvbuddy and hobo packs; T12 adopt scheduling-time, estimation and research on release); grover 1 (grover-v1 over the hub's 19 MCP tools); fpvbuddy 3 (fpvbuddy-v1 over its planned MCP tools; fpvbuddy:F-015-T06 wiring answers from cited sources; decide the on-device assistant and vision demo, on main with no record); hobo 1 (hobo:F-011-T03 hobo-v1); openbando 1 (openbando-v1 over the site-edit assistant; openbando is about FPV bandos, not tenders: Issue and F-016-T07 corrected); blocks: not yet, no geo or routing function both hobo and openbando would import, geocoding revisited when hobo:F-013 adds a Nominatim geocoder, 2 proposals to hobo, docs/DOMAINS.md rows corrected; gauntlet-protocol 3 (json-match grader, tool-table check, project-pack guide; consumers named for F-023 to F-025, none for F-021). Next: the owner accepts or rejects each proposal in the gap review; closing the steps on the PR's green CI. 2026-11-26: F-016-T02 closed on PR #71's green CI (PR #72). 2026-11-26: F-016-T01 closed on PR #70's green CI. F-016-T02 implemented in PR #71: [gap review](../agents/gap-review.md#shared-asset-checks) has three hand checks per project (UI against bricks, shared logic against blocks, model-facing work against the Gauntlet); automating them is a proposal to project-harness ([shared-asset checks](../proposals/shared-asset-checks.md)), for the owner to take to a project-harness session; no harness file edited. Next: F-016-T03 to F-016-T08, the inventories. 2026-11-26: F-016-T01 implemented in PR #70: docs/DOMAINS.md has the Shared assets section (owners, blocks criterion, check first, recorded skips) and a Distributed contracts section; F-016-T02 (gap-review checks) is next. 2026-11-26: planned at the owner's request (plan approved 2026-11-26), then widened by the owner the same day from the Gauntlet alone to one pattern for all three shared assets; kept as one record because the rule and the check are one change for all three, and the inventories are steps of it. Planning and coordination only: the coordinator never edits a component. Ownership, as T01 will state it: the owning project writes its own domain work (its screens with bricks, its Gauntlet cases such as `evals/gauntlet/<project>-v1.json` in its repository); the shared repository holds only what two or more projects really use (bricks components and tokens, blocks packages) or the shared machinery (gauntlet-protocol's runners, graders and general packs); the consumer pins and uses it (NERV picks models per capability from the Gauntlet results). Bricks' per-project UI inventories already exist as bricks:F-006 (nerv), bricks:F-007 (hobo), bricks:F-008 (grover) and bricks:F-009 (fpvbuddy); this record references them and adds none. The nerv Gauntlet inventory folds into nerv:F-120 rather than opening a parallel record; F-007 keeps coordinating nerv:F-120's Gauntlet release. Blocks gets one shared-logic inventory (F-016-T08), proposing whether to create blocks and which package first. Blocks criterion (owner correction 2026-11-26): code imported by two or more projects; anything reached through MCP stays in its owning project. Typed contract code (TypeScript types or validators for an MCP message format) that producer and consumer both import is code imported by two projects, so it belongs in a blocks contracts package; surface types stay in bricks; a prose or JSON-schema contract stays under a Distributed contracts heading in docs/DOMAINS.md. The grover and nerv alert contract (grover:F-008, nerv:F-122) is such a distributed contract, NERV's MCP integration contract, generalised when a second producer (fpvbuddy battery warnings, openbando deadlines, hobo departures) sends alerts; it moves to a blocks contracts package once both sides import shared types. The fpvbuddy battery core (fpvbuddy:F-005) is fpvbuddy's own package, not a blocks candidate: owner decision 2026-11-26, NERV never imports the FPV core (nerv:F-101-T05 cancelled); NERV's FPV data moves to fpvbuddy behind its MCP server (nerv:F-101-T08) and NERV reaches it over MCP only ([PR #63](https://github.com/voidbrain/coordinator/pull/63)). The candidate named by the owner is the maps domain (geo and routing logic) of hobo and openbando; it comes from an owner remark, so T08 verifies the overlap in both projects' code before proposing a package. openbando's own blocks (blocks.ts, Bando building blocks) are unrelated to 🧊 blocks. If the T02 check needs a change to the dashboard or the solution tool (harness files), T02 writes it as a proposal to project-harness and edits no harness file.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#61](https://github.com/voidbrain/coordinator/pull/61) (plan), [#62](https://github.com/voidbrain/coordinator/pull/62) (blocks criterion), [#65](https://github.com/voidbrain/coordinator/pull/65) (order: solution:F-016 at 7); [#70](https://github.com/voidbrain/coordinator/pull/70) (F-016-T01 Shared assets section); [#71](https://github.com/voidbrain/coordinator/pull/71) (F-016-T02 gap-review checks, close F-016-T01); [#72](https://github.com/voidbrain/coordinator/pull/72) (close F-016-T02); [#97](https://github.com/voidbrain/coordinator/pull/97) (F-016-T03 to F-016-T09 inventories); [#98](https://github.com/voidbrain/coordinator/pull/98) (close F-016-T03 to F-016-T09); [#100](https://github.com/voidbrain/coordinator/pull/100) (acceptance and close); owner request and approval 2026-11-26; scope widened and blocks candidates corrected by the owner 2026-11-26 |
| Components | nerv:F-120, nerv:F-121, nerv:F-122, nerv:F-123, gauntlet-protocol:F-021, gauntlet-protocol:F-022, gauntlet-protocol:F-023, gauntlet-protocol:F-024, gauntlet-protocol:F-025, gauntlet-protocol:F-032, gauntlet-protocol:F-033, gauntlet-protocol:F-034, grover:F-027, fpvbuddy:F-022, fpvbuddy:F-023, openbando:F-057, hobo:F-011, hobo:F-012, fpvbuddy:F-015, bricks:F-006, bricks:F-007, bricks:F-008, bricks:F-009, grover:F-008, nerv:F-101 |
| Components | nerv:F-120, nerv:F-121, nerv:F-122, nerv:F-123, gauntlet-protocol:F-021, gauntlet-protocol:F-022, gauntlet-protocol:F-023, gauntlet-protocol:F-024, gauntlet-protocol:F-025, gauntlet-protocol:F-032, gauntlet-protocol:F-033, gauntlet-protocol:F-034, grover:F-027, fpvbuddy:F-022, fpvbuddy:F-023, openbando:F-057, nerv:F-120-T09, hobo:F-011, hobo:F-012, fpvbuddy:F-015, bricks:F-006, bricks:F-007, bricks:F-008, bricks:F-009, grover:F-008, nerv:F-101 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

Correction 2026-11-27: the second Components row above listed the step nerv:F-120-T09, which is not a record ID, so the live index (harness 10.25.0 `tools/backlog-index.mjs`) refused the whole archive ("Components must contain unique repository-qualified IDs"). Archive lines never change, so the first Components row, which readers take, is the corrected list: the same records without the step (nerv:F-120 already covers it).

</details>

---

<a id="archive-week-2026-11-30"></a>
## Closed 2026-12-02

### B-006

**The hourly refresh schedule fires about once a day**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-02: Closed 2026-12-02: B-006-T01 count merged in #163 on green CI; owner chose option a in chat (accept about once or twice a day; the live index gives fresh data; final solution live index only); closed in [#166](https://github.com/voidbrain/coordinator/pull/166).

| | |
|---|---|
| **Issue** | Full audit 2026-11-26 ([report](../audits/2026-11-26-coordinator-full.md), finding 2). Since the hourly cron `17 * * * *` landed (PR #43, 2026-11-25 18:13 UTC) to 2026-11-26 09:33 UTC, about 15 hourly slots, Refresh solution views ran on `schedule` once (01:49 UTC); every other run was by hand. Maintenance freshness (`0 9 * * *`) last ran on schedule 2026-11-25 18:57. A hypothesis, not a confirmed bug: GitHub may drop or delay schedules under load. B-004 cannot close on "a day of scheduled runs" until this is understood. |
| **Reproduce** | `gh run list -R voidbrain/coordinator --workflow refresh-views.yml --event schedule --limit 50 --json createdAt -q '.[].createdAt'` and compare with the hours since 2026-11-25 18:13 UTC. |
| **Check** | Scheduled runs counted over 48 h here and in one sibling repository with a schedule, with the Actions state of the workflow; the record states whether the schedule fires as configured, and the owner chooses (accept, another minute, or another trigger) if it does not. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-02: Closed 2026-12-02: B-006-T01 count merged in #163 on green CI; owner chose option a in chat (accept about once or twice a day; the live index gives fresh data; final solution live index only); closed in [#166](https://github.com/voidbrain/coordinator/pull/166). 2026-12-02: owner decision in chat, option a: "a: accept it. The live index already gives fresh data.", and "final solution will only have live index". The views refresh about once or twice a day, not hourly; no workflow change. Direction: the generated dashboard files are interim and the live index (coordinator:F-024) is the target, recorded in [docs/SOLUTION.md](../SOLUTION.md) and on F-024. B-006-T01 closed on [#163](https://github.com/voidbrain/coordinator/pull/163)'s green CI; B-006 closes with it. 2026-12-02: B-006-T01 count, window 2026-11-30 11:11 to 2026-12-02 11:11 UTC (48 h), all three workflows `active` (`gh workflow list`). Commands: `gh run list --repo voidbrain/coordinator --workflow refresh-views.yml --event schedule --created ">=2026-11-30T11:11:49Z" --json createdAt`, the same for `maintenance.yml`, and for `--repo voidbrain/nerv --workflow maintenance.yml`. Results: refresh-views (`17 * * * *`, 48 slots) ran 3 times (11-30 11:41, 12-01 02:14, 12-01 19:29); coordinator maintenance (`0 9 * * *`, 2 slots) ran twice but 13 h and 21 h late (11-30 21:56, 12-02 06:30); nerv maintenance (same cron) ran twice, also late (11-30 22:15, 12-02 06:44). Conclusion: the schedule does not fire as configured: the hourly job fires about once every 16 h, and daily jobs fire, but many hours late, in both repositories, so it is GitHub's scheduling of low-activity repositories, not this workflow. Owner decision needed (plain words): the views refresh about once or twice a day instead of hourly. Answer one of: (a) accept it, the live index already gives current status; (b) try another minute (cheap, unlikely to help); (c) another trigger, for example a run after each merge to main or a run from the live index service on this Mac. Recommended: (a), or (c) a run on push to main if the views must follow each merge ([PR #163](https://github.com/voidbrain/coordinator/pull/163)). 2026-11-26: opened from the coordinator's full audit (coordinator:F-017-T04). Next: from tasks.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#81](https://github.com/voidbrain/coordinator/pull/81) (opened); [full audit 2026-11-26](../audits/2026-11-26-coordinator-full.md) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-020

**Coherence review: docs and procedures consistent, clear and fluent, per repo and across repos**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟣 Very large |

💻 **→ Human action required: No**<br />Closed 2026-12-02: Closed 2026-12-02: owner decision on C1–C15 ("F-020 ok") recorded and handed off in #164; coordinator proposals C2, C3, C6, C8, C9 made in #165; freeze lifted (F-020-T06); both on green CI.

| | |
|---|---|
| **Issue** | On 2026-11-26 about 15 records and 3 procedures were added across project-harness, the coordinator and the projects in one day. Evidence that the rule set grew faster than it was kept coherent: size warnings (project-harness `rule-review.md` about 2,300 of 2,000 tokens; records over budget: project-harness F-096, nerv F-125, coordinator F-016); the same topic in several places (audit cadence: project-harness F-104-T03 and F-105, [cross-project audit](../agents/cross-project-audit.md) check 5, per-project audit settings); agent slips the same day (a silently forked copied harness file, a reversed battery-core wording, a skipped failing-first test, an edit in NERV's primary checkout); the owner needed plain-language re-explanations of decision questions (project-harness F-102-T01, coordinator B-007, nerv F-132-T04 options). |
| **Reproduce** | `npm run check:backlog` and `npm run check:rules` in project-harness, nerv and the coordinator at 2026-11-26 report the size warnings above; grep the audit cadence in the three places named; the slips and the re-explanations are in the 2026-11-26 sessions' PR threads and chat. |
| **Check** | One page per repository and one cross-repository page under `docs/reviews/2026-11-coherence/` list contradictions, duplicate rules, dead links, terms used two ways, procedures unreachable from AGENTS.md, pages and records over budget and decision questions the owner cannot answer as written (F-020-T01, T02); the friction evidence names the behaviour runs used (F-020-T03); numbered consolidation proposals keep every requirement (F-020-T04); the owner decided each (F-020-T05); the freeze in the Next action is lifted (F-020-T06). |
| **Note** | 2026-11-26, owner approval in chat ("ok"): a decision proposal, [live index for backlogs and dashboard](../decisions/live-index.md), options A (small fixes), B (live index in NERV, git stays the source; recommended, read-only phase 1 first) and C (records in a database); the owner's choice is recorded there and here: "2" and "coordinator" (2026-11-26), planned as [F-024](../work/records/F-024.md). 2026-11-26, owner instruction (the freeze does not block a review row): the Tiiny AI Pocket Lab is a watch lead in the [architecture review](../work/records/reviews/architecture/2026-11-26.md), [PR #107](https://github.com/voidbrain/coordinator/pull/107). Revisit triggers are listed there. 2026-11-26, F-020-T05 (friction proposals), owner answered in chat "F-020-T05 suggestions ok": 1 yes, [nerv B-174](https://github.com/voidbrain/nerv/pull/848) (`name-the-pr` 0 of 3, first step reruns it 10 times); 2 yes, `ambiguous-request` joins that rerun, own record only if it keeps missing; 3 yes, project-harness already holds the fix as B-127 (no duplicate; [project-harness#322](https://github.com/voidbrain/project-harness/pull/322)); 4 to 6 yes after the freeze, planned as project-harness F-111 (three scenarios, blocked by coordinator:F-020-T06); 7 yes, drop the friction logs as evidence, removal planned as project-harness F-112-T01 after the freeze; 8 yes, the behaviour-run rule (only for real rule changes, the PR says which) is a governing-rule change planned as F-112-T02 to land with the F-020 consolidation, not now. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-02: Closed 2026-12-02: owner decision on C1–C15 ("F-020 ok") recorded and handed off in #164; coordinator proposals C2, C3, C6, C8, C9 made in #165; freeze lifted (F-020-T06); both on green CI. 2026-12-02: F-020-T07 implemented: C2, C3, C6, C8 and C9 made in AGENTS.md and the cross-project audit, every core line present, additions kept as project lines, maintenance review recorded ([PR #165](https://github.com/voidbrain/coordinator/pull/165)). 2026-12-02: owner decision in chat, "F-020 ok", to the recommendation "C1–C11 yes, C12 yes, C13 yes, C14 yes, C15 later": C1 to C14 accepted (C12, C13 and C14 are policy changes, each with its before-and-after behaviour run as a project-harness step), C15 deferred; each outcome and one hand-off per owning repository are on the [proposals page](../reviews/2026-11-coherence/proposals.md#owner-decision-2026-12-02). The coordinator's own proposals (C2, C3, C6, C8, C9) are F-020-T07. F-020-T06: the freeze on new procedures, rule sections and `docs/agents/*.md` pages in this repository is lifted on 2026-12-02 ([PR #164](https://github.com/voidbrain/coordinator/pull/164)). Assumption, cheap to undo: the owner's "F-020 ok" with the hand-offs delivered counts as "filed" for the other repositories, whose agents file them in their own backlogs; the other repositories had no freeze line of their own. F-020-T04 closed on [#162](https://github.com/voidbrain/coordinator/pull/162)'s green CI. 2026-12-02: F-020-T04 implemented: [consolidation proposals](../reviews/2026-11-coherence/proposals.md), C1 to C15 (11 wording and placement fixes, 4 policy changes: C12 behaviour runs only for real rule changes, C13 reconcile only once the template backlog is empty, C14 search the backlogs before proposing, C15 code-owners tool). No component was edited ([PR #162](https://github.com/voidbrain/coordinator/pull/162)). Owner decision needed before F-020-T06: answer in chat with the numbers, for example "C1-C11 yes, C12 yes, C13 no, C14 yes, C15 later"; the freeze stayed until then. 2026-11-27: project-harness:B-127 left Components: closed and archived in project-harness (v10.25.2). F-020-T03 closed on PR #117 green CI. nerv:F-125 left Components: closed and archived in nerv, so the refresh reported a missing link. 2026-11-26: F-020-T03 implemented: [friction measurement](../reviews/2026-11-coherence/friction.md). Behaviour drafting set: project-harness 24 runs (8 scenarios, all 3/3), nerv 36 runs (12 scenarios: `name-the-pr` 0/3, `ambiguous-request` 2/3, `archive-only-grows` 1/3 with 2 runner errors, the rest 3/3); the coordinator not run (same template text). Friction logs read in all nine repositories: 40 samples, reconcile and adoption timing only, one sample from the 2026-11-26 reconciles. The four 2026-11-26 slips: the skipped failing-first test is covered by a scenario, the forked copied page partly, the reversed battery-core wording and the primary-checkout edit not. Eight proposals for F-020-T05 (two nerv and project-harness bug records through the owner, three candidate scenarios after the freeze, the friction logs, the behaviour-run cost). No component was edited. T03 closes on [#117](https://github.com/voidbrain/coordinator/pull/117)'s green CI. 2026-11-26: owner decision in chat on the [live index proposal](../decisions/live-index.md#answer): "2" (start the read-only live index, option B phase 1, S1 to S8) and "coordinator" (the coordinator owns the service); recorded on the page and planned as coordinator:[F-024](../work/records/F-024.md) (builder proposed to project-harness, surface card to nerv; phase 2 is decided here, after F-020-T04 and T05, with F-024-T08's measurements). An owner-approved feature record, not a rule change, so the freeze does not block it. 2026-11-26: owner question in chat on the [live index proposal](../decisions/live-index.md), "only a record refresher or a knowledge source": the proposal now has two layers, status (layer 1, first) and knowledge search over all nine repositories' documentation (layer 2, later), and states that only written-down knowledge is indexed; owner direction on scope "ok in phases" (layer 1 first, layer 2 after), recorded there with steps S1 to S14 and estimates; the go/no-go and the ownership choice are still pending ([PR #112](https://github.com/voidbrain/coordinator/pull/112)). 2026-11-26: owner input in chat on the [live index proposal](../decisions/live-index.md): "NERV or another dedicated project?", then "coordinator is ok, will have sqlite though?": the proposal now separates owning the code (recommended: the coordinator, a small Node 24 `node:sqlite` service whose SQLite file is a rebuildable cache, served over MCP and a bricks screen) from hosting (the base holding NERV's coordinator role, today NERV-01); the option choice itself is still pending ([PR #111](https://github.com/voidbrain/coordinator/pull/111)). 2026-11-26: on the owner's approval in chat ("ok"), the decision proposal [live index for backlogs and dashboard](../decisions/live-index.md) is written (no implementation, no rule change): 228 PRs merged in the nine repositories that day, 90 touched only records or views, 40 of them mechanical bookkeeping; the owner question is at its end and the answer goes there and here ([PR #110](https://github.com/voidbrain/coordinator/pull/110)). 2026-11-26: owner decision in chat, "y" (earlier "pre flight check, ok", real data): new feature records nerv:F-145 (skills panel shows real skills), nerv:F-146 (pre-flight check skill) and fpvbuddy:F-024 (`fpv_preflight` MCP tool) are owner-approved feature records, not rule changes, so the freeze does not block them; docs/DOMAINS.md "Distributed contracts" lists the `fpv_preflight` contract. 2026-11-26: owner decision on cross-repo item T1, emphatic: the coordinator's own records are named `coordinator:ID` (not `solution:ID`): "NO! it's Coordinator". The review's proposal to keep `solution:` is rejected; the coordinator's emoji is 🚦 everywhere (the review also found 🛰️). project-harness 10.24.3 (B-130) made the id configurable (`id` in `.solution.json`); this repository sets it and renames its live references (archives, audits and dated reviews keep the old text as history); the other repositories' references are renamed in their own PRs. 2026-11-26: F-020-T02 closed on #105's green CI (79d2170) in [#106](https://github.com/voidbrain/coordinator/pull/106). 2026-11-26: F-020-T02 implemented: [cross-repo](../reviews/2026-11-coherence/cross-repo.md), 12 rules that differ without a marker, 9 topics with one proposed owner each, 6 terms used two ways; of the 103 T01 findings, 35 are resolved by the 10.24.1 reconciles, 6 are in flight in the 10.24.2 reconcile PRs and 56 are open. Two owner rules held only in agent memory are named here for F-020-T05: run agent-behaviour checks only for real rule changes, not wording fixes; reconcile a harness release only once the template backlog is empty. No component was edited. 2026-11-26: hidden-code sweep at the owner's question about FPVBuddy's assistant ([review](../reviews/2026-11-26-hidden-code.md), PR #102): proposal P-HC1, an ownership inventory (`tools/code-owners.mjs` in the full audit's documentation area and at adoption), is input for F-020-T04; the sweep found no other hidden capability. 2026-11-26: owner instructions in chat, so the freeze does not block them (feature records, not rule changes): "yes to both" (a timed switch in Grover, grover:F-028; adding places to Hobo trips by chat, hobo:F-018), fpvbuddy:F-023 "A" with "vision capabilities ideally on nerv too" (nerv:F-142), the image-attach idea (nerv:F-143, bricks:F-013) and "start with Openverse, stay free"; the docs/DOMAINS.md "Distributed contracts" row "Item image attach" links them. 2026-11-26: owner instruction in chat, relayed by the coordinator: "nerv and all modules will need to work with Italian"; the one-line addition to the docs/DOMAINS.md Shared assets Gauntlet row ("Project packs include Italian phrasings; the owner uses NERV and all modules in Italian (owner 2026-11-26)") is an owner instruction, so the freeze does not block it; the freeze otherwise stands. 2026-11-26: F-020-T01 closed on #95's green CI (a0c2507) in [#96](https://github.com/voidbrain/coordinator/pull/96). 2026-11-26: F-020-T01 implemented: [docs/reviews/2026-11-coherence/](../reviews/2026-11-coherence/README.md), one page per repository read at its `origin/main`, 103 findings (10 High), and the freeze lines proposed for F-020-T05. No component was edited. T01 closes on [#95](https://github.com/voidbrain/coordinator/pull/95)'s green CI. 2026-11-26: PRs #88, #89, #90, #91 and #92 merged on green CI; F-020-T01 is now ready; project-harness:F-102 closed and archived in voidbrain/project-harness#308 (v10.24.0), so it leaves Components. 2026-11-26: owner override of the freeze, in chat: "NERV practices inventory accept all" accepts all 22 proposals of the [NERV practices transfer report](../reviews/2026-11-26-nerv-practices-transfer.md), so the records, steps and tools those proposals create in this repository and in the others go ahead during the freeze; the freeze otherwise stands. Records created: coordinator F-018-T04, F-018-T05, F-021, F-022, F-023. F-020-T01 reads them as input, and any new rule section or procedure they add (F-022-T01 adds none) is collected by F-020. 2026-11-26: opened on the owner's approval in chat ("ok"). Planning only. Start: F-020-T01 starts once the work in flight on 2026-11-26 has landed (PR #88 and the practices-transfer review); until then it is not Ready by the agent's choice, not by a dependency. Freeze: from the owner's approval of 2026-11-26 until F-020-T06 no new procedure file, no new rule section and no new `docs/agents/*.md` page is added in this repository, and the coordinator proposes none to another repository; a fix to an existing rule, a record and a proposal that F-020 collects are allowed, and a procedure a record cannot wait for goes to the owner as a question first. The freeze is stated here only: AGENTS.md is a maintenance-review input, so a project line there needs a maintenance review recorded in the same PR and would collide with PR #88's review; once #88 has landed, a one-line project line under "Work tracking" (`<!-- project -->`, removed by F-020-T06) may be added with its own review, if the owner wants the freeze loaded in every session. The other repositories get a freeze line only if the owner accepts it in F-020-T05 (T01 proposes it), made in their own sessions. docs/solution-order.md is not edited here: a position is the owner's to set. Rules this follows: [rule review](../agents/rule-review.md) (friction, behaviour checks with before and after and a held-out set, "Periodic rule consolidation": every requirement kept, safeguards never removed for age or rarity, no unattended rewrite of governing rules). The coordinator edits no component and no harness file: every change is a proposal to the owning repository, or to project-harness first when generic. Next: F-020-T04.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#126](https://github.com/voidbrain/coordinator/pull/126) (project-harness:B-127 leaves Components); [#121](https://github.com/voidbrain/coordinator/pull/121) (nerv:F-125 leaves Components; F-020-T03 closed); [#117](https://github.com/voidbrain/coordinator/pull/117) (F-020-T03 friction measurement); [#110](https://github.com/voidbrain/coordinator/pull/110) (live index decision proposal); [#105](https://github.com/voidbrain/coordinator/pull/105) (F-020-T02 cross-repository pass); [#102](https://github.com/voidbrain/coordinator/pull/102) (hidden-code sweep, proposal P-HC1); [#101](https://github.com/voidbrain/coordinator/pull/101) (item image attach row, owner instructions 2026-11-26); [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [#89](https://github.com/voidbrain/coordinator/pull/89) (plan); [#91](https://github.com/voidbrain/coordinator/pull/91) (order position, owner instruction 2026-11-26); owner approval 2026-11-26 (chat "ok"); [#94](https://github.com/voidbrain/coordinator/pull/94); [#95](https://github.com/voidbrain/coordinator/pull/95) (F-020-T01 coherence read); [#108](https://github.com/voidbrain/coordinator/pull/108); [#109](https://github.com/voidbrain/coordinator/pull/109); [#113](https://github.com/voidbrain/coordinator/pull/113); [#118](https://github.com/voidbrain/coordinator/pull/118) |
| Components | project-harness:F-096, project-harness:F-104, project-harness:F-105, project-harness:F-111, project-harness:F-112, nerv:F-132, nerv:B-174 |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

## Closed 2026-12-03

### F-030

**Live index reads local git clones (git fetch) instead of GitHub's REST API**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-03: 2026-12-03: #172 and #173 merged on green CI; the restarted live index polls from local clones (index.log: rebuilt … from local clones) and answers on 127.0.0.1:7380.

| | |
|---|---|
| **Issue** | Owner 2026-12-02 in chat ("ok"), after the GitHub API rate limit (5,000 calls per hour shared by the owner's account) ran out three times in one day and the live index took 61 minutes for one full poll (B-009): the index reads records through the REST API. git fetch is not counted against the API rate limit, is faster for many files and works offline. |
| **Reproduce** | src/poller.mjs fetches record paths through https://api.github.com; each poll costs API calls per repository and path. |
| **Check** | The live index keeps a local bare clone (or mirror) per repository in its data folder, updates it with git fetch on each poll, and builds from those clones; the REST API is used only for what git cannot give (PR and check state, for work_stats); a measured poll time and API call count before and after are recorded; the snapshot time reflects the newest per-repository update. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-03: 2026-12-03: #172 and #173 merged on green CI; the restarted live index polls from local clones (index.log: rebuilt … from local clones) and answers on 127.0.0.1:7380. 2026-12-03: T01 to T03 built (#172, #173); measured before about 2,700 API calls and 22 min 49 s per full poll, after 284 calls and 235 s for a first poll with empty clones, 18 calls and 31 s for a steady poll. Next F-030-T04 (owner): `git -C ~/Projects/NERV/coordinator pull --ff-only && launchctl kickstart -k gui/$(id -u)/io.voidbrain.coordinator-index`, then `tail -f ~/.coordinator-index/logs/index.log`: expect the start line, then within about 5 minutes `rebuilt coordinator, nerv, … from local clones` and no HTTP 403 lines.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#170](https://github.com/voidbrain/coordinator/pull/170); T01+T02: [#172](https://github.com/voidbrain/coordinator/pull/172); T03: [#173](https://github.com/voidbrain/coordinator/pull/173) |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### F-029

**Live index: open record statuses and merged PRs per day and week (work_stats)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-03: 2026-12-03: work_stats live (#169), history complete after backfill-merged (#171, 0 to add).

| | |
|---|---|
| **Issue** | Hand-off from nerv:F-149 (2026-12-02): NERV's live index card charts records per status, open steps per repository and PR throughput. The live index served no merged-PR counts, and work_graph gives a status only for step-less records. |
| **Reproduce** | Ask the live index MCP tools for merged PRs per day: no tool answers; work_graph lists no status for a record that has steps. |
| **Check** | A compact read tool `work_stats` (filters `repo`, `days`) answers every open record's status, open steps per status and merged PRs per day and week per repository, from merged PRs the poller already fetches (no extra GitHub request) (F-029-T01); the owner pulls the primary checkout, restarts the live index and sees the tool answer (F-029-T02); a one-time backfill fills the merged-PR history of the last 92 days from GitHub (F-029-T03, owner approval 2026-12-02). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-03: 2026-12-03: work_stats live (#169), history complete after backfill-merged (#171, 0 to add). 2026-12-02: F-029-T03 backfill in #171; the owner runs it once with the live index stopped as part of F-029-T02. F-029-T01 in #169; next F-029-T02 (owner pulls the primary checkout and restarts the live index). Opened from the nerv:F-149 hand-off.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#169](https://github.com/voidbrain/coordinator/pull/169), [#171](https://github.com/voidbrain/coordinator/pull/171) |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### B-004

**An hourly refresh would open a PR every hour: the coordinator's own revision row was not ignored**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): every step closed on merged green CI and the running live index.

| | |
|---|---|
| **Issue** | Owner decision 2026-11-25: refresh the solution views hourly instead of daily (F-005's daily schedule of 2026-11-24). The workflow's "did anything change" check ignored the snapshot and the coordinator's rows by the label `solution`; since the 10.21.2 reconcile (F-011) the source row reads `coordinator`, so each merged refresh PR moved that row and made the next run open another PR: hourly, a PR every hour. |
| **Reproduce** | `git diff -I '^Snapshot' -I '^\| solution \|' -I '^\| \[solution:' -I '^\| 🧭' -I '^\| [0-9]+ \| 🧭' --stat 615c443^ 615c443` (refresh PR #41) still shows one changed line, the `\| coordinator \|` source row. |
| **Check** | `test/views-changed.test.mjs` passes; the workflow runs `tools/views-changed.mjs` on cron `17 * * * *`; `gh pr list -R voidbrain/coordinator --state all --search 'refresh solution views'` shows no refresh PR whose only change is the snapshot and the coordinator's revision. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): every step closed on merged green CI and the running live index. 2026-11-26 (full audit): the closing condition, a day of scheduled runs, is not met: the hourly schedule ran once in about 15 slots; investigated in [B-006](../work/records/B-006.md). 2026-11-25: the check moved into `tools/views-changed.mjs` with a failing test first; it also ignores every link pinned to this repository's commits. With the new patterns the PR #41 diff is empty. Same PR, owner decision 2026-11-25: the coordinator's emoji is 🚦 (was 🧭) in `.solution.json`, README, the style guide and the dashboard; the check reads it from the manifest.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#43](https://github.com/voidbrain/coordinator/pull/43) |
| Opened | 2026-11-25 |
| Verification | Pending |
| Reviewed | 2026-11-25 |

</details>

---

### F-031

**Live index serves any repository's record and step documents through one compact MCP read tool**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): every step closed on merged green CI and the running live index.

| | |
|---|---|
| **Issue** | 𖣂 nerv:F-164 hand-off (2026-12-03): NERV's task panel reads a record's Markdown and a step's JSON only from repositories in its own `codingRepos` config and shows "not available here" for the others. The live index already holds a clone of every repository (F-030) but its tools answer only parsed fields. |
| **Reproduce** | `record_lookup` on `nerv:F-164` answers title, status and source link, not the record's text; no tool answers a step's JSON. |
| **Check** | A read tool `record_document` takes one `repo:ID` and answers the record's Markdown (its own file, or its section of a ledger or archive) or the step's JSON, read from the index's local clone at the cached commit, with the file, commit and link; small (one document per call, capped well under NERV's 32 KB limit, `truncated` when cut); errors for an unknown or unreadable repository; existing tool answers unchanged; tests on local fixture repositories, no network. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): every step closed on merged green CI and the running live index. 2026-12-03: F-031-T01 implemented: MCP read tool `record_document {ref}` answers the record's Markdown (own file or its ledger/archive section) or the step's JSON from the index's local clone at the cached commit, capped at 24,000 characters (`truncated`), with file, commit and link; contract row in docs/SOLUTION.md. Live after the owner pulls the primary checkout and restarts the live index. Opened the same day from the nerv:F-164 hand-off.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | T01: [#175](https://github.com/voidbrain/coordinator/pull/175) |
| Opened | 2026-12-03 |
| Verification | Pending |
| Reviewed | 2026-12-03 |

</details>

---

### B-009

**The live index stops updating silently: one unbounded rebuild blocks the whole poll chain**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): #160 merged on green CI; the service runs main and has polled since the 2026-12-02 kickstart.

| | |
|---|---|
| **Issue** | Owner report 2026-12-02 (qwen-queue item 0a). The live index stopped updating: index.log's last rebuild is 2026-12-02T02:08:37Z while nerv PRs merged later (#908 at 06:21Z); the process stayed alive. `serve` reschedules the next poll only after `poll()` settles (src/cli.mjs), and `poll()` awaits `rebuildOne` with no timeout (src/poller.mjs). A rebuild makes sequential GitHub fetches for every PR its backlog references, each with a 60 s abort, and per-PR failures become problem rows, not log lines; on a degraded network one poll blocks for an hour or more, logging nothing, and no further poll runs. Evidence: the 06:38:19Z kickstart's first full poll ended 07:39:38Z (61 min; healthy full rebuilds took 18–22 min: 11-27 12:29→12:51, 11-28 10:13→10:31) on about 21 s of CPU; the killed process left an orphan `index.sqlite.79915aeb-….next` (mtime 06:36:35Z). A throw in the failure log itself also skips the `.catch(…).then(setTimeout)` reschedule. |
| **Reproduce** | `node --test test/poller.test.mjs test/serve-loop.test.mjs`: without the fix the two B-009 tests fail — an injected `rebuildOne` that never resolves leaves `poll()` pending forever, and a `cli serve` child whose tarball fetch hangs logs nothing after its start line and never runs a second poll. Live pickup after the merge: [install steps](../live-index-install.md#update-stop-remove). |
| **Check** | Both B-009 tests pass unedited; `npm run check:fast` green; a hung rebuild is logged (`<repo>: rebuild timed out after … ms`), its ETags are kept and the next poll retries it. The live service picks the fix up only through the owner's update/kickstart ([install steps](../live-index-install.md#update-stop-remove)); on this machine the served checkout is `~/Projects/NERV/coordinator`, not the doc's `~/Projects/coordinator`. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): #160 merged on green CI; the service runs main and has polled since the 2026-12-02 kickstart. 2026-12-02: B-009-T02 added and implemented in the same PR: the snapshot label now explains that it is the oldest repository read and that partial polls refresh only changed repositories (the queue's snapshot symptom was definitional, not a stopped poller). 2026-12-02: implemented on `fix/b-poller-hang` (worktree only, no PR per owner instruction): the poller bounds one repository's rebuild (`rebuildMs`, default 15 min, injectable), logs `<repo>: rebuild timed out after … ms` and keeps the old ETags for the next poll; `serve` reschedules in `finally` even when a poll or its failure log throws. Both failing-first tests pass unedited; `npm test` 86/86 and `npm run check:fast` green (no build script in this project). The live service picks the fix up only via the owner's update/kickstart — not done here; until then the live index keeps the old behaviour. 2026-12-02: opened from the owner's report (qwen-queue item 0a); B-007/B-008 are taken per the owner's queue, so this record takes the next free id (B-008 was not found in this checkout). Failing tests committed before the fix (93d767e): `test/poller.test.mjs` "a rebuild that never resolves is timed out and logged; the next poll still runs and recovers" and `test/serve-loop.test.mjs` "serve keeps polling after a rebuild that never settles: a timeout is logged and the next poll rebuilds". Next: the owner's live update, then closure on a resumed rebuild line.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — (no PR per owner instruction: branch `fix/b-poller-hang`, worktree only). Test: test/poller.test.mjs "a rebuild that never resolves is timed out and logged…"; test/serve-loop.test.mjs "serve keeps polling after a rebuild that never settles…" |
| Opened | 2026-12-02 |
| Verification | Unit/integration 2026-12-02: pass (`npm test` 86/86, both B-009 tests unedited; `check:fast`). Human Pending: the live index after the owner's update/kickstart. |
| Reviewed | 2026-12-02 |

</details>

---

### F-026

**Work graph: critical path and slack from the live index**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🔴 Large |

💻 **→ Human action required: No**<br />Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): all six steps closed on merged green CI.

| | |
|---|---|
| **Issue** | Owner request 2026-11-27 (chat, "ok" to record it across three repositories): one view of the solution's work as a dependency graph, the critical path highlighted and each step's slack shown, laid out in swimlanes by who acts, with two looks (plain, and an Eva "skill tree" skin where finishing a step "unlocks" what depends on it). Explicitly not a Gantt (no calendar dates: work starts when an agent slot frees or the owner has time) and not PERT (no three-point estimates: one estimate per step, plus the recorded actual time). No equivalent record existed in the three repositories (searched `critical path`, `dependency graph`, `swimlane`, `skill tree` in docs on origin/main). Three records: 🚦 coordinator:F-026 (the computation and its read contract), 🧱 bricks:F-017 (the graph component), 𖣂 nerv:F-160 (the view on the "Work across projects" card, nerv:F-147, and the skin). This record is the computation: the critical path and the slack from the live index (depends_on, step estimates, recorded actuals), exposed through the read MCP tools additively and on the index screen. Depends on F-024 (done through T09) and, for the drag rule, F-025. Related: [F-024](../work/records/F-026.md#f-024), [F-025](../work/records/F-026.md#f-025), bricks:F-017, nerv:F-160. |
| **Reproduce** | The live index holds every step's dependsOn, estimate and actual hours, and its screen lists open work by repository, but nothing computes a critical path or slack, and no tool returns the dependencies as a graph. |
| **Check** | A pure function computes nodes, edges, the critical path and slack from the index's rows, with tests for each edge case (F-026-T02); a `work_graph` read tool returns it additively (T03); the screen lists it as text (T04); the reorder path refuses a move across a dependency (T05); the definitions are fixed first (T01). No dates, no PERT. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-03: 2026-12-03 full audit (docs/audits/2026-12-03-coordinator-full.md, finding 3): all six steps closed on merged green CI. 2026-12-02: F-026-T01 to T05 closed on green CI of [#152](https://github.com/voidbrain/coordinator/pull/152) and [#155](https://github.com/voidbrain/coordinator/pull/155) (backlog reconcile). Next: F-026-T06. 2026-12-01: F-026-T05 implemented: the reorder job (`tools/reorder.mjs propose --deps-file`, `src/reorder.mjs`) refuses a proposal that flips the relative order of a dependent and its prerequisite, with the message "X depends on Y" the card can show; the edges are the work graph's `dependsOn`, supplied by the card (assumption, cheap to change: the job does not read the index cache itself, so it stays runnable offline and in CI). The existing rejections (unknown, duplicate, dropped, malformed, stale base) are unchanged and fire first; without edges the F-025-T03 behaviour stands. Tests committed failing first; the task's pre-decision clause about the tool opening the PR was replaced with decision b's wording (NERV opens it), stated in the task. The guard rails in [solution-order-reorder.md](../work/decisions/solution-order-reorder.md) list the new rejection. Next: F-025-T04 / nerv:F-150, the owner's try of the whole path. 2026-12-01: reconciled harness to v10.27.0 (`steps.areas` support) and implemented F-026-T01 (`docs/decisions/work-graph.md`), F-026-T02 (`src/work-graph.mjs`, critical path, slack, lanes from `runner`, `areas`, `mustFollow`/`mustPrecede`, gaps, problems, Workshop filters & goal time-to-reach), F-026-T03 (additive `work_graph` MCP read tool in `src/read-tools.mjs`, `docs/SOLUTION.md`, `docs/DOMAINS.md`), and F-026-T04 (text-only "Critical path" section on live screen `src/screen.mjs`). Measured on all nine local checkouts (2026-12-01): 841 nodes (705 open, 136 done prerequisites), 784 edges (58 cross-repo), 23.5 h critical path (8 steps across bricks/grover/coordinator), 0 problems, 22 records without steps, ~762 KB unfiltered JSON (`structuredContent` required). F-026-T05 (reorder refusal across dependency) stays `planned` waiting on `F-025-T03` (owner write-path decision `F-025-T02`). 2026-11-27 owner additions (chat), to plan as steps after the Claude weekly budget reset: query features over the work graph for NERV's "Workshop" page (nerv:F-160): filter by repository; dependencies and blockers in both directions; "time to reach it" for a chosen goal (open prerequisite steps, summed remaining hours split agent/owner, critical path); flagged gaps (records without steps, steps without estimates, dangling prerequisites, broken chains to a goal); grouping by runner and by step capabilities; grouping by project goal (each repository's roadmap goals or milestones; only nerv has a full ROADMAP.md today, so goals for the other repositories and the link from each record to its goal need defining first; large goals may need splitting into smaller ones), grouping by project area, several per step, via a new optional `areas` list field in the harness task format (like `runner`, project-harness first) ([PR #138](https://github.com/voidbrain/coordinator/pull/138)). 2026-11-27: opened from the owner's request, planning only: no code changed. Starts with F-026-T01 (agent, no prerequisite); T02 to T04 follow it; T05 waits on F-025-T03. nerv:F-160 and bricks:F-017 read the contract this record builds. Not added to the solution order: the owner places it. Open question for the owner, recorded in F-026-T01: which source names night runs and Codex as lanes (no step field says who runs a step today).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#134](https://github.com/voidbrain/coordinator/pull/134); T01–T04 + harness 10.27.0: [#152](https://github.com/voidbrain/coordinator/pull/152); T05: [#155](https://github.com/voidbrain/coordinator/pull/155) |
| Opened | 2026-11-27 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

## Closed 2026-12-04

### B-010

**The live screen answers any Host: a rebinding page could read it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-04: Implemented in coordinator PR on 2026-12-03 (test/host-check.test.mjs committed failing first, CI green); live check 2026-12-04 on the running index: GET / with Host evil.example answers 421, with the loopback Host 200.

| | |
|---|---|
| **Issue** | Full audit 2026-12-03, finding 2. `src/mcp.mjs` serves the live screen at `GET /` without checking `Host` or `Origin`; only `/mcp` checks `Origin`. The service listens on 127.0.0.1 only, but a page the owner opens could rebind its own name to 127.0.0.1 and read the screen same-origin (a GET sends no `Origin`), which lists record titles of private repositories. |
| **Reproduce** | With the service running: `curl -s -H "Host: evil.example" http://127.0.0.1:7380/` answers the screen HTML. |
| **Check** | B-010-T01: a non-loopback `Host` is refused on `/` and `/mcp`; tests fail first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-04: Implemented in coordinator PR on 2026-12-03 (test/host-check.test.mjs committed failing first, CI green); live check 2026-12-04 on the running index: GET / with Host evil.example answers 421, with the loopback Host 200. 2026-12-03: opened by the full audit in [#179](https://github.com/voidbrain/coordinator/pull/179) ([report](../audits/2026-12-03-coordinator-full.md), finding 2). Next: B-010-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-12-03 |
| Verification | Agent, 2026-12-04: curl -H 'Host: evil.example' http://127.0.0.1:7380/ → 421; curl http://127.0.0.1:7380/ → 200 |
| Reviewed | 2026-12-03 |

</details>

---

## Closed 2026-12-05

### F-019

**Turn on the dormant procedure settings: reviews, work usage, behaviour runner**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-05: F-019-T03 closed: the first token and skills reviews are docs/reviews/token/2026-12-02.md and docs/reviews/skills/2026-12-02.md (merged in #167); check:freshness reports neither missing. Every step closed.

| | |
|---|---|
| **Issue** | The 2026-11-26 dormant-checks sweep (`docs/audits/2026-11-26-dormant-checks.md`, rows S1, S2, S3, S5) found no periodic reviews (`reviews` unset), work-usage measurement off and no `behaviour.runner` here; this repository measures no coverage. |
| **Reproduce** | `.harness.json` on `main` `2f93786`: no `reviews`, `workUsage.enabled: false`, `behaviour` `{times: 3}`, no `coverage`. |
| **Check** | `.harness.json` sets `reviews` (token, architecture, skills at 30 days), `workUsage.enabled: true` and `behaviour.runner`; the first architecture review with its outside-landscape comparison and the owner's seven leads of 2026-11-26 is `docs/reviews/architecture/2026-11-26.md`. Coverage stays unmeasured (decision below). First token and skills reviews: F-019-T03. |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-05: F-019-T03 closed: the first token and skills reviews are docs/reviews/token/2026-12-02.md and docs/reviews/skills/2026-12-02.md (merged in #167); check:freshness reports neither missing. Every step closed. 2026-11-26: F-019-T01 and F-019-T02 closed on PR #88's green CI (merged `8c11444`, check job passed). Next: F-019-T03. 2026-11-26: owner decisions in chat: "Accept all fixes", "coverage enforcement all", "work-usage all", and "ok" to the behaviour runner (Claude Code, `claude -p`). F-019-T01 (settings) and F-019-T02 (first architecture review, owner leads included) implemented. Coverage decision: not applicable for now. The four tools this repository writes (`tools/refresh-branch.mjs`, `refresh-guard.mjs`, `views-changed.mjs`, `with-gh-token.mjs`) share `tools/` with 33 copied harness tools, and `lcov-summary` counts every untested file of a folder at zero, so the table would report the template's tools as untested here; reconsider when the own tools move to their own folder. No behaviour campaign was run (each run costs agent time; on demand). `work:pr` is not a script here yet (sweep T7): PR numbers are written by hand.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#88](https://github.com/voidbrain/coordinator/pull/88); [#94](https://github.com/voidbrain/coordinator/pull/94); [#167](https://github.com/voidbrain/coordinator/pull/167) (reviews); [#245](https://github.com/voidbrain/coordinator/pull/245) (close) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-021

**Solution-wide inventories of durable data and of credentials**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-05: #256 merged with green CI: check 7 of the cross-project audit reads BACKUPS and CREDENTIALS; F-021-T01 (#159) and F-021-T02 (#247) delivered both tables; check:fast green.

| | |
|---|---|
| **Issue** | Durable data lives in several components with different backup states (nerv F-062: snapshots, off-host copies, owner drill pending; grover F-010: backup command, no schedule, SD card; fpvbuddy data until it moves; the hobo server), and credentials are spread over components (Telegram, APNs, Gmail OAuth, GitHub token, `OPENBANDO_AI_KEY`, hobo routing keys, bricks npm trusted publishing). No page lists them, so the owner cannot see which data has no restore drill or which credential has no revocation path. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class C items C4 and C5; situation-gap rows X3 and X4; missing practice M8. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 15). |
| **Reproduce** | Read [SOLUTION](https://github.com/voidbrain/coordinator/blob/main/docs/SOLUTION.md): no table of durable data, backup schedule, off-host copy or restore drill, and no list of credentials. |
| **Check** | SOLUTION has a table of durable data (holder, what, backup schedule, off-host copy, last restore drill with a link or "never") (F-021-T01) and a table of credentials (name, holder component, place, rotation date, how to revoke; never a value) (F-021-T02); each row cites the record that owns the fix; unknown cells say unknown; the tables are linked from DOMAINS and the cross-project audit page reads them. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: #256 merged with green CI: check 7 of the cross-project audit reads BACKUPS and CREDENTIALS; F-021-T01 (#159) and F-021-T02 (#247) delivered both tables; check:fast green. 2026-12-05: `F-021-T03` closed: the [cross-project audit](../agents/cross-project-audit.md) gains check 7, which reads BACKUPS and CREDENTIALS and reports each store never drilled and each credential with an unknown rotation as a finding for its holder. Every part of the Check is met. 2026-12-05: `F-021-T02` closed in [#247](https://github.com/voidbrain/coordinator/pull/247): [docs/CREDENTIALS.md](../CREDENTIALS.md) lists eleven credentials (holder, place by name, last rotation or unknown, how to revoke, owning record), linked from SOLUTION and DOMAINS; a scan for token-like strings found none. The Check's last clause, the cross-project audit reading both tables, had no step: added as `F-021-T03`. 2026-12-02: `F-021-T01` completed — added [docs/BACKUPS.md](../BACKUPS.md) (linked from `docs/SOLUTION.md` and `docs/DOMAINS.md`) covering every durable store (`𖣂 nerv` SQLite, `🪴 Grover` hub SQLite on Calvary, `🚁 FPVBuddy` data, `🗺️ hobo` server SQLite + images, `🏚️ openbando` client export, Git) and rebuildable caches (coordinator live index, Hobo leg cache, Gauntlet run caches), plus recorded the missing Hobo backup as `🗺️ hobo:F-019`. Remaining: `F-021-T02` (table of credentials).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#159](https://github.com/voidbrain/coordinator/pull/159) (F-021-T01 backups inventory); [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#247](https://github.com/voidbrain/coordinator/pull/247); [#256](https://github.com/voidbrain/coordinator/pull/256) |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### B-013

**A refresh PR waits forever once main moves: auto-merge needs it up to date and nothing updates it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-05: Superseded: F-033-T06 deleted the Refresh solution views workflow (owner 2026-12-05, "fine, if will be not needed"); B-013-T01 not built.

| | |
|---|---|
| **Issue** | Found 2026-12-05 by the agent after the owner asked "why coordinator has pr#219 6h ago?": the scheduled refresh PR #219 (opened 01:51 UTC, checks green, auto-merge on) was 38 commits behind main. Branch protection requires an up-to-date branch, so GitHub's auto-merge never fires, and the workflow, which runs only a few times a day although scheduled hourly, does not update the branch. |
| **Reproduce** | Let the refresh workflow open its PR, then merge any other PR to main: the refresh PR stays open, green, with auto-merge on, until someone updates its branch (`node tools/merge-when-green.mjs 219` did). |
| **Check** | A refresh PR behind main is brought up to date and merges on green without a person or an agent; or, if the dashboard file retires first (F-033-T06), the workflow and this record close with it. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-05: Superseded: F-033-T06 deleted the Refresh solution views workflow (owner 2026-12-05, "fine, if will be not needed"); B-013-T01 not built. 2026-12-05: recorded, unranked; #219 landed by hand with the lander. Owner 2026-12-05: not built; F-033-T06 deletes the refresh workflow and closes this record as superseded.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#232](https://github.com/voidbrain/coordinator/pull/232); [#254](https://github.com/voidbrain/coordinator/pull/254) |
| Opened | 2026-12-05 |
| Verification | Pending |
| Reviewed | 2026-12-05 |

</details>

---

<a id="archive-week-2026-12-07"></a>
## Closed 2026-12-08

### B-017

**The live index reads no project-harness step**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-08: #287 merged (harness 12.2.1, test/harness-step-fields.test.mjs); after the index service update on 2026-12-08 the live index holds 297 project-harness steps and work_graph reports no problems (the five unknown-reference rows are gone).

| | |
|---|---|
| **Issue** | 2026-12-07 cross-project audit (proposal C1): the copied reader (harness 11.0.0 `work-items.mjs`) refuses `F-127-T04.json` for the `category` field harness 12.1.0 added, and the whole repository then indexes with no steps (problem row "Invalid task identity/status"). The dashboard shows no harness work and three gap findings were false. |
| **Reproduce** | On a copy of the index cache: `SELECT count(*) FROM steps WHERE repo='project-harness'` is 0 while harness main has 295 step files. |
| **Check** | B-017-T01: after adopting harness 12.2.1, `work_graph` has project-harness steps and no such problem row. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-08: #287 merged (harness 12.2.1, test/harness-step-fields.test.mjs); after the index service update on 2026-12-08 the live index holds 297 project-harness steps and work_graph reports no problems (the five unknown-reference rows are gone). 2026-12-07: opened; first step B-016-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

## Closed 2026-12-10

### B-011

**A task's PR on another repository shows as a GitHub 404 source problem**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | The NERV owner saw five Source problems in the Workshop on 2026-12-04, among them Coordinator "#974: GitHub returned HTTP 404" and "#350". `addPrStates` in `src/clones.mjs` checks every number in a task's `prs` as a PR of the task's own repository; F-035-T05 lists NERV #974 and Harness #350 as bare numbers (the repository is only in the note), so GitHub answers 404. |
| **Reproduce** | Read `solution_areas` or the runway's problems: Coordinator `#974` and `#350` answer HTTP 404; `gh pr view 974 -R voidbrain/coordinator` has no such PR, `-R voidbrain/nerv` does. |
| **Check** | B-011-T01: a test fails first; the problems list no longer names those numbers. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-04: recorded from the NERV owner's Workshop report; cause read in `src/clones.mjs`. Next: B-011-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in [#210](https://github.com/voidbrain/coordinator/pull/210); [#276](https://github.com/voidbrain/coordinator/pull/276) |
| Opened | 2026-12-04 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### B-012

**Inside an area, steps without a dragged position are ordered by ID instead of by priority**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | Owner 2026-12-05 in the 𖣂 NERV chat: "why the fuck is order alphabetical if we always talked about priority?!?" and "if task has global priority, area priority can ereditate, no?". The agreed order (nerv's docs/decisions/workshop-v2.md, "One order"): records in solution-order order, then inside a record its steps in dependency order, ties by ID. F-035-T06's `placeNodes` (`src/positions.mjs`) places, inside each area, the steps with no dragged position by ID only, and every node outside the listed areas by ID, so the solution order's record ranks (each node's `rank`) no longer reach the Workshop numbering. The owner's 2026-12-04 "Option 1" chose only where unpositioned work goes (the end of its own area), not ID over priority. |
| **Reproduce** | `work_graph` on 2026-12-05: in "Live index replaces the files" the placements run B-011-T01, F-024-T08, F-032-T04, … by ID, though F-032 ranks 1 and F-024 is unranked. |
| **Check** | B-012-T01: a test fails first; inside an area, unpositioned steps follow their rank (own, else their record's; unranked last), then dependency order, then ID; the same for nodes outside the listed areas. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-05: B-012-T01 implemented: unpositioned work follows rank, then dependencies, then ID. 2026-12-05: recorded from the owner's report; cause read in `src/positions.mjs`. Next: B-012-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#223](https://github.com/voidbrain/coordinator/pull/223) |
| Opened | 2026-12-05 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### B-014

**The live index's clones are shallow: coverage reads the tip's day and backlog freshness reads unknown**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | Found 2026-12-05 by the agent after F-033-T22 landed (#237): `syncClone` fetches `--depth=1`, so each clone in `~/.coordinator-index/clones` holds one commit. `localReader.changed` (F-033-T21 coverage) then answers the tip's day, not the day `docs/agents/coverage.json` last changed: a false `fine`. `localReader.landed` (F-033-T22 backlog freshness) cannot find the header's commit, so it reads `unknown` for every repository. On local checkouts both are right (NERV coverage 2026-12-02, the live answer 2026-12-04). |
| **Reproduce** | `git -C ~/.coordinator-index/clones/nerv.git rev-parse --is-shallow-repository` prints `true`; the `project_health` answer shows coverage `last` equal to each repository's newest commit day and backlog-freshness `unknown`. |
| **Check** | The clones hold the history these activities read (an existing shallow clone is deepened once), and a clone build answers the coverage day and backlog freshness the same as a local checkout of the same commit; test committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-05: B-014-T01 implemented in #242 (full-history fetch, a shallow clone deepened once; test failing first); verify on the live index after restart: coverage `last` and backlog freshness no longer unknown. 2026-12-05: since F-033-T25 (#240) a shallow clone dates no file: coverage and order age read unknown, no longer the tip's day; backlog freshness still unknown. 2026-12-05: recorded, unranked, outside the frozen queue batch; B-014-T01 first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Recorded in #238; fix #242 |
| Opened | 2026-12-05 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### B-015

**Search matches a word inside another word: "fixed wing" finds a step that says "fixed" and "showing"**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | 𖣂 NERV owner 2026-12-05 in chat: searching "fixed wing" (or fixed+wing) lists "Re-measure gemma4:12b on the fixed pack and record it" (gauntlet:B-006-T03). `search` tests each word with `text.includes(w)` (src/read-tools.mjs), so "wing" matches inside "showing". |
| **Reproduce** | `search` with query "fixed wing": gauntlet:B-006-T03 is a hit. |
| **Check** | B-015-T01: a word matches only at the start of a word in the text ("wing" finds "wing" and "wings", never "showing"); a quoted query matches the words next to each other; test committed failing first. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-06 B-015-T01 implemented: word starts and quoted phrases; test committed failing first. 2026-12-05: recorded from the 𖣂 NERV owner's chat. Next: B-015-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Owner report in the NERV chat 2026-12-05; [#269](https://github.com/voidbrain/coordinator/pull/269); [#270](https://github.com/voidbrain/coordinator/pull/270) |
| Opened | 2026-12-05 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### F-022

**GitHub security settings baseline for the nine repositories**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | Secret scanning and push protection are on in five of the nine repositories and missing in project-harness, coordinator, gauntlet-protocol and grover (all public, so free); Dependabot alerts are on in three and security updates in two; CodeQL runs in nerv and openbando only. A pushed token in a public repository, or a known CVE, goes unseen. Repository settings are the owner's to change. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class C item C6; missing practices M1, M2, M7; situation-gap row X2; N3. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 7). |
| **Reproduce** | `gh api repos/voidbrain/<repo> --jq .security_and_analysis` for each of the nine repositories shows the gaps listed in the report. |
| **Check** | SOLUTION states one baseline (secret scanning, push protection, Dependabot alerts and security updates, CodeQL default setup where code exists) and the cross-project audit checks it per repository (F-022-T01); the owner applies it with copy-paste commands and the audit shows no gap (F-022-T02). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-05: F-022-T02 closed: CodeQL default setup is on in the seven repositories that lacked it, done by the owner, read back as configured. 2026-12-05: `F-022-T01` closed in [#248](https://github.com/voidbrain/coordinator/pull/248): SOLUTION "Security baseline" states the five settings and how to read each; the cross-project audit's check 6 reads them; [the baseline page](../reviews/2026-11-security-baseline.md) has the 2026-12-05 reading and the owner's commands. Read with `gh api`: secret scanning, push protection, Dependabot alerts and security updates are on in all nine repositories; CodeQL runs only in nerv (workflow) and openbando (default setup). No tool was changed, so no test. Next: the owner turns on CodeQL default setup in the other seven (`F-022-T02`, 🧑). 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. Owner decision 2026-11-26 covers the baseline; the owner still applies each setting (repository settings are ask-first). The baseline check reads settings with `gh api`; an unreadable setting reads unknown, never fine. Next: F-022-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#248](https://github.com/voidbrain/coordinator/pull/248); [#253](https://github.com/voidbrain/coordinator/pull/253) |
| Opened | 2026-11-26 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### F-023

**SBOM as a CI artifact in the coordinator**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | Seven of the nine repositories attach a CycloneDX SBOM generated from the lock file to CI; the coordinator and gauntlet-protocol do not. Evidence: [NERV practices transfer report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md), class A item A8; missing practice M6. Owner decision 2026-11-26 in chat: "NERV practices inventory accept all" (all 22 proposals of the [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); this record is proposal 16). |
| **Reproduce** | Read `.github/workflows/ci.yml`: no SBOM step. |
| **Check** | CI generates a CycloneDX SBOM from `package-lock.json` and uploads it as an artifact, the same way as the Angular template step (F-023-T01). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-05: F-023-T01 implemented in [#246](https://github.com/voidbrain/coordinator/pull/246): `ci.yml` generates `sbom.cdx.json` with `npm sbom --sbom-format cyclonedx` after `npm ci` and uploads it as `dependency-sbom` (upload-artifact pinned by SHA), as the template's write-ci "SBOM" says; `package.json` gains `"version": "0.0.0"` because `npm sbom` refuses a root package with no version (EINVALIDPURLTYPE). It changes a harness file (`ci.yml`, `package.json`), so it waits for a fresh-context review before merge; then check the run shows the artifact. The template's solution `ci.yml` has no SBOM step (only `angular/` and the template's own CI do): a gap to propose to project-harness. 2026-11-26: opened from the NERV practices transfer report, accepted by the owner in chat. Planning only: no code, tool or template text changed. The template wording arrives with project-harness:F-108-T06; this step does not wait for it and reconciles to it later. Next: F-023-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [report](https://github.com/voidbrain/coordinator/blob/main/docs/reviews/2026-11-26-nerv-practices-transfer.md); owner decision 2026-11-26; [#246](https://github.com/voidbrain/coordinator/pull/246) |
| Opened | 2026-11-26 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### F-032

**Live index serves the solution order: rank per item from docs/solution-order.json**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: the final solution has only the live index, and serving the order is high priority. Today the order lives only in `docs/solution-order.md`; 𖣂 NERV reads it from a local coordinator checkout and derives its own queue ("the coordinator serves no rank yet"). |
| **Reproduce** | Ask the live index MCP tools for the solution order: no tool answers it, and work_graph nodes carry no rank. |
| **Check** | The order becomes data, `docs/solution-order.json` (owner 2026-12-03: data in JSON, prose in Markdown; F-032-T04 after project-harness:F-124); the live index reads it at the cached coordinator commit and serves each item's rank and note (a `solution_order` read tool, and `rank` on work_graph nodes), with the commit and link; an unknown reference is flagged, not dropped; the live screen lists the order; tests on fixture repositories; 𖣂 nerv:F-164-T15 reads it instead of the checkout. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-03: opened on the owner's instruction in a 𖣂 nerv session. F-032-T04 first, after project-harness:F-124. Placed first in the solution order on the same instruction. 2026-12-03: F-032-T04 implemented in [#178](https://github.com/voidbrain/coordinator/pull/178) with the harness 11.0.0 reconcile (owner exception, "1").

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#176](https://github.com/voidbrain/coordinator/pull/176) |
| Opened | 2026-12-03 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### F-035

**Areas: each project's ordered area list, and the solution order of areas**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 (in a 𖣂 NERV session): progress should follow ordered areas across every project ("first Coordinator migration, then backlog integrations in NERV, then the old dashboard migration…"), labelled PROJ:area. Only 𖣂 NERV, 🚁 FPVBuddy and 🤖 Gauntlet have a roadmap, kept by hand; six projects have none; the step `areas` field (harness 10.27.0) is used by no step; 𖣂 NERV's Workshop puts the ~290 records missing from the solution order first, sorted by repository name. Owner decisions: each project owns its own ordered list (`docs/areas.json`, which replaces its ROADMAP.md); the coordinator owns only the order across projects (`docs/solution-areas.json`); steps tag `areas` from their project's list; unranked work is placed by area order (option B); a one-time exception reconciles the six projects below 10.27.0 although the harness backlog is not empty. |
| **Reproduce** | `grep -l '"areas"' */docs/work/tasks/*.json` across the nine repositories finds no step; 𖣂 NERV's Workshop graph starts with 🧱 Bricks:B-002-T01. |
| **Check** | Every project has `docs/areas.json` and every open step names one of its areas; the coordinator reads them at the indexed commit, checks unknown or missing tags and areas absent from the order as problems, serves area, area rank and progress per node and per area, and shows areas on the live screen; 𖣂 NERV places unranked work by area order; the three roadmaps are areas and their files are gone; the owner confirms the lists. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-06: the display name is OpenBando in this record and in F-035-T01 and B-011-T01 (owner decision; [#276](https://github.com/voidbrain/coordinator/pull/276)); slugs and paths stay openbando. 2026-12-04: F-035-T04 closed on the owner's confirmation ("confirm eventually", after "areas ok" on 2026-12-03). 2026-12-04, T08 (owner "1" in a 𖣂 NERV session): tools/reorder.mjs show-areas / propose-areas rewrite docs/solution-areas.json (every area once, notes kept, base-checked), for 𖣂 NERV:F-164-T26's area drag; tests committed failing first. 2026-12-03: opened on the owner's approval ("yes yes") in a 𖣂 NERV session. Consumer steps live in their own backlogs: 𖣂 NERV places unranked work by area (𖣂 NERV:F-164); each project records its reconcile and its area list. 2026-12-04, T07: src/area-edit.mjs and tools/area-edit.mjs (rename, add, remove with --move-to, move-step; one change set per repository, read-only like tools/reorder.mjs), tests committed failing first; the NERV Orange-card wiring is 𖣂 NERV work. 2026-12-04, T06 (option B): src/positions.mjs reads docs/solution-positions.json ({now, areas}); the live index gives each work_graph node `placement` (Now pins, then area by area: positions, then unpositioned by ID; then the rest by ID; owner chose 2026-12-04 ("Option 1"): unpositioned work sorts by ID inside its area) and `pinned`; tools/reorder.mjs show-positions / propose-positions; area-edit moves positions with a renamed or removed area. Tests committed failing first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | Plan: [#183](https://github.com/voidbrain/coordinator/pull/183); T02: [#184](https://github.com/voidbrain/coordinator/pull/184); T03: [#185](https://github.com/voidbrain/coordinator/pull/185); T07: [#201](https://github.com/voidbrain/coordinator/pull/201); T06: [#202](https://github.com/voidbrain/coordinator/pull/202); T08: [#206](https://github.com/voidbrain/coordinator/pull/206) and one PR per project (𖣂 NERV#969, 🦺 Harness#347, 🪴 Grover#82, 🧱 Bricks#76, 🚁 FPVBuddy#62, 🤖 Gauntlet#155, 🗺️ Hobo#37, 🏚️ OpenBando#310); T01: 𖣂 NERV#968, 🤖 Gauntlet#154, 🧱 Bricks#75, 🪴 Grover#81, 🗺️ Hobo#36, 🏚️ OpenBando#309; [#276](https://github.com/voidbrain/coordinator/pull/276) |
| Opened | 2026-12-03 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### F-036

**Search: text across every repository's open records and steps**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084.

| | |
|---|---|
| **Issue** | 𖣂 NERV:F-169 (owner 2026-12-03 and 2026-12-04 in chat): a search box on NERV's Work across projects section that searches every repository's records and steps. Its step says to choose the smallest change: the live index already holds every repository's clone at the indexed commit (record_document reads it), so it serves the search and NERV only shows the results. |
| **Reproduce** | The live index has no tool that finds a record or step by its text; NERV can only filter by ID and title. |
| **Check** | A read-only `search` tool: text, ignoring case, over every indexed repository's open records and steps at the cached commit; hits name repo:ID, kind, title and the matching line; a short query and bad arguments are refused; tests on local fixture repositories. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. Closed 2026-12-06 (Batch #4 verify sweep): all steps closed on green main CI run 47689363084. 2026-12-06 F-036-T03 implemented: search reads docs/ideas as kind idea with the records each names; test committed failing first. 2026-12-05: F-036-T02 implemented: search by every word, with area, hours and state on each hit, kinds and fields filters, and ID lists for 𖣂 NERV:F-169-T05. 2026-12-05: F-036-T02 added (owner): every word matches on its own, punctuation ignored, hits carry area, hours and state. 2026-12-04: opened as 𖣂 NERV:F-169-T01's hand-off; F-036-T01 implemented (src/read-tools.mjs `search`, `git grep` in each clone at the cached commit; tests committed failing first). The NERV search box and its join test are 𖣂 NERV:F-169 work.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | T01: [#217](https://github.com/voidbrain/coordinator/pull/217); [#269](https://github.com/voidbrain/coordinator/pull/269); [#271](https://github.com/voidbrain/coordinator/pull/271) |
| Opened | 2026-12-04 |
| Verification | automated-ci |
| Reviewed | 2026-12-06 |

</details>

---

### F-013

**OpenBando 🏚️ in the solution, and a domain map**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: All steps closed; green CI on #301.

| | |
|---|---|
| **Issue** | Owner request 2026-11-25. voidbrain/openbando is not a solution component, so the dashboard does not show its work, and nothing says which domains the projects share (maps and geo, Blackbox telemetry, 3D, UI components, fleet and batteries), so two projects can build the same thing twice or extract a package nobody shares. |
| **Reproduce** | `.solution.json` on main before this record has no `openbando`; no page lists the projects' domains. |
| **Check** | `openbando` is in `.solution.json` with emoji 🏚️ and its backlog reads in the dashboard; [docs/DOMAINS.md](../DOMAINS.md) lists every component's modules with code links and the shared domains with who has or needs them, and states that a shared package is extracted only when two projects really share the code; the gap review reads the page (F-013-T02). |

<details>
<summary>Next action, estimates and PR history</summary>

**Next action / closure evidence:** Closed 2026-12-10: All steps closed; green CI on #301. Closed 2026-12-09 (Queue A closing sweep): F-013-T02, the first review of the repositories against docs/DOMAINS.md, merged in #301 on green CI (run 48155474254); F-013 closes with it, as its check says. 2026-11-25: openbando added with emoji 🏚️ (an abandoned house: openbando is for FPV pilots who fly abandoned places). It has the harness, version 10.8.1 with work items, so the dashboard reads its backlog and no "apply the harness" record is needed; it is behind the latest release, which the gap review's "Behind the harness" kind proposes to openbando (proposal 15 in the 2026-11-25 refresh). What the dashboard cannot read until openbando reconciles: its backlog has no totals line and no Remaining cells, so its agent and owner hours show as Unknown (21 open records, 9 without hours) and the solution total is "at least". The domain map is [docs/DOMAINS.md](../DOMAINS.md). The template's generated gap review has no domain check, so [gap review](../agents/gap-review.md) tells the reviewer to read the page by hand. Hobo 🗺️ and Bricks 🧱 are listed as planned; each gets its module table when its repository joins the solution. F-013-T02 is the first gap review against the page.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | [#46](https://github.com/voidbrain/coordinator/pull/46); owner request and approval 2026-11-25. No review: documentation only, a few lines in adapted files (`.solution.json`, AGENTS.md, docs/SOLUTION.md), no behaviour |
| Opened | 2026-11-25 |
| Verification | automated-ci |
| Reviewed | 2026-11-25 |

</details>

---

### B-025

**Local check:solution fails: the copied solution.mjs (12.8.0) cannot read the ⏳ owner cue that 12.9.0 ledgers write**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: #330 (harness reconcile 12.8.0 to 12.9.2, owner exception 2026-12-10 "update the Coordinator"): npm run check:solution passes (9 sources, 0 problems) and node tools/check-harness.mjs --strict passes on v12.9.2, on the PR head; npm test and the fast checks pass; fresh-context mechanical review, no blockers.

| | |
|---|---|
| **Issue** | Found in the scoped audit of 2026-12-10: npm run check:solution (part of check:fast) exits 1 with 'nerv:F-004: unsupported summary' and 'project-harness:B-140: unsupported summary'. 𖣂 NERV (on 🦺 Harness 12.9.1) and the template now mark a record whose owner step waits with ⏳ before the owner face (🦺 project-harness:B-156, 12.9.0); this repository's tools/solution.mjs is the v12.8.0 copy, which does not strip it. CI is not affected (its solution step runs offline and fails only on order problems); the live index reads both records. |
| **Reproduce** | npm run check:solution in a clean worktree of main 2ab847c: 2 source/link problems, exit 1; git -C <template> diff v12.8.0 v12.9.1 -- core/tools/solution.mjs shows the B-156 line |
| **Check** | B-025-T01: reconcile to 🦺 Harness 12.9.1 or newer (APPLY.md, Reconciling); npm run check:solution passes; check-harness --strict passes on the new tag |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: #330 (harness reconcile 12.8.0 to 12.9.2, owner exception 2026-12-10 "update the Coordinator"): npm run check:solution passes (9 sources, 0 problems) and node tools/check-harness.mjs --strict passes on v12.9.2, on the PR head; npm test and the fast checks pass; fresh-context mechanical review, no blockers. 2026-12-10: opened; first step B-025-T01. 2026-12-10: B-025-T01 done in [#330](https://github.com/voidbrain/coordinator/pull/330): harness reconciled to 🦺 v12.9.2, as the owner's exception ("update the Coordinator", chat 2026-12-10) to the rule that a reconcile waits until the template backlog is empty. check:solution passes (9 sources, 0 problems); check-harness --strict passes on v12.9.2. PR / evidence: [#330](https://github.com/voidbrain/coordinator/pull/330)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-024

**A stale PR and three branches with no PR are left on the remote by retired or failed jobs**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-10: Owner OK 2026-12-10 in chat ("close and delete"): PR #243 closed; branches chore/refresh-solution-views, reorder/1796254352996, reorder/1796254391571 and reorder/1796513018335 deleted on the remote (git ls-remote shows none).

| | |
|---|---|
| **Issue** | Found in the scoped audit of 2026-12-10: PR #243 'chore: refresh solution views' (opened 2026-12-05 by the refresh workflow F-033-T06 retired the same day) is still open, and its branch chore/refresh-solution-views with it; the branches reorder/1796254352996, reorder/1796254391571 (2026-12-03) and reorder/1796513018335 (2026-12-06) hold reorder commits of 𖣂 NERV's reorder job that never became PRs and are not in main. None was created by an agent session, so closing and deleting them is the owner's call (AGENTS.md, ask first). |
| **Reproduce** | gh pr list --repo voidbrain/coordinator --state open shows #243; git ls-remote --heads origin 'reorder/*' lists three branches; gh pr list --state all --head <each> is empty |
| **Check** | B-024-T01: the owner says close #243 and delete the four branches, or keep them with a reason; after it gh pr list shows no #243 and git ls-remote shows none of the four branches |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-10: Owner OK 2026-12-10 in chat ("close and delete"): PR #243 closed; branches chore/refresh-solution-views, reorder/1796254352996, reorder/1796254391571 and reorder/1796513018335 deleted on the remote (git ls-remote shows none). 2026-12-10: opened; first step B-024-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

## Closed 2026-12-11

### B-020

**A blocker in another area stays far down the order: pull it before what waits on it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Queue A batch 22 reconcile: every step verified on main CI run 48723979860 (green at b7482fa) and, where it has one, on the live index; see the steps.

| | |
|---|---|
| **Issue** | 2026-12-09, found answering the 𖣂 NERV owner ("are we sure about the tasks dispositions, opening / closing dates and blockers are correct?"): placeNodes (src/positions.mjs) orders each area by rank, then dependency depth, so a blocker comes before what waits on it only inside the same area. In the 2026-12-09 graph 46 open steps come before a blocker placed later, for example coordinator:F-033-T15 (#72) needs project-harness:F-126-T01 (#1404) and nerv:F-164-T48 needs nerv:B-210-T01 (#1293, area misc). Owner 2026-12-09: pulling blockers forward "should be the default order". |
| **Reproduce** | work_graph on the 2026-12-09 index: coordinator:F-033-T15 placement 72, its prerequisite project-harness:F-126-T01 placement 1404. |
| **Check** | B-020-T01: a failing test first; every open blocker gets a placement before every step that waits on it (it takes the earliest place of what waits on it, keeping the order inside its group); Now pins and dragged positions keep their order otherwise; no open step comes before an open blocker in the 2026-12-09 fixture. Measured with 𖣂 NERV's forecast on that graph: area ends move 0 to 3 days later than today's (which ignore those blockers), and agent work ends a day sooner (27 Feb against 28 Feb). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step verified on main CI run 48723979860 (green at b7482fa) and, where it has one, on the live index; see the steps. 2026-12-09: opened; first step B-020-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-022

**A large tool answer is sent twice, so NERV cannot read the whole-solution work graph**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Queue A batch 22 reconcile: every step verified on main CI run 48723979860 (green at b7482fa) and, where it has one, on the live index; see the steps.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by the NERV owner, right after the Coordinator fast-forward to 05a656e: NERV says 'The index could not be read: MCP server 127.0.0.1:7380 sent an answer too large to read.' src/mcp.mjs answers every tools/call with the JSON both as text and as structuredContent; the whole-solution work_graph is about 2.1 MB of JSON (1989 KB of nodes, 106 KB of the new records from F-033-T34), so the reply is about 4.3 MB, over NERV's 4 MiB reply cap (nerv:B-189). Before the fast-forward it was about 4.1 MB, at the edge. |
| **Reproduce** | On the 2026-12-10 index: tools/call work_graph with no repo; the JSON-RPC reply body is over 4 MiB, and NERV's live index card shows the error. |
| **Check** | B-022-T01: a failing test first: an answer whose JSON is over 256 KiB is sent once, in structuredContent, with a short text naming it; a smaller answer keeps its JSON text; live check: NERV's Workshop reads the index again after the fast-forward |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step verified on main CI run 48723979860 (green at b7482fa) and, where it has one, on the live index; see the steps. 2026-12-10: opened; first step B-022-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### F-038

**Each component area names its solution macro-area, served by work_graph**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Queue A batch 22 reconcile: every step verified on main CI run 48723979860 (green at b7482fa) and, where it has one, on the live index; see the steps.

| | |
|---|---|
| **Issue** | 𖣂 NERV's Summary groups areas into the five owner-approved macro-areas (UI & Bricks, Ops & Security, Domain & Hardware, Index & Planning, Agents & Models; nerv F-164-T95) by guessing from area names with keyword patterns. The solution owns that vocabulary; nerv F-184-T06 (owner "approve all", 2026-12-07) reads it from here instead. |
| **Reproduce** | See Issue. |
| **Check** | `F-038-T01`: `docs/macro-areas.json` lists the five and maps each component area (`repo:area`, a fallback per repository); work_graph nodes carry `macroArea`; a test fails on an area with no macro-area. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: every step verified on main CI run 48723979860 (green at b7482fa) and, where it has one, on the live index; see the steps. 2026-12-07: recorded. F-038-T01 next. PR / evidence: [#282](https://github.com/voidbrain/coordinator/pull/282)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### F-042

**Serve each step's open proposals to NERV**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Queue A batch 22 reconcile: F-042-T01 verified on main CI run 48723979860 (green at b7482fa) and on the live index (record_lookup serves proposals). Review: fresh-context design-reviewer (Opus) on #323, its fix in 6c921cb.

| | |
|---|---|
| **Issue** | 𖣂 NERV docs/decisions/workshop-v2.md §7 (decided): proposals live in a ```proposals block in a record or document (🦺 project-harness:F-137), then the coordinator serves the open proposals per step, then 𖣂 NERV:F-164-T11 shows them in the task panel with Accept, Decline, Postpone and Inspect more. No coordinator step reads the blocks. |
| **Reproduce** | work_graph and the read tools return no proposals for any step. |
| **Check** | The live index reads every repository's proposals blocks (and tasks' proposals field) and a read tool returns a step's proposals with their status; a malformed block is reported, not served; tests committed failing first |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: F-042-T01 verified on main CI run 48723979860 (green at b7482fa) and on the live index (record_lookup serves proposals). Review: fresh-context design-reviewer (Opus) on #323, its fix in 6c921cb. 2026-12-09: opened; first step F-042-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### B-023

**Every Coordinator PR fails CI: the full audit of 2026-12-03 went stale on 2026-12-10**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟡 Medium |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Queue A batch 22 reconcile: B-023-T01 verified, #327 on green CI, main CI run 48723979860 green at b7482fa, check:freshness reports no stale audit area. No review: documentation only (an audit report and its manifest), no behaviour.

| | |
|---|---|
| **Issue** | Found 2026-12-10 by 𖣂 NERV's Queue B on coordinator#326 (🚦 Coordinator:F-040-T03): CI's 'Scope-aware audit evidence' step exits 1 because docs/audits/2026-12-03-coordinator-full.md is stale for code, logic, tests, harness, security and delivery (documentation and backlog are fresh from docs/audits/2026-12-07-cross-project.md). No Coordinator PR can land until a full or scoped audit refreshes those areas. |
| **Reproduce** | Run the check job on any Coordinator PR (coordinator#326, run 48561362982): 'Audit review due: code, logic, tests, harness, security, delivery' and exit 1. |
| **Check** | B-023-T01: an audit of the six stale areas per docs/agents/audit.md, its report and manifest in docs/audits/, its findings recorded as records or steps; CI's audit evidence step passes and coordinator#326 can land. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Queue A batch 22 reconcile: B-023-T01 verified, #327 on green CI, main CI run 48723979860 green at b7482fa, check:freshness reports no stale audit area. No review: documentation only (an audit report and its manifest), no behaviour. 2026-12-10: B-023-T01 implemented by 𖣂 NERV's Queue C batch 1: scoped audit of the six areas ([report](../audits/2026-12-10-coordinator-scoped.md)); findings recorded as B-024 and 𖣂 nerv:B-311. Documentation and backlog come due on 2026-12-14 (2026-12-07 cross-project audit): a full audit before then keeps PRs green. 2026-12-10: opened; first step B-023-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-018

**Backlog freshness reads unknown from local midnight until UTC midnight: today is the UTC day, commit days are local**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: 2026-12-11 (#351): every step verified (Queue A batch 22 reconcile, #350; main CI run 48723979860 green at b7482fa). Review: fresh-context design review (main session, origin/main 174a810, full suite 221/221) of #305, no findings.

| | |
|---|---|
| **Issue** | 2026-12-08 00:20 CET, found reconciling harness 12.2.1 (B-017): test/clones.test.mjs B-014-T01 fails on a clean main with the machine clock in Europe/Rome and passes with TZ=UTC. src/health.mjs sets today from new Date().toISOString() (UTC) while the commit days it compares come from git in local time, so for the hour after local midnight project_health answers backlog-freshness unknown. The live service runs in CET. |
| **Reproduce** | Between 00:00 and 01:00 CET: node --test --test-name-pattern=B-014-T01 test/clones.test.mjs fails; TZ=UTC passes |
| **Check** | B-018-T01: a test with a fixed clock just after local midnight fails first; both days come from one clock; the test passes in any time zone |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: 2026-12-11 (#351): every step verified (Queue A batch 22 reconcile, #350; main CI run 48723979860 green at b7482fa). Review: fresh-context design review (main session, origin/main 174a810, full suite 221/221) of #305, no findings. 2026-12-07: opened; first step B-018-T01. 2026-12-11: fresh-context review (main session, origin/main 174a810, full suite 221/221): no findings on #305: the test fails with a UTC default today and passes under UTC, Los Angeles and Kiritimati.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### B-021

**solution_areas counts implemented steps at their full estimate, so an area's hours left and % disagree with work_graph**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: 2026-12-11 (#351): every step verified (Queue A batch 22 reconcile, #350; main CI run 48723979860 green at b7482fa). Review: fresh-context design review (main session, origin/main 174a810, full suite 221/221) of #322 and #324, no findings.

| | |
|---|---|
| **Issue** | Found 2026-12-10 answering the NERV owner ("what inside?" on the areas table): solution_areas (src/read-tools.mjs, progress) counts a step as open until it is closed and adds its agent_hours and owner_hours, its original estimate, while work_graph gives an implemented step 0 remaining hours. nerv:backlog-integration reads 69.75 h left and 5 of 55 done, though 37 of its 50 open steps are implemented and its real remaining work is 20.5 h; the solution reads 1,239 h open against work_graph's 910.5 h (291 implemented and 23 verifying steps). Every area % and forecast end built on it is too late. |
| **Reproduce** | On the 2026-12-10 09:02 index: answer(db, 'solution_areas') item nerv:backlog-integration has hoursLeft 69.75, done 5, open 50; the sum of work_graph remainingHours over the same steps is 20.5. |
| **Check** | B-021-T01: a failing test first: an area with one planned step (2 h) and one implemented step (3 h estimate) answers hoursLeft 2 (the same remaining hours as work_graph), and counts the implemented step apart (done, implemented or verifying, open), so % done and the forecast use the same rule as work_graph |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: 2026-12-11 (#351): every step verified (Queue A batch 22 reconcile, #350; main CI run 48723979860 green at b7482fa). Review: fresh-context design review (main session, origin/main 174a810, full suite 221/221) of #322 and #324, no findings. 2026-12-10: opened; first step B-021-T01. 2026-12-10: B-021-T01 implemented in #324 (Queue B batch 3): solution_areas takes work_graph's remaining hours per step (`remainingOfStep`, exported from src/work-graph.mjs) and answers `implemented` (steps implemented, waiting for verification) apart from `done` and `open`; the index has no separate verifying status (search calls implemented steps "to verify"). The failing test came first (test/areas.test.mjs). Live once the owner fast-forwards the live index. NERV still reads total as done + open: 𖣂 NERV:F-166-T34 reads `implemented`. 2026-12-11: fresh-context review (main session, origin/main 174a810, full suite 221/221): no findings on #322 and #324: the test fails with the old hours sum.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-10 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### F-037

**Reconcile with project-harness 12.1.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: 2026-12-11 (#351): every step verified (Queue A batch 22 reconcile, #350; main CI run 48723979860 green at b7482fa). Review: fresh-context design review (main session, origin/main 174a810, full suite 221/221) of #281 and #319, no findings.

| | |
|---|---|
| **Issue** | 2026-12-07: the coordinator is on harness 11.0.0. 12.0.0 (major: the solution dashboard retires, unpinned actions fail check:tooling) and 12.1.0 (step category, JSON records, batches rules) are out. F-033-T30 copied only `tools/backlog-index.mjs` from 12.1.0, for the `steps.category` column. |
| **Reproduce** | `.harness.json` reads `"version": "11.0.0"`; `npm run check:freshness` names the newer release. |
| **Check** | F-037-T01: every 12.0.0 and 12.1.0 upgrade note done (CHANGELOG), `.harness.json` at 12.1.0, all checks and tests pass. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: 2026-12-11 (#351): every step verified (Queue A batch 22 reconcile, #350; main CI run 48723979860 green at b7482fa). Review: fresh-context design review (main session, origin/main 174a810, full suite 221/221) of #281 and #319, no findings. 2026-12-11: fresh-context review (main session, origin/main 174a810, full suite 221/221): no findings on #281 and #319: check-harness --strict exits 0 at 12.9.2. 2026-12-10: F-037-T01 implemented with no change left to make: B-017 (11.0.0 to 12.2.1) and B-019-T01 (12.4.0) applied every 12.0.0 and 12.1.0 upgrade note. Checked against the v12.4.0 tag: all 72 `copied` files byte-identical; every workflow action pinned to a commit SHA; `deps:audit` in CI and `.github/dependabot.yml` present; no `solution:dashboard` script or dashboard pages; `docs/decisions/README.md` carries the `npm run new -- decision` sentence; `.harness.json` at 12.4.0. 2026-12-07: opened; first step F-037-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### B-027

**The Coordinator still commits its generated docs/BACKLOG.md; it adopts built views (Harness F-140-T01) and its health check stops needing the file**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-11: Closed 2026-12-11 (Queue B batch 12 closing sweep): coordinator#355 merged as f0b8903; CI on main passed on the first attempt; built views published on backlog-views.

| | |
|---|---|
| **Issue** | NERV owner 2026-12-11: "coordinator too, correct?" then "Reorder this way". Every project but NERV commits docs/BACKLOG.md, so parallel record PRs conflict on it (six Bricks PRs today). Harness F-140-T01 makes built views the default; the Coordinator's src/health.mjs reads each project's docs/BACKLOG.md header (last reconcile day and SHA), which a built-views project no longer commits |
| **Reproduce** | Two open Coordinator record PRs: once one merges, the other conflicts on docs/BACKLOG.md; health.mjs on a project without a committed ledger (NERV) |
| **Check** | After reconciling to the Harness release with F-140-T01: docs/BACKLOG.md out of the index, views built and published; health.mjs takes the reconcile day and SHA from .harness.json or the published views, with a test for a project without a committed ledger, committed failing first; check:solution and the live index unchanged otherwise |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-11: Closed 2026-12-11 (Queue B batch 12 closing sweep): coordinator#355 merged as f0b8903; CI on main passed on the first attempt; built views published on backlog-views. 2026-12-11: opened; first step B-027-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

## Closed 2026-12-13

### B-026

**project_health reads review folders and dates differently from check:freshness**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | Found 2026-12-11 in a fresh-context design review of F-039 (main session, origin/main 174a810): src/health.mjs reads the periodic reviews (F-039-T01) with rules that differ from check:freshness, so project_health can report a review due, missing or present when check:freshness does not. src/health.mjs:148 a review dir containing a dot (e.g. .github/reviews) fails the plain-path test and silently falls back to docs/reviews; :149 the flat <dir>/<date>-<kind>.md match is case-sensitive while check:freshness matches case-insensitively; runsOf (:107) accepts impossible dates such as 2026-02-30 (Date.parse rolls them over) and any date-prefixed file in the <kind>/ folder, while check:freshness round-trips the date and accepts only <date>.md. |
| **Reproduce** | An invented repository whose .harness.json declares reviews.x with dir .github/reviews and a run .github/reviews/x/2026-12-01.md: project_health reads docs/reviews and reports x missing, check:freshness reads the run; likewise a flat 2026-12-01-X.md, a x/2026-02-30.md or a x/2026-12-01-notes.txt give different answers. |
| **Check** | B-026-T01: a failing test first, then project_health reads the review dir, flat names and run dates by the same rules as check:freshness |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Health sweep 2026-12-13: every step closed with its PR merged on green CI and a green main run (see each step). 2026-12-11: opened from the F-039 fresh-context review (main session) in [#351](https://github.com/voidbrain/coordinator/pull/351); relates to F-039 (F-039-T01 wrote the code it corrects); first step B-026-T01. 2026-12-11 (Queue A batch 23): B-026-T01 implemented in [#352](https://github.com/voidbrain/coordinator/pull/352): the test committed failing first, then the fix; `runsOf`'s date round-trip also applies to the audits list.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-11 |
| Verification | Pending |
| Reviewed | 2026-12-11 |

</details>

---

### F-044

**Harness reconcile to v13.1.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | The Coordinator was on Harness 13.0.0; the owner asked on 2026-12-13 ("ok harness all") for 13.1.1 with every check it requires. |
| **Reproduce** | node tools/check-harness.mjs reported v13.1.1 out (two copied files behind: tools/merge-when-green.mjs, docs/agents/parallel-work.md). |
| **Check** | node tools/check-harness.mjs --strict exits 0 on v13.1.1; .harness.json version 13.1.1; CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step). 2026-12-13: opened; first step F-044-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-040

**Queues and Parked in the solution positions file**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | NERV F-185-T02 (owner adopted 2026-12-08, from nerv F-164-T12): queue membership and the Parked container are part of the order the reorder job writes (nerv docs/decisions/workshop-v2.md 5c); docs/solution-order.json has items only. |
| **Reproduce** | docs/solution-order.json: no queues, no parked section; solution_order and work_graph serve neither |
| **Check** | F-040-T01: the file takes optional queues (each a list of refs) and parked (refs); the reader validates both (a ref in two queues, or queued and parked, is refused); solution_order and work_graph nodes carry queue and parked; tests failing first |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step). 2026-12-10 (Queue B batch 4): F-040-T03 implemented: the positions reader takes optional `queues` and `parked` with F-040-T01's rules; solution_order and work_graph serve them from the positions file; the order reader drops them; a positions reorder keeps them unless it names them; tests failing first. Live once the owner fast-forwards the index. 2026-12-08: opened; first step F-040-T01. 2026-12-08: owner chose A in NERV chat: queues and parked move to docs/solution-positions.json (F-040-T03); F-040-T02 closed as superseded.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

### F-041

**Records as JSON and prose: migrate this repository's records**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | Owner 2026-12-09: the record Markdown still holds tables, icons and status lines, while NERV reads the data. 🦺 Harness 12.4.0 added work-items migrate (JSON fields plus a short Markdown file of prose) and 12.5.0 makes new records follow it (🦺 Harness:F-125); no repository has migrated yet. The Coordinator goes first because 𖣂 NERV reads records through its live index. |
| **Reproduce** | Open docs/work/records/F-018.md: a Signal/Priority/Status/Effort table, a Human action line and a details block that repeat what the steps hold. |
| **Check** | F-041-T01: harness at 12.5.0 or later; node tools/work-items.mjs migrate run; every record is <ID>.json plus prose-only <ID>.md; check:work and check:fast pass; the live index and work_graph answer the same records, owner cues and hours before and after (a before/after dump compared); 𖣂 NERV:F-190 is told the format changed. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step). 2026-12-10 (NERV Queue B batch 3): F-041-T01 reconciled to v12.7.0 and migrated the records. Ten closed records went to the archive first (migrate refuses a closed record), two closed owner steps now link the archive, and F-033's section map is a list (prose takes no table). The backlog index built from this checkout before and after the migration is the same: 62 records, 195 steps, 149 dependencies, 545 PR links, no field changed. Built views wait for 🦺 project-harness:F-140-T01: F-041-T02. 2026-12-10: F-041-T01 not started by Queue A batch 9: 🦺 Harness 12.5.0 is on its main (VERSION, CHANGELOG) but has no `v12.5.0` tag, and a reconcile takes a published tag (`check-harness` compares tags only); 12.6.0 is in project-harness#453. Reconcile to the newest tag once it exists. 2026-12-09: opened; first step F-041-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-10 |

</details>

---

### B-019

**One record that fails the record check drops every step of its repository from the index**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step).

| | |
|---|---|
| **Issue** | Found 2026-12-08 from the owner's Workshop (NERV F-187): the index holds 0 Harness steps. Its only problem row is project-harness docs/work/records 'F-125.md: prose holds a status line or details block' from tools/work-items.mjs (harness 12.3.0), which flags a details tag written inside inline code; harness main fixed that check in F-125-T04 (unreleased). Because the whole repository is dropped, every step depending on a Harness step reports an unknown reference (coordinator:F-033-T15 on project-harness:F-126-T01, coordinator:F-034-T05 on project-harness:F-123-T03). |
| **Reproduce** | Copy ~/.coordinator-index/index.sqlite; select repo, count(*) from steps group by repo: no project-harness rows; problems holds the F-125.md line |
| **Check** | B-019-T01: adopt harness 12.4.0 (its record check ignores a details tag written as inline code) so the Harness steps return; B-019-T02: a test where one record fails the check fails first; the index then keeps every other record and step of that repository and reports the failing record as the problem; work_graph reports the repository's unreadable record once, not one unknown reference per dependent |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-13: Closed 2026-12-13 (coordinator queue sweep): every step closed or verified with its PRs merged on green CI and a green main run (see each step). 2026-12-10 (NERV Queue B batch 3): B-019-T02 skipped again: 🦺 project-harness:B-151-T01 is fixed in the batch's Harness PR (coordinator #321 records this skip), which waits for its fresh-context review and a tag; adopt it on the reconcile after that tag. 2026-12-10: B-019-T02 waits on 🦺 project-harness:B-151-T01: the repository is dropped in `readSnapshot` of the copied `tools/backlog-index.mjs` (one `renderLedger` call for every record), so the fix goes to the template first and arrives here on the reconcile; the work_graph part (one problem, not one unknown reference per dependent) follows with it. 2026-12-08: opened; first step B-019-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-08 |
| Verification | Pending |
| Reviewed | 2026-12-08 |

</details>

---

<a id="archive-week-2026-12-14"></a>
## Closed 2026-12-14

### B-028

**Backlog up to date still measures the old BACKLOG.md header or the reconciliation log, so every JSON-record project reads overdue**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b.

| | |
|---|---|
| **Issue** | Owner 2026-12-12 in chat, on NERV's Summary: "is it real or still referencing to old md?": src/health.mjs backlogFreshness reads docs/BACKLOG.md's 'Current work ledger, reviewed … against <sha>' header or docs/archive/reconciliation-*.md entries, then counts every later commit outside docs/BACKLOG.md, archive and audits; with records in docs/work/*.json every PR touches docs/work, so all eleven projects read overdue (live index 2026-12-12) whatever their state |
| **Reproduce** | project_health for nerv: backlog-freshness overdue, last 2026-12-08, evidence docs/archive, though its records are closed by sweep PRs daily |
| **Check** | Test committed failing first: for a project with docs/work records, the mark counts steps implemented with every named PR merged and not closed (the sweep debt) and the oldest such merge's age, due or overdue by the harness freshness limits; docs/work changes are records, not drift; the BACKLOG.md header path stays only for projects without docs/work |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b. 2026-12-12: opened; first step B-028-T01. 2026-12-14: B-028-T01 in review ([#375](https://github.com/voidbrain/coordinator/pull/375))

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-12 |
| Verification | Pending |
| Reviewed | 2026-12-12 |

</details>

---

### B-029

**The serve-loop B-009 test fails when the machine is loaded**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b.

| | |
|---|---|
| **Issue** | Found 2026-12-13 in the solution health sweep: npm run check:fast failed once on origin/main c8f4baa while ten other repositories ran their checks in parallel: test/serve-loop.test.mjs 'serve keeps polling after a rebuild that never settles' logged 'hub: rebuild timed out' twice and then only 'rebuilt alpha from local clones', so the expected /rebuilt hub, alpha from local clones/ never appeared. Run alone it passed three times out of three. The test depends on the wall-clock timing of child processes. |
| **Reproduce** | Run npm run check:fast while the machine is busy (several npm ci or test suites at once): the serve-loop test fails on its final log match; alone it passes. |
| **Check** | B-029-T01: the test waits on the poller's own events (or a generous bounded deadline) instead of a fixed timing window, so it passes under load; a run under parallel load is the evidence. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b. 2026-12-13: opened; first step B-029-T01. PR / evidence: [#367](https://github.com/voidbrain/coordinator/pull/367)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### B-030

**The live index stops answering while it rebuilds**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b.

| | |
|---|---|
| **Issue** | Owner 2026-12-13 ~23:05: NERV's Workshop says the Coordinator cannot be reached (MCP server 127.0.0.1:7380 did not answer in time); graph, sorties and approvals calls fail. Measured on the live service (pid 86213, main 4d5d3a6): record_lookup 0.06 s, work_graph 54 s (2.3 MB), project_health no answer in 60 s; on a copy of its cache the same answers take 0.3 s, 2 s and 7.6 s. Cause: each repository's rebuild runs in the serving process and its synchronous parts hold the event loop; for nerv alone buildLocal takes 25 s (git archive of 86 MB, readSnapshot 16 s), addHealth 10 s, addStepDates 4.5 s, so a poll over 11 repositories blocks reads for minutes, past NERV's 20 s client timeout. A timed-out rebuild also kept running (seven stale .next copies in the data folder). |
| **Reproduce** | test/serve-answers.test.mjs: an invented GitHub blocks synchronously for 8 s inside a rebuild; tools/list then took 8053 ms on 95a0807 |
| **Check** | B-030-T01: each rebuild runs in a worker thread that the rebuildMs bound terminates; tools/list answers within 2 s while a rebuild blocks; B-030-T02: big read tools answer open work first, in pages |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b. 2026-12-13: B-030-T01 in review; then the owner fast-forwards and restarts the service 2026-12-14: B-030-T02 in review (#374); B-030-T04 makes the open part the default after nerv:F-214-T02 2026-12-14: B-030-T05 (measured by 𖣂 nerv#1610) builds work_graph once per index snapshot; B-030-T06 makes the cold build fast 2026-12-14: B-030-T06 in review (#381): first work_graph 1.07 s to 0.09 s; B-030-T07 removes the git spawns of project_health, gap_review and trend_stats 2026-12-14: B-030-T04 in review (#383): work_graph without part answers the open part's first page 2026-12-14: B-030-T07 in review (#384): on a copy of the live cache project_health 2.4 s to 0.24 s, gap_review 2 s to 0.22 s, trend_stats 2.5 s to 0.09 s after the first call PR / evidence: [#368](https://github.com/voidbrain/coordinator/pull/368), [#374](https://github.com/voidbrain/coordinator/pull/374), [#380](https://github.com/voidbrain/coordinator/pull/380), [#381](https://github.com/voidbrain/coordinator/pull/381), [#383](https://github.com/voidbrain/coordinator/pull/383), [#384](https://github.com/voidbrain/coordinator/pull/384)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-13 |
| Verification | Pending |
| Reviewed | 2026-12-13 |

</details>

---

### F-007

**NERV capability coverage in the Gauntlet across both repositories**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b.

| | |
|---|---|
| **Issue** | nerv:F-120 waits on domain packs requested from gauntlet-protocol the same day; gauntlet-protocol has no open record for them (gap review, kind 1). |
| **Reproduce** | nerv F-120 Issue; gauntlet-protocol backlog: no open records on 2026-11-24. |
| **Check** | The required gauntlet-protocol release and NERV's vendored version are named in docs/SOLUTION.md, and a Gauntlet run of the new NERV cases is linked. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b. Coordination only; the packs are gauntlet-protocol's work and the coverage NERV's. The gauntlet-protocol record is a gap-review proposal for the owner (F-003).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | nerv:F-120 |
| Decisions | — |
| Opened | 2026-11-24 |
| Verification | Pending |
| Reviewed | 2026-11-24 |

</details>

---

### F-033

**Retire SOLUTION-DASHBOARD.md: every section on the live index full page**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b.

| | |
|---|---|
| **Issue** | Owner 2026-12-03 in a 𖣂 nerv session: "the final solution has only the live index. yes, all the info in SOLUTION-DASHBOARD working in full page with live data. retire page and procedures". The generated dashboard trails git by hours (coordinator:B-006 refresh) and costs refresh PRs. |
| **Reproduce** | Compare SOLUTION-DASHBOARD.md with the live screen: the source table and status are live, but the owner view, agent runway, remaining effort, audits/reviews/harness and gap review exist only in the generated file. |
| **Check** | The live index full page (its own screen) shows every section of SOLUTION-DASHBOARD.md from live data; the owner confirms it; then the file, its scheduled refresh workflow, `solution:refresh`/`dashboard --write` use and this repository's copies of the dashboard procedures are removed and every link points to the live page; 🦺 project-harness:F-122 retires the template side; the decision page (decisions/live-index.md) records that the file view is retired. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b. **Section map (F-033-T01, 2026-12-03).** Every section of `docs/SOLUTION-DASHBOARD.md` against the live index today: the screen (`src/screen.mjs`, its own page) and the read tools (`src/read-tools.mjs`). - **Summary** (step T02): live index today: Partly: screen Summary (open records, agent and owner hours in open steps, problems, harness version, last audit). Missing, and the data it needs: Doable agent hours (the runway) and each project's state: step states from dependsOn across repositories. - **Solution order** (step T02): live index today: Served: screen Solution order; `solution_order` tool (F-032). Missing, and the data it needs: The ▶ marker on the next item and each item's Ready, Owner or Waiting state. - **Blocked** (step T02): live index today: Missing (`blocked_by` answers one ID; the screen lists graph problems only). Missing, and the data it needs: Per project, the first block each chain reaches: an owner step, a prerequisite here or in another repository, an unknown prerequisite. - **Nothing to do** (step T02): live index today: Missing. Missing, and the data it needs: Projects with no doable agent work and why, derived from the runway. - **Waiting for the owner** (step T02): live index today: Served: screen section; `waiting_on_me` tool (step, kind, owner hours). Missing, and the data it needs: Record-level owner time beside the steps. - **Agent runway** (step T02): live index today: Missing. Missing, and the data it needs: Agent hours that can run before a block, per project, as the harness views define them. - **Audits, reviews and harness** (step T03): live index today: Partly: Summary has the harness version and the last audit. Missing, and the data it needs: Each audit and periodic review against its interval, and the latest template release to compare with. - **Gap review** (step T04): live index today: Missing. Missing, and the data it needs: The harness gap kinds computed from the cache, as numbered proposals naming the owning repository. - **Open work by repository** (step T02): live index today: Served: screen section (record, title, status, next). Missing, and the data it needs: Each backlog's own order and the Ready, Owner or Waiting state per record. - **Remaining effort** (step T03): live index today: Partly: Summary hours in open steps. Missing, and the data it needs: The Total line across projects. - **Integration outcomes** (step T07): live index today: Missing; not covered by T02 to T04. Missing, and the data it needs: This repository's outcome records with status, human action, effort and component links. - **Component work** (step T07): live index today: Missing; not covered by T02 to T04. Missing, and the data it needs: This repository's component items with status, human action, effort and reviewed date. - **Source and link problems** (step —): live index today: Served: screen Sources and Source problems. Missing, and the data it needs: Nothing. The screen also has Areas and Critical path, which the dashboard does not. 2026-12-09: F-033-T33 waits on 🦺 project-harness:F-134-T01 (opened in project-harness#437; #304): the audit manifest has no findings list yet, which the step says the harness defines first (𖣂 NERV Queue B, batch 2). 2026-12-06: F-033-T32 implemented: project_health reviews carry `runs` (date, result, skills, openFindings; never tokens); skills read null until a review writes a `skills` list in its manifest or receipt; nerv:F-166-T12 can start (#273). 2026-12-06: the owner chose (b) for F-033-T32: NERV reads tokens from its own private usage store; the coordinator serves date, skills used and open findings per run. F-033-T32 can start (#272). 2026-12-05: F-033-T29 implemented (queue 1 batch 5): work_graph serves the steps closed in the last 7 days as done nodes, an archived one from the task file it last had; nerv:F-164-T66 can show them. 2026-12-05: F-033-T31 implemented (queue 1 batch 5): project_health serves `bricksVersion` per project and `latestBricks` (the bricks source's newest `v*` tag; clones now fetch `v*` tags); nerv:F-166-T11 can read it. 2026-12-05: F-033-T30 (category and claims per node, after project-harness:F-127-T01) and F-033-T31 (Bricks version per project in project_health) added from NERV queue 1's report. 2026-12-05: F-033-T28 implemented (work_graph nodes carry implementedOn and closedOn from git history; queue 2 batch 8); nerv:F-164-T66 and F-164-T71 can start; F-033-T29 added: a closed step nothing depends on is not yet a work_graph node, which F-164-T66's Done list needs. 2026-12-05: F-033-T28 added (implementedOn and closedOn per work_graph node), needed by nerv:F-164-T66 and nerv:F-164-T71. 2026-12-05: F-033-T06 implemented (queue 2 batch 6): the dashboard file, its refresh workflow and tools, the solution:refresh and solution:dashboard scripts, the template's dashboard pages (harness F-122) and the screen parts F-033-T02 added are removed; links point to the live index and 𖣂 NERV's Workshop; coordinator:B-013 closed as superseded. Open: F-033-T15 as its step says; the owner removes the now unused REFRESH_TOKEN secret. 2026-12-05: F-033-T27 closed: the live index token reads code-scanning and Dependabot alerts (200, was 403), done by the owner. 2026-12-05: F-033-T25 implemented in #240 (the solution row in project_health); the cadence columns F-033-T20 to F-033-T25 are done, F-033-T27 waits for the owner, coordinator:B-014 for the clone history. 2026-12-05: F-033-T24 implemented in #239 (dependency currency as open Dependabot PRs, merged branches left, owner queue); next F-033-T25. 2026-12-05: F-033-T23 implemented in #238 (CI, reruns, scheduled workflows and alert counts from GitHub); the alert counts read unknown until the owner gives the index's token the alert permissions (F-033-T27); next F-033-T24. 2026-12-05: F-033-T22 implemented in #237 (work-usage measurement and backlog freshness activities); next F-033-T23. 2026-12-05: F-033-T21 implemented in #236 (coverage and estimate calibration activities); next F-033-T22. 2026-12-05: F-033-T20 implemented in #235 on the owner's "t20 event" (project_health `activities`: rule review and behaviour checks, event-driven); next F-033-T21. 2026-12-05: the owner chose option A (F-033-T26 closed); F-033-T17 implemented in #234 (shared-asset kinds in gap_review, declared in .solution.json sharedAssets). 2026-12-05: F-033-T17 waits for the owner's decision F-033-T26 (where shared assets and their skips are declared: A, all in .solution.json, proposed; or B, skips in each component's .harness.json); F-033-T20 notes that the template gives rule review and behaviour checks no interval or dated evidence. 2026-12-05: F-033-T19 implemented (the plan): the cadence columns are F-033-T20 to F-033-T25, about 2 h each; next F-033-T20. 2026-12-05: F-033-T19 added (owner decision in the 𖣂 NERV chat): project-harness:F-105's cadence and evidence table, closed there unbuilt, becomes project_health columns. 2026-12-05: F-033-T14 implemented: gap_review serves all eight gap kinds, the three that need record text read from the index's local clones at the cached commit; notServed names unread repositories. 2026-12-05: F-033-T18 implemented: an implemented step counts 0 remaining hours and holds nothing back. 2026-12-05: F-033-T18 added (from 𖣂 nerv:F-164-T59): implemented steps count no remaining hours in the critical path, earliest starts and runway. 2026-12-05: F-033-T17 added (owner decision in the 𖣂 NERV chat): the shared-asset checks of project-harness:F-103, closed there unbuilt, become a fourth group of gap_review kinds; after F-033-T14. 2026-12-05: F-033-T16 implemented: each project_health review carries `result`, its document path; 𖣂 nerv:F-166-T06 opens it. 2026-12-05: F-033-T16 added (nerv:F-166-T02 hand-off): project_health names each review's result document. 2026-12-04: added F-033-T15 (calendar waits read Waiting until their date, 1 h; after project-harness:F-126) from the owner's question on F-024-T08. 2026-12-04: F-033-T10 implemented: `gap_review` serves five of the eight gap kinds from the cache; the three that need record text are F-033-T14, which F-033-T06 now waits on. 2026-12-04: F-033-T13 implemented: nodes carry `prs` for 𖣂 nerv:F-164-T29. 2026-12-04: F-033-T12 implemented: nodes carry `earliestStart` for 𖣂 nerv:F-164-T35. 2026-12-04: F-033-T11 implemented: work_graph `repos` (icon and label per repository) for 𖣂 nerv:F-164-T34. 2026-12-03, re-scoped (owner: "ok but why are we implementing on a page that will be dismissed?", then "go"): the live index serves data only and 𖣂 nerv renders it (earlier evidence: [archive](evidence-2026.md#f-033-moved-2026-12-04)). 2026-12-04: owner declined a manual 13-section comparison; F-033-T05 is now agent work (section-to-NERV table, gaps as 𖣂 NERV steps). Verification: F-033-T05 (2026-12-04, agent, from the code at main): each SOLUTION-DASHBOARD.md section, the live-index tool that serves it, and the 𖣂 NERV view. Summary: work_stats, work_graph → nerv:F-166-T02 Summary tab (planned). Solution order: solution_order → Order tab (shown). Blocked: runway, work_graph block → nerv:F-164-T31 (planned). Nothing to do: runway → nerv:F-164-T31 (planned). Waiting for the owner: waiting_on_me, work_graph → Your turn list (shown). Agent runway: runway → nerv:F-164-T31 (planned). Audits, reviews and harness: project_health → nerv:F-166-T02 (planned). Gap review: no tool → F-033-T10, then nerv:F-166-T05 (gap, recorded). Open work by repository: work_graph → Workshop graph, tree and list with the repository filter (shown). Remaining effort: work_stats → nerv:F-166-T02 (planned). Integration outcomes and Component work: their records and steps in work_graph and record_document → Workshop and task panel (shown). Source and link problems: work_graph problems, sourceProblems → nerv:F-164-T31 (planned). F-033-T06 waits on F-033-T10, nerv:F-164-T31, nerv:F-166-T02 and nerv:F-166-T05; a browser screenshot of the finished set is taken when they land. PR / evidence: Plan: [#176](https://github.com/voidbrain/coordinator/pull/176); [#253](https://github.com/voidbrain/coordinator/pull/253); [#258](https://github.com/voidbrain/coordinator/pull/258); [#259](https://github.com/voidbrain/coordinator/pull/259); [#260](https://github.com/voidbrain/coordinator/pull/260); [#263](https://github.com/voidbrain/coordinator/pull/263); [#265](https://github.com/voidbrain/coordinator/pull/265); [#266](https://github.com/voidbrain/coordinator/pull/266); [#267](https://github.com/voidbrain/coordinator/pull/267); [#268](https://github.com/voidbrain/coordinator/pull/268)

**Estimates:** No remaining effort.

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

### F-043

**Trends: serve speed, accuracy, lead time, CI health and audit results over time, with the solution's events**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b.

| | |
|---|---|
| **Issue** | 2026-12-09, NERV owner in chat: "roi, kpi, trends. using steps data and audits results, can we build some graphs about speed / tokens / else? with some keypoints: here new format adopted, here new rule, to visually see". Today work_stats serves merged PRs per day and week (at most 92 days) and open counts; nothing serves step throughput, estimate accuracy, lead time, CI health or audit results over time, and no file names the solution's events (harness releases, rule changes, format adoptions such as the JSON records or merge trains). |
| **Reproduce** | Call work_stats: it has no series for closed steps, hours, accuracy, CI or audits, and no events. |
| **Check** | F-043-T01 trend_stats, F-043-T02 the events file served with it, F-043-T03 audit results per repository; each with tests; NERV's F-199 draws them |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b. 2026-12-09: opened; first step F-043-T01. 2026-12-14: F-043-T02 in review ([#376](https://github.com/voidbrain/coordinator/pull/376)); its marks source is F-043-T05, after project-harness:F-138-T01 2026-12-14: F-043-T05 in review ([#385](https://github.com/voidbrain/coordinator/pull/385)): events from closed steps that carry marks; back-fill of closed batches, the closing sweep and NERV queues

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-09 |
| Verification | Pending |
| Reviewed | 2026-12-09 |

</details>

---

### F-045

**Reconcile Harness v14.0.0 (archive check in CI)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b.

| | |
|---|---|
| **Issue** | Harness v14.0.0 (2026-12-14, with 13.2.1) is a major: check:tooling fails while a project carrying tools/archive-recap.mjs has no check:archive-recap CI step; the archive check refuses interleaved record blocks; copied tools changed and adapted pages gain the UI-library bullet and UI families. This repository is on 13.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness matches v14.0.0; CI runs check:archive-recap; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Closed 2026-12-14 (backlog reconciliation sweep): every step closed; PRs merged on green CI, main CI run 49238669007 green at a0f780b; service steps live on a0f780b. 2026-12-14: opened; first step F-045-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-028

**Solution architecture (triple loop) and per-project goal lists in docs/SOLUTION.md**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Owner approval in chat 2026-12-14, "ok goals, refresh"; Project goals refreshed in PR #389.

| | |
|---|---|
| **Issue** | `docs/SOLUTION.md` listed components and contracts without one concise picture of how the three loops (🦺 harness = rules for all, 🚦 coordinator = the work of all, 𖣂 nerv = doing over MCP; plus 🧱 bricks = shared UI and 🤖 gauntlet = choosing models on evidence) fit together or a short owner-approved goal list per project. |
| **Reproduce** | `docs/SOLUTION.md` jumped directly from the intro paragraph to the component contract table. |
| **Check** | `docs/SOLUTION.md` has a concise "The triple loop" architecture section and a short drafted goal list for every repository derived from their active backlog records; the owner approves or edits the goal lists. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Owner approval in chat 2026-12-14, "ok goals, refresh"; Project goals refreshed in PR #389. 2026-12-14: `F-028-T02` closed: the owner approved the goal lists in chat, "ok goals, refresh"; ["Project goals"](../SOLUTION.md#project-goals) was refreshed the same day from each repository's active records at `origin/main`: 🗿 Clay and 🏗️ Blueprints added, eleven repositories (not nine), NERV's River, Coding page and API jobs and the Harness's UI-reuse check named, 2 to 3 bullets per project citing record IDs, the draft mark replaced by the dated approval line. 2026-12-02: `F-028-T01` added "The triple loop" and "Project goals (draft for owner approval)" to `docs/SOLUTION.md`. Remaining: `F-028-T02` owner approval of the per-project goal lists. PR / evidence: [#158](https://github.com/voidbrain/coordinator/pull/158); [#389](https://github.com/voidbrain/coordinator/pull/389)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-02 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### F-027

**Project ideas: evaluate before they become work**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: Evaluations merged on green CI in #157 (F-027-T01, T02, T04), #331 (T05) and #339 (T06); owner decisions on every idea recorded in F-027-T03 (#331, #333, #340, #389 and #392, 2026-12-14): Blueprints created, J. F. Sebastian Army confirmed, small robots, solar wing and water drone kept as ideas.

| | |
|---|---|
| **Issue** | Owner 2026-11-29 in the 𖣂 nerv chat: "new section, sort of notes, projects i'd like to build", with two ideas and a request to evaluate feasibility, effort, price, buy or build, the best way and a bill of materials. The notes are in [docs/ideas](../ideas/README.md); no repository owns these projects yet. |
| **Reproduce** | Before this record no page held the owner's build ideas. |
| **Check** | One written evaluation per idea in docs/ideas (feasibility, effort, cost range in EUR with sources, buy or build, recommended approach, bill of materials marking parts the owner already has, risks and legal limits), and the owner's decision per idea: drop, keep as an idea, or open work in a named repository. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: Evaluations merged on green CI in #157 (F-027-T01, T02, T04), #331 (T05) and #339 (T06); owner decisions on every idea recorded in F-027-T03 (#331, #333, #340, #389 and #392, 2026-12-14): Blueprints created, J. F. Sebastian Army confirmed, small robots, solar wing and water drone kept as ideas. 2026-12-14: `F-027-T03` closed, every idea decided. Owner in chat: small robots, "Duck and beni 2 different ideas so choosing duck dont dump beni or equivalent." (read as two ideas, both kept: the robot duck for a future 👺 J. F. Sebastian Army simulator project, and the camera robot, Beni bought or an equivalent such as a DIY wheeled-leg; the self-balancing robot stays the cheap build; an interpretation, cheap to change); solar patrol wing, "Keep as idea: the Gremlin is Stage 1; revisit solar after it flies" (blueprints:F-009); water drone, "Keep as idea; underwater, probably CPS 5 or fork from it". 🏗️ Blueprints and 👺 J. F. Sebastian Army were decided earlier and are in their own repositories or records. 2026-12-14: owner in chat, "Worlds as code ok" and "ok sebastian, with openbando sites": 👺's simulators, generator and worlds as code confirmed; real places come from 🏚️ OpenBando's site models (openbando:F-064, [openbando#327](https://github.com/voidbrain/openbando/pull/327)) instead of heightmaps ([the idea page](../ideas/jf-sebastian-army.md#owner-decision-2026-12-14-worlds-as-code-openbando-sites)); 🏗️ Blueprints' Q0 to Q8 marked answered by building it (blueprints:F-001 to F-009). 2026-12-10: implemented `F-027-T06` ([docs/ideas/jf-sebastian-army.md](../ideas/jf-sebastian-army.md), "Evaluation (F-027-T06, 2026-12-10)"): MuJoCo native on the Mac for ground and training, Gazebo Harmonic with ArduPilot SITL headless in Docker for air and water from phase 3, no Betaflight SITL; MJCF and SDF from one generator fed by 🏗️ Blueprints; phase 1 the self-balancing robot in simulation; a Node 24 TypeScript and Python repository; first records proposed, 26 h agent and 1.5 h owner, nothing created before the owner decides. 2026-12-10: completed `F-027-T05` ([docs/ideas/blueprints.md](../ideas/blueprints.md), "Evaluation (F-027-T05, 2026-12-10)"): create 🏗️ Blueprints small first (data and read tools before the page), text in a private repository and files outside Git by hash, F-121 stays in NERV with its part data read from Blueprints, notes and sketches from 🗿 Clay; first records proposed for six repositories, 34.5 h agent and 2.5 h owner, nothing created before the owner decides. 2026-12-05: owner in a NERV chat, "this will be the right moment to create Blueprints project": F-027-T05 (evaluate Blueprints) starts now, AOS 5 v5.1 with three builds as its first case. 2026-12-02, owner in chat: split the ideas into (a) manual and autonomous flying wing, (b) solar maybe later, (d) robot duck, (e) self-balancing wheeled-leg robot; the water drone is underwater (like the CPS drone 5). The per-idea decision (build, keep, drop) is still F-027-T03. 2026-12-02: completed `F-027-T01` (`docs/ideas/water-drone.md`), `F-027-T02` (`docs/ideas/solar-patrol-wing.md`, covering Stage 1 simple Gremlin 640 mm + DJI O3/O4 vs WiFiLink 2, full brief physics/packing/FC-flash audit, airframe comparison including wider 360 mm center pod, and ENAC/EASA rules), and `F-027-T04` (`docs/ideas/camera-robots.md`, Beni, Diablo, Printables #1533590, XGO-Duck / Open Duck Mini v2). Remaining: `F-027-T03` owner decisions (plus confirming "CPS drone 5" = CPSdrone CPS 5 / CPS 3 and whether the solar wing brief had sections after section 5). PR / evidence: [#161](https://github.com/voidbrain/coordinator/pull/161) (plan); [#157](https://github.com/voidbrain/coordinator/pull/157) (F-027-T01, T02, T04 evaluations); [#149](https://github.com/voidbrain/coordinator/pull/149) (robots, simple wing); Plan: [#146](https://github.com/voidbrain/coordinator/pull/146); [#261](https://github.com/voidbrain/coordinator/pull/261); [#331](https://github.com/voidbrain/coordinator/pull/331) (F-027-T05 evaluation); [#339](https://github.com/voidbrain/coordinator/pull/339) (F-027-T06 evaluation); [#389](https://github.com/voidbrain/coordinator/pull/389)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-11-29 |
| Verification | Pending |
| Reviewed | 2026-12-02 |

</details>

---

### B-016

**check:archive-recap fails on main, and CI does not run it**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: #281, #308 and #319 merged on green CI; ci.yml runs npm run check:archive-recap and it passes at 78a1af1 (main CI green); the order question is settled: the template shipped the check first (🦺 project-harness:F-135-T01, v10.0.0) and this project is on v14.1.0.

| | |
|---|---|
| **Issue** | 2026-12-07, seen while checking F-033-T30: `npm run check:archive-recap` reports "Archive recaps differ in 1 file(s)" on main; no workflow runs it, so main stays green. |
| **Reproduce** | On main: `npm run check:archive-recap`. |
| **Check** | B-016-T01: the recap is regenerated with `node tools/archive-recap.mjs`, the check passes, and CI runs it so drift fails a PR. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: #281, #308 and #319 merged on green CI; ci.yml runs npm run check:archive-recap and it passes at 78a1af1 (main CI green); the order question is settled: the template shipped the check first (🦺 project-harness:F-135-T01, v10.0.0) and this project is on v14.1.0. 2026-12-11: fresh-context review (main session, origin/main 174a810, full suite 221/221): no code findings on #281, #308 and #319. Stays open: the owner's answer on the order (template 🦺 project-harness:F-135 first) was "ok? dunno", not a clear yes; closing waits for the owner to confirm the Coordinator going first ([#351](https://github.com/voidbrain/coordinator/pull/351)). 2026-12-10: owner asked about the assumption below ("its CI step before. ok? dunno"); it stays: the check runs here a little early, nothing else changes, and the reconcile to 🦺 project-harness:F-135-T01 keeps it; undo is one line of ci.yml. 2026-12-10: B-016-T01 implemented: CI runs `check:archive-recap` (committed first, failing on main), then the recap regenerated. Assumption, cheap to undo: the step goes in this project's adapted `ci.yml` now instead of waiting for 🦺 project-harness:F-135-T01; the reconcile to that release keeps it. 2026-12-07: opened; first step B-016-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

### F-018

**Producer-neutral alert contract: one shape for any producer NERV delivers**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR 396 merged, main CI green at 04d4439, change on main (docs/SOLUTION.md and test/night-classes.test.mjs); no flake history.

| | |
|---|---|
| **Issue** | Cross-project audit 2026-11-26, proposal 9, accepted by the owner 2026-11-26. fpvbuddy:F-013 (battery storage alerts) and nerv:F-101-T09 reuse "nerv:F-122's contract", but [F-122's design](https://github.com/voidbrain/nerv/blob/353fe20/docs/decisions/grover-alert-delivery.md) is Grover-only: entries without `roomId` are skipped, config and ledger are `grover`, and night classes come from Grover key shapes. [fpvbuddy:F-013-T01](https://github.com/voidbrain/FPVBuddy/blob/13a259d/docs/work/tasks/F-013-T01.json) already asks what replaces `roomId`. [DOMAINS](../DOMAINS.md#distributed-contracts) says the alert contract generalises when a second producer sends alerts. |
| **Reproduce** | Read nerv's `docs/decisions/grover-alert-delivery.md` and fpvbuddy:F-013-T01: no written shape covers a producer other than Grover; [SOLUTION](../SOLUTION.md) names `grover_alerts` only. |
| **Check** | [SOLUTION](../SOLUTION.md) has one alert contract for any producer: key, level, message, since, an optional scope that replaces `roomId`, and a serious/minor table per producer (grover, fpvbuddy), with the DOMAINS "Distributed contracts" Alerts row pointing at it (F-018-T01); the nerv step that generalises the poller, and any producer change, is proposed to its owning repository through the gap review (F-018-T02), and the owner decides which side moves (F-018-T03). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR 396 merged, main CI green at 04d4439, change on main (docs/SOLUTION.md and test/night-classes.test.mjs); no flake history. 2026-12-14: owner's choice for Grover timer: alerts at night: "Serious" (a pump or light left on can do damage); F-018-T06 closed. F-018-T07 implemented ([#396](https://github.com/voidbrain/coordinator/pull/396)): SOLUTION's grover night-class table gains `timer:<actuatorId>` (`warn`) → Serious, with test/night-classes.test.mjs. nerv:F-122-T04 reads this table, so 𖣂 NERV needs no step of its own. 2026-12-14: F-018-T06 split, one actor per step: F-018-T06 (🧑 the owner chooses the night class for timer: alerts), then F-018-T07 (agent: the table row and its test). 2026-12-14: F-018-T03 closed on the owner's decision in chat: "alert-contract ok", to the offer "ok alerts = all the recommendations, with yes on 4 and 5", then "8 yes" after asking "why 8 no?". Every proposal is decided, none rejected ([the proposals page](../proposals/alert-contract-side-changes.md#owner-decision-2026-12-14)): 1, 2, 3, 6, 7 and 12 are nerv:F-122-T04 (12's watcher line is nerv:F-135-T07), 4 is nerv:F-122-T05, 5 is nerv:F-122-T06 ([nerv#1624](https://github.com/voidbrain/nerv/pull/1624)); 8 is grover:F-008-T06 (`context.probeKind`) and 10 is grover:F-008-T05 ([Grover#126](https://github.com/voidbrain/Grover/pull/126)); 9 is fpvbuddy:F-013-T04 and 11 is fpvbuddy:F-013-T05 ([FPVBuddy#86](https://github.com/voidbrain/FPVBuddy/pull/86)); no grover envelope step (1, producer side). Each was created in its own repository. Next: F-018-T06 (🧑), the night class for Grover timer: alerts. 2026-12-06: F-018-T06 added: Grover timer: alerts (grover#108) need a night class; the owner chooses it. 2026-12-05: F-018-T05 closed: [the proposals page](../proposals/alert-contract-side-changes.md#heartbeat-and-producer-fallback) gains proposals 10 to 12: grover (a new F-008 step: banner and notice after 30 minutes without a read), fpvbuddy:F-013-T05 (the app shows open storage reminders itself), nerv (in F-122-T04: keep reading through quiet hours and delivery failures, show the last read per producer; the watcher of the watcher is the existing nerv:F-135, one line added to its Check). The owner decided them in F-018-T03 (2026-12-14). 2026-12-05: F-018-T04 closed in [#250](https://github.com/voidbrain/coordinator/pull/250): SOLUTION "Heartbeat and producer fallback": the consumer's successful read of the alerts tool is the heartbeat (`lastReadAt`, stored by the producer), N = 30 minutes (three polls at the 600 s maximum; twice NERV's 15-minute unreachable window), an unread alert is never dropped, and a per-producer fallback table (grover, fpvbuddy; neither has an owner notice path today, so F-018-T05 proposes them); a mapping row added. Additive: no field or tool, so `alerts/1` and the schema are unchanged and no schema test applies. 2026-12-05: F-018-T02 closed in [#249](https://github.com/voidbrain/coordinator/pull/249): [the proposals page](../proposals/alert-contract-side-changes.md) lists nine numbered proposals, read at nerv `0cb3d536`, grover `5d69d77`, fpvbuddy `153907b`: nerv:F-122-T04 (producer-neutral poller; differences 1, 2, 3, 6, 7), nerv:F-122-T05 (escalation, owner's choice), nerv:F-122-T06 (silent clears, owner's choice), an optional grover:F-008-T05 (envelope and probe kind; recommended: none now), and fpvbuddy:F-013-T04 (FPVBuddy's `list_storage_alerts` answers its own shape: key `storage:<id>`, a new `since` per stage, which the contract would read as a clear and a raise each day). F-018-T03 (🧑) links the page. Older evidence (2026-11-26): [evidence archive](evidence-2026.md#f-018-moved-2026-12-05). PR / evidence: [#92](https://github.com/voidbrain/coordinator/pull/92) (plan); [#77](https://github.com/voidbrain/coordinator/pull/77) (plan); [#79](https://github.com/voidbrain/coordinator/pull/79) (F-018-T01 contract); [#81](https://github.com/voidbrain/coordinator/pull/81) (close F-018-T01); [#85](https://github.com/voidbrain/coordinator/pull/85) (split F-018-T02 and F-018-T03); [NERV practices transfer report](../reviews/2026-11-26-nerv-practices-transfer.md) (proposal 2); cross-project audit [2026-11-26](../audits/2026-11-26-cross-project.md), proposal 9; owner acceptance 2026-11-26; [#249](https://github.com/voidbrain/coordinator/pull/249); [#250](https://github.com/voidbrain/coordinator/pull/250); [#257](https://github.com/voidbrain/coordinator/pull/257); [#275](https://github.com/voidbrain/coordinator/pull/275); [#389](https://github.com/voidbrain/coordinator/pull/389)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | nerv:F-122, nerv:F-101, fpvbuddy:F-013, grover:F-008 |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-26 |

</details>

---

### F-046

**solution.mjs add <owner/name> writes and checks a repositories entry**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #395 merged, green CI; solution-add test covers refused inputs.

| | |
|---|---|
| **Issue** | Owner 2026-12-14 in chat: "F-142 all", accepting the five proposed steps of project-harness:F-142 (evaluation docs/evaluations/2026-12-14-new-project-wiring.md in voidbrain/project-harness, step 2). A new ecosystem repository joins the solution by a hand edit of the manifest's repositories entry (and a sharedAssets skip when it has none), which the live index misses when forgotten. One command makes Harness's join-the-ecosystem checklist (project-harness:F-142) one line. |
| **Reproduce** | Add a new repository to the solution: today it is a hand edit of the manifest's repositories entry and, when asked, a sharedAssets skip |
| **Check** | node tools/solution.mjs add <owner/name> writes the repositories entry (and a sharedAssets skip with its reason when asked), refuses an invalid or duplicate name, and the solution check passes after it; tests first, including the refused inputs |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #395 merged, green CI; solution-add test covers refused inputs. 2026-12-14: F-046-T01 implemented ([#395](https://github.com/voidbrain/coordinator/pull/395)): `node tools/solution-add.mjs <owner/name>` (a project tool beside the copied tools/solution.mjs; assumption in the step). 2026-12-14: opened; first step F-046-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-047

**Reconcile Harness v14.1.0 (hand-built UI baseline)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #391 merged, green CI; check-harness matches v14.1.0.

| | |
|---|---|
| **Issue** | Harness v14.1.0 (2026-12-14) is a minor: check:conventions can report hand-built UI the shared library's role map lists (conventions.uiRoles) and hold it to docs/ui-baseline.json, which every reconcile lowers; copied tools and procedure pages changed (procedure pages split by trigger, work:close outcome fix). This repository is on 14.0.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted pages to reconcile |
| **Check** | check-harness --strict matches v14.1.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #391 merged, green CI; check-harness matches v14.1.0. 2026-12-14: opened; first step F-047-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-048

**Reconcile Harness 14.1.0 -> 14.2.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #398 merged, green CI; check-harness matches v14.2.0.

| | |
|---|---|
| **Issue** | Harness v14.2.0 (2026-12-14) is a minor: the copied docs/agents/skills.md gains "Adopted external skills" (modern-web-guidance pinned to 1.0.4, telemetry off) and tools/behaviour.mjs a grader fix. This repository is on 14.1.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #398 merged, green CI; check-harness matches v14.2.0. 2026-12-14: opened; first step F-048-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-049

**Reconcile Harness 14.2.0 -> 14.2.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-14: PR #401 merged, green CI; check-harness matches v14.2.1.

| | |
|---|---|
| **Issue** | Harness v14.2.1 (2026-12-14) is a patch: the copied tools/work-items.mjs makes work:pr refuse a record ID of a JSON record unless --all-steps (B-175; a wrong call named 56 steps in one PR), tools/verification.mjs gains a JSDoc block, docs/agents/pull-requests.md names the step form. This repository is on 14.2.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-14: PR #401 merged, green CI; check-harness matches v14.2.1. 2026-12-14: opened; first step F-049-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

## Closed 2026-12-15

### F-051

**Reconcile Harness 14.2.1 -> 14.2.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Closed 2026-12-15: #410 merged 2026-12-14 (89871fe) on green CI; main's .harness.json is on 14.2.2 and check-harness matched it until the 14.4.0 reconcile. Superseded by the next reconcile, which check:overlap flagged as alike.

| | |
|---|---|
| **Issue** | Harness v14.2.2 (2026-12-14) is a patch, released at agent speed: the copied tools/merge-when-green.mjs regenerates the archive recap in a merge train (B-177, which broke Bricks train #384) and, in an Angular project, tools/check-conventions.mjs skips files git ignores (B-176). This repository is on 14.2.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.2.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: #410 merged 2026-12-14 (89871fe) on green CI; main's .harness.json is on 14.2.2 and check-harness matched it until the 14.4.0 reconcile. Superseded by the next reconcile, which check:overlap flagged as alike. 2026-12-14: opened; first step F-051-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-052

**Reconcile Harness 14.2.2 -> 14.4.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: #411 merged 2026-12-15 with every PR check green (4/4); main's .harness.json is at 14.4.0; main CI, CodeQL and Backlog views green on the merge commit 581db022.

| | |
|---|---|
| **Issue** | Harness v14.3.0 and v14.4.0 (2026-12-15) are agent-speed releases: the Claude Code guard refuses an unbriefed agent, a PR update and a manual merge (B-178, B-179); ci-status and check-freshness read optional mainWorkflows (F-146); merge-when-green reads a conflict again before the PR goes back (B-180); new.mjs skips IDs on unmerged pushed branches, about 5x faster (B-181); check-conventions treats a declared public API as used (B-182). This repository is on 14.2.2 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.4.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: #411 merged 2026-12-15 with every PR check green (4/4); main's .harness.json is at 14.4.0; main CI, CodeQL and Backlog views green on the merge commit 581db022. 2026-12-15: opened; first step F-052-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-053

**Reconcile Harness 14.4.0 -> 14.5.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Closed 2026-12-15: #412 merged 2026-12-15; main's .harness.json is at 14.5.0 on the merge commit 28d969a7.

| | |
|---|---|
| **Issue** | Harness v14.5.0 (2026-12-15) is a minor released at agent speed: agent lanes free their installs (parallel-work.md "Free the lane's disk", the brief rule in tools/new.mjs), a new tools/worktree-sweep.mjs (npm run worktree:sweep; --check-disk is the free-disk guard), tools/install-deps.mjs refuses below disk.minFreeGB of free disk, and tools/check-freshness.mjs lists other worktrees holding installs (F-147). This repository is on 14.4.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.0; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: #412 merged 2026-12-15; main's .harness.json is at 14.5.0 on the merge commit 28d969a7. 2026-12-15: opened; first step F-053-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-054

**Reconcile Harness 14.5.0 -> 14.5.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-15: Closed 2026-12-15: #413 merged 2026-12-15; main's .harness.json is at 14.5.1 on the merge commit b21b1b92.

| | |
|---|---|
| **Issue** | Harness v14.5.1 (2026-12-15) is a patch released at agent speed: the lander (tools/merge-when-green.mjs) lands ready PRs within ten rounds even while other listed PRs keep getting new heads, and docs/agents/parallel-work-landing.md says so (B-184). This repository is on 14.5.0 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-15: Closed 2026-12-15: #413 merged 2026-12-15; main's .harness.json is at 14.5.1 on the merge commit b21b1b92. 2026-12-15: opened; first step F-054-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

## Closed 2026-12-16

### F-055

**Reconcile Harness 14.5.1 -> 14.5.2**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: Closed 2026-12-16: PR #414 merged 2026-12-15 (7c81000d) with green CI; the 14.5.2 reconcile is on main. Closed in the 14.8.0 reconcile, because check:overlap reads the two reconcile steps as alike.

| | |
|---|---|
| **Issue** | Harness v14.5.2 (2026-12-15) is a patch released at agent speed: 15 copied tools (archive-recap, backlog-dependencies, backlog-queue, check-audits, code-map, friction, maintenance, new, overlap, reconcile-preview, task-claims, usage-launch, verification, work-items, work-usage) compared import.meta.url with argv[1] without realpath, so started through a symlinked path they printed nothing and exited 0; they now compare real paths (B-186). This repository is on 14.5.1 |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update |
| **Check** | check-harness --strict matches v14.5.2; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: Closed 2026-12-16: PR #414 merged 2026-12-15 (7c81000d) with green CI; the 14.5.2 reconcile is on main. Closed in the 14.8.0 reconcile, because check:overlap reads the two reconcile steps as alike. 2026-12-15: opened; first step F-055-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### B-032

**record_document omits a record's note fragments (docs/work/notes/<ID>/*) since harness 14.6.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: #423 (B-032-T01) and #429 (B-032-T02) merged 2026-12-15 on green CI; test/record-document.test.mjs across the index build and record_document; main CI green through b6ed4ab; the live service runs b6ed4ab since 2026-12-16 01:45Z.

| | |
|---|---|
| **Issue** | project-harness v14.6.0 (B-189) moved record notes into one fragment file per note under docs/work/notes/<ID>/. The live index's record_document returns the raw record file at the index commit, so a record's notes are missing from its text. First consumer: nerv:B-425-T01 (NERV PR #1805), which reads a record's text through record_document. Searched 2026-12-15: no existing record on record_document or note fragments (F-031-T01 built the tool; open PRs #418 #421 #422 do not touch it). |
| **Reproduce** | Take a record whose notes are fragments under docs/work/notes/<ID>/ in an indexed repository; call record_document {ref: repo:ID}; the text holds no note |
| **Check** | record_document also returns the record's note fragments (docs/work/notes/<ID>/*, in the order the harness defines); a test across the index build and the tool |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: #423 (B-032-T01) and #429 (B-032-T02) merged 2026-12-15 on green CI; test/record-document.test.mjs across the index build and record_document; main CI green through b6ed4ab; the live service runs b6ed4ab since 2026-12-16 01:45Z. 2026-12-16: Requirement changed by the 14.8.1 reconcile (F-057, coordinator #433): under harness 14.8.1 (B-195) a misnamed, empty or subfolder note file, or a note link the harness cannot relocate, leaves its record out of the index as a problem row naming the note, and the rest of the repository stays; before, the file was skipped or the link kept and named in unknown. The B-032-T02 tests in test/record-document.test.mjs now expect that (one fixture record per refused note); the ordering test keeps its expectation. This follows the main session's assumption of 2026-12-16 (strict notes, damage contained), cheap to undo; the owner may overturn it. 2026-12-15: review of #429 applied: links inside fenced code (``` and ~~~, tracked line by line) and code spans of any backtick length are never rewritten; a link the harness's relocateLinks refuses (a space, <, >, \ or parentheses in the URL, or a relative reference definition) is kept as written and named in unknown with its note path. Tests for each form, failing first (commit f31630f). 2026-12-15: B-032-T02 implemented in #429 (branch queue/xa-1215): record_document rewrites a note fragment's relative inline links (outside code) from the note's folder to the record's, as the harness's relocateLinks does (scheme and root links kept); a misnamed note file, a subfolder or an empty note is named in the answer's unknown list (repo, message naming the path), a dotfile ignored. Evidence: two tests in test/record-document.test.mjs, failing before the fix (commit 750445a). The harness's relocateLinks is not exported from the copied tools/work-items.mjs, so read-tools.mjs carries a small copy of its rule. Next: verify on green CI after merge. 2026-12-15: review of #423 applied: note file names are filtered before the read, so a subfolder in a notes folder cannot misread the notes after it; tests added for same-day timed vs untimed notes, a file-name tie, a misnamed file and a subfolder skipped, and the 24,000-character cap after the merge. Known gaps, B-032-T02 (1.5 h): relative links inside a note are not rewritten from the note's folder to the record's (the harness's relocateLinks does), and a misnamed or empty note file is skipped silently instead of named in the answer's unknown list. 2026-12-15: B-032-T01 implemented in #423: record_document merges the record's fragments (docs/work/notes/<ID>/, beside the records folder) into its ## Notes in the harness 14.6.x order (newest first by day, then time, untimed after timed, then name; each before the first older dated paragraph of the record's own notes), one "<date>: <text>" paragraph each; a record without a notes folder is unchanged; the 24,000-character cap applies to the merged text. Evidence: test/record-document.test.mjs builds a fixture repository with buildLocal (record, two fragments, a record without notes, one without a ## Notes section) and reads it through record_document; it failed before the fix (commit 3164ad8). Next: verify on green CI after merge, then nerv:B-425-T01. 2026-12-15: opened; first step B-032-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-15 |

</details>

---

### F-024

**Live index, phase 1 (status)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: F-024-T01 to T08 closed; T08: #416 merged 2026-12-15 on green CI, docs/reviews/live-index/2026-12-15.md on main and linked from F-034 and the decision page.

| | |
|---|---|
| **Issue** | Backlogs and the dashboard trail git by hours, bookkeeping PRs are 18% of the merges of 2026-11-26, parallel agents collide on IDs and cross-repository questions need nine fresh clones ([decision page](../decisions/live-index.md), "Problem"). Owner decision 2026-11-26 in chat: "2" (start the read-only live index, phase 1, steps S1 to S8) and "coordinator" (the coordinator owns the service). |
| **Reproduce** | Read the [decision page](../decisions/live-index.md): its Problem section measures the lag and the bookkeeping; its "Steps, if approved" table lists S1 to S8. |
| **Check** | A read-only index, its builder a project-harness tool, its service in this repository, rebuilt from git into a `node:sqlite` cache, polls the nine repositories and serves MCP read tools and a bricks screen (F-024-T01 to T05); NERV shows it through MCP surface cards, built by nerv (F-024-T06); the owner installs it under its own launchd job on the base holding NERV's coordinator role, today NERV-01 (F-024-T07); two weeks of measurements are reported to F-020 (F-024-T08). Git stays the only truth: the index never writes a record. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: F-024-T01 to T08 closed; T08: #416 merged 2026-12-15 on green CI, docs/reviews/live-index/2026-12-15.md on main and linked from F-034 and the decision page. 2026-12-15: F-024-T08 implemented (branch queue/co-1215, [#416](https://github.com/voidbrain/coordinator/pull/416)): [two weeks of measurements](../reviews/live-index/2026-12-15.md), input to the phase 2 decision in [F-034](../work/records/F-034.md) (F-020 closed 2026-12-02). Bookkeeping PRs 9.6% (target under 5%), "name PR" commits unchanged per PR, committed dashboard retired 12-05, ID collisions 22 in two weeks (target 0). 2026-12-02: owner direction (coordinator:B-006): "final solution will only have live index"; the committed dashboard files are interim, so phase 2 plans toward the live index replacing them. 2026-12-01: F-024-T07 closed: the owner ran the install page on NERV-01 (sections 4-6; the token sections were done 2026-11-27). The launchd job io.voidbrain.coordinator-index is running; `record_lookup` answers contract version 1 with no unknown repositories; the screen shows coordinator at ca9862b, the day's #155 merge, within the poll window. The cache was already warm from an install earlier the same day (snapshot 09:15), which is why the first bootstrap of the re-install raced the loaded job (error 5); the re-bootstrap at the owner's request restored it. Next: F-024-T08, two weeks of measurements from this install;  nerv:F-147-T02, the owner's chat check of the card, is now possible. 2026-11-27: F-024-T09 implemented: the cache has a `health` table (harness version from `.harness.json`, newest dated file in `docs/audits`, both at the commit of the repository's backlog rows; missing reads as unknown) beside the builder's tables, and the screen's Summary shows both; no builder change and no MCP change (contract `version` 1 as it was). Assumption, cheap to change: "audit date" is the newest date-named file in `docs/audits`, not the dashboard's full-audit and interval logic, which stays in the committed dashboard. 2026-11-27: F-024-T05 closed (#128 merged on green CI, main `9e9752a`). Next: F-024-T07, the owner's install on NERV-01 from [live-index-install.md](../live-index-install.md) sections 4 to 6, after nerv:F-147-T01; F-024-T09 (agent) is ready meanwhile. 2026-11-27: F-024-T04 merged on green CI (#127, main `59b2d0d`). F-024-T05 implemented: `serve` also answers a live screen at `http://127.0.0.1:7380/` (loopback only, never published), rendered from the cache at each request and reloading every 5 minutes: snapshot time, sources with their commits, per-repository open records and hours in open steps, the owner's turn, open work by repository and source problems, each item linked to its file at the commit. Assumptions, cheap to change: (1) "built with bricks components and tokens" is read as bricks' framework-free layer (tokens, base theme, foundations, read from the bricks checkout beside the coordinator's), because bricks' components are Angular and the service has no framework; (2) the screen shows the sections the cache holds; the solution order, agent runway, harness versions and audit dates stay in the committed dashboard (harness and audits: F-024-T09), and the page says so. The owner's page [live-index-install.md](../live-index-install.md) now has sections 4 to 6 (launchd job, MCP check, screen) for F-024-T07; the token sections were done on NERV-01 on 2026-11-27 (all nine answered 200). Next: F-024-T07 (owner), after nerv:F-147-T01. 2026-11-27: F-024-T03 closed (#125 merged on green CI, main `e447d47`). F-024-T04 implemented: `serve` answers three MCP read tools, `record_lookup`, `waiting_on_me` and `blocked_by`, over streamable HTTP at `http://127.0.0.1:7380/mcp` (loopback only, stateless, a foreign Origin refused, every tool `readOnlyHint`); each row names its file, commit and GitHub link at that commit, and unreadable repositories are listed as unknown. The contract is in [docs/SOLUTION.md](../SOLUTION.md#live-index-contract), the interface nerv:F-147-T01 reads. On the nine local checkouts `waiting_on_me` answered 36 owner steps (about 17 KB), so NERV reads `structuredContent` (its text results are capped at 8000 characters; noted in the contract for nerv:F-147-T01). Windows check (from T02's report): Windows refuses to rename over a file another handle holds open (SQLite opens without delete sharing), so the read tools open the cache read-only for one answer and close it; a rebuild whose move lands during an answer fails, is logged, and the poller keeps the old ETags, so it is retried at the next poll (5 minutes). macOS and Linux replace an open file without error. Not run on Windows: CI is Ubuntu and the index is installed on NERV-01 (macOS). Assumption, cheap to change: loopback only, no authentication, so a client on another base cannot reach it. Next: F-024-T05 (screen and install page). Earlier evidence (2026-11-26 to the F-024-T03 implementation): [evidence archive](evidence-2026.md#f-024). PR / evidence: [decision page](../decisions/live-index.md); [evidence archive](evidence-2026.md#f-024); owner decision 2026-11-26 in chat ("2", "coordinator"); [#113](https://github.com/voidbrain/coordinator/pull/113); [#115](https://github.com/voidbrain/coordinator/pull/115); [#116](https://github.com/voidbrain/coordinator/pull/116); [#123](https://github.com/voidbrain/coordinator/pull/123); [#125](https://github.com/voidbrain/coordinator/pull/125); [#126](https://github.com/voidbrain/coordinator/pull/126); [#127](https://github.com/voidbrain/coordinator/pull/127); [#128](https://github.com/voidbrain/coordinator/pull/128); [#129](https://github.com/voidbrain/coordinator/pull/129); T07 close: [#156](https://github.com/voidbrain/coordinator/pull/156)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | nerv:F-016, nerv:F-132 |
| Decisions | — |
| Opened | 2026-11-26 |
| Verification | Pending |
| Reviewed | 2026-11-27 |

</details>

---

### F-050

**🧊 Blocks joins the solution**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: #404 merged 2026-12-14 on green CI; npm run check:solution (--remote) passes on main, 12 sources, 0 problems (2026-12-16).

| | |
|---|---|
| **Issue** | Owner on grover:F-008-T09 (chat, 2026-12-14): "a. you create blocks". voidbrain/blocks exists (MIT, harness 14.2.1) with its first package @voidbrain/web-push (blocks:F-001, voidbrain/blocks#1), imported by NERV (nerv:F-230) and Grover (grover:F-008-T07). The manifest and DOMAINS.md did not list it. |
| **Reproduce** | .solution.json had no blocks repository or logic shared asset; DOMAINS.md said blocks is created with its first package. |
| **Check** | .solution.json lists blocks (🧊 Blocks, skips of Bricks and Gauntlet with reasons) and the logic shared asset @voidbrain/web-push; DOMAINS.md has the 🧊 blocks section and the Web Push shared-domain row; npm run check:solution passes. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: #404 merged 2026-12-14 on green CI; npm run check:solution (--remote) passes on main, 12 sources, 0 problems (2026-12-16). 2026-12-14: Merge; the owner fast-forwards the Coordinator checkout and restarts its service.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-14 |
| Verification | Pending |
| Reviewed | 2026-12-14 |

</details>

---

### F-057

**Reconcile Harness 14.5.2 -> 14.8.1**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-16: #433 merged 2026-12-16 on green CI (run 49694144054); check:freshness on main b6ed4ab: template v14.8.1, copied files match.

| | |
|---|---|
| **Issue** | Harness v14.8.1 (2026-12-16) is out; this repository is on 14.5.2. Between them: 14.5.3/14.5.4 read git and gh answers over 1 MiB (B-188), 14.6.0 note fragments and style entries (B-189), 14.6.1 gate rerun (B-191), 14.7.0 a newer PR push cancels its older CI run (F-149-T02), 14.8.0 new.mjs record takes the live index's reserved number (F-150-T01), records-json.md split out (F-148), 14.8.1 a refused note leaves only its record out of the index (B-195) |
| **Reproduce** | node tools/check-harness.mjs lists the copied files to update and the adapted files to reconcile |
| **Check** | check-harness --strict matches v14.8.1; checks and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-16: #433 merged 2026-12-16 on green CI (run 49694144054); check:freshness on main b6ed4ab: template v14.8.1, copied files match. 2026-12-16: opened; first step F-057-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Pending |
| Reviewed | 2026-12-16 |

</details>

---

<a id="archive-week-2026-12-21"></a>
## Closed 2026-12-21

### B-035

**Derived closing proposes steps whose acceptance is a later or live measure**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-21: #439 merged 2026-12-16 on green CI (main becd76f; main CI green on every merge since); tests in test/derived-closing.test.mjs failing first (d9ee178).

| | |
|---|---|
| **Issue** | The 2026-12-16 bot PRs proposed project-harness F-149-T02 and F-149-T03, whose acceptance has a success measure taken after the release (7 days after 14.7.0; a week after), and coordinator B-033-T01, whose acceptance is a live-folder check ('the live folder holds none a day after the release') that fails. The sweep removed them by hand (project-harness#597, coordinator#436 closed). With #436 closed and B-033-T01 still implemented, the next daily run will propose it again. |
| **Reproduce** | src/derived-closing.mjs keeps a step open only on owner, human, device, visual or manual validation lines and a word list (device, iPhone, Pixel, screen, screenshots, browser, mock); acceptance lines such as 'Success, measured 7 days after the release' or 'the live folder holds none' pass that filter. |
| **Check** | A failing test first: a step whose acceptance names a measure after a date or release ('measured N days after', 'a week after', 'Success,') or a live check ('live folder', 'live rerun', 'in the live') is left open with its reason; a step a sweep kept implemented with a dated note is not proposed again until that note's condition changes |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-21: #439 merged 2026-12-16 on green CI (main becd76f; main CI green on every merge since); tests in test/derived-closing.test.mjs failing first (d9ee178). 2026-12-16: opened; first step B-035-T01. 2026-12-16: B-035-T01 implemented on branch queue/x1c-1216 (queue X1C), PR #439.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Live: the service log of 2026-12-19 08:48:26Z shows derived closing leaving B-033-T01 open ("a closing sweep kept implemented on 2026-12-16; no PR merged since") and B-035-T01 open as a later measure; reconcile sweep 2026-12-21 |
| Reviewed | 2026-12-16 |

</details>

---

### F-058

**Reconcile to Harness 14.9.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-21: #458 merged 2026-12-21 on green CI (run 50702151902), main CI green since; check-harness --strict matches v14.9.0.

| | |
|---|---|
| **Issue** | The coordinator is on Harness 14.8.1; 14.8.2 and 14.9.0 are out (records-only merge trains, fork PRs never join a train, the F-154 closing rule, the audit-outputs move, the worktree-sweep exception to the ask-first deletion rule). The adopt runs although the template backlog is not empty: owner 2026-12-20, "Full sweep, all repos but dont need to hurry and clog everything. can be distribuited." |
| **Reproduce** | node tools/check-harness.mjs on main: "Harness template v14.9.0 is out (this project is on v14.8.1)" |
| **Check** | node tools/check-harness.mjs --strict matches v14.9.0; check:fast, npm test and CI green |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-21: #458 merged 2026-12-21 on green CI (run 50702151902), main CI green since; check-harness --strict matches v14.9.0. 2026-12-21: F-058-T01 implemented in #458; closes on its green merge. 2026-12-21: opened; first step F-058-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Pending |
| Reviewed | 2026-12-21 |

</details>

---

### F-039

**The cross-project audit and gap review run on a cadence, come due like the other reviews, and run now**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-21: F-039-T04: the reviews ran on their own due date (2026-12-20), #462 merged 2026-12-21 on green CI; main CI green at 7f70808. Closed 2026-12-21.

| | |
|---|---|
| **Issue** | Owner 2026-12-07 (𖣂 NERV session): "schedule procedures too". The cross-project audit and gap review (docs/agents/cross-project-audit.md, gap-review.md) last ran 2026-11-26 and have no interval, so nothing makes them due; in those eleven days 𖣂 NERV grew 13 step-card templates and twelve overlapping queue steps (nerv docs/entities.json). nerv docs/periodic-procedures.md lists them as "Periodic" with a wrong path (solution-gaps.md). |
| **Reproduce** | See Issue. |
| **Check** | `F-039-T01`: declared as a harness periodic review (`reviews.crossProject.days`, 7), so `check:freshness` and `project_health` report it due like the other reviews; `F-039-T02`: a run now, recorded with its findings as proposals to their owning repositories. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-21: F-039-T04: the reviews ran on their own due date (2026-12-20), #462 merged 2026-12-21 on green CI; main CI green at 7f70808. Closed 2026-12-21. 2026-12-07: F-039-T01 merged (#284); F-039-T02 ran both reviews ([report](../audits/2026-12-07-cross-project.md), [gap review](../audits/2026-12-07-gap-review.md)): 22 proposals to the owner, the index defect recorded as B-017. Close after the next due run comes up on its own. 2026-12-11: fresh-context review (main session, origin/main 174a810, full suite 221/221): F-039-T01 (#284) reviewed; stays open until its due run (2026-12-14) comes up on its own. Finding: project_health reads review folders and dates differently from check:freshness, recorded as B-026 (P3), [#351](https://github.com/voidbrain/coordinator/pull/351). 2026-12-13: F-039-T03 ran both reviews at the owner's request ("Gap review points too"), a day before the due date ([report](../audits/2026-12-13-cross-project.md), [gap review](../audits/2026-12-13-gap-review.md)): 24 gap findings checked, 17 proposals to the owner, the owner's four requests of 2026-12-13 added by hand. Because the owner asked for it, this run did not come up on its own: F-039 still waits for the next due run (2026-12-20). 2026-12-14 (coordinator queue sweep): F-039-T01 and F-039-T02 closed, their evidence holds at 78a1af1. The record stays open until the next due run (2026-12-20) comes up on its own. 2026-12-21: F-039-T04 ran both reviews on their own due date (2026-12-20, reported overdue by `check:freshness`), the first run that came up on its own ([report](../audits/2026-12-21-cross-project.md), [gap review](../audits/2026-12-21-gap-review.md)): 24 gap findings checked, 11 proposals to the owner, the owner's two requests of 2026-12-21 added by hand. The record's closing condition is met: close it with F-039-T04 in the next sweep. PR / evidence: [#282](https://github.com/voidbrain/coordinator/pull/282), [#286](https://github.com/voidbrain/coordinator/pull/286), [#364](https://github.com/voidbrain/coordinator/pull/364), [#462](https://github.com/voidbrain/coordinator/pull/462), [#468](https://github.com/voidbrain/coordinator/pull/468)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-07 |
| Verification | Pending |
| Reviewed | 2026-12-07 |

</details>

---

## Closed 2026-12-22

### B-037

**Derived-closing bot: a failed second push leaves its PR unnamed for good, and the closing rules have gaps**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #451 merged 2026-12-21 on green CI, main CI green since; review APPROVE; the follow-up is B-038 (#472); closed in #484.

| | |
|---|---|
| **Issue** | The 2026-12-16 design review of coordinator#439 (PASS) found gaps in the derived-closing bot: - If the second push (pushFiles, which names the PR in each step) throws after openPr, the bot PR stays open with records that do not name it. The failure log omits the PR number, and later polls skip the repository while that PR is open, so nothing repairs it. - pushFiles re-reads the branch head, so force:false only guards the moment between that read and the PATCH. - The kept-note match misses the variant `<date> (closing sweep #N): kept implemented:` (12 notes). - `live check` has no word boundary, so it also matches "live checkout". - The later-measure and live-check rules read acceptance only, not validation. - A PR merged later on the same UTC day as a kept note does not count. |
| **Reproduce** | src/derived-closing.mjs at coordinator#439's merge: make pushFiles throw after openPr in the test fake; the PR stays unnamed and the next day's poll skips the repository. |
| **Check** | A failing test first for each: a later poll repairs an open bot PR whose steps lack its number, and the failure log names the PR; pushFiles passes the openPr commit as the expected parent; the kept-note variant is matched; "live checkout" is not; validation is read too; a same-day later merge counts. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #451 merged 2026-12-21 on green CI, main CI green since; review APPROVE; the follow-up is B-038 (#472); closed in #484. 2026-12-21: Reconcile sweep 2026-12-21, also seen: the service log of 2026-12-19 08:48Z leaves B-035-T01 open as "its acceptance is a later measure", because its acceptance quotes the phrases it matches ('a week after', 'Success,'). For the B-037-T01 tightening to consider; draft coding PR #451 is open for B-037-T01. 2026-12-16: opened from the coordinator#439 review (fresh-context design-reviewer, PASS with should-fix items); first step B-037-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Script · 2026-12-22 · Test: test/derived-closing.test.mjs, green on main |
| Reviewed | 2026-12-16 |

</details>

---

### B-040

**Live index install, section 8, says the bot token covers "the same nine" repositories; the bot needs twelve**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #481 merged 2026-12-22 on green CI, main CI green at 72adbe5; review APPROVE at 151fef5; closed in #484.

| | |
|---|---|
| **Issue** | docs/live-index-install.md section 8 (the write token for the bot PRs, F-034-T03) step 3 says "Only select repositories, the same nine as section 1", but the bot opens PRs in every repository the live index reads: voidbrain/coordinator and the repositories of .solution.json, twelve on 2026-12-21. Found while writing the F-059-T01 owner page (#477). |
| **Reproduce** | Read docs/live-index-install.md section 8 step 3, then count voidbrain/coordinator plus the repositories in .solution.json: twelve, not nine. |
| **Check** | Section 8 step 3 names the twelve repositories (coordinator, nerv, gauntlet-protocol, project-harness, FPVBuddy, Grover, openbando, hobo, bricks, Clay, Blueprints, blocks) and says a repository added to .solution.json is added to the token too. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #481 merged 2026-12-22 on green CI, main CI green at 72adbe5; review APPROVE at 151fef5; closed in #484. 2026-12-22: No review: small change with no behaviour. The only harness file is .harness.json, one couplings entry (project content) and its generated line in docs/agents/impact-map.md; the rest is an owner page, its test and records. 2026-12-22: B-040-T01 implemented: docs/live-index-install.md names the twelve repositories of .solution.json (with the coordinator) in sections 1, 3, 4, 6 and 8, and says a repository added later is added to the token too. Test: test/live-index-install.test.mjs, committed first and failing on the old guide. The guide, the bot's GitHub App page and .solution.json are a listed coupling (.harness.json), kept by that test. The page says what the token must cover; whether the live tokens already cover all twelve is the owner's to see on GitHub. 2026-12-21: opened from the F-059-T01 work, where the owner page lists twelve repositories; section 1 (steps 3, the check loop, its expected lines, the Sources rows) says nine too. First step B-040-T01, ready; recorded in [#477](https://github.com/voidbrain/coordinator/pull/477).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Script · 2026-12-22 · Test: test/live-index-install.test.mjs, green on main |
| Reviewed | 2026-12-22 |

</details>

---

### B-036

**Derived-closing bot PRs fail check:pr-record: they name themselves in no record**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #438 and #439 merged 2026-12-16 on green CI; B-036-T01 closed 2026-12-17; record closed in #484.

| | |
|---|---|
| **Issue** | Every 2026-12-16 bot PR (gauntlet-protocol#220, project-harness#597, FPVBuddy#138, hobo#110, blocks#3) failed CI on check:pr-record: the PR number is in no record or task prs field. The sweep added it by hand on each bot branch before landing. |
| **Reproduce** | src/derived-closing.mjs writes the closed status and evidence line but not the PR number, because the PR does not exist yet when the branch is written; check-pr-record.mjs then refuses the PR. |
| **Check** | A failing test first: after opening the PR, the bot writes {pr: N, note: derived closing <date>} into each closed step's prs field on its branch and pushes, so check:pr-record passes on the bot PR's first CI run |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #438 and #439 merged 2026-12-16 on green CI; B-036-T01 closed 2026-12-17; record closed in #484. 2026-12-16: opened; first step B-036-T01. 2026-12-16: B-036-T01 implemented on branch queue/x1c-1216 (queue X1C), PR #439.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-16 |
| Verification | Script · 2026-12-22 · Test: test/derived-closing.test.mjs, green on main |
| Reviewed | 2026-12-16 |

</details>

---

### B-038

**The sweep number in a kept note counts as a PR the note names**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #472 merged 2026-12-21 on green CI; B-038-T01 closed 2026-12-21; record closed in #484.

| | |
|---|---|
| **Issue** | Review of coordinator#451 (B-037-T01): in src/derived-closing.mjs closeStep, the same-day rule ('a PR merged on the kept note's day counts when the note names other PRs and not this one') tests /#\\d+/ on the whole note, so the number in '(closing sweep #N)', the sweep's own PR (which the step may list in its prs), counts as a PR the note names. For a note naming no step PR, a step PR merged earlier that day then counts as merged after the note, and the bot closes a step a sweep had just kept open. |
| **Reproduce** | closeStep with acceptance note '2026-12-16 (closing sweep #12): kept implemented: …' and its PR #7 merged 2026-12-16T08:00Z: the step closes instead of being left open. |
| **Check** | A failing test first with that reproduction, and one where the step lists the sweep PR (the review of #472: PRs 275 and 278 merged on the note's day, note '(closing sweep #278)', as Bricks F-029-T04): the sweep PR N never counts as merged since the note, and '(closing sweep #N)' is left out only when testing whether the note names other PRs. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #472 merged 2026-12-21 on green CI; B-038-T01 closed 2026-12-21; record closed in #484. 2026-12-21: opened from the fresh-context review of coordinator#451 (B-037-T01, approved; the reviewer reproduced it); relates to B-037, whose same-day rule it corrects. First step B-038-T01; recorded in [#470](https://github.com/voidbrain/coordinator/pull/470). 2026-12-21: the review of [#472](https://github.com/voidbrain/coordinator/pull/472) at 3ee9f83 (CHANGES) found that stripping the sweep number let the sweep PR itself count as merged since the note; the check now covers a step that lists the sweep PR.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Script · 2026-12-22 · Test: test/derived-closing.test.mjs, green on main |
| Reviewed | 2026-12-21 |

</details>

---

### B-039

**The serve stale-copies test fails its cleanup in the full suite**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-22: #475 merged 2026-12-21 on green CI; B-039-T01 closed 2026-12-21 (#477); record closed in #484.

| | |
|---|---|
| **Issue** | test/stale-copies.test.mjs, 'serve removes leftover cache copies older than a day…' (B-033's evidence): in a full npm test run on 2026-12-21 (#472 branch) its t.after cleanup failed with ENOTEMPTY at l.122 (rmSync of the temp root), while the test file passed 3 of 3 runs alone. Likely cause, unconfirmed: SIGKILL ends the serve child but not processes it started (a rebuild worker or git), which still write into the temp folder while rmSync removes it. |
| **Reproduce** | npm test (full suite, parallel files): the test fails at l.122 with Error: ENOTEMPTY, Directory not empty: '<tmp>/stale-copies-serve-…'. node --test test/stale-copies.test.mjs alone passes. |
| **Check** | A failing reproduction first (for example the test run in parallel with the suite, or under load, until it fails), then a cleanup that cannot race: wait for every process the serve child started to end before removing the folder, or retry the removal; the full suite passes repeatedly. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-22: #475 merged 2026-12-21 on green CI; B-039-T01 closed 2026-12-21 (#477); record closed in #484. 2026-12-21: opened from the #472 work (B-038-T01), where the full suite failed once on this cleanup; the test is B-033-T01's evidence. First step B-039-T01; recorded in [#473](https://github.com/voidbrain/coordinator/pull/473). 2026-12-21: B-039-T01 implemented on branch queue/q2-b149. The race is not reproducible on demand, so the failing test is deterministic instead (test/remove-tree.test.mjs: a removal failing with ENOTEMPTY is retried; commit 837a768 failed with a missing module). The fix is test/remove-tree.mjs, used by the serve test's cleanup after the child's exit (retry up to 20 times, 100 ms apart); the B-033 assertions are unchanged. No push by the agent: NERV pushes and opens the PR. 2026-12-21: B-039-T01 closed: [#475](https://github.com/voidbrain/coordinator/pull/475) merged on green CI, and the full suite passed three CI runs with the fix (two on #475, main run 50851838414 at cc7f8bf). The failing test first is deterministic (the race was not reproducible on demand). Records in [#477](https://github.com/voidbrain/coordinator/pull/477).

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-21 |
| Verification | Script · 2026-12-22 · full suite green on main CI |
| Reviewed | 2026-12-21 |

</details>

---

## Closed 2026-12-23

### B-044

**README says how to start the live index and names no outdated version**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | README.md lists 8 projects in the live index line although .solution.json has 11, asks for Node 22 (package.json: 24 or later), names project-harness v13.0.0, and does not say how to start the live index. |
| **Reproduce** | Read README.md beside the code, npm and the step records on origin/main (2026-12-23); compare with .solution.json, package.json and docs/live-index-install.md. |
| **Check** | README links .solution.json and .harness.json instead of a list and a number, and gives the start command with the token files it needs, no values. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step B-044-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-062

**Reconcile 🦺 Harness 14.9.1 to 14.13.0**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: its steps are closed, their PRs merged on green CI.

| | |
|---|---|
| **Issue** | 🦺 Harness 14.13.0 is out: a safer lander and sweep, claims recovered before they expire, records-only PRs that skip the heavy CI steps. The Coordinator is on 14.9.1. |
| **Reproduce** | npm run check:freshness lists the template files changed since v14.9.1. |
| **Check** | check-harness --strict matches v14.13.0: every copied file byte-identical with the tag, adapted files carry the template diff with every project line kept; checks and CI green. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: its steps are closed, their PRs merged on green CI. 2026-12-22: opened; first step F-062-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### F-065

**Project health reads maintenance reviews kept one file each**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-23: coordinator#499 merged 2026-12-23 (8320e5d2), CI green; the service was restarted on it the same day (coordinator session).

| | |
|---|---|
| **Issue** | 🦺 project-harness:B-227-T01 writes each maintenance review as its own file, docs/agents/maintenance-reviews/<time>-<hash>.json, and leaves docs/agents/maintenance-review.json as the first one. src/health.mjs reads only the old file, so a project on that release would show its maintenance review with an old date and soon as overdue, and the rule review with it. |
| **Reproduce** | Give healthOf a project with an old docs/agents/maintenance-review.json and a newer file in docs/agents/maintenance-reviews/: the maintenance review shows the old date. |
| **Check** | project_health shows the newest review of both places, with its file as the result; a project with only the old file, or with no review, reads as today; the running service has the change before a Harness release with B-227 goes into any project. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-23: coordinator#499 merged 2026-12-23 (8320e5d2), CI green; the service was restarted on it the same day (coordinator session). 2026-12-23: opened; first step F-065-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

<a id="archive-week-2026-12-28"></a>
## Closed 2026-12-28

### B-031

**A NERV coding job's code reads the live index on 127.0.0.1:7380 without authentication**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: both steps closed: the token is needed since #418, and the owner gave it to its readers (#503).

| | |
|---|---|
| **Issue** | The live index (F-024-T04) answers its MCP read tools and screen on 127.0.0.1:7380 with no authentication, by design (loopback only). NERV's coding jobs keep loopback open in their sandbox (owner decision nerv:B-378-T03, C: NERV's own loopback services get a token, the rest stays open), so a job's code can call record_lookup, waiting_on_me or blocked_by and read every repository's record titles, private ones included, and commit them to its branch. Found by the security review of NERV PR #1758 (nerv:B-378), 2026-12-15. |
| **Reproduce** | From any local process (as a job's sandboxed code is): curl -s -X POST http://127.0.0.1:7380/mcp -H 'content-type: application/json' -H 'accept: application/json, text/event-stream' -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' answers the tool list without a token |
| **Check** | A call to /mcp or / without the index's token is refused; NERV and the owner's Claude Code still read it with the token, kept in a file a NERV job cannot read (outside its sandbox allow list); failing-first tests for no token, a wrong one and the right one |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: both steps closed: the token is needed since #418, and the owner gave it to its readers (#503). 2026-12-16: Night sweep: B-031-T01 closed. #418 merged on green CI; the live service runs main b6ed4ab since 2026-12-16 01:45Z, index-token is -rw-------, and /mcp, / and a wrong Bearer answer 401. Open: B-031-T02, the owner gives NERV and Claude Code the token (docs/live-index-install.md section 7). 2026-12-15: B-031-T01 implemented (queue CP, branch queue/cp-1215, [#418](https://github.com/voidbrain/coordinator/pull/418)): `serve` makes `<data>/index-token` (64 hex characters, mode 600) and every request to /mcp, / or any other path needs it as `Authorization: Bearer`, the screen also as `/?token=` (answered with `Referrer-Policy: no-referrer`); compared as SHA-256 digests with `timingSafeEqual`. Failing tests first (test/index-token.test.mjs: none, wrong, right, the file). Contract (docs/SOLUTION.md) and install page section 7 updated. Until the owner runs B-031-T02 after the service update, NERV, the herdr mod and the owner's Claude Code get 401. Follow-up for 𖣂 NERV: its live index card links the screen without the token (runtime-tools.ts, `new URL('/', server.url)`); with the cookie flow below the card can keep linking `/` once the owner has opened `/?token=` once in that browser, so NERV needs no change. 2026-12-15: security review of #418 fixed on the same branch, failing tests first: a token file found at start is refused (an error naming the file and the fix: delete it and restart) if it is a symbolic link, not a plain file, has any group or other mode bit, or holds less than 64 hex characters; `/?token=` with the right token answers `303` to `/` with `index_token` as an HttpOnly, SameSite=Strict cookie on `/`, accepted for the screen only (`/mcp` stays Bearer only), and a wrong, empty or off-path `?token=` answers `401` with no cookie; the Bearer scheme is matched in any case (RFC 7235). Install page sections 6 and 7: open the screen once with `?token=`, then bookmark the plain address. Residual: a browser cookie is per host, not per port, so another loopback service the browser visits at 127.0.0.1 is sent the cookie (HttpOnly keeps it from page scripts). Needs the fresh security review's sign-off before merge. 2026-12-15: opened; first step B-031-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | 2026-12-28, by a reader who did not build it, on main 3012dfc: test/index-token.test.mjs passes, and the running service answers 401 without a token on /mcp and on /. |
| Reviewed | 2026-12-15 |

</details>

---

### B-043

**AGENTS.md and README.md list fewer components than .solution.json**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: B-043-T01 closed: #481, #482.

| | |
|---|---|
| **Issue** | AGENTS.md (Architecture) names eight components and README.md (component table) seven, while .solution.json holds eleven: clay, blueprints and blocks are missing from both, bricks from README.md. Found in the B-040-T01 work. |
| **Reproduce** | Compare the Components line of AGENTS.md and the table of README.md with the repository ids in .solution.json. |
| **Check** | Both name every component of .solution.json, or point to it without a copied list. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: B-043-T01 closed: #481, #482. 2026-12-22: opened; first step B-043-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | 2026-12-28, by a reader who did not build it, on main 3012dfc: AGENTS.md and README.md name every component of .solution.json. |
| Reviewed | 2026-12-22 |

</details>

---

### B-046

**Agent rules describe the project as it is on main**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: B-046-T01 closed: #501.

| | |
|---|---|
| **Issue** | AGENTS.md says to write a cross-repository record in docs/BACKLOG.md, a generated file that Git ignores; the audit procedures wait for the alert contract, which exists, and name closed records. |
| **Reproduce** | Read the lines named in the Issue at the commit before this fix, against the files, scripts, records and GitHub settings they describe (prompt audit, 2026-12-23). |
| **Check** | The rule names docs/work/records/; the audit links the alert contract; no procedure names a closed record as the place to report. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: B-046-T01 closed: #501. 2026-12-23: opened; first step B-046-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | 2026-12-28, by a reader who did not build it, on main 3012dfc: AGENTS.md names docs/work/records/ as the place to write; the audit procedure links the alert contract. |
| Reviewed | 2026-12-23 |

</details>

---

### F-034

**Live index, phase 2: IDs, derived step closing, decisions pending, no header catch-up**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: all six steps closed; S11 was not built, by the owner's answer of 2026-12-15.

| | |
|---|---|
| **Issue** | Planned in the decision page (decisions/live-index.md, "Steps, if approved", S9 to S11) but not a record yet. Owner 2026-12-03 in a 𖣂 nerv session agreed to record it, with one addition: the backlog header move and reconciliation log, bookkeeping the phase-1 measurements count, are not covered by S9 to S11. |
| **Reproduce** | Read decisions/live-index.md: phase 2 is a table row with no record; 𖣂 nerv's 2026-12-03 reconciliation still moved the header and listed 48 PRs by hand. |
| **Check** | S9 ID reservation, S10 derived step closing with one batched bot PR per repository per day, and the header rule (freshness warns only on a merged PR whose step is still open; project-harness:F-123), each released and in use; starts after F-024-T08's measurements and F-020-T04/T05 accept the rule changes. S11 (decisions pending) is not built: 𖣂 NERV's Your turn tab is the place (owner, 2026-12-15). |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: all six steps closed; S11 was not built, by the owner's answer of 2026-12-15. 2026-12-21: Reconcile sweep 2026-12-21: F-034-T03 stays open as an owner step. #435 merged the copy-paste page (docs/live-index-install.md section 8). Signs the token is in place: the service's data folder has a github-write-token file dated 2026-12-16, and the service log shows the daily bot opening PRs (nerv#2050 on 2026-12-19). The owner confirms and replies ok to close it. 2026-12-16: Night sweep: F-034-T01 (#426; the live service created reservations.sqlite on 2026-12-16 01:26 CET) and F-034-T05 (#430) closed on green CI. Open: F-034-T02 and the owner's F-034-T03. 2026-12-15: F-034-T01 (S9, reserve_id) implemented in [#426](https://github.com/voidbrain/coordinator/pull/426). 2026-12-15, not run (queue CP, branch queue/cp-1215, [#418](https://github.com/voidbrain/coordinator/pull/418)): F-034-T01, F-034-T02 and F-034-T04 skipped. The measurements are in, but the phase 2 decision has no recorded owner answer ("The decision stays the owner's, through F-034"), phase 2 changes rules (naming PRs by hand, closing after CI, choosing IDs), S9 and S11 add the first writes to an index decided read-only (F-025, decision b), and S10's write token or GitHub App is an owner choice. New owner step F-034-T06 asks the decision; T01, T02 and T04 now depend on it. 2026-12-15: F-024-T08's [two weeks of measurements](../reviews/live-index/2026-12-15.md) are in: ID collisions rose to 22 (8, then 14 a week), "name PR" commits stay at about one per merged PR, mechanical bookkeeping PRs 9.6% against a target under 5%. F-020 closed on 2026-12-02, so this record holds the phase 2 decision ([#416](https://github.com/voidbrain/coordinator/pull/416)). 2026-12-03: opened on the owner's instruction in a 𖣂 nerv session. Waits on F-024-T08 and F-020. 2026-12-15 (~22:30 CET), phase 2 decision (F-034-T06, recorded in [#422](https://github.com/voidbrain/coordinator/pull/422)): owner in chat: "all first 2 ok. Pending decisions, isnt it already the 'your turn' page in nerv?". S9 (F-034-T01, ID reservation) and S10 (F-034-T02, closing steps on a green merge) accepted and may start; a write token or GitHub App for the bot PRs stays the owner step F-034-T03. S11 is not built as a separate tool: 𖣂 NERV's Your turn tab already lists the owner's open decision steps from every repository through the live index's work_graph, so F-034-T04 closed, not built. F-034-T06 (added by [#418](https://github.com/voidbrain/coordinator/pull/418)) closed on this answer in [#426](https://github.com/voidbrain/coordinator/pull/426). 2026-12-16 (queue QA5, branch queue/qa5-1216, [#435](https://github.com/voidbrain/coordinator/pull/435)): F-034-T02 (S10) implemented: src/derived-closing.mjs and one daily bot PR per repository from serve, built and tested with a fake GitHub client; it writes nothing until the owner places the write token (F-034-T03, [docs/live-index-install.md](../live-index-install.md), section 8). Needs a fresh-context design review before landing. Review fixes on the same branch: no new bot PR while an earlier one is open, main's PRs must match the cache, manual cues read in acceptance too. The bot checks neither flake history nor live wiring, so a human review of each bot PR is that check. 2026-12-15 (queue XB, branch queue/xb-1215, [#430](https://github.com/voidbrain/coordinator/pull/430)): F-034-T05 (header rule) implemented: workItems.views "live" adopted from project-harness:F-123, no ledger header and no published views; freshness reads merged PRs per step. PR / evidence: Plan: [#176](https://github.com/voidbrain/coordinator/pull/176); [#251](https://github.com/voidbrain/coordinator/pull/251); [#255](https://github.com/voidbrain/coordinator/pull/255)

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-03 |
| Verification | 2026-12-28, by a reader who did not build it, on main 3012dfc: the reservation and derived-closing tests pass; both are in use (the bot's daily PRs, last #518); workItems.views is live. A closing that a note should have stopped is B-045. |
| Reviewed | 2026-12-03 |

</details>

---

### F-060

**A PR that changes only records skips the heavy CI steps**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: F-060-T01 closed: #483, #490.

| | |
|---|---|
| **Issue** | CI runs every step on every PR (0.7 min, 1 job, median of eight runs on 2026-12-22), also when only records changed: the verification planner is off here. Owner 2026-12-22 in chat, about running only the tests a change needs: "shouldnt have been already ??", then "on on all". |
| **Reproduce** | Open a PR that changes only docs/work/**: every test step runs. |
| **Check** | A records-only PR skips the heavy steps, says so in the job summary and still reports every check under its own name; any other change, a train, a push to main and a failed plan run everything. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: F-060-T01 closed: #483, #490. 2026-12-22: opened; first step F-060-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | 2026-12-28, by a reader who did not build it: both kinds of CI run are named in the step (51136615729 for records only, 51128077733 for code), and verification is on at the records level on main 3012dfc. |
| Reviewed | 2026-12-22 |

</details>

---

### F-064

**The live index accepts a step's landing history (next 🦺 Harness release)**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-28: F-064-T01 closed: #490, #491.

| | |
|---|---|
| **Issue** | The Coordinator reads every project's steps with its own copy of the Harness tools. A copy from before the release with project-harness:F-155-T06 refuses a step that has the history field, so that project's record drops out of the live index as a problem. The Harness lander starts writing the field with project-harness:F-155-T03, which waits for this step. |
| **Reproduce** | Give an invented step a history entry and read its project with the Coordinator's tools/backlog-index.mjs: Invalid task identity/status. |
| **Check** | The Coordinator runs the first Harness release with project-harness:F-155-T06; an invented step with evidence, results and history is in the live index with its values and gives no problem row; the running service has the update. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-28: F-064-T01 closed: #490, #491. 2026-12-22: opened; first step F-064-T01. 2026-12-22: F-064-T01 done by #490 (F-062-T01, Harness 14.13.0). Left: read F-064-T01 once from the running service, with the index token, after this record is on main.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-22 |
| Verification | 2026-12-28, by a reader who did not build it, on main 3012dfc: test/harness-step-fields.test.mjs passes; the read from the running service is in the step, 2026-12-26. |
| Reviewed | 2026-12-22 |

</details>

---

## Closed 2026-12-30

### B-033

**Rebuilds leave index.sqlite.*.next files in the live data folder**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: test/stale-copies.test.mjs. B-033-T01: test/stale-copies.test.mjs. Read live on 2026-12-30: the copy of 2026-12-24 is gone, and the only .next file is of 2026-12-29 21:43, made by the restart of that minute, less than a day old. A restart can always leave one such copy, so the live line is read as "none older than a day", which is what B-033-T02 builds; B-033-T02: test/stale-copies.test.mjs:88-150 (an old copy goes while serve runs, a fresh one stays), green in main run 52662833857 (7793769b).

| | |
|---|---|
| **Issue** | On 2026-12-15 the live index's data folder held 15 index.sqlite.<uuid>.next files (about 3 MB each, dated 2026-12-13 to 12-14): rebuild copies that were never moved over the cache nor removed. Likely cause, unconfirmed: a rebuild stopped by the B-030 timeout (the worker is terminated) never reaches rebuildOne's finally that removes its .next copy. |
| **Reproduce** | ls ~/.coordinator-index/*.next on the base that runs the index (read only; never touch the live folder from a session). |
| **Check** | A failing test first: a rebuild stopped mid-way (timeout or worker exit) leaves no .next file; serve removes leftover .next files older than a day at start; the live folder holds none a day after the release. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: test/stale-copies.test.mjs. B-033-T01: test/stale-copies.test.mjs. Read live on 2026-12-30: the copy of 2026-12-24 is gone, and the only .next file is of 2026-12-29 21:43, made by the restart of that minute, less than a day old. A restart can always leave one such copy, so the live line is read as "none older than a day", which is what B-033-T02 builds; B-033-T02: test/stale-copies.test.mjs:88-150 (an old copy goes while serve runs, a fresh one stays), green in main run 52662833857 (7793769b). 2026-12-28: B-033-T02 implemented (branch coding/job-b-033-t02-00932a72): serve now also runs removeStaleCopies every hour (sweepStaleCopies in src/live-index.mjs, started in src/cli.mjs), so a copy older than a day goes within a day without a restart; a younger one, which a running rebuild may use, stays. Evidence: test/stale-copies-running.test.mjs, committed first and failing before the fix. Review of #517 the same day: a log that cannot be written (a full disk) made the hourly look end the service; it no longer does, and test/stale-copies.test.mjs now covers the look of a real `serve`. 0 h agent remain. Open: B-033-T01's live check (the live folder holds none a day after the service runs this code), an owner/base look. 2026-12-16: Night sweep: B-033-T01 stays implemented. #431 merged 2026-12-15 on green CI and the service restarted on it at 23:24Z (log), then on main b6ed4ab at 2026-12-16 01:45Z. Read-only check at 2026-12-16 01:47Z: ~/.coordinator-index holds 0 .next files (the 15 copies of 12-13 and 12-14 are gone). The Check asks for none a day after the release, so the step closes on the same check run on or after 2026-12-17 00:30 CET: ls ~/.coordinator-index/ | grep -c next answers 0. 2026-12-15: review of #431 applied: removeStaleCopies matches only index.sqlite.<uuid>.next and its -journal (index.sqlite.next and index.sqlite.backup.next stay), and logs and skips an entry it cannot stat or remove (a folder, a dangling link, a copy renamed meanwhile, no permission) and an unreadable folder, so serve always starts. Failing tests first (commit 4ad36a1). 2026-12-15: B-033-T01 implemented in #431 (branch queue/xh-1215): rebuildInWorker removes the copy and its journal on every worker exit (answer, abort or crash), not only after an abort; serve removes index.sqlite.*.next and .next-journal files older than a day when it starts (removeStaleCopies in src/live-index.mjs), keeping younger ones that may belong to a running rebuild. Evidence: test/stale-copies.test.mjs (a worker that exits right after the copy, and a real `cli serve` child with old, fresh and unrelated files); it failed before the fix (commit 0e83295). Open: the live folder holds none a day after the release (read-only check of ~/.coordinator-index after the service runs this code for a day). 2026-12-15: opened; first step B-033-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-15 |
| Verification | Pending |
| Reviewed | 2026-12-22 |

</details>

---

### B-045

**Derived closing closes a step whose acceptance still asks for something a merge cannot prove**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: test/derived-closing.test.mjs. B-045-T01: test/derived-closing.test.mjs, run by this reader on 2026-12-30 at 7793769b: green.

| | |
|---|---|
| **Issue** | src/derived-closing.mjs (F-034-T02) closes an implemented step when its named PRs merged on green CI, unless a line of its validation or acceptance matches MANUAL, LATER or LIVE or a kept note. An open condition in other words passes: 'Shown by one CI run of each: a records-only PR and a code PR', or a note ending 'Open: one CI run of each kind'. 'Left open:' and similar notes are not read either. |
| **Reproduce** | Blueprints F-027-T01 on main bf43aff (2026-12-23): its acceptance asks for one CI run of a records-only PR and one of a code PR, and its last note says 'Open: one CI run of each kind'; the bot PR blueprints#109 closed it on #96 and #107 alone. Owner checks and live checks worded outside the patterns pass the same way. |
| **Check** | A failing test committed first: closeStep leaves open a step whose acceptance asks for a CI run of each kind, says 'Open:' or 'Left open:' for something not yet shown, or names a live or owner check, with the wording of blueprints F-027-T01 as a fixture; the steps the current tests close still close; npm test and CI pass |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: test/derived-closing.test.mjs. B-045-T01: test/derived-closing.test.mjs, run by this reader on 2026-12-30 at 7793769b: green. 2026-12-23: opened; first step B-045-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-047

**The tests leave their temporary folders on the Mac**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: test/test-temp.test.mjs. B-047-T01: test/test-temp.test.mjs, green in main run 52662833857 (7793769b).

| | |
|---|---|
| **Issue** | `test/reorder.test.mjs` (line 116) and `test/area-edit.test.mjs` (line 167) make a folder with a Git repository per test and never remove it. On 2026-12-23 the owner's Mac held 1,860 `reorder-` and 411 `area-edit-` folders, all older than two days; every scan of its temporary folder is slow. |
| **Reproduce** | Count the folders named above in the temporary folder, run the test file, count again. |
| **Check** | After the test run the temporary folder holds no new folder of ours, also when a test fails. NERV's way, one temporary folder for each test file's process (nerv:B-596), covers every file at once. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: test/test-temp.test.mjs. B-047-T01: test/test-temp.test.mjs, green in main run 52662833857 (7793769b). 2026-12-23: opened; first step B-047-T01. 2026-12-29: B-047-T01 implemented; test processes use and remove their own temporary folders.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-23 |
| Verification | Pending |
| Reviewed | 2026-12-23 |

</details>

---

### B-054

**The live index contract says what the service does**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P3 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: every step read on main and closed. Test: test/owner-tools.test.mjs. B-054-T01: docs/SOLUTION.md:199-221 lists reserve_id with input and output, says which tool writes, and defines snapshot and updated; AGENTS.md names both writes. No test: documents only; B-054-T02: test/owner-tools.test.mjs:230, green in main run 52662833857 (7793769b).

| | |
|---|---|
| **Issue** | docs/SOLUTION.md describes the live index as it was before phase 2: no tool writes, reserve_id is missing, and snapshot is called the oldest read time while the code answers the newest. Because it is the newest, the snapshot-age row may also stay fine while one repository has not been fetched for days (not reproduced). |
| **Reproduce** | Compare "Live index contract" in docs/SOLUTION.md with RESERVE in src/mcp.mjs and with head in src/read-tools.mjs (architecture review 2026-12-28, findings 2 and 3). |
| **Check** | The contract, the loop table, the alert contract's opening and AGENTS.md agree with the code; a test shows what snapshot-age answers when one repository is stale |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: every step read on main and closed. Test: test/owner-tools.test.mjs. B-054-T01: docs/SOLUTION.md:199-221 lists reserve_id with input and output, says which tool writes, and defines snapshot and updated; AGENTS.md names both writes. No test: documents only; B-054-T02: test/owner-tools.test.mjs:230, green in main run 52662833857 (7793769b). 2026-12-28: opened from the [architecture review](../reviews/architecture/2026-12-28.md); steps B-054-T01 (the texts) and B-054-T02 (the stale repository). 2026-12-28: #524 corrects docs/SOLUTION.md (B-054-T01) and makes snapshot-age go by the repository not fetched for longest (B-054-T02; reproduced: with one repository three days old the row read fine). Left in B-054-T01: the live index line of AGENTS.md, still "read-only" and "never writes a record". A change there needs a maintenance review, which needs a timed Harness reconciliation of the last seven days; the newest is of 2026-12-21. It goes with the next reconciliation: "`reserve_id` writes only number reservations in its own store, and with a separate write token the service opens at most one daily closing pull request per repository and never merges it".

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-051

**The live index answers every request, whatever its address**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #515 and #516 merged on green CI with the failing test first: a request whose address cannot be read is answered and the next one too. Test: test/index-token.test.mjs.

| | |
|---|---|
| **Issue** | An address that src/mcp.mjs cannot read has no answer of its own. Found in the full audit of 2026-12-28 with a server of the audit's own and an invented cache; the running service was not tried. |
| **Reproduce** | In a test, start mcpServer on a free port and ask for addresses that are no usable path; the auditor has the exact form for the builder. |
| **Check** | A failing test committed first: every request with an unusable address is answered (400, or 401 without the token) and the next request is answered as before; npm test and CI pass |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #515 and #516 merged on green CI with the failing test first: a request whose address cannot be read is answered and the next one too. Test: test/index-token.test.mjs. 2026-12-28: opened; first step B-051-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

### B-052

**Only the bot's own PR counts as the open bot PR**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P2 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-30: Read against the Check on 2026-12-30: #515 and #516 merged on green CI with the failing test first: only a pull request from this repository counts as the bot's. Test: test/derived-closing.test.mjs.

| | |
|---|---|
| **Issue** | openBotPr in src/derived-closing.mjs knows the bot's PR by its branch name alone, while findPr beside it also asks for the repository's owner. The daily closing should hold only for a PR of the repository itself. |
| **Reproduce** | Give githubWriter an invented list of open PRs whose only bot/close-steps- branch is in another repository: openBotPr answers that PR (audit 2026-12-28). |
| **Check** | A failing test committed first: an open PR whose head is in another repository is not the bot's; the bot's own open PR still holds the next one; npm test and CI pass |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-30: Read against the Check on 2026-12-30: #515 and #516 merged on green CI with the failing test first: only a pull request from this repository counts as the bot's. Test: test/derived-closing.test.mjs. 2026-12-28: opened; first step B-052-T01.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-28 |
| Verification | Pending |
| Reviewed | 2026-12-28 |

</details>

---

## Closed 2026-12-31

### B-055

**A project the live index cannot read stays with its last good rows**

| Signal | Priority | Status | Effort |
|:---:|---|---|---|
| 🔵 | ◻️ P1 | Closed | 🟢 Small |

💻 **→ Human action required: No**<br />Closed 2026-12-31: Test: test/service-age.test.mjs (4 tests pass, committed failing first: c98434e, 7b334de). Review: independent review of PR #546 on 2026-12-30 (see record notes). Main: src/service-age.mjs, src/cli.mjs:132-139 (running commit), src/read-tools.mjs:1033 (project_health service).

| | |
|---|---|
| **Issue** | On 2026-12-29 harness 17 gave eight projects a setting that the running service, some hours older, refused. It dropped all their rows: NERV showed 0 open steps for them, the areas table had 10 lines instead of 58, and the gap review listed everything. The states of their pull requests were lost with the rows, so the next start asked GitHub for each one by itself, about 6,800 requests, and stops a project after 15 minutes: the largest could not come back. |
| **Reproduce** | `node --test test/first-read.test.mjs` on the commit before the repair. |
| **Check** | A project whose settings cannot be read keeps its last good rows and `updated` names the reason; many unknown pull requests are read as pages of the list; a service older than what is merged is named. |

<details>
<summary>Next action, estimates and evidence</summary>

**Next action / closure evidence:** Closed 2026-12-31: Test: test/service-age.test.mjs (4 tests pass, committed failing first: c98434e, 7b334de). Review: independent review of PR #546 on 2026-12-30 (see record notes). Main: src/service-age.mjs, src/cli.mjs:132-139 (running commit), src/read-tools.mjs:1033 (project_health service). 2026-12-29: opened and repaired (B-055-T01). Left: B-055-T02, a running service older than main is named before anyone sees wrong numbers. 2026-12-29: B-055-T02 built on branch coding/b-055-t02-177d5ff8: the service records the commit it started from, and project_health gives `service` (running commit, main's, since when) when main has newer code under src/ or tools/; test/service-age.test.mjs, committed failing first. It takes effect after the next restart of the service. 2026-12-30, after an independent review of #546: `since` is the first merge into main that brought newer code, no longer the date of a branch's own oldest commit; what cannot be known is `state: unknown` with its reason, and null only means that the service has main's code. Tests run failing first.

**Estimates:** No remaining effort.

| Field | Value |
|---|---|
| PR / evidence | — |
| Components | — |
| Decisions | — |
| Opened | 2026-12-29 |
| Verification | Pending |
| Reviewed | 2026-12-29 |

</details>

---
