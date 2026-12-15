// B-031: the live index answers its MCP read tools and its screen only with its own token, so a process on the same
// base that cannot read the token file (a NERV job's sandboxed code) reads nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexToken, mcpServer } from '../src/mcp.mjs';
import { cache } from './fixture-cache.mjs';

const TOKEN = 'invented-index-token-0123456789abcdef';
const LIST = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });

const started = async (t) => {
  const s = mcpServer(cache(t), () => '<!doctype html><p>screen</p>', TOKEN);
  await new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
  t.after(() => s.close());
  return `http://127.0.0.1:${s.address().port}`;
};
const tools = (base, headers = {}) =>
  fetch(`${base}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: LIST });

test('/mcp refuses a call with no token or a wrong one, and answers the right one', async (t) => {
  const base = await started(t);
  const none = await tools(base);
  assert.equal(none.status, 401);
  assert.equal(none.headers.get('www-authenticate'), 'Bearer');
  assert.equal((await tools(base, { authorization: 'Bearer wrong-token' })).status, 401);
  assert.equal((await tools(base, { authorization: `Bearer ${TOKEN}x` })).status, 401);
  assert.equal((await tools(base, { authorization: TOKEN })).status, 401);
  assert.equal((await fetch(`${base}/mcp?token=${TOKEN}`, { method: 'POST', body: LIST })).status, 401);
  const right = await tools(base, { authorization: `Bearer ${TOKEN}` });
  assert.equal(right.status, 200);
  assert.ok((await right.json()).result.tools.length > 0);
});

test('the screen refuses no token or a wrong one, and answers the right one in the address or the header', async (t) => {
  const base = await started(t);
  const none = await fetch(`${base}/`);
  assert.equal(none.status, 401);
  assert.doesNotMatch(await none.text(), /screen/);
  assert.equal((await fetch(`${base}/?token=wrong-token`)).status, 401);
  assert.equal((await fetch(`${base}/`, { headers: { authorization: 'Bearer wrong-token' } })).status, 401);
  const right = await fetch(`${base}/?token=${TOKEN}`);
  assert.equal(right.status, 200);
  assert.equal(right.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(await right.text(), '<!doctype html><p>screen</p>');
  assert.equal((await fetch(`${base}/`, { headers: { authorization: `Bearer ${TOKEN}` } })).status, 200);
});

test('any other path is refused without the token too', async (t) => {
  const base = await started(t);
  assert.equal((await fetch(`${base}/other`)).status, 401);
});

test('the token file is made once, private to the owner, and read back the same', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'index-token-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'index-token');
  const first = indexToken(file);
  assert.match(first, /^[0-9a-f]{64}$/);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.equal(readFileSync(file, 'utf8').trim(), first);
  assert.equal(indexToken(file), first);
});
