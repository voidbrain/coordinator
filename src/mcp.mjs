// F-024-T04: the read tools as an MCP server over streamable HTTP (JSON-RPC by POST to /mcp, answered as JSON), for
// NERV (nerv:F-147) and agents on the same base; F-024-T05 adds the live screen at /. Stateless and read-only: no session, no tool writes. It listens on
// the loopback address only, and a browser page from another origin is refused (DNS rebinding). B-031: every request
// needs the index's token, so a process on the base that cannot read the token file (a NERV job) reads nothing.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { answer, TOOLS, VERSION } from './read-tools.mjs';

const PROTOCOLS = ['2025-06-18', '2025-03-26'];
const MAX_BODY = 1024 * 1024;
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
// B-010: a DNS-rebinding page reaches 127.0.0.1 under its own host name; only a loopback Host is answered.
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

// B-022: past this size an answer is sent once, in structuredContent, and its text says so: sent twice, the
// whole-solution work_graph (about 2.1 MB of JSON on 2026-12-10) went over NERV's 4 MiB reply cap (nerv:B-189).
const TEXT_MAX = 256 * 1024;

export function toolReply(a) {
  const json = JSON.stringify(a);
  const text =
    json.length > TEXT_MAX ? `The answer is ${json.length} bytes of JSON, sent once, in structuredContent.` : json;
  return { content: [{ type: 'text', text }], structuredContent: a };
}

function handle(db, m) {
  const { method, params } = m;
  if (method === 'initialize')
    return {
      result: {
        protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'coordinator-live-index', version: String(VERSION) },
      },
    };
  if (method === 'ping') return { result: {} };
  if (method === 'tools/list') return { result: { tools: TOOLS } };
  if (method === 'tools/call') {
    if (!TOOLS.some((t) => t.name === params?.name))
      return { error: { code: -32602, message: `unknown tool ${params?.name}` } };
    try {
      return { result: toolReply(answer(db, params.name, params.arguments ?? {})) };
    } catch (e) {
      return { result: { content: [{ type: 'text', text: e.message }], isError: true } };
    }
  }
  return { error: { code: -32601, message: `method not found: ${method}` } };
}

// B-031: the index's token, made once (64 hex characters, mode 600) in a file outside every NERV job's sandbox.
export function indexToken(file) {
  try {
    writeFileSync(file, `${randomBytes(32).toString('hex')}\n`, { flag: 'wx', mode: 0o600 });
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
  const token = readFileSync(file, 'utf8').trim();
  if (!token) throw Error(`no index token in ${file}: the file is empty (delete it and restart)`);
  return token;
}

const digest = (text) => createHash('sha256').update(text).digest();

// F-024-T05: `screen()` returns the live screen's HTML, answered at GET /. B-031: `token` is asked of every request,
// as `Authorization: Bearer <token>`, or for the screen in a browser as `/?token=<token>`.
export function mcpServer(db, screen, token) {
  const expected = digest(token);
  const sent = (req, url) => {
    const bearer = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1];
    return bearer ?? (url.pathname === '/' && req.method === 'GET' ? url.searchParams.get('token') : null);
  };
  return createServer((req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, body === undefined ? {} : { 'content-type': 'application/json' });
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };
    if (!LOCAL_HOST.test(req.headers.host ?? '')) return reply(421);
    const url = new URL(req.url, 'http://localhost');
    const given = sent(req, url);
    if (given === null || !timingSafeEqual(digest(given), expected)) {
      res.setHeader('www-authenticate', 'Bearer');
      return reply(401);
    }
    const path = url.pathname;
    if (path === '/' && req.method === 'GET' && screen) {
      // The address holds the token: a link followed from the screen never sends it on.
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'referrer-policy': 'no-referrer' });
      return res.end(screen());
    }
    if (path !== '/mcp') return reply(404);
    if (req.headers.origin && !LOCAL.test(req.headers.origin)) return reply(403);
    if (req.method !== 'POST') {
      res.setHeader('allow', 'POST');
      return reply(405);
    }
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        if (!res.headersSent) reply(413);
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on('end', () => {
      let m;
      try {
        m = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        return reply(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } });
      }
      if (!m || typeof m !== 'object' || Array.isArray(m) || m.jsonrpc !== '2.0')
        return reply(400, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'invalid request' } });
      if (m.id === undefined || m.method === undefined) return reply(202); // a notification or a response
      reply(200, { jsonrpc: '2.0', id: m.id, ...handle(db, m) });
    });
  });
}
