# Cross-project audit

Project procedure (not from the harness template). Read before you run a cross-project audit or turn its findings into proposals. It runs together with the [gap review](gap-review.md), on the same day, every 7 days: `reviews.cross-project` in `.harness.json` makes `check:freshness` report it due from the latest `docs/audits/<date>-cross-project.md`.

Each component audits itself ([audit](audit.md)), and the gap review finds steps missing between components (the live index's `gap_review`). Neither checks that the repositories agree with each other: a plan written before a later decision, a step waiting on work another repository already delivered, a producer and a consumer that expect different things. This audit does. Like the gap review, it reads and proposes; the coordinator edits no component.

## Run it

1. Run the gap review first: [gap review](gap-review.md), "Run it".
2. Run `npm run audit:count` (read-only, needs `gh auth login` or `GH_TOKEN`). It counts what a command can count, from each project's `main`: prerequisites of another project that are done and not recorded (check 1), the Harness, Bricks, Blocks and Gauntlet versions behind the newest, the five settings of the security baseline (check 6), failed scheduled runs (check 6) and the bot's open pull requests. What it cannot read says "unknown": report that as not run, never as clean. Copy its output into the report. By hand stay only what it cannot count: decisions (check 2), contracts (check 3), duplication (check 4), audit cadence (check 5), backups and credentials (check 7), the other dormant checks of check 6, and the false alarms among its lines.
3. Read every component listed in [.solution.json](../../.solution.json) on GitHub at its `ref` (`main`), not the local checkouts, which can be behind. Note each component's commit SHA: every finding cites the revision it was read at.
4. Run the seven checks below against every component backlog, this repository's own backlog, [the domain map](../DOMAINS.md), [SOLUTION](../SOLUTION.md) and [the solution order](../solution-order.json); check 6 also reads each component's settings, test scripts and CI, and check 7 reads [BACKUPS](../BACKUPS.md) and [CREDENTIALS](../CREDENTIALS.md).
5. Record the run in its report, `docs/audits/<date>-cross-project.md`: the date, the SHAs read, each check's result with an evidence link per finding, and "no findings" for a check that found none. A check you could not run is reported as not run, with the reason, never as clean.

## The seven checks

### 1. Cross-references

A step or record that depends on another repository's step or record (`repo:ID` in Depends on, `dependsOn`, `externalMet`, a ⏳ cell, or a waiting sentence in its Next action or Check) where that item is:

- **closed or cancelled**: the dependency is stale. If the item was cancelled, the waiting work needs a new prerequisite or is cancelled too; if it was delivered, the waiting step records it as met (`externalMet`) or moves on.
- **missing**: not in that backlog, active or archived (a wrong ID). The gap review's "Prerequisite missing or unknown" kind already lists these; confirm them here, do not report them twice.
- **delivered but still open**: the other repository's PR delivered the work, but its step is still open there. Example (2026-11-26): `fpvbuddy:F-005` waited on `nerv:F-101-T04`, which FPVBuddy#17 had delivered. The proposal goes to the repository that owns the open step.

Read the referenced item's status in its own backlog, not in the live index alone: the index is a cache.

### 2. Decisions

A plan in any repository (an open record or step) that contradicts a later decision recorded in [the domain map](../DOMAINS.md) (its dated owner decisions: where shared code goes, the rule for screens, a move between projects) or in [the solution order](../solution-order.json). Example (2026-11-26): `nerv:F-101-T05` had NERV import the FPV core, against the 2026-11-25 rule that screens and domain code stay with their project and NERV integrates over MCP.

For each dated decision, search the open records and steps of every repository the decision names for work that still assumes the opposite. Compare dates: the later decision wins, so an older plan is a proposal to its repository (cancel or rewrite the step). A plan newer than the page it contradicts may mean the page is stale: report it to the owner as a question, never correct the decision yourself.

### 3. Contracts

Each MCP producer against what its consumer expects: tool names, message fields, units, severities and the delivery path, as each side's records and code describe them, against the contract in [SOLUTION](../SOLUTION.md) or the domain map. Today's pairs:

- 🪴 grover's alerts (`grover:F-008`; the hub's `mcp.ts` and `alerts.ts`) against what 𖣂 nerv delivers (`nerv:F-122`).
- 🚁 fpvbuddy's MCP tools against what 𖣂 nerv consumes (`nerv:F-101-T08` to `nerv:F-101-T10`).
- 🗺️ hobo's MCP server (`hobo:F-011`: places, trips and totals) against what 𖣂 nerv consumes (`nerv:F-131-T03`).
- 🏗️ blueprints' MCP read tools (`blueprints:F-002`: `blueprint_lookup`, `part_file`) against what 𖣂 nerv consumes (`nerv:F-121-T05`), and its `bom_check` against 🚁 fpvbuddy's `list_spares` (added 2026-12-13).
- Any alert producer (grover, fpvbuddy, later openbando and hobo) against the producer-neutral alert contract, `alerts/1` ([SOLUTION](../SOLUTION.md#alert-contract)).

Add a pair when a new producer or consumer is recorded. A side that diverges from the written contract gets the proposal; when the contract is silent or both sides changed, propose a coordination record here with `components` links, and the owner decides which side moves.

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

Checks that exist but do not run, or cannot fail. First run: [dormant checks 2026-11-26](../audits/2026-11-26-dormant-checks.md). Per component, at the revision read:

- **Procedures off or never run**: each periodic procedure the harness defines (`reviews.<name>.days`: token, architecture with its outside-landscape comparison, skills; `audit`; `maintenance`; `behaviour.runner` for the agent-behaviour checks; `workUsage`; `coverage.enforce`) that is unset, has no dated evidence, or is past its own interval.
- **Tests that do not run**: test files no test script or CI step matches; browser, e2e or integration suites with no CI step; `skip`, `only` and `todo`, and platform skips no CI runner satisfies; test files outside every type-checked `tsconfig` (Node and Playwright strip types without checking them); suites gated by paths or events, and whether that is intended; an `npm run` command a procedure or AGENTS.md names that `package.json` lacks.
- **Tests that cannot fail**: sample the "every X" suites (accessibility and contrast, schemas, catalogues): a loop whose body ignores its variable, an assertion on a constant, an expectation computed by the code under test, an empty-list assertion that passes when errors are swallowed or a parser returns `NaN`, a scan narrower than the rule it guards. List concrete suspects with file and line only.
- **Security settings off**: each setting of the [security baseline](../SOLUTION.md#security-baseline) read with the command its table gives; a setting that is off is a gap, one that cannot be read is unknown, never on.
- **CI that does not run**: workflows disabled (`gh workflow list --all`), and scheduled workflows whose last scheduled run is missing, cancelled or older than their cron.

The proposal is a setting to enable, a CI step to add, a new `B-` record in the owning repository, or a false positive with its reason.

### 7. Backups and credentials

Read [BACKUPS](../BACKUPS.md) and [CREDENTIALS](../CREDENTIALS.md) and report, as a finding for the repository that holds the store or the credential:

- each durable store whose last restore drill is "never";
- each credential whose last rotation is "unknown".

A row that names an owning record already open there is reported with that record, not as a new one; a row with no owning record ("none yet") is a proposal for a record in the holder's repository. A row that no longer matches the holder's `main` (a store moved, a credential retired) is a correction to this repository's page, made here.

## Turn findings into proposals

Follow [gap review](gap-review.md), "Turn findings into proposals": for each finding, name the owning repository and the exact record or step you would create or change there (title, one-line Issue, Check), or say why it is a false positive. Number them, report them to the owner with the gap review's, and record them in the run's report. The owner accepts or rejects each; an accepted one is made by a session in its owning repository, under its own rules. A finding that needs both sides to move also gets a coordination record in this backlog.

Never edit, push to or open a PR on a component repository from this repository to fix a finding.

## Limits

- Checks 1 to 3 read text and can be wrong both ways: a reference can be written without a `repo:ID`, and a decision can be recorded only in a conversation. "No findings" does not prove the repositories agree.
- `audit:count` (`coordinator:F-067-T12`) does the counting of checks 1 and 6 and the version comparison; check 5 is still by hand until the solution tool reports it. The proposal to automate checks 1 and 5 went to 🦺 project-harness (`coordinator:F-017-T03`, [proposal](../proposals/cross-project-audit-checks.md)). No harness file is edited here.
