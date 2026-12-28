# Audit: coordinator-full, 2026-12-28

## Baseline

Commit `3400592a440d514e4674a848f6179fb1b1a4fd1a` (`origin/main`, #513 merged 2026-12-27); full audit (code, logic, tests, documentation, harness, security, delivery, backlog). The last full audit was [2026-12-20](2026-12-20-coordinator-full.md) at `dd74f123`; six areas were over the 7-day interval, documentation and backlog had the scoped review of [2026-12-21](2026-12-21-cross-project.md). The interval and `audit.enforce` are unchanged.

## Scope and method

Since the last full audit's merge: 210 commits, 77 merges, 160 files (+6,329/-774). Made by an AI agent in an existing worktree at the baseline. The serve path was read in full, the rest of the changes by diff; suspicions were tried on servers, caches and answers made for the audit. GitHub's runs, alerts and settings and the service's log and data folder were only read, and the running service got one read call. No code changes in this PR.

## Results

| Area | Result | Evidence | Limits |
|---|---|---|---|
| code | checked | The serve path read in full (`src/cli.mjs`, `mcp.mjs`, `poller.mjs`, `rebuild-worker.mjs`, `derived-closing.mjs`, `live-index.mjs`, `clones.mjs`, `reservations.mjs`, `merged-prs.mjs`, `runs.mjs`, `step-hours.mjs`, `screen.mjs`, `ecosystem.mjs`), most of `work-graph.mjs`, the argument checks and loader of `read-tools.mjs`, and the diff of the rest of `src/` since the last full audit. Exports of `src/` searched for uses: 14 have none in another source file (12 of them only in tests or their own file, 2 only their own file), none is dead code. `npm run lint` clean. Findings 1, 2, 3. | The rest of `read-tools.mjs`, the areas, events, gap-review, positions, proposals and solution-add modules by diff only; the copied Harness tools by comparison with the template, not line by line. |
| logic | checked | Traced from the poll to the answer: fetch, rebuild in a worker, the move over the cache, the read tools; number reservations; the daily closing from GitHub's answers to its PR. Findings 1 and 2 found with the audit's own server, cache and invented GitHub answers; finding 3 by building this repository's cache both ways and by one read call to the running service. | The write calls of the closing were not made; its live runs read from the log only. |
| tests | checked | `npm test` on the baseline: 349 tests, 349 pass, 0 fail (39.2 s, Node 26). The one red run on `main` since the last audit has its cause (finding 3). The tests of the hours call the function directly, so none saw that the service does not (finding 3). Every new source module has a test file. | Coverage is not measured (`coverage` off). Not run on Node 24 here; CI does. |
| documentation | checked | README and AGENTS.md read against code; every `npm run` they and the install page name exists; the ecosystem table made again with `npm run ecosystem:table` leaves no difference; style and links pass in `check:rules` and `check:backlog`. | The copied Harness guides and the generated views were not read again. |
| harness | checked | Stamp 14.14.0: all 80 copied files equal that release byte for byte. `check-harness --strict` and `check:freshness` name 14.16.0, which waits in #514 (F-067) for this audit. `check:tooling`, `check:maintenance`, `check:rules`, `check:integrations` pass. `check:rule-load`: 23 warnings over budget, always-loaded rules about 4,381 of 3,500 tokens. The architecture review is 32 days old (finding 6). | The content of 14.16.0 was reviewed for its own PR, not again here. |
| security | checked | Both workflows read-only by default and actions pinned by commit; branch protection holds for administrators, `check` required; no open code-scanning, Dependabot or secret-scanning alert; no repository secrets; `npm run deps:audit` clean, no runtime dependency. Tokens and the index token are in files only the owner can read; the service listens on this Mac only and compares its token in constant time. A search of the tracked files outside the archive for keys, addresses and home paths found none. Findings 1 and 2. | The running service got one ordinary read call and no test of its limits. The rights of the two GitHub tokens were not read from GitHub. |
| delivery | checked | `main` since 2026-12-20: CI 51 green and 1 red, CodeQL 53 green, Maintenance freshness 8 green; the baseline's own run 52129965399 is green. The running service is at 8320e5d (#499), started 2026-12-24; nothing in `src/` changed between it and the baseline, so it runs `main`'s source. Its last rebuild was 2026-12-28 06:16 UTC. Findings 4 and 5. | The service was not restarted or updated; an update stays the owner's step. |
| backlog | checked | 15 active records and 275 steps read: 256 closed, 18 planned, 1 implemented. `check:work`, `check:backlog`, `check:dependencies`, `check:queue`, `check:overlap`, `check:archive-recap` and `check:solution` (12 sources) pass. Findings 5 and 7. | The other repositories' backlogs have their own audits; the cross-project audit of 2026-12-21 is the last for all. |

README result: current. Compared: its components with `.solution.json` (11 repositories), its commands with `package.json`, Node 24 with `engines` and CI, the token files and `serve` with `src/cli.mjs`, its folder table with the tree.

## Findings

| ID | Classification | Area and location | Evidence | Impact | Next | Owner |
|---|---|---|---|---|---|---|
| 1 | Confirmed defect | code, security: `src/mcp.mjs` | An address the server cannot read has no answer of its own. Shown with a server of the audit's own. | Reliability of the live index. High confidence. | [B-051](../work/records/B-051.md): B-051-T01, failing test first; the auditor has the exact form. | agent |
| 2 | Confirmed defect | logic, security: `src/derived-closing.mjs`, `openBotPr` | The bot's open PR is known by its branch name alone; `findPr` beside it also asks for the owner. Shown with invented answers. | The daily closing can hold for a PR that is not the bot's. High confidence. | [B-052](../work/records/B-052.md): B-052-T01. | agent |
| 3 | Confirmed defect | logic, tests: `src/clones.mjs`, `src/step-hours.mjs` | The service's build never fills `step_hours`; only the local rebuild does. The running service answers every closed step of this repository as unestimated (35 of 35, 46 of 46, 23 of 23 in three weeks). Its git call also lets a write error through when git ends early: the red run 50787902086 of 2026-12-21. | The trend charts show no hours and no accuracy, though F-043-T04 is closed. High confidence. | [B-053](../work/records/B-053.md): B-053-T01, both causes. | agent |
| 4 | Incomplete agreed work | delivery: `src/live-index.mjs`, the data folder | A rebuild copy of 2026-12-24 15:41 UTC (7 MB) is still there: old copies go only when the service starts, and it has not started since 17:19 UTC that day. | Disk, slowly; B-033-T01 cannot pass its live check. High confidence. | [B-033](../work/records/B-033.md): new step B-033-T02; T01 stays implemented. | agent |
| 5 | Context | delivery, backlog: open PRs and branches | #510 (B-045-T01) is green and untouched since 2026-12-26; #509 (an idea) is red since 2026-12-24; the branch of the closed PR #436 is still on the remote, as on 2026-12-20. The service's log says that open closing PRs in other repositories hold the next ones there; those of 2026-12-24 in FPVBuddy, openbando and hobo have conflicts. | Finished work waits. High confidence. | Review #510; repair or close #509; delete the branch; the conflicts belong to those repositories. No new record. | agent, owner |
| 6 | Incomplete agreed work | harness: `docs/reviews/architecture` | The last architecture review is of 2026-11-26, the interval 30 days. | Low. High confidence. | [F-069](../work/records/F-069.md): F-069-T01. | agent |
| 7 | Repeated friction (report only) | backlog: F-012, F-025; B-031, B-043, B-046, F-034, F-060, F-064 | F-012 (about 1,587 tokens) and F-025 (about 1,579) are over the 1,500-token record budget; the six others have all their steps closed. | Ledger quality, no wrong state. High confidence. | The next closing sweep closes the six it can prove and moves old evidence of the two to the archive. | agent |

Observations without a record: the Maintenance freshness workflow uses Node 22 while `engines` asks for 24 (it runs only Harness tools, and is green); a daily closing that fails is tried again only the next day.

## Recommendations

First B-051-T01, then B-053-T01 and B-052-T01: three small repairs that one service update can carry. Then review #510. With this report merged, #514 (Harness 14.16.0) can go on.

## Backlog references

This audit is #515. New: B-051, B-052, B-053, F-069 and the step B-033-T02. Findings of 2026-12-20: 1 (F-012's budget) and 3 (the branch of #436) are still open, 2 and 4 need nothing, 5 (B-033-T01) stays implemented and now has the step it needs. Beside the audit this PR carries the plan of [F-006](../work/records/F-006.md) F-006-T04, written before it.

## Checks performed

`npm test` (349 of 349); `format:check`, `lint`, `check:work`, `check:backlog`, `check:rules`, `check:tooling`, `check:maintenance`, `check:integrations`, `check:solution`, `check:dependencies`, `check:queue`, `check:overlap`, `check:archive-recap`, `check:rule-load`, `check:source-sizes`, `check:pr-record`, `check:conflict-markers` and `deps:audit` pass on the baseline. `check:audits`, `check:freshness` and `check-harness --strict` failed there for the two known reasons: this audit and Harness 14.16.0.

## Deferred work

The repairs of findings 1 to 4 and the architecture review have their steps; Harness 14.16.0 is #514.

## Limits

Not read line by line: the parts named in the table. No load, long-run or browser test. The running service was not tried beyond one read, so findings 1 and 2 are proven on the source it runs, not on it. An audit reviews evidence; it does not guarantee that no defect remains.
