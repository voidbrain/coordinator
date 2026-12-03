# Full audit of the coordinator, 2026-12-03

| | |
|---|---|
| Designation | **Full** (all eight areas); the previous full audit (2026-11-26) reached its 7-day limit today, which failed the audit check on every PR (#178) |
| Baseline | main `df3ab81370a2ba51abcbd991f2f7f63f43805a38` |
| Reviewed | 2026-12-03, 10:32 to 10:45 UTC |
| Manifest | [2026-12-03-coordinator-full.audit.json](2026-12-03-coordinator-full.audit.json) |
| Scope | This repository only: the live index (`src/`), the project tools, tests, workflows, documentation and every active backlog record. Component repositories are not audited; the open PR #178 (harness 11.0.0, F-032-T04) is outside the baseline. |
| Excluded | Nothing. |

## Method and evidence

Commands at the baseline in a clean worktree after `npm ci`: `npm test` (107 tests, 107 pass), `npm run lint`, `npm run check:fast` (passes; 3 warnings, finding 4), `check:rules`, `check:rule-load` (18 budget warnings), `check:dependencies`, `check:queue`, `check:integrations`, `check:solution`, `npm audit` (1 critical, finding 1), `npm outdated` (eslint and prettier one patch behind). GitHub read with `gh`: every CI, Refresh solution views and Maintenance freshness run since 2026-11-26, branch protection on `main`. Code read: `src/mcp.mjs`, `src/clones.mjs`, `src/poller.mjs` in full, `src/read-tools.mjs` argument checks and `record_document`; the running service was asked over MCP (`record_document coordinator:F-031`) and with `curl` (finding 2). Every documented `npm run` exists in `package.json`.

## Results per area

| Area | Result | What was checked | Limits |
|---|---|---|---|
| code | checked | The MCP server, clone sync, poller and read tools: tool arguments validated by pattern and length, unknown arguments refused, the token reaches git only by askpass from the environment, a hung rebuild is bounded (B-009), no TODOs, lint clean. Finding 2. | `src/work-graph.mjs` and `src/screen.mjs` judged through their tests and the running service, not read line by line. Copied template tools judged by their outputs. |
| logic | checked | The live index path end to end on the running service: fetch, rebuild, MCP answer at the cached commit (`df3ab81370a2ba51abcbd991f2f7f63f43805a38`); the reorder job's rules and its tests. | The JSON order (F-032-T04) is in #178, not at this baseline. |
| tests | checked | 107 tests pass; bug fixes B-009 have failing-first tests; fixtures are local repositories, no network. Gap: no test of a non-loopback Host (finding 2). | No coverage tool for `src/`. |
| documentation | checked | README, AGENTS.md, area notes and SOLUTION.md against scripts and workflows; every named command exists. References to `docs/solution-order.md` are replaced by #178. | Copied procedure wording is the template's. |
| harness | checked | v10.27.0 at the baseline, copied files match; rules block holds the never and ask-first rules; maintenance evidence current. The 11.0.0 reconcile is #178 (owner exception 2026-12-03). Finding 5. | Rule-load budgets are measured, not re-routed here. |
| security | checked | Loopback listener, Origin check on `/mcp`, body limit, read-only token from a file, workflows least-privilege, `main` protected (required check `check`, admins included). Findings 1, 2. | No live attack testing beyond the curl reproduction; token scopes not visible to the API. |
| delivery | checked | 277 CI runs since 2026-11-26, 21 failed, each fixed before its merge except #178 (this audit). Refresh views: 17 runs, 16 scheduled, 2 failed and fixed; about two scheduled runs a day, accepted by the owner in B-006. Maintenance: 6 scheduled runs, all green. | Scheduling observed through run history only. |
| backlog | checked | Every active record and open step against merged PRs, CI and acceptance; closable work closed (finding 3); dependencies and queue valid. | Component records referenced, not reviewed. |

## Findings

| # | Classification | Area / location | Evidence | Impact / confidence | Recommendation | Owner |
|---|---|---|---|---|---|---|
| 1 | Confirmed defect, fixed here | security: `package-lock.json` | `npm audit`: cross-spawn 7.0.6 (via eslint, a dev dependency) critical, GHSA-ghv9-86vm-4v8m, command injection on Windows only. | Not reachable here (CI on Linux, the base on macOS, dev tool only). High confidence. | `npm audit fix` in this PR: lockfile only, 0 vulnerabilities after. | Fixed (this PR) |
| 2 | Confirmed defect | security, code: `src/mcp.mjs` `GET /` | The live screen is answered for any `Host`: `curl -H "Host: evil.example" http://127.0.0.1:7380/` returns the screen. A page that rebinds its own name to 127.0.0.1 could read it same-origin (a GET carries no `Origin`). `/mcp` is protected by its Origin check. | Record titles of private repositories could leak to a page the owner opens while the service runs. Low likelihood, medium impact. High confidence. | Refuse a non-loopback Host on `/` and `/mcp`. | [B-010](../work/records/B-010.md) |
| 3 | Backlog: closable work | backlog | B-004-T01 (acceptance committed; the scheduled-run wait settled by B-006), B-009-T01/T02 (#160 green, live since the 2026-12-02 kickstart), F-025-T05 (#174 green), F-031-T01 (#175 green, answered live), F-026 (all six steps closed). | Open work overstated by 5 steps and 4 records. High confidence. | Closed in this PR: B-004, B-009, F-026, F-031; step F-025-T05. | Closed (this PR) |
| 4 | Annotation | backlog: record budgets | `check:backlog`: F-024 about 1,831 tokens, over the 1,500 record budget. | Longer reads; no rule lost. | Move F-024's older evidence to `docs/archive/evidence-2026.md` with its next change. | F-024 |
| 5 | Annotation | harness, delivery: audit expiry | The 7-day audit limit expired for all eight areas at once and failed every open PR (#178 here; nerv#962 the same day). `check:freshness` warned at session start, but nothing warned before the day. | A day's PRs wait on an audit. | Report only; an early warning is the template's to decide. | Report only |
| 6 | Annotation | delivery: dependencies | eslint 10.15.0 → 10.16.0 and prettier 3.10.1 → 3.10.2 available. | None now. | Take with the next dependency change. | Report only |

## Prior findings, current disposition

2026-11-26 full audit: finding 1 → B-005 closed; finding 2 → B-006 closed (owner option a); finding 3 → B-007 closed; findings 6–12 were report-only and remain true or superseded (the harness is reconciled in #178).

## Backlog references

New: [B-010](../work/records/B-010.md) (finding 2). Closed: B-004, B-009, F-026, F-031; step F-025-T05.

## Deferred work and limits

`src/work-graph.mjs` and `src/screen.mjs` were judged by their tests and live answers, not read line by line. Copied template tools were judged by their outputs. No audit promises that every defect has been found.
