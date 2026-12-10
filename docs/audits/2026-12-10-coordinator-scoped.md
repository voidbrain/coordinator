# Audit: coordinator-scoped, 2026-12-10

| | |
|---|---|
| Designation | **Scoped** (six areas: code, logic, tests, harness, security, delivery). The full audit of 2026-12-03 reached its 7-day limit today for these six areas and failed CI's "Scope-aware audit evidence" step on every PR (coordinator#326, [B-023](../work/records/B-023.md)); documentation and backlog stay fresh from [2026-12-07-cross-project.md](2026-12-07-cross-project.md) and are not re-audited here. |
| Baseline | main `2ab847cf96c5c34e49b65f27366682cc6d9f51c1` (after #325) |
| Reviewed | 2026-12-10, 14:00 to 14:43 UTC |
| Manifest | [2026-12-10-coordinator-scoped.audit.json](2026-12-10-coordinator-scoped.audit.json) |
| Scope | This repository only: the live index (`src/`), the project tools, tests, workflows and the harness copy, as changed since the 2026-12-03 baseline `df3ab81` (522 commits; 23 files under `src/`, +2,962 / −206 lines). Component repositories are not audited; open PR #326 (F-040-T03) is outside the baseline. |
| Previous | [2026-12-03-coordinator-full.md](2026-12-03-coordinator-full.md) |

## Scope and method

Commands at the baseline in a clean worktree after `npm ci`: `npm test` (211 tests, 211 pass, none skipped), `npm run lint` (clean), `npm audit` (0 vulnerabilities), `npm outdated`, `node tools/check-audits.mjs`, `npm run check:freshness`, `node tools/check-harness.mjs --strict`, and a byte comparison of the 72 `copied` harness files with the template tag v12.8.0. GitHub read with `gh`: all 663 workflow runs since 2026-12-03, open code-scanning, Dependabot and secret-scanning alerts, branch protection on `main`, open PRs and remote branches. Code read: every `execFile`/`execFileSync` and every SQL statement built from a string in `src/`, the MCP argument checks in `src/read-tools.mjs` (`parse`, `filesAt`, `ideaFiles`, `record_document`), `src/mcp.mjs` (Host and Origin checks), `src/claims.mjs` and the head of `src/area-edit.mjs`; the patterns and state words defined in more than one module. The running service was asked read-only over loopback: `tools/list`, `record_document coordinator:F-043-T01`, a request with `Host: evil.example` and one with a foreign `Origin`.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | Every child process in `src/` runs `git` with an argument list, never a shell; paths and commits passed to `git cat-file` come from the cache, not from tool arguments; SQL built from strings uses constant table and column names only (`areas.mjs`, `health.mjs`); no TODO or FIXME in `src/`; lint clean. The same label pattern is defined in three modules and the step reference in two, and "open" and "finished" are three different state sets (finding 4). | `health.mjs`, `work-graph.mjs`, `gap-review.mjs`, `positions.mjs`, `proposals.mjs`, `owner-view.mjs` and `step-dates.mjs` judged by their tests and the live answers, not read line by line. Copied template tools judged by their outputs. |
| logic | checked | The live index path end to end on the running service: snapshot 14:39:09 UTC, every source fetched within 6 minutes with no error, `record_document` answers the step's JSON at the cached commit; twelve read tools listed. Every new module has its own test file except `claims.mjs`, `order.mjs` and `merged-prs.mjs`, tested through `category-claims`, `solution-order`, `screen`, `work-stats` and `backfill-merged`. | Reorder and area-edit jobs judged by their tests only (they run behind 𖣂 NERV's gate). |
| tests | checked | 211 tests pass in 25 s (107 at the previous audit); no `skip` or `todo`; fixtures are local git repositories with invented names, no network; bug records B-016, B-018, B-019, B-021 and B-022 have failing-first tests in their PRs. The single-assertion test files assert whole results (`deepEqual` on lists). | Still no coverage tool for `src/` (report only, as on 2026-12-03). No browser or device tests apply here. |
| harness | checked | On v12.8.0; all 72 `copied` files match the v12.8.0 tag byte for byte. v12.9.1 is out; the reconcile waits until the template backlog is empty (16 open records), as session start says. Maintenance evidence current (2026-12-10). The v12.8.0 `solution.mjs` cannot read the ⏳ cue 12.9.x ledgers write (finding 7). The audit expired for six areas at once again and failed every PR (finding 5). | `check-harness --strict` compares with the newest tag and so reports drift until the reconcile; the per-file comparison above is against the project's own version. Rule-load budgets not re-measured. |
| security | checked | Live: a foreign `Host` gets 421 on `/` (B-010 holds), a foreign `Origin` gets 403 on `/mcp`. Tool arguments validated by pattern, length and known names (`search` lists, `work_stats` days 1 to 92). Workflows `contents: read`, actions pinned to commit SHAs, Dependabot watches the actions weekly. `main` protected (required check `check`, admins included). `npm audit` 0; Dependabot 0 and secret scanning 0 open alerts. One code-scanning alert open (finding 1). | No live attack testing beyond the two requests above; token scopes are not visible to the API. |
| delivery | checked | 663 runs since 2026-12-03: CI 374 (152 on `main`, all green; 60 PR runs failed, each fixed before its merge except #326, which waits on this audit), CodeQL 215 green, Maintenance freshness 7 scheduled runs green, Refresh solution views 5 runs (last 2026-12-05 10:46, retired by F-033-T06 the same day). A PR and four branches are left over from retired or failed jobs (findings 2, 3). | Scheduling observed through run history only. |

## Findings

| # | Classification | Area / location | Evidence | Impact / confidence | Recommendation | Owner |
|---|---|---|---|---|---|---|
| 1 | Clue (flagged, not exploitable as read) | security: `tools/work-usage.mjs:975` (copied) | Code-scanning alert #1, js/regex-injection, high, open since 2026-12-05: `new RegExp('^' + opts.item + …)`; `opts.item` is limited to `unallocated` or `B-/F-\d{3}` on the line before. | Not reachable with a crafted value; the alert stays open on every project that copies the tool. High confidence. | Fix in the template; arrives here on the reconcile. Dismissing the alert is the owner's (ask first). | 🦺 project-harness:B-142 |
| 2 | Annotation, owner decision | delivery: PR #243, branch `chore/refresh-solution-views` | #243 "chore: refresh solution views" opened 2026-12-05 10:46 by the refresh workflow that F-033-T06 retired the same day; still open, green. | Clutter in open PRs and in project_health's merged-branch and PR counts. High confidence. | Close #243 and delete its branch (not created by an agent session: owner asks first). | [B-024](../work/records/B-024.md) |
| 3 | Clue | delivery: branches `reorder/1796254352996`, `reorder/1796254391571`, `reorder/1796513018335` | Three reorder commits by 𖣂 NERV's solution order job (2026-12-03, 2026-12-06), not in `main`, and no PR in any state names them. NERV's `pushBranchAndOpenPr` pushes first and leaves the pushed branch when the PR is not opened. Why the PR was not opened is unknown. | Branches pile up after each failed reorder; the owner may think a reorder is pending. Medium confidence on the cause. | Delete the three branches (owner, B-024); NERV deletes its pushed branch when the PR is not opened, failing test first. | [B-024](../work/records/B-024.md); 𖣂 nerv:B-311 |
| 4 | Improvement proposal | code: `src/areas.mjs`, `src/area-edit.mjs`, `src/read-tools.mjs`, `src/macro-areas.mjs`, `src/reorder.mjs`, `src/positions.mjs`, `src/gap-review.mjs` | The kebab label `/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/` is defined three times (and `macro-areas.mjs` uses a looser `/^[a-z][a-z0-9-]*$/`, which accepts `a--b` and a trailing `-`); the step reference `/^[a-z][a-z0-9-]*:[BF]-\d{3}(?:-T\d{2})?$/` twice; open and finished statuses as three different sets (`area-edit.mjs:14`, `gap-review.mjs:96`, `read-tools.mjs:741`). | No wrong answer found; a later change to one copy can make the tools disagree on what a label or a finished step is. Value low to medium, cost about 1 h, risk low (tests cover each use). | Proposed, not accepted: one small module for the shared patterns and state words. Success: one definition each, the same 211 tests pass unchanged. | Report only (proposal) |
| 5 | Repeated friction | harness, delivery: audit expiry | The 7-day limit failed every Coordinator PR again today (as on 2026-12-03, finding 5 there), and the template's own on 2026-12-08 (🦺 project-harness:B-146). `check:freshness` warns only once the areas are due. | A day's PRs wait on an audit; a queue's PR (#326) waited here. | Report only; an early warning a day or two before the limit is the template's to decide (B-146 covers the missing error line only). | Report only |
| 6 | Annotation | delivery: dependencies | `npm outdated`: eslint 10.15.0 → 10.16.0, prettier 3.10.1 → 3.10.2 (the same as on 2026-12-03). | None now. | Take with the next dependency change. | Report only |
| 7 | Confirmed defect | harness, delivery: `tools/solution.mjs` (copied, v12.8.0) | `npm run check:solution` exits 1: `nerv:F-004: unsupported summary`, `project-harness:B-140: unsupported summary`. Both ledgers (on 12.9.x) mark a waiting owner step with ⏳ before the owner face (🦺 project-harness:B-156, 12.9.0); the v12.8.0 copy does not strip it. | A local `check:fast` fails for every Coordinator session; CI is not affected (its solution step is offline) and the live index reads both records. High confidence. | Reconcile to 12.9.1 or newer; owner question in the step (the reconcile otherwise waits on the template backlog). | [B-025](../work/records/B-025.md) |

## Recommendations

Land this audit so #326 and the queues' Coordinator PRs can land. The owner decides B-024-T01 and B-025-T01's question; NERV fixes nerv:B-311. The harness reconcile to v12.9.1 (or later) waits on the template backlog as its rule says.

## Backlog references

New: [B-024](../work/records/B-024.md) (findings 2, 3), [B-025](../work/records/B-025.md) (finding 7), 𖣂 nerv:B-311 (finding 3, in 𖣂 NERV's Queue C batch 1 PR). Cited: 🦺 project-harness:B-142 (finding 1), 🦺 project-harness:B-146 (finding 5). This audit is [B-023](../work/records/B-023.md)-T01.

Prior findings, current disposition: 2026-12-03 finding 2 → B-010 closed, verified live today (421 on a foreign Host); finding 4 (F-024 over budget) unchanged, report only; finding 5 repeats (finding 5 here); finding 6 unchanged (finding 6 here).

## Checks performed

`npm ci`, `npm test`, `npm run lint`, `npm audit`, `npm outdated`, `node tools/check-audits.mjs`, `npm run check:freshness`, `npm run check:solution` and the other `check:fast` parts, `node tools/check-harness.mjs --strict`, a byte comparison of the copied files with v12.8.0, `gh run list` (663 runs), `gh api` for code-scanning, Dependabot and secret-scanning alerts and branch protection, `gh pr list`, `git ls-remote --heads origin`, and four read-only requests to the running service.

## Deferred work

The documentation and backlog areas (fresh from 2026-12-07). The ledger header is 158 merged PRs behind `main`; that is the backlog area's, and 🚦 Coordinator:F-034 and F-041-T02 (built views) remove the header catch-up.

## Limits

Seven `src/` modules were judged by their tests and live answers, not read line by line; copied template tools by their outputs. No live attack testing beyond the two requests above. No audit promises that every defect has been found.
