# Cross-project audit: checks 5 to 7

Part of the [cross-project audit](cross-project-audit.md), moved here word for word.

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
