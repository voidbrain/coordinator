# Consolidation proposals, 2026-12-02

F-020-T04. These proposals come from the [per-repository pages](README.md) (F-020-T01), the [cross-repository pass](cross-repo.md) (F-020-T02) and the [friction measurement](friction.md) (F-020-T03). Each one is a proposal to the repository that owns the text. Nothing here edits a component or a harness file. The owner accepts or rejects each one (F-020-T05 for these proposals). After that, each accepted proposal is made in its owning repository's own session, under that repository's rules. A generic change goes to project-harness first, then the projects adopt it at their next reconcile.

**Baseline.** The findings were read on 2026-11-26 at the revisions named in [cross-repo](cross-repo.md), with projects on harness 10.24.1. Today every project is on a later release (the coordinator is on 10.27.0). Before making a proposal, the owning session re-checks its evidence at its own `origin/main`. If the finding is already fixed, it records "already resolved" and makes no change.

**What every proposal keeps** (rule review, "Periodic rule consolidation"): no requirement is lost. Each row names the old locations, the requirement they enforce, the new owner and location, the exceptions kept, why the text is redundant, and the check that proves nothing was lost. Safeguards (ownership, evidence, privacy, safety) are never removed because they are old or rarely used. Where a change alters behaviour, the row says **Policy change**, and it gets its own acceptance and a before-and-after behaviour run with a held-out set (rule review, "Before and after a rule change"). A size warning is fixed by moving text to the page that owns it, never by deleting it.

## Proposals

| # | Owner | Old locations | Requirement enforced | New owner and location | Exceptions kept | Why redundant or wrong | Check that nothing was lost | Kind |
|---|---|---|---|---|---|---|---|---|
| C1 | project-harness | root `AGENTS.md` "Work tracking" (D1) | a merge is not verification; a unit test is not a visual, pointer or device check; green CI proves only the checks it ran | core sentence restored in root `AGENTS.md`; "a merge is not a release: the tag is" kept as a project line | the tag clause | the root dropped a core evidence safeguard with no marker | `check:template` also compares "Work tracking" with core and fails on a difference | Wording (restores a safeguard) |
| C2 | fpvbuddy, hobo, bricks, openbando, coordinator | procedures table in each `AGENTS.md` (D2, T6) | a job's usage is recorded when `workUsage.enabled` | the template row "start, change the phase of or finish a job…" in each table; openbando also adopts the `work-usage` pages | a repository that does not want usage sets `enabled: false` with its reason in `.harness.json` | the flag is on with no route to its procedure | `check:rules` (or a grep) finds the row wherever `workUsage.enabled` is true | Wording |
| C3 | coordinator, fpvbuddy | `<!-- project -->` lines that replace template rules: coordinator "Format and lint", "Testing the joins", "Privacy", "One repository, one backlog"; fpvbuddy change-impact row (D3, T4) | the template rule in each place, plus the project's addition | template line restored; only the added part stays a project line; a real replacement becomes a form-2 "Project override" with its reason | each project's addition, word for word | `<!-- project -->` means "adds to", not "replaces" | line-by-line diff with core `AGENTS.md` shows every core line present or a form-2 override | Wording |
| C4 | fpvbuddy | `docs/BACKLOG-RULES.md:5`, `AGENTS.md:15-16` and `:115` (D4, D5) | per-record sources are authoritative; the style-guide and plan-or-promise rules | template wording restored; tokens and fonts as a project line | the project's tokens and fonts | unmarked rewrites; one dead `docs/docs/` link | diff with the template; `check:links` | Wording |
| C5 | grover, hobo, bricks, openbando | grover `AGENTS.md:103`, `:126`; hobo `:114-115`; bricks `:120-121`; openbando `:138` (D6, D7, D11) | testing the joins; privacy; real-device and untested-combination evidence | template line plus a marked project line | each project's addition | additions merged into template lines or unmarked; openbando repeats the core line | diff with core shows each core line once and each addition marked | Wording |
| C6 | coordinator, gauntlet-protocol, openbando | style-guide rule (D8); coordinator procedure rows (D9) | UI rules are read before a UI change; template procedure routes | gauntlet deletes the rule or says it covers CLI output; openbando adds a project line pointing to `docs/agents/areas/ui-chrome.md`; coordinator restores template rows and adds its own as project lines, with a reason for dropping the coverage row (no code) | coordinator rows "add, estimate or close a step" and "refresh the views or change the order" | rows replaced or dropped without a marker | each AGENTS.md diff with core: every dropped row has a stated reason | Wording |
| C7 | project-harness, then nerv | template citation "BACKLOG-RULES, 'Independent review'"; nerv `pull-requests.md:24`; harness root `AGENTS.md:56`, `:86-97` (D10, D12) | independent review before merge | template cites "pull requests, 'Independent review'"; nerv keeps only its `git diff` addition; root rows reworded to core or marked | nerv's `git diff` step | a citation that routes back to itself; a duplicated line | grep finds one normative statement of independent review | Wording |
| C8 | coordinator | `docs/agents/cross-project-audit.md` check 5 (O1, O2) | audit cadence, `enforce`, overdue and never-audited repositories | rule: core `audit.md`; report: project-harness F-104-T03 dashboard gaps; check 5 becomes "read the dashboard's audit gaps; until F-104-T03 lands, apply `audit.md`"; "enforce off, no full baseline" is reported as expected | the 7-day value and enforce flags stay in each `.harness.json` | check 5 restates numbers owned by core | the cadence values appear only in `audit.md` and `.harness.json` | Wording |
| C9 | coordinator | `AGENTS.md:17-18` (O8) | take the first ready item; the order changes only on the owner's instruction | core `solution-profile.md`; the coordinator keeps its file path and ▶ note and cites the profile | the ▶ note | the two rules are restated | grep: the two rules appear once, in the profile | Wording |
| C10 | project-harness | core `AGENTS.md`, `audit.md`, `audit-findings.md`, `rule-review.md` (about 2,300 of 2,000 tokens), `solution-dashboard.md` (O9) | every requirement on those pages | text moved to the page that owns it (for example, cadence detail to `audit.md`, behaviour detail already in `behaviour-checks.md`); always-loaded rules back under 3,500 tokens, the audit route under 5,000 | none removed | size warnings in four projects' always-loaded rules and seven audit routes | `check:rule-load` under budget; a requirement-by-requirement list before and after, in the PR | Wording (move only) |
| C11 | project-harness | the "reconcile" term in core pages and tools (T5) | both meanings stay | "reconcile the harness" and "reconcile the backlog", in full where the context does not say which | none | one word, two procedures | grep finds no bare "reconcile" in an ambiguous context | Wording |
| C12 | project-harness | owner's instruction held only in agent memory: run behaviour checks only for a real rule change, not a wording fix (O3; friction proposal 8, project-harness F-112-T02) | behaviour runs cost agent time and are spent where a rule changed | core `behaviour-checks.md`: a run is required for a rule change; the PR says which kind of change it is | a wording fix still needs a run if the owner asks for one | the rule lived in no repository | the PR template asks "rule change or wording fix" | **Policy change**: own acceptance and before-and-after run |
| C13 | project-harness | owner's instruction held only in agent memory: reconcile a harness release only once the template's backlog is empty (O4) | projects do not chase a template still in change | core `session-start.md`, as a condition on "reconcile at the next session start"; if the owner rejects it, the memory entry is dropped instead | a release that fixes a safety or privacy problem is reconciled at once | the rule lived in no repository | `check:freshness` reports "template backlog not empty, reconcile waits" | **Policy change**: own acceptance and before-and-after run |
| C14 | project-harness | none today (owner request, 2026-11-27, chat "a"; landed in the plan by [PR #133](https://github.com/voidbrain/coordinator/pull/133)) | no duplicate records across repositories | core `AGENTS.md` "Work tracking": before proposing or opening a record or step, search the backlogs of the repositories concerned (record and task sources, or the coordinator live index once its search tools exist, live-index phase 3 S13) and cite the existing ID | none | a new rule, not a consolidation | a behaviour scenario: a request that duplicates an existing record gets the existing ID | **Policy change** (new rule): covered by the consolidation's before-and-after run |
| C15 | project-harness | none today (hidden-code sweep, [P-HC1](../2026-11-26-hidden-code.md)) | every capability in code has a recorded owner | core tool `tools/code-owners.mjs`, report-only, run in the full audit's documentation area and once at adoption | report-only until the owner decides otherwise | a capability in FPVBuddy had no owner | the audit page lists the tool's output | **Policy change** (new tool): own acceptance |

## Questions for the owner

Answer in chat with the numbers, for example "C1-C11 yes, C12 yes, C13 no, C14 yes, C15 later".

- **C1 to C11** only fix wording, markers and placement. Every rule stays as it is. Recommended: yes to all.
- **C12**: should behaviour runs be required only when a rule really changes, and not for wording fixes? You already said yes on 2026-11-26 (friction proposal 8). Answering yes here writes it into the template.
- **C13**: should projects wait to update to a new harness release until the template's own backlog is empty? An urgent safety fix would still be adopted at once. Answering no removes this rule from agent memory.
- **C14**: should agents search the existing backlogs before they propose a new record? You asked for this on 2026-11-27. Answering yes confirms the wording.
- **C15**: should a report-only tool list who owns each capability in the code? It would run in the full audit. Answer yes, no or later.

## Effect on the freeze

F-020-T06 lifts the freeze once the owner has decided these proposals and each accepted one is filed as a record in its owning repository.

## Owner decision, 2026-12-02

The owner answered in chat, "F-020 ok", to the recommendation "C1–C11 yes, C12 yes, C13 yes, C14 yes, C15 later".

| # | Outcome | Where it is made |
|---|---|---|
| C1 | Accepted | project-harness |
| C2 | Accepted | coordinator (F-020-T07); fpvbuddy, hobo, bricks, openbando |
| C3 | Accepted | coordinator (F-020-T07); fpvbuddy |
| C4 | Accepted | fpvbuddy |
| C5 | Accepted | grover, hobo, bricks, openbando |
| C6 | Accepted | coordinator (F-020-T07); gauntlet-protocol, openbando |
| C7 | Accepted | project-harness, then nerv |
| C8 | Accepted | coordinator (F-020-T07) |
| C9 | Accepted | coordinator (F-020-T07) |
| C10 | Accepted | project-harness |
| C11 | Accepted | project-harness |
| C12 | Accepted (policy change) | project-harness, with its before-and-after behaviour run |
| C13 | Accepted (policy change) | project-harness, with its before-and-after behaviour run |
| C14 | Accepted (policy change) | project-harness, covered by the same before-and-after run |
| C15 | Deferred ("later") | none now; asked again when the owner raises it |

## Hand-offs per repository

Each repository's own agent reads its hand-off at the start of its next session, re-checks the evidence at its own `origin/main` (the baseline above), files a record or step in its own backlog, makes the change under its own rules and cites `coordinator:F-020` and the proposal number. If a finding is already fixed, it records "already resolved". Nothing is edited from this repository. Owner acceptance for every hand-off: 2026-12-02, chat, "F-020 ok".

- **project-harness**: C1 (restore the core "Work tracking" evidence sentence in the root `AGENTS.md`; keep the tag clause as a project line), C7 (cite "pull requests, 'Independent review'"; root rows reworded to core or marked), C10 (move text to its owning page until `check:rule-load` is under budget; list every requirement before and after), C11 ("reconcile the harness" and "reconcile the backlog" in full), C12 (behaviour runs required for a rule change, the PR says which kind; project-harness F-112-T02), C13 (reconcile a release only once the template backlog is empty; a safety or privacy fix at once), C14 (search the backlogs before proposing a record and cite the existing ID). C12, C13 and C14 are policy changes: one before-and-after behaviour run with a held-out set (rule review, "Before and after a rule change") is its own step, done before the release; the friction scenarios of project-harness F-111 and the F-112-T01 removal of friction logs, blocked on the freeze, may now go ahead. Generic changes are released here first; the projects adopt them at their next harness reconcile.
- **nerv**: C7, after the project-harness release: keep only the `git diff` addition in `docs/agents/pull-requests.md`.
- **fpvbuddy**: C2 (add the template job-usage row), C3 (the change-impact row back to template wording, the addition marked), C4 (BACKLOG-RULES line 5 and AGENTS.md style-guide and plan-or-promise lines back to template wording; tokens and fonts as a project line; fix the `docs/docs/` link).
- **hobo**: C2 (job-usage row), C5 (testing the joins and privacy: template line plus a marked project line).
- **bricks**: C2 (job-usage row), C5 (as hobo).
- **openbando**: C2 (job-usage row and the `work-usage` pages), C5 (drop the repeated core line; mark the addition), C6 (a project line pointing to `docs/agents/areas/ui-chrome.md`).
- **grover**: C5 (testing the joins and privacy lines: template line plus a marked project line).
- **gauntlet-protocol**: C6 (delete the style-guide rule, or say it covers CLI output).
