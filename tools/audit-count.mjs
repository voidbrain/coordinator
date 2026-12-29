// F-067-T12: npm run audit:count prints the countable part of the cross-project audit, read-only, from GitHub's main of
// every project (the steps from the live index's clones). A project or a fact that cannot be read is "unknown", never clean. Needs a token (npm script sets it).
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { auditCount } from '../src/audit-count.mjs';
import { filesAt } from '../src/clone-files.mjs';

const API = 'https://api.github.com/repos';
const get = (url, raw) =>
  fetch(url, {
    headers: {
      Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
      ...(process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(15000),
  });
const ok = async (url, raw) => {
  const response = await get(url, raw);
  if (!response.ok) throw Error(`HTTP ${response.status}`);
  return response;
};
const json = async (url) => (await ok(url)).json();
/** The value of a read, or null when it fails. */
const tried = async (read) => {
  try {
    return await read();
  } catch {
    return null;
  }
};
const flag = (v) => (v === undefined || v === null ? null : v ? 'on' : 'off');
const status = (v) => (v === 'enabled' ? 'on' : v === 'disabled' ? 'off' : null);

async function settingsOf(base, paths) {
  const repo = await tried(() => json(base));
  const alerts = await tried(async () => {
    const response = await get(`${base}/vulnerability-alerts`);
    return response.status === 204 ? true : response.status === 404 ? false : null;
  });
  const fixes = await tried(async () => (await json(`${base}/automated-security-fixes`)).enabled);
  const scanning = await tried(async () => (await json(`${base}/code-scanning/default-setup`)).state);
  const workflow = paths?.some((p) => /^\.github\/workflows\/[^/]*codeql[^/]*\.ya?ml$/i.test(p));
  return {
    secretScanning: status(repo?.security_and_analysis?.secret_scanning?.status),
    pushProtection: status(repo?.security_and_analysis?.secret_scanning_push_protection?.status),
    dependabotAlerts: flag(alerts),
    securityFixes: flag(fixes),
    codeScanning: scanning === 'configured' || workflow ? 'on' : scanning ? 'off' : null,
  };
}

async function runsOf(base) {
  const data = await tried(() => json(`${base}/actions/runs?event=schedule&per_page=50`));
  if (!data) return null;
  const latest = new Map();
  for (const run of data.workflow_runs) if (!latest.has(run.name)) latest.set(run.name, run.conclusion);
  return [...latest].map(([workflow, conclusion]) => ({ workflow, conclusion }));
}

async function botsOf(base) {
  const data = await tried(() => json(`${base}/pulls?state=open&per_page=100`));
  return data && data.filter((pr) => pr.user?.type === 'Bot').map(({ number, title }) => ({ number, title }));
}

/**
 * Every step of a project at `commit`, from the live index's clone: one read, where GitHub would take a request a file.
 * Null (unknown) when there is no clone or it has not fetched that commit yet.
 */
async function tasksOf(id, commit, paths) {
  const files = paths.filter((p) => /^docs\/work\/tasks\/[^/]+\.json$/.test(p));
  if (!files.length) return null;
  return tried(() => {
    const read = filesAt(join(homedir(), '.coordinator-index', 'clones', `${id}.git`), commit, files);
    if (read.size !== files.length) return null;
    return [...read.values()].map((text) => {
      const { id: step, status, dependsOn, externalMet } = JSON.parse(text);
      return { id: step, status, dependsOn, externalMet };
    });
  });
}

async function readProject({ id, repository }) {
  const base = `${API}/${repository}`;
  const tree = await tried(() => json(`${base}/git/trees/main?recursive=1`));
  if (!tree || tree.truncated) return null;
  const paths = tree.tree.map((f) => f.path);
  const text = async (path) => (await ok(`${base}/contents/${path}?ref=main`, true)).text();
  const harnessText = paths.includes('.harness.json') ? await tried(() => text('.harness.json')) : null;
  const pkgs = await Promise.all(
    paths.filter((p) => /(^|\/)package\.json$/.test(p)).map((p) => tried(async () => JSON.parse(await text(p)))),
  );
  return {
    harness: harnessText ? ((await tried(async () => JSON.parse(harnessText).version)) ?? null) : null,
    pkgs: pkgs.filter(Boolean),
    tasks: await tasksOf(id, tree.sha, paths),
    settings: await settingsOf(base, paths),
    runs: await runsOf(base),
    bots: await botsOf(base),
  };
}

const manifest = JSON.parse(readFileSync('.solution.json', 'utf8'));
const list = [manifest, ...manifest.repositories];
const projects = await Promise.all(list.map(async (p) => ({ id: p.id, label: p.label, read: await readProject(p) })));
console.log(auditCount({ manifest, projects }).text);
