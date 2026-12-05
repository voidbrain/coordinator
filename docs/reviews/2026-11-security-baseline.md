# Security baseline, per repository

The [security baseline](../SOLUTION.md#security-baseline) read on 2026-12-05 for the nine repositories, with the commands that turn on what is missing (`coordinator:F-022-T01`; the owner runs them in `coordinator:F-022-T02`, because repository settings are the owner's). The file name keeps the month the record planned it.

## What was read

| Repository | Secret scanning | Push protection | Dependabot alerts | Security updates | CodeQL |
|---|---|---|---|---|---|
| voidbrain/nerv | on | on | on | on | on (workflow `codeql.yml`) |
| voidbrain/gauntlet-protocol | on | on | on | on | **off** |
| voidbrain/project-harness | on | on | on | on | **off** |
| voidbrain/FPVBuddy | on | on | on | on | **off** |
| voidbrain/Grover | on | on | on | on | **off** |
| voidbrain/openbando | on | on | on | on | on (default setup) |
| voidbrain/hobo | on | on | on | on | **off** |
| voidbrain/bricks | on | on | on | on | **off** |
| voidbrain/coordinator | on | on | on | on | **off** |

Since the report of 2026-11-26, secret scanning, push protection and both Dependabot settings have been turned on everywhere; only CodeQL is missing. "Off" for CodeQL: default setup reads `not-configured` and the repository has no code-scanning analysis. All nine hold code (TypeScript or JavaScript tools at least), so CodeQL applies to each.

## Commands for the owner

Run in a Terminal where `gh` is signed in as the repository owner. For each repository marked off, turn on CodeQL default setup:

```bash
for r in gauntlet-protocol project-harness FPVBuddy Grover hobo bricks coordinator; do
  gh api -X PATCH "repos/voidbrain/$r/code-scanning/default-setup" -f state=configured --jq .run_url
done
```

Expected: one Actions run address per repository (the first analysis starting).

Read-back, a few minutes later:

```bash
for r in gauntlet-protocol project-harness FPVBuddy Grover hobo bricks coordinator; do
  printf '%s ' "$r"; gh api "repos/voidbrain/$r/code-scanning/default-setup" --jq .state
done
```

Expected: `configured` on every line. A refusal (for example a plan limit) is recorded on `coordinator:F-022-T02` with the repository.

## The whole baseline again

To read every setting of every repository (the audit's check 6):

```bash
for r in nerv gauntlet-protocol project-harness FPVBuddy Grover openbando hobo bricks coordinator; do
  printf '%s: ' "$r"
  gh api "repos/voidbrain/$r" --jq '[.security_and_analysis.secret_scanning.status, .security_and_analysis.secret_scanning_push_protection.status] | join(" ")' | tr '\n' ' '
  gh api -i "repos/voidbrain/$r/vulnerability-alerts" 2>/dev/null | head -1 | tr -d '\r\n'; printf ' '
  gh api "repos/voidbrain/$r/automated-security-fixes" --jq .enabled | tr '\n' ' '
  gh api "repos/voidbrain/$r/code-scanning/default-setup" --jq .state
done
```

Expected per line: `enabled enabled HTTP/2.0 204 No Content true configured`; nerv may read `not-configured` for the last value while its `codeql.yml` workflow runs (it is on through the workflow).
