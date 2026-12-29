# Coordinator area notes

Detailed rules and lessons for each part of the project, kept out of AGENTS.md so that file stays short. Read the section of the area you change before you change it; AGENTS.md applies to every task. Keep this file current like AGENTS.md: a change that alters a rule here updates it in the same PR.

## Solution views

- Files: `.solution.json` (manifest, with an `emoji` per repository and at the top level for this repository), `docs/solution-order.json` (owner's order). The views across repositories are the live index's read tools (`src/`), rendered by 𖣂 NERV's Workshop.
- Closed order items (B-001, B-058): an order item that closed in its repository (archive, or closed in its work-item data) is no problem; it leaves the order in a coordinator PR without an owner instruction (solution profile, "Solution order"), and that PR's diff of `docs/solution-order.json` is the record of what was dropped. The live index shows an ID found nowhere as not in any backlog (`solution_order`).
- Order format: the template's since F-004-T02 (`.solution.json` `order`; `N. repo:ID — note`, this repository `coordinator:`).
- Check: CI runs `node tools/solution.mjs check --offline` and fails only on its `order:` problems (component checkouts are absent there, and component availability is not a CI gate); `npm run check:solution` validates the manifest, the order references, sources and links through GitHub.
- Cross-repository prerequisites: a step here that waits on a component step names it in `dependsOn` as `repo:STEP-ID` (F-006-T01, F-007-T01); prose such as "(waits on grover:F-008)" is not read. List it in the step's own `externalMet` once its outcome there is checked; until then the step waits.
- Retired (F-004-T05, 2026-11-25): the project's own overview (`tools/solution-overview*.mjs`, `docs/SOLUTION-OVERVIEW.md`, `check:order`, `solution:overview`, its fixtures). Compared on the same commits before removal; the differences the template keeps on purpose are in F-004's closure evidence.
- Retired (F-033-T06, 2026-12-05; owner 2026-12-03): `docs/SOLUTION-DASHBOARD.md`, its hourly Refresh solution views workflow (`tools/refresh-branch.mjs`, `tools/refresh-guard.mjs`, `tools/views-changed.mjs`), `solution:refresh` and `solution:dashboard`, and the template's dashboard pages (project-harness F-122, v12.0.0). F-033-T05 mapped every dashboard section to a live-index tool and the 𖣂 NERV view that renders it.
- Gap review: the live index's `gap_review` tool (`src/gap-review.mjs`, the kinds the retired template page described), shown on 𖣂 NERV's Workshop Summary tab; procedure in [gap review](gap-review.md). A false positive becomes a B- record here.
- Hours: each backlog's total line, else its open records' Remaining cells; Unknown otherwise, and the solution total then reads "at least". Runway: agent steps whose prerequisites are done or doable, across repositories; cycles and unknown prerequisites are blocks, never loops.

- Hours (live index): it sums remaining agent and owner hours across all backlogs, the coordinator's included, labelled as each project's own estimates, and "at least" when a backlog cannot be read. Its agent runway counts agent steps doable before a block, across repositories (`repo:ID` prerequisites).
- Views: order, runway, blocks, owner steps, project health, gap review, remaining hours and sources. The backlog ledger moved to live views in F-034-T05 (built views, Harness 13.0.0, B-027, before).
- Order state: `work_graph` is shown on 𖣂 NERV's Workshop Order tab. Taking the first ready item and changing the order only on the owner's instruction are rules of the [solution profile](solution-profile.md), "Solution order". Ready relies on each component's ⏳/🧑 markup and record states, and an authored backlog without Depends on can show Ready too early.
- Adding a component: `node tools/solution-add.mjs <owner/name> [--emoji=E] [--skip=<shared asset> --reason=<text>]` writes the manifest entry and refuses an invalid or duplicate name (F-046).

## Cross-repository backlog

- Files: `docs/work/records/`, `docs/work/tasks/`, `docs/SOLUTION.md`.
- A record here owns a contract, a compatibility decision, an end-to-end acceptance or a coordination step. Its `components` list (`<ID>.json`) links the component records it depends on; their implementation, next actions and closure stay in their own backlogs.
- A component record closes on its own criteria; never hold it open for integration here.
