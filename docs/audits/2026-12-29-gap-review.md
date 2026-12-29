# Gap review, 2026-12-29

Run with the [cross-project audit](2026-12-29-cross-project.md) of the same day, which holds the revisions read. Procedure: [gap review](../agents/gap-review.md). Start list: the live index's `gap_review`, one read-only call at 13:03 UTC. Each finding was then read in its own project on `main`.

## In short

- 25 findings: 21 true, 4 false. The four false ones all came up on 21 December too.
- All 21 true ones are the same gap: a step waits for work of another project that is already done.
- The tool sees 21 of these steps. Counting single prerequisites, there are 43.

## What became of 21 December

11 of the 12 waits reported then are gone or have moved on, and `nerv:F-175-T04` is unchanged. The kind has still grown, from 12 to 21: each was repaired by hand and nothing stops the next. `openbando:F-058-T02` is back, for a prerequisite that closed later.

## Findings, checked

| Findings | Checked |
|---|---|
| nerv:B-108, nerv:F-193 need blocks | False again: "blocks" is the verb |
| openbando:F-039 needs project-harness | False again: a sentence about the past |
| fpvbuddy has MCP tools without evaluation cases | False for the fourth time: its cases are in `evals/gauntlet/fpvbuddy-v1.json` |
| hobo:F-020-T03, F-027-T02 | True: `project-harness:B-220-T01`; `bricks:F-064-T02`, `F-007-T04` are closed |
| openbando:F-058-T02, F-059-T01 | True: `bricks:F-062-T01`; `bricks:F-056-T01` are closed |
| nerv:B-321-T01, B-380-T02, F-166-T26, F-166-T43, F-170-T13, F-170-T33, F-178-T13, F-198-T07, F-207-T02, F-261-T01 | True: their Bricks steps are closed |
| nerv:F-147-T02, F-159-T11, F-160-T03, F-220-T01 | True: their coordinator steps, and Bricks or Harness ones, are closed |
| nerv:F-175-T04, F-245-T03, F-265-T12 | True: their Clay, Harness and Hobo steps are closed |

Three of these have an open pull request although they read as waiting: nerv#3021, hobo#172, openbando#403. People go around the wait, so the state misleads.

**What the tool does not say.** It speaks only when every prerequisite of a step is done. By single prerequisite, 65 are done and not recorded, on 43 steps: nerv 31, clay 3, coordinator 2, grover 2, hobo 2, openbando 2, blueprints 1. `nerv:F-101-T10` alone has nine. The [proposal of 26 November](../proposals/cross-project-audit-checks.md) asked for this count; it is still not built.

## Shared parts, by hand

1. **Bricks.** All seven projects with screens now install 0.41.0; on 21 December it was 0.33.0 to 0.38.0. hobo and openbando install it and use none of its parts. The tool is silent there, because it looks only at the package list. The work is planned (hobo:F-010-T02, openbando:F-060-T02), so no new step.
2. **Blocks.** No new candidate. The [domain map](../DOMAINS.md) still says NERV has its own Web Push code; it uses the Blocks package now. That row needs a correction.
3. **Gauntlet.** Every project with a model or MCP tools has its own cases. grover, hobo, clay and blueprints are two versions behind, with no step ([cross-project audit](2026-12-29-cross-project.md), the proposals of 21 December, 7).

**Outside the list.** The repository `nerv-mosaico` (coordinator:F-056) has code and agent rules, but is not in [.solution.json](../../.solution.json) and has no `.harness.json`. No audit, review or rule check reaches it.

## Requests of 2026-12-29, added by hand

As the coordinator's session recorded them. They are planned in nerv#3030 (open) and project-harness F-173, in one new area, "Rules, roles and tokens".

| Request | Where it is |
|---|---|
| Several coding pilots with different rights, local or Claude | nerv:F-193-T15 to T17 |
| The Eva machines show them at work | nerv:F-193-T18 |
| A job gets only the rules it needs | nerv:F-258-T05 (built, not landed), project-harness:F-173-T20 |
| Script or skill before hand work | nerv:F-258-T06, T07, T09 |
| A baseline for time and tokens, watched | nerv:F-258-T08, F-199-T02, T04 |
| A keeper for each project | nerv:F-256-T12 to T14 |
| All Harness rules on all projects | project-harness:F-173-T10 |
| "are all estimated?" | Yes: each step named here has hours |

"u can pass something agy" is an offer for the work of the day, not a gap.

## Proposed steps

**1. coordinator: a met prerequisite is recorded without anyone**
- Acceptance: a failing test first; the daily closing also writes `externalMet` for each prerequisite of another project that is closed there, in the same pull request; `gap_review` names each one that is left, also when the step waits on something else; after one run the count of 65 is 0.
- Why: repaired by hand on 21 December and larger a week later. Goes after proposal 1 of the cross-project audit: today that pull request would be stuck too.

**2. coordinator: `gap_review` stops repeating what is false**
- Acceptance: failing tests first; a project with a pack in `evals/gauntlet/` counts as having cases; a word counts as the project Blocks only as 🧊, `blocks:` or `voidbrain/blocks`; a project that installs Bricks and uses no part of it is named, with its open step; the four false findings of today are gone.
- Why: the same four were read and refused by hand twice or more.

**3. coordinator (the owner decides): is `nerv-mosaico` one of the projects?**
- Acceptance: it is in `.solution.json` and follows the Harness, or a line says why it stays outside. It is private and the list is public, so the owner answers first.
- Why: "on all projects" does not reach it today.

## Limits

The tool reads text and can be wrong both ways. A request nobody wrote down is not seen.
