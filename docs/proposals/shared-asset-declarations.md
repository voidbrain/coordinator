# Where shared assets and their skips are declared (F-033-T26, for F-033-T17)

Asked 2026-12-05. `gap_review` gains shared-asset checks in F-033-T17: UI work that does not use the shared UI library, logic that bypasses the shared domain-logic repository, and model-facing work with no evaluation case. A skip that is recorded with its reason is not a gap. Before building, the checks need one place where the shared assets, and each component's skips, are declared. 🦺 Harness:F-103 closed in the template unbuilt, so nothing there reads them yet.

## Options

| | A (proposed) | B |
|---|---|---|
| Shared assets | `.solution.json` `sharedAssets`: `[{ "id", "component", "kind": "ui" \| "logic" \| "evaluation" }]` | the same |
| Skips | also in `.solution.json`: `sharedAssets[].skips`: `[{ "component", "scope": "project" \| "<record ID>", "reason" }]` | each component's `.harness.json` `sharedAssets.skips`, as [shared-asset checks](shared-asset-checks.md) proposed |
| What changes first | nothing outside this repository: built here at once | a 🦺 Harness schema change and release, then each component records its skips and reconciles |
| Who records a skip | a Coordinator session (one PR here) | a session of the component itself |

## Decide

Answer in the 𖣂 NERV chat. Paste one of these:

```
F-033-T26: A
```

```
F-033-T26: B
```

Expected: the agent records your answer in F-033-T26 and closes it. F-033-T17 then builds the checks on the option you chose.
