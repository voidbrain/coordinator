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

## Heartbeat and producer fallback

Written 2026-12-05 (`coordinator:F-018-T05`) for [SOLUTION, "Heartbeat and producer fallback"](../SOLUTION.md#heartbeat-and-producer-fallback) (coordinator:F-018-T04): the consumer's successful read of the alerts tool is the heartbeat, the producer stores the time of the last one (`lastReadAt`), and after 30 minutes without a read it tells the owner through its own path. Read at nerv `dc1f7a27`, grover `5d69d77` and fpvbuddy `153907b`; none of the three has an owner notice of its own for this today.

| # | Repository | Record or step to create there |
|---|---|---|
| 10 | grover | **A new step in grover:F-008, "Tell the owner when NERV stops reading alerts"** (the next free step ID; F-008-T05 is proposal 1's, if accepted). Issue: Grover's alerts reach the owner only through NERV, so a stopped NERV silences them and nothing says so. Check: the hub stores `lastReadAt` durably on each successful `grover_alerts` call; after 30 minutes without one, Grover's own client shows a banner and sends one notice "NERV has not read Grover's alerts since <time>" listing the open serious alerts, at once if one is serious, otherwise at 07:00 during quiet hours (22:00 to 07:00); a new serious alert during the outage gets its own notice; one notice when reads return; an unread alert is never dropped; tests with a fake clock for the 30-minute limit, quiet hours and the return notice. |
| 11 | fpvbuddy | **fpvbuddy:F-013-T05, "Show storage reminders when NERV stops reading them"**. Issue: FPVBuddy's storage reminders reach the owner only through NERV, so a stopped NERV silences them. Check: FPVBuddy stores `lastReadAt` durably on each successful `list_storage_alerts` call; after 30 minutes without one, the app shows the open storage reminders itself at the next 21:00, with no notice at night (they are minor); one line when reads return; an unread reminder is never dropped; tests with a fake clock. |
| 12 | nerv | **In nerv:F-122-T04's Check (proposal 1)**: the poller reads each producer at its `pollSeconds` (at most 600 s) during quiet hours too, and while push or Telegram fail, so a producer never reads a delivery problem as an outage; the time of NERV's last successful read of each producer is recorded and shown with the producer's other status in NERV, so both sides name the same time. No acknowledgement tool is added (SOLUTION says why). The watcher of the watcher (practices report, nerv proposal 1) is already **nerv:F-135**: no new record; its Check gains one line, that its notice says grover and fpvbuddy alerts are not being delivered while the main base is silent. |

## Summary for the decision

| # | Who moves | Recommended |
|---|---|---|
| 1, 2, 3, 6, 7 | nerv (one step, F-122-T04) | yes: nerv has built nothing yet |
| 4 | nerv (F-122-T05) | owner's choice |
| 5 | nerv (F-122-T06) | owner's choice; yes if FPVBuddy's clears should stay quiet |
| 1, 8 (producer side) | grover, optional | no step now |
| 9 | fpvbuddy (F-013-T04), or the contract | fpvbuddy moves, before nerv:F-101-T09 |
| 10 | grover (a new F-008 step) | yes: Grover's serious night alerts have no other path |
| 11 | fpvbuddy (F-013-T05) | yes, after F-013-T04 |
| 12 | nerv (in F-122-T04; one line in F-135) | yes: nerv has built nothing yet |

The heartbeat and producer fallback (coordinator:F-018-T04) and their proposals (10 to 12, F-018-T05) are decided in the same owner step.

## Owner decision (2026-12-14)

Owner 2026-12-14 in chat, `coordinator:F-018-T03`: "alert-contract ok", to the offer "ok alerts = all the recommendations, with yes on 4 and 5"; then, asked about proposal 8 ("why 8 no?"), "8 yes". Every proposal is decided; none is rejected. Each accepted change is created in its own repository, never edited from here:

| # | Decision | Created in its repository |
|---|---|---|
| 1, 2, 3, 6, 7, 12 | yes | nerv:F-122-T04, producer-neutral poller ([nerv#1624](https://github.com/voidbrain/nerv/pull/1624)); proposal 12's watcher line is nerv:F-135's Check and nerv:F-135-T07 |
| 4 | yes | nerv:F-122-T05, an escalation delivered once |
| 5 | yes | nerv:F-122-T06, silent clears |
| 1 (producer side) | no grover step: nerv reads Grover's bare array as the legacy form | none |
| 8 | yes ("8 yes") | grover:F-008-T06, probe alerts carry `context.probeKind`; nerv keeps `grover_overview` as the fallback ([Grover#126](https://github.com/voidbrain/Grover/pull/126)) |
| 9 | yes: fpvbuddy moves, the contract stays | fpvbuddy:F-013-T04, storage alerts in the `alerts/1` shape ([FPVBuddy#86](https://github.com/voidbrain/FPVBuddy/pull/86)) |
| 10 | yes | grover:F-008-T05, tell the owner when NERV stops reading alerts |
| 11 | yes | fpvbuddy:F-013-T05, show storage reminders when NERV stops reading them |

nerv:F-122-T02 and nerv:F-101-T09 wait on nerv:F-122-T04; nerv:F-101-T09 also waits on fpvbuddy:F-013-T04.
