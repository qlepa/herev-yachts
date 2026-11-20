// Static server for the built site (dist/client) — the browser tests' web
// server. `astro preview` cannot serve the Vercel adapter's output, and the
// tests mock /api/* anyway. Unknown paths get the English 404 page with 404.
//
//   node scripts/serve-dist.ts [port]

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../dist/client');
const PORT = Number(process.argv[2] ?? 4400);
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
};

function resolveFile(urlPath: string): string | null {
  // Anything that resolves outside dist/client (../ tricks) is refused below.
  const file = path.join(ROOT, path.normalize(decodeURIComponent(urlPath.split('?')[0])));
  if (!file.startsWith(ROOT)) return null;
  if (existsSync(file) && statSync(file).isFile()) return file;
  const index = path.join(file, 'index.html');
  return existsSync(index) ? index : null;
}

createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(302, { location: '/en/' }).end();
    return;
  }
  const file = resolveFile(req.url ?? '/');
  const served = file ?? path.join(ROOT, 'en/404/index.html');
  res.writeHead(file ? 200 : 404, { 'content-type': TYPES[path.extname(served)] ?? 'application/octet-stream' });
  createReadStream(served).pipe(res);
}).listen(PORT, () => console.log(`dist/client on http://localhost:${PORT}`));
