// Servidor local para probar (npm run build && npm run dev). Imita la función que entrega /fondo.jpg y /explicacion.txt.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { archivoDeAhora } from '../public/js/dia.js';
const raiz = new URL('../dist', import.meta.url).pathname;
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const puerto = process.env.PORT || 4173;
createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  let p = ['/fondo.jpg', '/explicacion.txt'].includes(u.pathname) ? archivoDeAhora(u.pathname, u.searchParams) : decodeURIComponent(u.pathname);
  if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join(raiz, normalize(p))); res.writeHead(200, { 'content-type': tipos[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(b); } catch { res.writeHead(404); res.end('No encontrado'); }
}).listen(puerto, () => console.log(`http://localhost:${puerto}`));
