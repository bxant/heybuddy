#!/usr/bin/env node
/**
 * Serve a built edition on this computer only. Needs no internet and no Expo dev server.
 *
 * Usage: node scripts/serve-web.mjs <personal|commercial> [port]
 *
 * The default ports are fixed on purpose: the browser keeps saved sets per address, so a different port
 * would look like an empty app.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import editions from '../edition.js';

const PORTS = { personal: 8090, commercial: 8091 };
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const edition = editions.getEdition(process.argv[2]);
const port = Number(process.argv[3] ?? PORTS[edition]);
const dir = fileURLToPath(new URL(`../dist/${edition}`, import.meta.url));
const index = path.join(dir, 'index.html');
if (!fs.existsSync(index)) {
  console.error(`The ${edition} edition is not built yet. Run: npm run build:${edition}`);
  process.exit(1);
}

const server = http.createServer((req, res) => {
  let file;
  try {
    file = path.join(dir, path.normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname)));
  } catch {
    res.writeHead(400).end();
    return;
  }
  const isFile = file.startsWith(dir + path.sep) && fs.statSync(file, { throwIfNoEntry: false })?.isFile();
  if (!isFile) {
    if (path.extname(file)) {
      res.writeHead(404).end('Not found');
      return;
    }
    file = index; // a screen address such as /cards/asl: the app itself picks the screen
  }
  const headers = { 'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
  const { size } = fs.statSync(file);
  // Browsers ask for parts of a video; without this, Safari won't play one and Chrome can't loop it.
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
  if (!range) {
    res.writeHead(200, { ...headers, 'Content-Length': size });
    fs.createReadStream(file).pipe(res);
    return;
  }
  const start = Number(range[1]);
  const end = Math.min(range[2] ? Number(range[2]) : size - 1, size - 1);
  if (start > end) {
    res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    return;
  }
  res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 });
  fs.createReadStream(file, { start, end }).pipe(res);
});
server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use. Is heyBuddy! already running at http://localhost:${port}?` : e.message);
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => console.log(`heyBuddy! (${edition}) is running at http://localhost:${port}  (Ctrl+C stops it)`));
