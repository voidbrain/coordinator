// B-031: the live index answers its MCP read tools and its screen only with its own token, so a process on the same
// base that cannot read the token file (a NERV job's sandboxed code) reads nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { chmodSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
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

test('the screen refuses no token or a wrong one, and answers the right one in the header', async (t) => {
  const base = await started(t);
  const none = await fetch(`${base}/`);
  assert.equal(none.status, 401);
  assert.doesNotMatch(await none.text(), /screen/);
  assert.equal((await fetch(`${base}/?token=wrong-token`)).status, 401);
  assert.equal((await fetch(`${base}/`, { headers: { authorization: 'Bearer wrong-token' } })).status, 401);
  const right = await fetch(`${base}/`, { headers: { authorization: `Bearer ${TOKEN}` } });
  assert.equal(right.status, 200);
  assert.equal(right.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(await right.text(), '<!doctype html><p>screen</p>');
});

// Security review of #418: the token leaves the address at once. ?token= sets an HttpOnly cookie and sends the
// browser on to the plain '/', which the screen's refresh then reloads with the cookie.
test('the screen trades a right ?token= for a cookie and a redirect to the plain address', async (t) => {
  const base = await started(t);
  const traded = await fetch(`${base}/?token=${TOKEN}`, { redirect: 'manual' });
  assert.equal(traded.status, 303);
  assert.equal(traded.headers.get('location'), '/');
  assert.equal(traded.headers.get('set-cookie'), `index_token=${TOKEN}; HttpOnly; SameSite=Strict; Path=/`);
  assert.doesNotMatch(await traded.text(), /screen/);
  const page = await fetch(`${base}/`, { headers: { cookie: `other=1; index_token=${TOKEN}` } });
  assert.equal(page.status, 200);
  assert.equal(await page.text(), '<!doctype html><p>screen</p>');
  assert.equal((await fetch(`${base}/`, { headers: { cookie: 'index_token=wrong-token' } })).status, 401);
});

test('a wrong, truncated or empty ?token=, or one on another path, is refused and sets no cookie', async (t) => {
  const base = await started(t);
  for (const path of ['/?token=wrong-token', `/?token=${TOKEN.slice(0, -1)}`, '/?token=', `/other?token=${TOKEN}`]) {
    const r = await fetch(`${base}${path}`, { redirect: 'manual' });
    assert.equal(r.status, 401, path);
    assert.equal(r.headers.get('set-cookie'), null, path);
  }
});

test('/mcp takes the token as a Bearer header only, not as the screen cookie', async (t) => {
  const base = await started(t);
  assert.equal((await tools(base, { cookie: `index_token=${TOKEN}` })).status, 401);
  assert.equal((await tools(base, { authorization: `Bearer ${TOKEN.slice(0, -1)}` })).status, 401);
});

test('the auth scheme is matched without regard to case (RFC 7235)', async (t) => {
  const base = await started(t);
  assert.equal((await tools(base, { authorization: `bearer ${TOKEN}` })).status, 200);
  assert.equal((await tools(base, { authorization: `BEARER ${TOKEN}` })).status, 200);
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

const tokenDir = (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'index-token-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};
const GOOD = 'ab'.repeat(32);
const refused = (file, why) =>
  assert.throws(
    () => indexToken(file),
    (e) => e.message.includes(file) && why.test(e.message) && /delete it and restart/.test(e.message),
  );

test('a reused token file that is a symbolic link is refused', (t) => {
  const dir = tokenDir(t);
  const target = join(dir, 'elsewhere');
  writeFileSync(target, `${GOOD}\n`, { mode: 0o600 });
  const file = join(dir, 'index-token');
  symlinkSync(target, file);
  refused(file, /symbolic link/);
});

test('a reused token file that group or others can read or write is refused', (t) => {
  const file = join(tokenDir(t), 'index-token');
  writeFileSync(file, `${GOOD}\n`);
  for (const mode of [0o644, 0o640, 0o602]) {
    chmodSync(file, mode);
    refused(file, /mode/);
  }
  chmodSync(file, 0o600);
  assert.equal(indexToken(file), GOOD);
});

test('a reused token file that is empty, truncated or not hex is refused', (t) => {
  const file = join(tokenDir(t), 'index-token');
  for (const text of ['', '\n', `${GOOD.slice(0, 63)}\n`, `${'g'.repeat(64)}\n`, `${GOOD}zz\n`]) {
    writeFileSync(file, text, { mode: 0o600 });
    chmodSync(file, 0o600);
    refused(file, /64 hex/);
  }
});

// B-051: a sweep of short addresses, sent as they are (fetch would tidy them first).
test('B-051: every request is answered, whatever its address, with the token and without', async (t) => {
  const base = await started(t);
  const status = (path, headers) =>
    new Promise((done, fail) => {
      const req = request(base, { path, headers, agent: false, timeout: 2000 }, (res) => {
        res.resume();
        res.on('end', () => done(res.statusCode));
      });
      req.on('timeout', () => req.destroy(Error('no answer')));
      req.on('error', fail);
      req.end();
    });
  const right = { authorization: `Bearer ${TOKEN}` };
  for (let code = 33; code < 127; code++) {
    const path = `/${String.fromCharCode(code)}`;
    assert.ok([400, 401].includes(await status(path, {})), path);
    assert.ok([200, 400, 404].includes(await status(path, right)), path);
  }
  assert.equal((await tools(base, right)).status, 200);
});
