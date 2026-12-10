// F-042-T01: proposals blocks (🦺 Harness 12.8.0, F-137): a record's fenced proposals block and the document a step's
// `proposals` field names (<path>.md#<anchor>), read at the cached commit into a `proposals` table: one row per
// proposal, keyed by the record (its block) or the step (its document). They are checked as the harness check:backlog
// checks them; a malformed block is a problem row (its file + '#proposals', so work_graph never reads it as an
// unreadable record) and serves nothing. Rebuilt whole on every refresh.
import { DatabaseSync } from 'node:sqlite';

const SHA = /^[a-f0-9]{40}$/;
const FIELDS = ['id', 'title', 'detail', 'doc', 'status', 'decided', 'evidence', 'until'];
const STATUSES = ['open', 'accepted', 'declined', 'postponed'];
const DONE_STEPS = new Set(['closed', 'verified', 'completed']);
const day = (v) =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  !Number.isNaN(Date.parse(v)) &&
  new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;
const filled = (v) => typeof v === 'string' && v.trim() !== '';

// The proposals of one file's text, or the problems that keep it from being served (then no proposals).
export function parseProposals(text) {
  const blocks = [...text.matchAll(/^```proposals[ \t]*\n([\s\S]*?)^```[ \t]*$/gm)].map((m) => m[1]);
  if (blocks.length > 1) return { proposals: [], problems: ['more than one proposals block'] };
  if (!blocks.length) return { proposals: [], problems: [] };
  let list;
  try {
    list = JSON.parse(blocks[0]);
  } catch {
    list = null;
  }
  if (!Array.isArray(list) || list.some((p) => !p || typeof p !== 'object' || Array.isArray(p)))
    return { proposals: [], problems: ['a proposals block is not a JSON list of proposals'] };
  const problems = [],
    seen = new Set();
  for (const p of list) {
    const id = filled(p.id) ? p.id : null,
      at = id ?? 'a proposal';
    if (!id) problems.push('a proposal in a proposals block is missing id');
    else if (seen.has(id)) problems.push(`${at}: repeated id`);
    if (id) seen.add(id);
    const unknown = Object.keys(p).filter((k) => !FIELDS.includes(k));
    if (unknown.length) problems.push(`${at}: unknown field ${unknown.join(', ')}`);
    if (!filled(p.title)) problems.push(`${at}: missing title`);
    for (const k of ['detail', 'doc', 'evidence'])
      if (p[k] !== undefined && !filled(p[k])) problems.push(`${at}: ${k} is text`);
    if (!STATUSES.includes(p.status)) problems.push(`${at}: unknown status ${p.status}`);
    if (['accepted', 'declined'].includes(p.status) && !day(p.decided))
      problems.push(`${at}: ${p.status} needs decided (the date)`);
    if (p.status === 'postponed' && !day(p.until)) problems.push(`${at}: postponed needs until (a date)`);
  }
  if (problems.length) return { proposals: [], problems };
  return {
    proposals: list.map((p) => ({
      id: p.id,
      title: p.title,
      detail: p.detail ?? null,
      doc: p.doc ?? null,
      status: p.status,
      decided: p.decided ?? null,
      until: p.until ?? null,
      evidence: p.evidence ?? null,
    })),
    problems: [],
  };
}

// One repository's proposals at its cached commit: its unarchived records' blocks and its open steps' documents.
export async function addProposals(db, repo, readerFor) {
  const d = new DatabaseSync(db);
  try {
    d.exec(
      'CREATE TABLE IF NOT EXISTS proposals (repo, item, file, id, title, detail, doc, status, decided, until, evidence)',
    );
    d.prepare('DELETE FROM proposals WHERE repo = ?').run(repo);
    const s = d.prepare('SELECT owner_name, commit_sha FROM sources WHERE repo = ?').get(repo);
    if (!SHA.test(s?.commit_sha ?? '')) return;
    const reader = readerFor(s.commit_sha, s.owner_name);
    const records = d
      .prepare("SELECT id, file FROM records WHERE repo = ? AND archived = 0 AND file LIKE 'docs/work/records/%'")
      .all(repo);
    const steps = d
      .prepare("SELECT id, status, file FROM steps WHERE repo = ? AND file LIKE 'docs/work/tasks/%'")
      .all(repo)
      .filter((x) => !DONE_STEPS.has(String(x.status).toLowerCase()));
    const texts = await reader.readAll([...records, ...steps].map((x) => x.file));
    if (texts === null) return; // the read failed: the builder already reports an unreadable repository
    const docs = new Map();
    for (const [i, x] of steps.entries()) {
      let task;
      try {
        task = JSON.parse(texts[records.length + i] ?? 'null');
      } catch {
        continue; // check:work reports a task file that is not JSON
      }
      const m = typeof task?.proposals === 'string' ? /^([\w./-]+\.md)#[\w-]+$/.exec(task.proposals) : null;
      if (m && !m[1].startsWith('/') && !m[1].split('/').includes('..')) docs.set(x.id, m[1]);
    }
    const paths = [...new Set(docs.values())];
    const docTexts = paths.length ? ((await reader.readAll(paths)) ?? []) : [];
    const docText = new Map(paths.map((p, i) => [p, docTexts[i] ?? '']));
    const add = d.prepare(
      'INSERT INTO proposals (repo, item, file, id, title, detail, doc, status, decided, until, evidence) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    );
    const problem = d.prepare('INSERT INTO problems (repo, file, message) VALUES (?, ?, ?)');
    const reported = new Set();
    const read = (item, file, text) => {
      const { proposals, problems } = parseProposals(text ?? '');
      if (problems.length && !reported.has(file)) {
        reported.add(file);
        problem.run(repo, `${file}#proposals`, `${file}: ${problems.join('; ')}`);
      }
      for (const p of proposals)
        add.run(repo, item, file, p.id, p.title, p.detail, p.doc, p.status, p.decided, p.until, p.evidence);
    };
    for (const [i, r] of records.entries()) read(r.id, r.file, texts[i]);
    for (const [id, path] of docs) read(id, path, docText.get(path));
  } finally {
    d.close();
  }
}
