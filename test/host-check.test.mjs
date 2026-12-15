// B-010: the live index answers only a loopback Host, so a DNS-rebinding page cannot read the screen or the tools.
import test from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { mcpServer } from '../src/mcp.mjs';
import { cache } from './fixture-cache.mjs';

const ask = (port, host, method = 'GET', path = '/', body) =>
  new Promise((resolve, reject) => {
    const r = request(
      {
        host: '127.0.0.1',
        port,
        method,
        path,
        headers: { host, 'content-type': 'application/json', authorization: 'Bearer invented-token' },
      },
      (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode));
      },
    );
    r.on('error', reject);
    r.end(body);
  });

const started = async (t) => {
  const s = mcpServer(cache(t), () => '<!doctype html><p>screen</p>', 'invented-token');
  await new Promise((resolve) => s.listen(0, '127.0.0.1', resolve));
  t.after(() => s.close());
  return s.address().port;
};

test('the screen and the tools refuse a Host that is not loopback', async (t) => {
  const port = await started(t);
  assert.equal(await ask(port, 'evil.example'), 421);
  assert.equal(await ask(port, `evil.example:${port}`), 421);
  const list = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.equal(await ask(port, 'evil.example', 'POST', '/mcp', list), 421);
});

test('localhost, 127.0.0.1 and [::1], with or without a port, still answer', async (t) => {
  const port = await started(t);
  for (const host of ['localhost', `localhost:${port}`, '127.0.0.1', `127.0.0.1:${port}`, '[::1]', `[::1]:${port}`])
    assert.equal(await ask(port, host), 200, host);
  const list = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  assert.equal(await ask(port, `127.0.0.1:${port}`, 'POST', '/mcp', list), 200);
});
