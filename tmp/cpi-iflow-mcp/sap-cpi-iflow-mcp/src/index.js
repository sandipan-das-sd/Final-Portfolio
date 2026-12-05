#!/usr/bin/env node
// Entry point. HTTP mode (default) serves MCP at MCP_PATH for ChatGPT / remote clients;
// --stdio runs over stdin/stdout for Claude Desktop, Cursor and other local clients.
import crypto from 'node:crypto';
import express from 'express';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { loadConfig } from './cpi/config.js';
import { CpiClient } from './cpi/client.js';
import { createServer } from './server.js';

const config = loadConfig();
const client = new CpiClient(config);

if (process.argv.includes('--stdio') || process.env.MCP_TRANSPORT === 'stdio') {
  const server = createServer({ client, config });
  await server.connect(new StdioServerTransport());
  console.error('sap-cpi-iflow-mcp running on stdio');
} else {
  startHttp();
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function startHttp() {
  const port = Number(process.env.PORT || 8788);
  const host = process.env.HOST || '127.0.0.1';
  const basePath = (process.env.MCP_PATH || '/mcp').replace(/\/+$/, '');
  const token = process.env.MCP_AUTH_TOKEN || '';
  if (!token) {
    console.warn('WARNING: MCP_AUTH_TOKEN is not set. Anyone who can reach this server can create and deploy iFlows on your tenant.');
  }

  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/health', (_req, res) => res.json({ ok: true, apiConfigured: config.apiMissing.length === 0, testCalls: !!config.flow }));

  // Accepts either "Authorization: Bearer <token>" or the token as the last path segment
  // (/mcp/<token>), because ChatGPT connectors set to "No authentication" cannot send headers.
  const authorize = (req, res, next) => {
    if (!token) return next();
    const header = req.headers.authorization || '';
    const bearer = header.startsWith('Bearer ') ? header.slice(7) : '';
    if ((bearer && safeEqual(bearer, token)) || (req.params.key && safeEqual(req.params.key, token))) return next();
    res.status(401).json({ jsonrpc: '2.0', error: { code: -32001, message: 'Unauthorized' }, id: null });
  };

  const handle = async (req, res) => {
    // Stateless mode: a fresh server and transport per request.
    const server = createServer({ client, config });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (e) {
      console.error('MCP request failed:', e);
      if (!res.headersSent) res.status(500).json({ jsonrpc: '2.0', error: { code: -32603, message: 'Internal error' }, id: null });
    }
  };

  const notAllowed = (_req, res) =>
    res.status(405).set('Allow', 'POST').json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed' }, id: null });

  for (const p of [basePath, `${basePath}/:key`]) {
    app.post(p, authorize, handle);
    app.get(p, notAllowed);
    app.delete(p, notAllowed);
  }

  app.listen(port, host, () => {
    console.log(`sap-cpi-iflow-mcp listening on http://${host}:${port}${basePath}${token ? ' (token required)' : ''}`);
    if (config.apiMissing.length) console.warn(`SAP API key incomplete, missing: ${config.apiMissing.join(', ')}`);
  });
}
