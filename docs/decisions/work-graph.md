# Decision: work graph, critical path and slack

Fixes the definitions shared by 🚦 coordinator:[F-026](../BACKLOG.md#f-026) (computation and read contract), 🧱 bricks:F-017 (`bx-work-graph`) and 𖣂 nerv:F-160 (Workshop work graph view and Eva skill tree skin). Owner direction 2026-11-27: dependency graph with critical path and slack in swimlanes by who acts, with plain and Eva skill-tree looks; explicitly **not a Gantt** (no calendar dates) and **not PERT** (no three-point or probability estimates).

## Nodes, edges and duration

- **Nodes:** Every open step (`status` not in `closed`, `verified`, `completed`) in every readable repository is a node (`<repo>:<STEP-ID>`). An open record that has no steps is one node (`<repo>:<RECORD-ID>`) and is also flagged as a gap (`gaps.recordsWithoutSteps`).
- **Closed prerequisites:** A closed or verified step referenced as a prerequisite of an open node is included as a done node (`state: "done"`, not scheduled, excluded from the critical path). If a recorded actual duration (`actualHours`) is present on a closed step, it is shown beside the estimate and never fed back into any estimate.
- **Edges:** Each `dependsOn` entry produces a directed edge `prerequisite -> dependent`. Bare IDs resolve inside the item's own repository; `<repo>:<ID>` resolves across repositories.
- **Duration:** An open node's remaining duration (`remainingHours`) is its `ownerHours` when it is an owner step (`ownerKind` set or `ownerHours > 0` with no `agentHours`), otherwise its `agentHours`. When both are absent or `null`, the node is flagged (`estimateMissing: true`, listed in `gaps.missingEstimate`) and **never counted as zero**: it stays in the graph, its `remainingHours` and `slack` are `null`, and the graph marks `partial: true`.

## Critical path and slack

- **No calendar dates, no PERT:** Steps start when an agent slot frees or the owner has time. There are no start/end timestamps, no calendars, and no three-point probability estimates anywhere in the graph payload.
- **Critical path:** Over the DAG of open nodes (excluding cycles), the earliest start/finish (`ES`, `EF`) and latest start/finish (`LS`, `LF`) are computed from remaining durations of estimated open nodes. The **critical path** is the longest chain of open nodes by total remaining duration (`totalHours`); when two chains tie at the maximum duration, both are on the critical path (`onCriticalPath: true`).
- **Slack:** For an estimated open node, `slack = LF - EF` (how many hours the node may grow before the project's longest chain grows; `0` on the critical path). For a done node, an unestimated node, or a node in a cycle, `slack` is `null`.

## Lanes and grouping

- **Lane by who acts:** Each node has a `lane` string, derived from the step's optional `runner` field from `project-harness` 10.26.0 (`project-harness:F-113`, indexed as `steps.runner`: `owner`, `agent`, `night`, `codex`, `gemini`, or another lowercase kebab label). When `runner` is absent, a step with `ownerKind` (or `ownerHours > 0` and no `agentHours`) falls back to `owner`, and any other step falls back to `agent`. Consumers may group swimlanes by `lane` (who acts) or by `repo` (per repository).
- **Project areas:** Each node carries optional `areas` from the step's `areas` list field in `project-harness` 10.27.0 (`project-harness:F-114`, indexed as `steps.areas`), enabling Workshop filtering and grouping by area.
- **Data, not rules:** Both `runner` and `areas` are optional data fields (process freeze, coordinator:[F-020](../BACKLOG.md#f-020)); nothing requires a step to fill them.

## Reorder constraint (single source of truth)

- Each node carries two sorted lists computed once by the coordinator:
  - `mustFollow`: transitive prerequisite node IDs (this node may not move ahead of them).
  - `mustPrecede`: transitive dependent node IDs (this node may not move behind them).
- 🧱 bricks (`bx-work-graph`), 𖣂 nerv's Workshop card, and the coordinator's reorder write path (F-026-T05) all read `mustFollow` / `mustPrecede` from the payload and never re-derive transitive dependencies.
- Any reorder move that would cross a dependency is refused with the plain reason `"<dependent> depends on <prerequisite>"`.

## Problems, gaps and Workshop queries

- **Problems (never a crash or silent drop):**
  - `cycle`: strongly connected / cyclic dependency chains (names the participating nodes).
  - `unknown-reference`: a `dependsOn` target that does not exist in its readable repository (also listed in `gaps.danglingPrerequisites`).
  - `unreadable-repository`: a repository whose snapshot failed to index (and any cross-repository edge pointing into it, listed in `gaps.brokenChains`).
- **Flagged gaps (`gaps`):** `recordsWithoutSteps`, `missingEstimate`, `danglingPrerequisites`, `brokenChains`.
- **Workshop query filters (additive optional arguments on `work_graph`):**
  - `repo`: filter graph to one repository (keeping cross-repo edges that touch it flagged clearly).
  - `lane`: filter to one runner/lane.
  - `area`: filter to steps carrying an area label.
  - `target` (`repo:ID`): compute "time to reach it" (`goal`), returning the target's open prerequisites, summed remaining `agentHours` and `ownerHours`, critical path to that target, `partial` flag, and any gaps/problems along its prerequisite chain.
- **Node state (for plain and Eva skill-tree views):**
  - `done`: closed/verified/completed prerequisite.
  - `blocked`: directly or transitively depends on an unreadable repository, unknown prerequisite, cycle, or record marked `Blocked`.
  - `available`: open node whose prerequisites are all `done`.
  - `locked`: open node with at least one open (non-blocked) prerequisite.
