# Proposals: who moves to the alert contract

Written 2026-12-05 in voidbrain/coordinator (`coordinator:F-018-T02`) for the owner's decision in `coordinator:F-018-T03`. One numbered proposal per difference in [SOLUTION, "Differences from nerv:F-122's design"](../SOLUTION.md#differences-from-nervf-122s-design-for-f-018-t02), plus the producers' own shapes where they differ from [the contract](../SOLUTION.md#alert-contract). Read at nerv `0cb3d536`, grover `5d69d77` and fpvbuddy `153907b`. Nothing in a component is edited from here: an accepted proposal is created by a session in its own repository, under that repository's rules.

State at that reading: nerv:F-122-T01 (design) is closed, nerv:F-122-T02 (deliver Grover alerts) and nerv:F-101-T09 (battery reminders as FPVBuddy alerts) are planned, so nerv has built nothing yet and can build the contract shape directly. Grover's `docs/DESIGN.md`, "Alert contract", already maps its bare array onto `alerts/1` as the legacy form (grover:F-008-T04, closed). FPVBuddy's `list_storage_alerts` (fpvbuddy:F-013-T03, verified) answers a shape of its own (proposal 9).

## For nerv

Proposals 1, 2, 3, 6 and 7 together are one nerv step, so the poller is built producer-neutral once, before nerv:F-122-T02 builds the Grover-only one:

| # | Difference | Record or step to create in nerv |
|---|---|---|
| 1 | Bare array and `grover`-named config and ledger | **nerv:F-122-T04, "Producer-neutral alert poller (`alerts/1`)"**. Issue: F-122's design reads only Grover's bare array, with config and ledger named `grover`, so FPVBuddy's alerts (nerv:F-101-T09) would need a second path. Check: the poller reads the `alerts/1` envelope from any registered producer and Grover's bare array as its legacy form; config and ledger are keyed by producer instance, key and since; a join test with two fake MCP producers (one Grover legacy, one enveloped) delivers each raise and clear once. nerv:F-122-T02 and nerv:F-101-T09 depend on it. |
| 2 | Entries without `roomId` skipped | In nerv:F-122-T04's Check: `scope` is optional; Grover's `roomId` and `potId` are read into `scope`, `subject` and `context`; an alert without a scope is delivered, not skipped. |
| 3 | No repeats | In nerv:F-122-T04's Check: a higher `repeat.n` on an open episode delivers one reminder and no clear; a test with a missed reminder sends one, not two. |
| 6 | Night class from Grover key shapes only | In nerv:F-122-T04's Check: the night class comes from the producer's table in SOLUTION; an unknown producer or key shape is serious. |
| 7 | Delivery line `Grover · <roomId>: …` | In nerv:F-122-T04's Check: `<Producer> · <scope>: <message>`, or `<Producer>: <message>` without a scope. |

Two differences change what the owner hears, so each is a separate step the owner can refuse:

| # | Difference | Record or step to create in nerv |
|---|---|---|
| 4 | A rise from `warn` to `bad` on an open episode sends nothing | **nerv:F-122-T05, "Deliver an escalation once"**. Issue: a refused feed followed by a stopped one under Grover's `feed:<pot>` stays silent after the first message. Check: a level rising from `warn` to `bad` on an open episode is delivered once (`…:escalated`), a falling level is not; test on a fake producer. Owner decides: yes or no. |
| 5 | Every clear is announced | **nerv:F-122-T06, "Silent clears"**. Issue: a clear the owner caused (storing a battery) would still push a message. Check: `announceClear: false` records the clear in the inbox only, without push or Telegram; test on a fake producer. Owner decides: yes or no; if no, FPVBuddy's clears are announced like Grover's. |

## For grover

| # | Difference | Record or step to create in grover |
|---|---|---|
| 1 (producer side) | Grover answers a bare array | None needed: the legacy form is read by nerv. Optional, only if the owner wants one shape everywhere: **grover:F-008-T05, "`grover_alerts` answers the `alerts/1` envelope"**; Check: the tool answers `{contract, producer: "grover", alerts}` with `scope`, `subject` and `context`, and `alert-contract.test.ts` pins it. |
| 8 | Probe kind read from `grover_overview` | Optional: in the same grover step, `context.probeKind` on probe alerts. nerv keeps `grover_overview` as the fallback, so nothing breaks without it. Recommended: no grover step now. |

## For fpvbuddy

| # | Difference | Record or step to create in fpvbuddy |
|---|---|---|
| 9 | `list_storage_alerts` answers a bare array with key `storage:<batteryId>`, top-level `batteryId` and `stage`, level `bad` for the daily stage, and a new `since` at each stage | **fpvbuddy:F-013-T04, "Storage alerts in the `alerts/1` shape"**. Issue: under the contract a new `since` is a new episode, so each daily stage would deliver a clear and a new raise; the key and level differ from SOLUTION's fpvbuddy rows. Check: the tool answers the envelope with `producer: "fpvbuddy"`, key `battery:<batteryId>:storage`, `level` `warn`, one `since` for the whole episode, `repeat` `{n, at}` for the five-day and daily reminders, `subject` `{battery, <id>}` and `announceClear: false`; the existing specs for a raised, a repeated-daily and a cleared alert move to the new shape. Alternative for the owner: keep FPVBuddy's shape and change the contract's fpvbuddy rows instead (a coordinator change, then nerv reads `stage`). |

## Summary for the decision

| # | Who moves | Recommended |
|---|---|---|
| 1, 2, 3, 6, 7 | nerv (one step, F-122-T04) | yes: nerv has built nothing yet |
| 4 | nerv (F-122-T05) | owner's choice |
| 5 | nerv (F-122-T06) | owner's choice; yes if FPVBuddy's clears should stay quiet |
| 1, 8 (producer side) | grover, optional | no step now |
| 9 | fpvbuddy (F-013-T04), or the contract | fpvbuddy moves, before nerv:F-101-T09 |

The heartbeat and producer fallback (coordinator:F-018-T04) and their proposals (F-018-T05) are decided in the same owner step.
