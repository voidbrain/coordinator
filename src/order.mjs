// F-032-T01: the solution order in the live index. A repository whose manifest (.solution.json at the cached commit)
// names an order file has that file read into the cache as rows (rank, ref, note); the reader is the same one the
// health row uses (the local clone). F-040-T01: its optional queues and parked go into solution_queues. A malformed list becomes a problem row; this never throws.
import { DatabaseSync } from 'node:sqlite';
import { parseOrder } from './reorder.mjs';

const SHA = /^[a-f0-9]{40}$/;

export async function addOrder(db, repo, readerFor) {
  const d = new DatabaseSync(db);
  try {
    d.exec('CREATE TABLE IF NOT EXISTS solution_order (repo, file, rank, ref, note)');
    d.prepare('DELETE FROM solution_order WHERE repo = ?').run(repo);
    // F-040-T01: one row per queued ref (queue 1, 2, …) or parked ref (queue NULL), in file order.
    d.exec('CREATE TABLE IF NOT EXISTS solution_queues (repo, queue, ref)');
    d.prepare('DELETE FROM solution_queues WHERE repo = ?').run(repo);
    const s = d.prepare('SELECT owner_name, commit_sha FROM sources WHERE repo = ?').get(repo);
    if (!SHA.test(s?.commit_sha ?? '')) return;
    let file = null;
    let parsed;
    try {
      const read = readerFor(s.commit_sha, s.owner_name).read;
      const manifest = await read('.solution.json');
      file = manifest ? JSON.parse(manifest).order : null;
      if (typeof file !== 'string' || !file) return;
      const text = await read(file);
      parsed = text === null || text === undefined ? { problem: 'the order file is missing' } : parseOrder(text);
    } catch (e) {
      parsed = { problem: `the order could not be read: ${e.message}` };
    }
    if (parsed.problem) {
      d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)').run(
        repo,
        file,
        `${file ?? '.solution.json'}: ${parsed.problem}`,
      );
      d.prepare('INSERT INTO solution_order (repo, file, rank, ref, note) VALUES (?, ?, NULL, NULL, ?)').run(
        repo,
        file,
        parsed.problem,
      );
      return;
    }
    const add = d.prepare('INSERT INTO solution_order (repo, file, rank, ref, note) VALUES (?, ?, ?, ?, ?)');
    parsed.items.forEach((item, i) => add.run(repo, file, i + 1, item.ref, item.note));
    const put = d.prepare('INSERT INTO solution_queues (repo, queue, ref) VALUES (?, ?, ?)');
    parsed.queues.forEach((refs, q) => refs.forEach((ref) => put.run(repo, q + 1, ref)));
    parsed.parked.forEach((ref) => put.run(repo, null, ref));
  } finally {
    d.close();
  }
}
