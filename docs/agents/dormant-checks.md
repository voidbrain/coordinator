# Dormant checks (check 6 of the cross-project audit)

Project procedure, read from check 6 of the [cross-project audit](cross-project-audit.md). Checks that exist but do not run, or cannot fail. First run: [dormant checks 2026-11-26](../audits/2026-11-26-dormant-checks.md). Per component, at the revision read:

- **Procedures off or never run**: each periodic procedure the harness defines (`reviews.<name>.days`: token, architecture with its outside-landscape comparison, skills; `audit`; `maintenance`; `behaviour.runner` for the agent-behaviour checks; `workUsage`; `coverage.enforce`) that is unset, has no dated evidence, or is past its own interval.
- **Tests that do not run**: test files no test script or CI step matches; browser, e2e or integration suites with no CI step; `skip`, `only` and `todo`, and platform skips no CI runner satisfies; test files outside every type-checked `tsconfig` (Node and Playwright strip types without checking them); suites gated by paths or events, and whether that is intended; an `npm run` command a procedure or AGENTS.md names that `package.json` lacks.
- **Tests that cannot fail**: sample the "every X" suites (accessibility and contrast, schemas, catalogues): a loop whose body ignores its variable, an assertion on a constant, an expectation computed by the code under test, an empty-list assertion that passes when errors are swallowed or a parser returns `NaN`, a scan narrower than the rule it guards. List concrete suspects with file and line only.
- **Security settings off**: each setting of the [security baseline](../SOLUTION.md#security-baseline) read with the command its table gives; a setting that is off is a gap, one that cannot be read is unknown, never on.
- **CI that does not run**: workflows disabled (`gh workflow list --all`), and scheduled workflows whose last scheduled run is missing, cancelled or older than their cron.

The proposal is a setting to enable, a CI step to add, a new `B-` record in the owning repository, or a false positive with its reason.
