# Coordinator style guide

How this repository's documents and generated views are written. Its pages are Markdown read on GitHub; its one HTML page is the live index's screen (`src/screen.mjs`, F-024-T05). When this guide and a generator disagree, the generator is what ships: fix whichever is wrong and record the discrepancy in the backlog if it is not fixed in the same change.

The reader is the owner, scanning what every project needs next. Pages lead with what to do, then the detail behind it.

## Documentation ownership

This guide governs repository writing and the generated views; [Backlog rules](BACKLOG-RULES.md) govern tracking. Backlog status/priority emoji are documentation cues. README describes what the coordinator does; AGENTS directs work in it. User instructions take precedence.

## Content and voice

- **Voice:** short, direct, addressed to the owner. No "we", no exclamation marks.
- **Sentence case** for headings and table columns.
- **Say what happened, then what to do.** "nerv:B-124 is not in nerv's active backlog; remove it or fix the ID."
- Projects are shown with their emoji from `.solution.json`: 🚦 coordinator (this repository; 🧭 until the owner decision of 2026-11-25), 𖣂 nerv, 🤖 gauntlet-protocol, 🦺 project-harness, 🚁 fpvbuddy, 🪴 grover.
- References are always repository-qualified: `nerv:B-124`, `grover:F-003`, `coordinator:F-002` for this repository's own records, set by `id` in `.solution.json` (owner decision 2026-11-26: "NO! it's Coordinator"; older text and the archives say `solution:F-002`).
- Hours as the owning backlog states them (`3.5 h agent + 1 h owner`); dates as `2026-11-24`; snapshot times in UTC ISO 8601.

## UI families

<!-- harness: a project with UI. One row per family of drawn things: a step or item, a group of them, a panel, a side panel or dialog, a table, a chart, a status mark. Name the one shared part that draws it (the shared library's part first, else this project's), its sizes or variants, and any project-local exception with its reason (also in the work's record). The audit's code area reads this list; a shared library keeps its own list, which consuming projects point at. A project without UI deletes this section. -->

The live index's screen (`src/screen.mjs`) is one server-rendered HTML page styled with 🧱 Bricks' framework-free layer (tokens, base theme, foundations); Bricks keeps the family list.

| Family | Shared part | Sizes or variants | Local exceptions (reason) |
|---|---|---|---|
| Every family on the screen | Bricks tokens and foundations | — | Local HTML in `src/screen.mjs`: Bricks' components are Angular and the screen is framework-free (F-024-T05) |

## Generated views

- The first line of a generated file is its generator marker; the generator refuses to overwrite a file without it.
- Every view states its snapshot time and the revision it read from each source. An unavailable source shows as Unknown, never as empty.
- No completion percentage, combined or not. Remaining hours are summed across backlogs only with the label that each project estimates on its own (not cross-calibrated); an unreadable backlog makes the sum "at least". The agent runway says which items are less certain.
- Long lists (all open steps of a repository) sit in `<details>` so the page stays scannable.

## Writing in this repository

- Plain English, short sentences, active voice. Say what is, not what might be.
- Name things as the code names them: files, functions, commands in backticks, linked when they are paths.
- Dates are absolute (`2026-10-29`), never "yesterday" or "last week".
- One owner per fact: link to it rather than restating it. AGENTS for how to work, the backlog for status, the components' backlogs for their work, this guide for voice, README for what the coordinator does.

## Errors in code

- A program says what it could not do. Never catch an error and drop it: answer it (show it, return it, throw it on) or leave a comment beside it that says why nothing is done. `check:rules` refuses a new one in JavaScript and TypeScript and counts those that stand; the list only gets shorter.
- A list that was cut says so, with the number that is left ("… and 5 more"): a part is never shown as the whole. Cut with `cut` and `cutLine` from `tools/cut-lists.mjs`, and point `cutListProblems` at each of the project's own lists in a test.

## Keeping it in step

A change to a generator's layout or wording updates this guide in the same PR.
