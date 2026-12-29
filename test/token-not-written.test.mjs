// F-067-T03: `GH_TOKEN` is passed in the environment, never written to a file (AGENTS.md, "Privacy"). No line of a tool or
// of the live index names the token and writes a file at once; the token is only sent as a request header.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const NAMES_TOKEN = /GH_TOKEN|GITHUB_TOKEN|\btoken\b/i;
const WRITES = /writeFile|appendFile|createWriteStream|copyFile|\bwriteSync\b/;
const breach = (text) => text.split('\n').filter((l) => NAMES_TOKEN.test(l) && WRITES.test(l));

test('no tool, service file or live-index module writes the token to a file', () => {
  for (const dir of ['src', 'tools', 'service']) {
    for (const f of readdirSync(join(root, dir), { recursive: true }).filter((f) => /\.mjs$/.test(f)))
      assert.deepEqual(breach(readFileSync(join(root, dir, f), 'utf8')), [], `${dir}/${f} writes a token`);
  }
});

test('the pattern sees a token written to a file and lets a header through', () => {
  assert.equal(breach("writeFileSync('.env', `GH_TOKEN=${process.env.GH_TOKEN}`);").length, 1);
  assert.equal(breach('appendFileSync(log, token)').length, 1);
  assert.equal(breach('headers: { Authorization: `Bearer ${process.env.GH_TOKEN}` }').length, 0);
});
