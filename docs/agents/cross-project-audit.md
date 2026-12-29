# Cross-project audit

Project procedure (not from the template). Read before you run a cross-project audit or turn its findings into proposals. It runs together with the [gap review](gap-review.md), on the same day, every 7 days: `reviews.cross-project` in `.harness.json` makes `check:freshness` report it due from the latest `docs/audits/<date>-cross-project.md`.

Each component audits itself ([audit](audit.md)), and the gap review finds steps missing between components. Neither checks that the repositories agree (a plan older than a decision, a step waiting on delivered work, a producer and consumer that differ). This audit does. Like the gap review, it reads and proposes; the coordinator edits no component.

## Run it

1. Run the gap review first: [gap review](gap-review.md), "Run it".
2. Read every component listed in [.solution.json](../../.solution.json) on GitHub at its `ref` (`main`), not the local checkouts, which can be behind. Note each component's commit SHA: every finding cites the revision it was read at.
3. Run the seven checks below against every component backlog, this repository's own backlog, [the domain map](../DOMAINS.md), [SOLUTION](../SOLUTION.md) and [the solution order](../solution-order.json); check 6 also reads each component's settings, test scripts and CI, and check 7 reads [BACKUPS](../BACKUPS.md) and [CREDENTIALS](../CREDENTIALS.md).
4. Record the run in its report, `docs/audits/<date>-cross-project.md`: the date, the SHAs read, each check's result with an evidence link per finding, and "no findings" for a check that found none. A check you could not run is reported as not run, with the reason, never as clean.

## The seven checks

### 1. Cross-references

A step or record that depends on another repository's step or record (`repo:ID` in Depends on, `dependsOn`, `externalMet`, a ⏳ cell, or a waiting sentence in its Next action or Check) where that item is:

- **closed or cancelled**: the dependency is stale. If the item was cancelled, the waiting work needs a new prerequisite or is cancelled too; if it was delivered, the waiting step records it as met (`externalMet`) or moves on.
- **missing**: not in that backlog, active or archived (a wrong ID). The gap review's "Prerequisite missing or unknown" kind lists these; do not report them twice.
- **delivered but still open**: the other repository's PR delivered the work, but its step is still open there. The proposal goes to the repository that owns the open step.

Read the referenced item's status in its own backlog, not in the live index alone: the index is a cache.

### 2. Decisions

A plan in any repository (an open record or step) that contradicts a later decision recorded in [the domain map](../DOMAINS.md) (its dated owner decisions) or in [the solution order](../solution-order.json). Example (2026-11-26): `nerv:F-101-T05` had NERV import the FPV core, against the 2026-11-25 rule that domain code stays with its project and NERV integrates over MCP.

For each dated decision, search the open records and steps of every repository it names for work that still assumes the opposite. Compare dates: the later decision wins, so an older plan is a proposal to its repository (cancel or rewrite the step). A plan newer than the page it contradicts may mean the page is stale: ask the owner, never correct the decision yourself.

### 3. Contracts

Each MCP producer against what its consumer expects: tool names, message fields, units, severities and the delivery path, as each side's records and code describe them, against the contract in [SOLUTION](../SOLUTION.md) or the domain map. Today's pairs:

- 🪴 grover's alerts (`grover:F-008`; the hub's `mcp.ts` and `alerts.ts`) against what 𖣂 nerv delivers (`nerv:F-122`).
- 🚁 fpvbuddy's MCP tools against what 𖣂 nerv consumes (`nerv:F-101-T08` to `nerv:F-101-T10`).
- 🗺️ hobo's MCP server (`hobo:F-011`: places, trips and totals) against what 𖣂 nerv consumes (`nerv:F-131-T03`).
- 🏗️ blueprints' MCP read tools (`blueprints:F-002`: `blueprint_lookup`, `part_file`) against what 𖣂 nerv consumes (`nerv:F-121-T05`), and its `bom_check` against 🚁 fpvbuddy's `list_spares` (added 2026-12-13).
- Any alert producer (grover, fpvbuddy, later openbando and hobo) against the producer-neutral alert contract, `alerts/1` ([SOLUTION](../SOLUTION.md#alert-contract)).

Add a pair per new producer. A side that diverges from the written contract gets the proposal; when the contract is silent or both sides changed, propose a coordination record here with `components` links, and the owner decides which side moves.

### 4. Duplication

Use the [shared-asset checks](gap-review.md#shared-asset-checks) in the gap review (bricks for UI, blocks for shared domain logic, the Gauntlet for model-facing features and MCP tools), added by `coordinator:F-016-T02`, and the gap review's reading of the domain map. They are not repeated here: report their results under this heading, once, with a link to the gap-review finding.

### 5. Audit cadence

The cadence rule (interval, default and `enforce`) is owned by [audit](audit.md); the values live in each repository's `.harness.json` `audit` settings. The live index's `project_health` tool gives each audit against its interval; check it against `audit.md`: for each component, read `docs/audits/*.audit.json` on `main` and its `audit` settings, and list per repository:

- the date of its last full audit (manifest `kind: full`), and of its last audit of any kind;
- **overdue**: its last full audit is older than its `days`;
- **never fully audited**: only scoped, baseline, reconcile or narrative-only reports. A report counts by its manifest's `kind`, never by its file name; a report without a manifest is unclassified, not full;
- whether `audit.enforce` is on.

Include this repository (`npm run check:audits`). `enforce` off with no full baseline yet is reported as expected, not as a finding. The proposal is a full audit in that repository, or turning `audit.enforce` on once a full baseline exists; the owning repository schedules it.

### 6. Dormant checks

Checks that exist but do not run, or cannot fail: procedures off, tests that do not run or cannot fail, security settings off, CI that does not run. Its own page holds the list: [dormant checks](dormant-checks.md). Read it for this check, per component at the revision read.

### 7. Backups and credentials

Read [BACKUPS](../BACKUPS.md) and [CREDENTIALS](../CREDENTIALS.md) and report, as a finding for the repository that holds the store or the credential:

- each durable store whose last restore drill is "never";
- each credential whose last rotation is "unknown".

A row naming an open owning record is reported with that record; a row with none ("none yet") is a proposal for a record in the holder's repository. A row that no longer matches the holder's `main` is corrected here.

## Turn findings into proposals

Follow [gap review](gap-review.md), "Turn findings into proposals": per finding, name the owning repository and the exact record or step to create or change (title, one-line Issue, Check), or why it is a false positive. Number them, report them to the owner with the gap review's, and record them in the run's report. The owner accepts or rejects each; an accepted one is made by a session in its owning repository, under its own rules. A finding that needs both sides to move also gets a coordination record in this backlog.

Never edit, push to or open a PR on a component repository from this repository to fix a finding.

## Limits

- Checks 1 to 3 read text and can be wrong both ways: a reference may lack a `repo:ID`, a decision may exist only in a conversation. "No findings" does not prove agreement.
- Checks 1, 5 and 6 are done by hand until the solution tool reports them; the proposal to automate checks 1 and 5 went to 🦺 project-harness (`coordinator:F-017-T03`, [proposal](../proposals/cross-project-audit-checks.md)). No harness file is edited here.
