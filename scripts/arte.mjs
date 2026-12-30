// Dibuja los 12 paisajes y los iconos. Solo hace falta si se cambia escenas.mjs: el resultado se guarda en el repo.
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { ESCENAS, W, H } from './escenas.mjs';
mkdirSync('public/arte', { recursive: true });
for (const e of ESCENAS) {
  // Un grano muy leve evita las bandas en los degradados del cielo.
  const grano = await sharp({ create: { width: W, height: H, channels: 3, background: '#808080', noise: { type: 'gaussian', mean: 128, sigma: 7 } } }).png().toBuffer();
  const base = await sharp(Buffer.from(e.svg())).removeAlpha().composite([{ input: grano, blend: 'soft-light' }]).png().toBuffer();
  await sharp(base).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/arte/${e.id}.jpg`);
  await sharp(base).extract({ left: 0, top: 1300, width: W, height: 1290 }).resize(720).jpeg({ quality: 76, mozjpeg: true }).toFile(`public/arte/${e.id}-m.jpg`);
  console.log(e.id);
}
