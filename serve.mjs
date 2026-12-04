#!/usr/bin/env node
// Zero-dependency static ES Module server for the 60 FPS Tank Trouble Live Arena Viewer
// Usage: node serve.mjs [--port 8080]

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const portIdx = process.argv.indexOf('--port');
const PORT = portIdx >= 0 && process.argv[portIdx + 1] ? Number(process.argv[portIdx + 1]) : Number(process.env.PORT || 8080);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.gif':  'image/gif',
  '.png':  'image/png',
  '.webp': 'image/webp',
};

const server = http.createServer(async (req, res) => {
  try {
    const [rawPath, query] = (req.url || '/').split('?', 2);
    const params = new URLSearchParams(query);
    const liveMatch = ['engine', 'world', 'red', 'green', 'seed', 'mode', 'players'].some(key => params.has(key));
    const relPath = rawPath === '/'
      ? (liveMatch ? 'web/index.html' : 'index.html')
      : rawPath.replace(/^\/+/, '');
    const absPath = resolve(ROOT, relPath);
    if (!absPath.startsWith(ROOT + sep)) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    const data = await readFile(absPath);
    const mime = MIME[extname(absPath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-cache' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('Not Found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Tank Trouble Live Arena Viewer running at http://127.0.0.1:${PORT}/`);
  console.log('Press Ctrl+C to stop.');
});
