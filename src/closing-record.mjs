// B-056-T05: whoever closes the last open step of a record decides on the record in the same change. A script cannot
// read what a record's Check asks, so it leaves that step to a reader.
import { DatabaseSync } from 'node:sqlite';

const DONE = new Set(['closed', 'verified']);

/** The steps of each record the cache knows in `repo`: Map of a step's id to { parent, steps: [{ id, file, status }] }. */
export function recordsOfSteps(db, repo) {
  const d = new DatabaseSync(db, { readOnly: true });
  try {
    const rows = d.prepare('SELECT id, file, status, parent FROM steps WHERE repo = ? ORDER BY id').all(repo);
    const byParent = Map.groupBy(rows, (r) => r.parent);
    return new Map(
      [...byParent].flatMap(([parent, steps]) => {
        const record = { parent, steps };
        return steps.map((s) => [s.id, record]);
      }),
    );
  } finally {
    d.close();
  }
}

/**
 * The steps in `closed` that must wait, one for each record they would leave with no open step: [{ step, skip }].
 * `read` gives a file of main; where main has none the cache's word counts.
 */
export async function lastOpen(closed, records, read) {
  const wait = [];
  for (const [record, mine] of Map.groupBy(closed, (c) => records.get(c.id))) {
    const ids = new Set(mine.map((c) => c.id));
    let open = false;
    for (const s of (record?.steps ?? []).filter((other) => !ids.has(other.id))) {
      const text = await read(s.file);
      open = !DONE.has(text ? JSON.parse(text).status : s.status);
      if (open) break;
    }
    if (open) continue;
    // harness 18.6.0: a bug record closes with its proof, not with its merge
    const proof = /^B-/.test(record?.parent) ? ', with its lines Proof seen, Looked for elsewhere, Kept away by' : '';
    const skip = `its tests prove it, but it is the last open step of ${record?.parent ?? 'its record'}: whoever closes it reads the record's Check and closes the record too (npm run work:close${proof}), adds the missing step, or writes in the record why it stays open`;
    wait.push({ step: mine.at(-1), skip });
  }
  return wait;
}
