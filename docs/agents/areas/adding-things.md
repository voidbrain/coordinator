# Coordinator: adding things

Moved out of AGENTS.md, word for word. Read it before you add one of these: its rules are as binding as AGENTS.md.

## Adding things

- **A component**: add it to `.solution.json` (unique lowercase `id`, `owner/name`, checkout `path`, `ref`, `backlog`), describe its contracts in `docs/SOLUTION.md` and run `npm run check:solution`.
- Here `node tools/solution-add.mjs <owner/name> [--emoji=E] [--skip=<shared asset> --reason=<text>]` writes that manifest entry, refusing an invalid or duplicate name (F-046). <!-- project -->
- **A cross-repository record**: a B-/F- record in `docs/work/records/` (written with `npm run new -- record`) with its links in the `components` list of `<ID>.json` (`["repo:ID", …]`, as in `F-006.json`); `npm run check:solution` then checks each link exists.
- **A UI component or view** (the live index's screen): first search 🧱 Bricks, the solution's shared UI library, and this project's own parts (the style guide's UI families). Reuse or extend what exists, in the library first; a project-local copy needs its reason recorded: in the work's record, and in the UI families table.
