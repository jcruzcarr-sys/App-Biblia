// Los 360 fondos (180 citas × 2 traducciones): paisaje + texto, a tamaño iPhone.
import sharp from 'sharp';
import opentype from 'opentype.js';
import { readFileSync, mkdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { ESCENAS, W, H } from './escenas.mjs';
import { archivoFondo } from '../public/js/dia.js';
const fuente = (f) => { const b = readFileSync(new URL(`../fuentes/${f}`, import.meta.url)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const lora = fuente('lora-500-normal.ttf'), nunito = fuente('nunito-sans-600-normal.ttf');

export function renglones(texto, ancho, medir) {
  const out = []; let r = '';
  for (const p of texto.split(' ')) { const t = r ? `${r} ${p}` : p; if (r && medir(t) > ancho) { out.push(r); r = p; } else r = t; }
  return [...out, r];
}
/** El texto se convierte a trazos: se ve igual en cualquier servidor, tenga o no la fuente. */
function capaTexto(cita, version, color) {
  const ancho = W - 230, maxAlto = 800; let t = 76, ls, il;
  for (; ; t -= 2) { il = t * 1.36; ls = renglones(cita[version], ancho, (s) => lora.getAdvanceWidth(s, t)); if (ls.length * il <= maxAlto || t <= 40) break; }
  const alto = ls.length * il + 100, y0 = Math.max(990, 1450 - alto / 2) + t;
  const linea = (f, s, y, tam) => f.getPath(s, (W - f.getAdvanceWidth(s, tam)) / 2, y, tam).toPathData(1);
  const yRef = y0 + ls.length * il + 30;
  const d = ls.map((s, i) => linea(lora, s, y0 + i * il, t)).join('') + linea(nunito, cita.cita, yRef, 50);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset=".18" stop-color="${color}" stop-opacity=".12"/><stop offset=".4" stop-color="${color}" stop-opacity=".66"/><stop offset=".64" stop-color="${color}" stop-opacity=".62"/><stop offset=".8" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#v)"/><path d="${d}" fill="none" stroke="${color}" stroke-width="12" stroke-linejoin="round" opacity=".28"/><path d="${d}" fill="#fff"/></svg>`;
}
export async function hacerFondos(citas, destino) {
  mkdirSync(`${destino}/fondos`, { recursive: true });
  const base = Object.fromEntries(await Promise.all(ESCENAS.map(async (e) => [e.id, await sharp(`public/arte/${e.id}.jpg`).raw().toBuffer()])));
  const color = Object.fromEntries(ESCENAS.map((e) => [e.id, e.color]));
  const tareas = citas.flatMap((c, i) => ['rv', 'vbl'].map((v) => async () =>
    sharp(base[c.escena], { raw: { width: W, height: H, channels: 3 } }).composite([{ input: Buffer.from(capaTexto(c, v, color[c.escena])) }]).jpeg({ quality: 82 }).toFile(destino + archivoFondo(i, v))));
  const total = tareas.length;
  sharp.concurrency(1);
  await Promise.all(Array.from({ length: availableParallelism() }, async () => { while (tareas.length) await tareas.pop()(); }));
  return total;
}
