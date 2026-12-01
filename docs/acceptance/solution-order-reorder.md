# Owner try: reorder the solution order from NERV's card (F-025-T04)

Needs 𖣂 nerv:F-150 released (the sortable live index card) and 🚦 coordinator:F-025-T03 on `main`
(the rewrite job, #154). About 10 minutes. The guard rails are in
[the decision](../decisions/solution-order-reorder.md); nothing here writes `main` by itself.

1. In NERV, open the live index card ("Work across projects") and find the solution order list.
2. Drag one item to a new place between two items that do not depend on it and are not its
   prerequisites. Press Save.
3. Approve the approval card showing the new order. NERV opens a PR in `voidbrain/coordinator`;
   the card shows its link. Check the PR changes only `docs/solution-order.md`, only the numbered
   lines between `<!-- order:start -->` and `<!-- order:end -->`, keeps every note, and is titled
   with the moved items.
4. Merge the PR yourself (neither NERV nor the coordinator merges it).
5. In a coordinator checkout: `npm run solution:refresh`, then open `docs/SOLUTION-DASHBOARD.md`
   and confirm the order matches your drag.
6. Try one refusal: drag an item across one of its prerequisites (the card reads the work graph).
   Save must show "X depends on Y" and open no PR. Reload the list in another window, change the
   order there, then Save in the first: it must say the order changed since the card loaded it.

Record the outcome (what you dragged, the PR number, both refusals) in
[F-025](../work/records/F-025.md); the step closes on that evidence.
