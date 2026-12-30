import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indiceCita, ahoraEn, enPantalla, archivoDeAhora, escenaDe, TOTAL } from '../public/js/dia.js';
import { armarCitas, explicacion, limpiar, LIBROS } from '../scripts/citas.mjs';
import { ESCENAS } from '../scripts/escenas.mjs';
import { leerReferencia, diasDelPlan, PLANES, buscar, B } from '../public/js/biblia.js';
import { validarCopia, sumarDias } from '../public/js/estado.js';
import fondo from '../netlify/edge-functions/fondo.js';

const rv = JSON.parse(readFileSync('public/datos/rv.json')), vbl = JSON.parse(readFileSync('public/datos/vbl.json'));
const libros = LIBROS.map((l) => ({ ...l, caps: rv[l.id].length }));

test('hay 180 citas distintas y completas en las dos traducciones', () => {
  const c = armarCitas(); assert.equal(c.length, TOTAL); assert.equal(new Set(c.map((x) => x.ref)).size, TOTAL);
  for (const x of c) { assert.ok(x.simple.length < 90 && x.hoy && explicacion(x).startsWith(x.cita), x.ref); assert.ok(x.reflexion && x.oracion.endsWith('Amén.'), x.ref); assert.ok(x.rv.length > 15 && x.vbl.length > 15, x.ref); }
  for (const e of c) assert.ok(ESCENAS.some((s) => s.id === e.escena));
});
test('90 días seguidos sin repetir ninguna cita (dos por día) y 180 con una', () => {
  const dos = new Set(), una = new Set(); let d = '2026-12-20';
  for (let i = 0; i < 180; i++, d = sumarDias(d, 1)) { if (i < 90) { dos.add(indiceCita(d, 'am')); dos.add(indiceCita(d, 'pm')); } una.add(indiceCita(d, 'am', 1)); }
  assert.equal(dos.size, 180); assert.equal(una.size, 180);
});
test('fechas anteriores al inicio también dan una cita válida', () => assert.ok(indiceCita('2025-03-01', 'pm') >= 0));
test('la mañana tiene paisajes de mañana y la tarde, de tarde', () => {
  for (let i = 0; i < TOTAL; i++) assert.equal(ESCENAS.find((e) => e.id === escenaDe(i)).momento, i % 2 ? 'pm' : 'am');
});
test('respeta el huso horario y el cambio de las 14 h', () => {
  assert.deepEqual(ahoraEn(new Date('2026-12-31T02:30:00Z'), 'America/Argentina/Buenos_Aires'), { clave: '2026-12-30', momento: 'pm' });
  assert.equal(ahoraEn(new Date('2026-12-30T16:59:00Z'), 'America/Argentina/Buenos_Aires').momento, 'am');
  assert.equal(ahoraEn(new Date('2026-12-30T17:00:00Z'), 'America/Argentina/Buenos_Aires').momento, 'pm');
  assert.doesNotThrow(() => archivoDeAhora('/fondo.jpg', new URLSearchParams('tz=../../x'), 'UTC'));
});
test('/fondo.jpg entrega el archivo del momento y nunca se guarda en caché', async (t) => {
  t.mock.method(globalThis, 'fetch', async (u) => new Response(String(new URL(u).pathname)));
  const r = await fondo(new Request('https://x.test/fondo.jpg?v=vbl&tz=UTC'), {});
  assert.match(await r.text(), /^\/fondos\/vbl-\d{3}\.jpg$/); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.equal(r.headers.get('content-type'), 'image/jpeg');
});
test('/explicacion.txt corresponde a la misma cita que el fondo', async (t) => {
  t.mock.method(globalThis, 'fetch', async (u) => new Response(String(new URL(u).pathname)));
  const [f, x] = await Promise.all(['fondo.jpg', 'explicacion.txt'].map((r) => fondo(new Request(`https://x.test/${r}?tz=UTC`), {})));
  assert.match(x.headers.get('content-type'), /text\/plain/); assert.equal((await f.text()).match(/\d{3}/)[0], (await x.text()).match(/\d{3}/)[0]);
});
test('de madrugada, el botón explica la cita que sigue en pantalla', () => {
  const en = (h) => enPantalla(new Date(`2026-12-31T${h}:00-03:00`), 'America/Argentina/Buenos_Aires');
  assert.deepEqual(en('06:59'), { clave: '2026-12-30', momento: 'pm' }); assert.deepEqual(en('07:00'), { clave: '2026-12-31', momento: 'am' }); assert.equal(en('15:00').momento, 'pm');
});
test('la Biblia está entera: 66 libros y 1189 capítulos', () => {
  for (const b of [rv, vbl]) { assert.equal(Object.keys(b).length, 66); assert.equal(Object.values(b).flat().length, 1189); assert.ok(Object.values(b).flat(2).length > 31000); }
});
test('entiende referencias escritas de varias formas', () => {
  const r = (q) => { const x = leerReferencia(q, libros); return x && `${x.l}.${x.c}.${x.v}`; };
  assert.equal(r('Juan 3:16'), 'JHN.3.16'); assert.equal(r('1 co 13'), '1CO.13.0'); assert.equal(r('1corintios 13.4'), '1CO.13.4');
  assert.equal(r('sal 23'), 'PSA.23.0'); assert.equal(r('Éxodo 20'), 'EXO.20.0'); assert.equal(r('Génesis 99'), null); assert.equal(r('amor eterno'), null); assert.equal(r('Jn 3 16'), 'JHN.3.16');
});
test('busca sin importar tildes ni mayúsculas', () => {
  B.base = { libros }; B.rv = rv;
  assert.ok(buscar('jehova es mi PASTOR', 'rv').lista.includes('PSA.23.1')); assert.equal(buscar('ab', 'rv').total, 0);
});
test('los planes cubren todos sus capítulos una sola vez', () => {
  for (const p of PLANES) { const d = diasDelPlan(p, libros), t = d.flat(); assert.equal(d.length, p.dias); assert.equal(new Set(t).size, t.length); assert.ok(d.every((x) => x.length), p.id); }
  assert.equal(diasDelPlan(PLANES.at(-1), libros).flat().length, 1189);
});
test('empareja comillas sueltas y rechaza copias ajenas', () => {
  assert.equal(limpiar('“Porque Dios amó,'), 'Porque Dios amó.'); assert.equal(limpiar('dijo: “Ven”.'), 'Dijo: “Ven”.');
  assert.equal(validarCopia({ hola: 1 }), null); assert.deepEqual(validarCopia({ app: 'luz-diaria', datos: { modo: 1, favoritos: 'x' } }), { modo: 1 });
});
