# Cross-project audit, 2026-12-29

Fifth run of the [cross-project audit](../agents/cross-project-audit.md), one day late (due 2026-12-28). Run with the [gap review](2026-12-29-gap-review.md) of the same day. Read and proposed only: no project was changed.

## In short

- Of the 11 proposals of 21 December, 7 are done, 1 is done except for one step, and 3 have no trace.
- The daily closing is stuck in eleven projects. Its open pull requests stop the next ones; seven have conflicts and are mostly out of date.
- Two projects still wait for the owner's answer on repository settings of the security baseline. Their own audits asked twice.

## Baseline

`main` on GitHub, 2026-12-29, about 13:04 to 13:12 UTC.

| Project | Revision | Harness | Project | Revision | Harness |
|---|---|---|---|---|---|
| 🚦 coordinator | `490a4fb` | 14.16.0 | 🏚️ openbando | `b44cd2c` | 14.14.0 |
| 𖣂 nerv | `0c33ffe` | 14.16.0 | 🗺️ hobo | `96b24e1` | 15.0.0 |
| 🤖 gauntlet-protocol | `59e7824` | 14.14.0 | 🧱 bricks | `66f220a` | 14.16.0 |
| 🦺 project-harness | `a1dcbef` | 15.0.0 | 🗿 clay | `51c0ef0` | 15.0.0 |
| 🚁 fpvbuddy | `3588e79` | 14.16.0 | 🏗️ blueprints | `970d01a` | 15.0.0 |
| 🪴 grover | `4138904` | 15.0.0 | 🧊 blocks | `02ab5f0` | 14.14.0 |

## The proposals of 2026-12-21

| # | Project | State today |
|---|---|---|
| 1 | project-harness | Done: F-160-T01 and B-201-T01 are on `main` and closed |
| 2 | fpvbuddy | Done: F-027-T02 records it and is built |
| 3 | nerv | 7 of 8 done. `F-175-T04` still waits on two closed Clay steps |
| 4 | openbando | Done: both steps record what was named. F-058-T02 now waits on another closed step |
| 5 | openbando | Done: F-055-T03 closed |
| 6 | coordinator | **Not done.** Only a sentence in [DOMAINS](../DOMAINS.md). Blueprints still sends up to 20 MiB, NERV still takes about 3 MB, and no step says who moves |
| 7 | grover, hobo, clay, blueprints | **Not done.** All four still carry Gauntlet 0.11.1; the newest is 0.13.0; none has a step |
| 8 | fpvbuddy | Not done as written; the question itself is wrong (gap review, proposal 2) |
| 9 | openbando | Done: full audit 2026-12-21 and again 2026-12-28; Harness 14.14.0 |
| 10 | nerv | Done: both reviews dated 2026-12-21 |
| 11 | grover | **Not done.** Its credential is still in no rotation record |

Proposals 6, 7 and 11 have neither a step nor a recorded "no". That is how they were lost: proposal 3 below.

## Results per check

| Check | Result |
|---|---|
| 1. Cross-references | No missing and no cancelled prerequisite. 65 prerequisites of another project are closed there but not recorded by the step that waits; they hold 43 steps, 31 of them in nerv. Details and proposal: [gap review](2026-12-29-gap-review.md). Delivered but still open: proposal 1 |
| 2. Decisions | Two findings. (a) Harness 15 says a master never waits on a project that uses it. `bricks:F-050-T01` waits on `clay:F-006-T01`, and `gauntlet-protocol:F-037-T06` waits on `blueprints:F-001-T10`. Each belongs to the project that takes 15.0.0 next. (b) The new page of roles (open in nerv#3030) says the coordinator never "changes anything", while its daily closing opens pull requests in the other projects. One of the two texts should say so |
| 3. Contracts | One finding, open since 21 December: the size of `part_file` (proposal 6 above). In agreement: the spares answer is the same file on both sides (same SHA-1); NERV reads `alerts/1` and Grover's older bare list, and FPVBuddy sends `alerts/1`; NERV asks Hobo for `list_places`, which exists; both users of `@voidbrain/web-push` have 0.1.0 |
| 4. Duplication | From the [gap review](2026-12-29-gap-review.md): Bricks 0.41.0 everywhere, from two different builds in nerv and blueprints; hobo and openbando install it and use no part of it yet |
| 5. Audit cadence | Every project has a full audit and enforces it. **Overdue:** 🧊 blocks, last full 2026-12-20, due 2026-12-27. fpvbuddy is due today, and its report was written today. Ten token, architecture and skills reviews are overdue on `main` (bricks 1, fpvbuddy 3, gauntlet-protocol 1, hobo 3, nerv 1, openbando 1); all ten were written today and wait to land |
| 6. Dormant checks | See below |
| 7. Backups and credentials | See below |

**6, dormant checks.** No workflow is disabled.

- Daily "Maintenance freshness" failed on 28 December in fpvbuddy, openbando and blocks: a full audit was late each time. openbando has its audit since; blocks does not.
- nerv's weekly code scan has had no good scheduled run since 15 December: one cancelled, then one failed because its Swift part was cancelled. Scans on each push are green, so this is a gap in the weekly run only.
- The agent-behaviour checks have no run in any of the twelve projects.
- **Security baseline**, read for all twelve with the commands of [SOLUTION](../SOLUTION.md#security-baseline). Ten have all five settings; two wait for the owner. What is left on branches is in project-harness:F-173-T13.
- Tests that do not run or cannot fail: **not run**. It needs each project's test files read one by one. It was not run on 13 and 21 December either.

**7, backups and credentials.** No store has had a restore drill on real data. Each has an owner step: nerv:F-062-T07, grover:F-026-T05, fpvbuddy:F-016-T04, hobo:F-019-T03, blueprints:F-003-T03. One credential has no owning record (proposal 11 above). These rows of our own pages are out of date:

| Page | Says | On `main` today |
|---|---|---|
| [BACKUPS](../BACKUPS.md), Grover | On demand only, no schedule, no restore test | Schedule, retention and restore test closed (F-026-T01, T02); the off-host copy is written, not installed (T04) |
| BACKUPS, FPVBuddy | Browser storage, nothing deployed | Local nightly snapshots run; the off-host folder waits on the owner (F-016-T05) |
| BACKUPS, Hobo | None | Backup, restore test and schedule files closed (F-019-T01, T02); nothing is scheduled |
| [CREDENTIALS](../CREDENTIALS.md), `NPM_TOKEN` | A secret of blocks | The repository lists no secret; trusted publishing is built (blocks:F-001-T07) |
| [SOLUTION](../SOLUTION.md), versions | Harness 14.11.0 and Bricks 0.40.0 newest; hobo and openbando without Bricks | 15.0.0, 0.41.0; both install it |

## Proposed steps

**1. coordinator: the daily closing finishes what it opens**
- Acceptance: a failing test first; when its earlier pull request has a conflict, the closing makes it again from today's `main` with today's steps, or closes it when none is left; one that is green and older than a day is named in `project_health` and to the owner; after one run no closing pull request has a conflict.
- Why: an open one blocks the next by design (`src/derived-closing.mjs`, `dailyBotPrs`), so one conflict stops the project's closing for good. Open: coordinator#518, nerv#2702, gauntlet-protocol#263, project-harness#723, FPVBuddy#178, Grover#233, openbando#376, hobo#156, bricks#730, Clay#83, Blueprints#120. All passed their checks. They name 45 steps: 23 were closed another way since, and 22 still wait (bricks 12; coordinator, gauntlet-protocol and project-harness 3 each; grover 1). The audit of 28 December left the conflicts to each project; seven projects with the same conflict have one cause, and it is here.

**2. The security baseline is on in every project**
- Acceptance: in the two projects that wait, the owner turns on the settings that are left; the commands of the baseline then answer 204, `true` and `configured`; the first alerts are read. The answer can be given once for both.
- Why: owner decision of 2026-11-26 for every project. Both projects began later. Each reported it in its full audits of 20 December and of 27 or 28 December, as a proposal to the owner; no step holds it.

**3. coordinator: a proposal ends as a step or as a recorded "no"**
- Acceptance: each proposal of a cross-project audit or gap review has a line with a `repo:ID` or "declined" and its reason; a check fails the next report while an earlier one has a proposal without either; proposals 6, 7 and 11 of 21 December are its first three.
- Why: 3 of 11 left no trace in eight days.

## Limits

- Checks 1 to 3 read text and code, not a live run. "No findings" does not prove that the projects agree.
- Rows of BACKUPS and CREDENTIALS were compared with steps, records and the list of secret names, never with a real store or key.
- hobo and project-harness moved during the audit; their steps were counted again at the revisions above.
