// Servidor local para probar (npm run build && npm run dev). Imita la función /fondo.jpg.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fondoDeAhora } from '../public/js/dia.js';
const raiz = new URL('../dist', import.meta.url).pathname;
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const puerto = process.env.PORT || 4173;
createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = u.pathname === '/fondo.jpg' ? fondoDeAhora(u.searchParams) : decodeURIComponent(u.pathname);
  if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join(raiz, normalize(p))); res.writeHead(200, { 'content-type': tipos[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(b); } catch { res.writeHead(404); res.end('No encontrado'); }
}).listen(puerto, () => console.log(`http://localhost:${puerto}`));
