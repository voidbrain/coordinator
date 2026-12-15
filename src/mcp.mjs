// F-024-T04: the read tools as an MCP server over streamable HTTP (JSON-RPC by POST to /mcp, answered as JSON), for
// NERV (nerv:F-147) and agents on the same base; F-024-T05 adds the live screen at /. Stateless and read-only: no session, no tool writes, but for F-034-T01's reserve_id, which writes only its own store. It listens on
// the loopback address only, and a browser page from another origin is refused (DNS rebinding).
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

// F-034-T01: the one tool that writes, and only to the reservation store (src/reservations.mjs), never to the cache or git.
const RESERVE = {
  name: 'reserve_id',
  description:
    'Reserves the next free B- or F- number in a repository for a branch, for 72 hours: one past the highest that main, ledger and archive headings, branches pushed in the last 30 days and unexpired reservations hold. At most 20 unexpired per repository. The same request id answers the same reservation. Write the record in your PR; check:backlog still refuses a duplicate.',
  inputSchema: {
    type: 'object',
    properties: {
      repo: { type: 'string', description: 'a repository id of the solution manifest' },
      kind: { type: 'string', enum: ['B', 'F'] },
      branch: { type: 'string', maxLength: 200 },
      request: { type: 'string', minLength: 8, maxLength: 100, description: 'an id of your own, for retries' },
    },
    required: ['repo', 'kind', 'branch', 'request'],
    additionalProperties: false,
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

async function handle(db, m, reserve) {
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
  if (method === 'tools/list') return { result: { tools: reserve ? [...TOOLS, RESERVE] : TOOLS } };
  if (method === 'tools/call' && reserve && params?.name === RESERVE.name)
    try {
      return { result: toolReply(await reserve(params.arguments ?? {})) };
    } catch (e) {
      return { result: { content: [{ type: 'text', text: e.message }], isError: true } };
    }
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

// F-024-T05: `screen()` returns the live screen's HTML, answered at GET /. F-034-T01: `reserve`, when given, answers
// the reserve_id tool.
export function mcpServer(db, screen, { reserve } = {}) {
  return createServer((req, res) => {
    const reply = (status, body) => {
      res.writeHead(status, body === undefined ? {} : { 'content-type': 'application/json' });
      res.end(body === undefined ? undefined : JSON.stringify(body));
    };
    if (!LOCAL_HOST.test(req.headers.host ?? '')) return reply(421);
    const path = new URL(req.url, 'http://localhost').pathname;
    if (path === '/' && req.method === 'GET' && screen) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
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
    req.on('end', async () => {
      let m;
      try {
        m = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch {
        return reply(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } });
      }
      if (!m || typeof m !== 'object' || Array.isArray(m) || m.jsonrpc !== '2.0')
        return reply(400, { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'invalid request' } });
      if (m.id === undefined || m.method === undefined) return reply(202); // a notification or a response
      reply(200, { jsonrpc: '2.0', id: m.id, ...(await handle(db, m, reserve)) });
    });
  });
}
