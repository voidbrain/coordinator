# Audit: coordinator-full, 2026-12-13

## Baseline

Commit `95a080719a1437263478c1b8fe8ea1ed638e4297`; full audit (code, logic, tests, documentation, harness, security, delivery, backlog). Asked by the 2026-12-13 gap review, proposal 11 (the last full audit was 2026-12-03; [2026-12-10](2026-12-10-coordinator-scoped.md) was scoped). The live service was read through a copy of `~/.coordinator-index/index.sqlite`, never the live file.

## Scope and method

Everything changed since the 2026-12-10 baseline `2ab847c` (36 files under `src/`, `test/` and `tools/`, 1,785 lines added) was read by diff; the serve path (`src/cli.mjs`, `src/poller.mjs`, `src/live-index.mjs`, `src/clones.mjs`, `tools/backlog-index.mjs`) was read in full after the owner reported at 23:05 that 𖣂 NERV's Workshop could not reach the Coordinator. The read tools were timed on a copy of the live cache, and one repository's rebuild was profiled stage by stage against the service's own clones. Full `npm test`, `check:fast`, the dependency audit, tooling, maintenance and backlog checks ran on the baseline; CI, CodeQL, code-scanning and Dependabot results since 2026-12-10 14:43 UTC were read from GitHub. Every active record (15) and its open steps was read against merged PRs and main CI.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | Diff since `2ab847c` read; no TODO, FIXME or XXX in `src/`, `service/` or `test/`; lint clean. Findings 1 and 2 (rebuilds in the serving process). | Copied harness tools judged by their outputs and the template's own review. |
| logic | checked | Live path end to end on a copy of the cache (snapshot 2026-12-13T22:04Z): record_lookup 0.3 s, work_graph 2 s, project_health 7.6 s, trend_stats 4.2 s with audits read from the service's clones. The same tools on the live service took 54 s and more than 60 s (finding 1). | The live service itself was not called from here; the owner's and the coordinator's measurements are quoted. |
| tests | checked | 223 tests, all passing alone; one fails under machine load (finding 3, 6 of 6 parallel runs failed, fixed in #367); a new cross-part test proves reads answer while a rebuild blocks (finding 1, #368). | No coverage tool for `src/`. |
| documentation | checked | README, AGENTS.md and `docs/live-index-install.md` commands all exist in package.json; one stale path (finding 5, fixed here). | Generated views on `backlog-views` judged by their workflow runs, not reread. |
| harness | checked | Harness 13.1.1 (#361); `check-harness --strict` green in #361's CI; tooling and maintenance checks pass. | The local template clone is 11 commits behind its remote, so `check-harness --strict` was not rerun here. |
| security | checked | Dependency audit: no high or critical finding; Dependabot alerts 0; code-scanning alert #1 still open (finding 4); no repository secrets remain (owner deleted `REFRESH_TOKEN`, gap review proposal 17). | Host and Origin checks judged by their tests (B-010), not called live. |
| delivery | checked | Since 2026-12-10 14:43 UTC: CI 133 runs (40 on main, none failed; 42 PR runs failed, each fixed before merge), CodeQL 139 green, Backlog views 11 green, Maintenance freshness 3 green. Two merged branches are still on the remote (finding 6). | Merge is not a running service: the live service runs `4d5d3a6` and needs a fast-forward for each merged `src/` change (owner step). |
| backlog | checked | 15 active records read; 4 archived tonight in #366; repeat budget and lifecycle warnings (finding 7). | Component backlogs are out of scope here (the gap review and cross-project audit cover them). |

## Findings

| # | Classification | Area / location | Evidence | Impact / confidence | Recommendation | Owner |
|---|---|---|---|---|---|---|
| 1 | Confirmed defect | logic, code: `src/cli.mjs` serve, `tools/backlog-index.mjs` buildLocal, `src/health.mjs`, `src/step-dates.mjs` | Each repository's rebuild ran in the serving process. For nerv alone: buildLocal 25 s (git archive of 86 MB, readSnapshot 16 s synchronous), addHealth 10 s, addStepDates 4.5 s. A poll over 11 repositories held the event loop for minutes, past 𖣂 NERV's 20 s client timeout. | The Workshop could not reach the Coordinator (owner 2026-12-13 23:05). High confidence. | Rebuild in a worker thread; answer open work first in pages | [B-030](../work/records/B-030.md) (T01 in #368, T02 paged answers) |
| 2 | Confirmed defect | logic: `src/poller.mjs` rebuild bound | A rebuild past `rebuildMs` was reported as timed out but kept running. Seven `.next` copies are left in the service's data folder, dated 2026-12-02 to 2026-12-13. | Work piled up in the serving process; disk clutter. High confidence. | Abort terminates the worker and removes its copy (B-030-T01). The owner may delete the seven old copies. | B-030-T01; the old files are the owner's |
| 3 | Confirmed defect (test) | tests: `test/serve-loop.test.mjs` | The stub scaled the 15-minute rebuild bound to 1.5 s, which real fixture rebuilds overran under load: 6 of 6 parallel runs failed. | Spurious red `check:fast` on busy machines. High confidence. | Scale the bound to 8 s and wait up to 45 s | [B-029](../work/records/B-029.md) (#367) |
| 4 | Clue (flagged, not exploitable as read) | security: `tools/work-usage.mjs:975` (copied) | Code-scanning alert #1, js/regex-injection, still open since 2026-12-05 (finding 1 of 2026-12-10). | Unchanged. | Fixed in the template | 🦺 project-harness:B-142 |
| 5 | Documentation drift | documentation: AGENTS.md, Known pitfalls | It said the primary checkout is `~/Projects/coordinator`; the repositories moved to `~/Projects/NERV/` on 2026-11-28. | Misleads an agent reading local checkout paths. High confidence. | Corrected in this PR (project line) | this PR |
| 6 | Annotation, owner decision | delivery: remote branches `review/pr246`, `docs/f035-t05-done` | Both merged (#188 for the second), not deleted; no agent session created them. | Clutter in branch lists and project_health counts. | The owner deletes them, or says an agent may | owner |
| 7 | Repeated friction | backlog: F-024, F-033, F-018-T06, F-033-T35, B-016-T01 | F-024 (1,584 tokens) and F-033 (2,913) over the 1,500-token record budget (as on 2026-12-03, finding 4); F-018-T06 carries agent hours and an owner decision; F-033-T35 has no area; B-016-T01 waits on the owner's clear yes since 2026-12-11. | Lower ledger quality; no wrong state. High confidence. | Move old evidence to `docs/archive/evidence-2026.md`; split F-018-T06; give F-033-T35 an area; ask the owner on B-016 | report only (owner for B-016) |
| 8 | Improvement proposal | tests: `test/inline-details.test.mjs`, `test/harness-step-fields.test.mjs` | Both archive the repository's own HEAD as their fixture, so an unrelated malformed reconciliation entry fails them with a message unrelated to their names (seen tonight before #366 was corrected). | Confusing failures; they do catch real ledger errors. Medium confidence. | Keep, or name the cause in their assertion message | report only |
| 9 | Annotation | delivery: dependencies | `npm outdated`: eslint 10.15.0 → 10.17.0, prettier 3.10.1 → 3.10.2 (repeat of 2026-12-10 finding 6). | None now. | Take with the next dependency change | report only |

## Recommendations

Land #368 and have the owner fast-forward and restart the service; then B-030-T02 (open work first, pages of at most 1000) with 𖣂 nerv:F-214 on the reader side. Land #367. Ask the owner about the two merged branches, the seven old `.next` copies and B-016.

## Backlog references

This audit is [#369](https://github.com/voidbrain/coordinator/pull/369), F-039-T01. New: [B-030](../work/records/B-030.md) (findings 1, 2), 𖣂 nerv:F-214 (B-030-T02's reader side, nerv#1597). Cited: [B-029](../work/records/B-029.md) (finding 3), 🦺 project-harness:B-142 (finding 4). Prior findings, current disposition: 2026-12-10 findings 1 and 6 repeat (4, 9 here); 2026-12-10 finding 2 (#243) and 3 (reorder branches) no longer show on the remote; 2026-12-03 finding 4 repeats (7 here).

## Checks performed

`npm test` (223, all pass alone; finding 3 under load), `npm run check:fast`, `npm run deps:audit`, `check:tooling`, `check:maintenance`, `check:backlog`, `check:work`, `npm outdated`, `gh run list` since 2026-12-10 14:43 UTC, code-scanning and Dependabot alert lists, `gh secret list`, read tools timed on a copy of the live cache, one rebuild profiled stage by stage (nerv).

## Deferred work

B-030-T02 and nerv:F-214 (paged, open-first answers); the record budget moves (finding 7).

## Limits

The live service was not called from this session; its timings are the owner's and the coordinator's. The profile measured one repository (nerv, the largest) on a busy machine. The template clone was not pulled, so harness drift is judged from CI.
