// Une contenido/*.txt con los textos bíblicos → 180 citas listas para la app y los fondos.
import { readFileSync } from 'node:fs';
import { escenaDe } from '../public/js/dia.js';
const leer = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

export const TEMAS = { paz: 'Paz', confianza: 'Confianza', amor: 'Amor', fortaleza: 'Fortaleza', esperanza: 'Esperanza', sabiduria: 'Sabiduría', perdon: 'Perdón', gratitud: 'Gratitud', fe: 'Fe', proposito: 'Propósito', oracion: 'Oración', servicio: 'Servicio' };
const tabla = (f, claves) => Object.fromEntries(leer(f).trim().split('\n').map((l) => { const [id, ...v] = l.split('|'); return [id, Object.fromEntries(claves.map((k, i) => [k, v[i]]))]; }));
const ORIGEN = tabla('contenido/contexto.txt', ['quien', 'porque']);
const BAJADAS = tabla('contenido/bajadas.txt', ['simple', 'hoy']);

export const LIBROS = leer('contenido/libros.txt').trim().split('\n').map((l) => { const [id, nombre, abrev, grupo, intro] = l.split('|'); return { id, nombre, abrev, grupo, intro, ...ORIGEN[id] }; });
const textos = { rv: JSON.parse(leer('public/datos/rv.json')), vbl: JSON.parse(leer('public/datos/vbl.json')) };

/** Un versículo suelto queda con comillas o signos a medio cerrar: los empareja para que se lea bien solo. */
export function limpiar(t) {
  t = t.replace(/\(Al director musical.*$/i, '').replace(/\bSelah\.?/gi, '').trim();
  const pila = [], quitar = new Set();
  [...t].forEach((c, i) => {
    if ('“‘('.includes(c)) pila.push([c, i]);
    else if ('”’)'.includes(c)) { const par = { '”': '“', '’': '‘', ')': '(' }[c]; if (pila.at(-1)?.[0] === par) pila.pop(); else quitar.add(i); }
  });
  pila.forEach(([, i]) => quitar.add(i));
  t = [...t].filter((_, i) => !quitar.has(i)).join('').replace(/^[(]([^()]*)[)]\.?$/, '$1').replace(/\s+/g, ' ').trim();
  t = t.replace(/[,;:]$/, '.');
  if (/[^.!?…”’)]$/.test(t)) t += '.';
  return t.replace(/^([¿¡“‘(]*)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase());
}
export function pasaje(v, ref) {
  const [, l, c, a, b] = ref.match(/^(\w+) (\d+):(\d+)(?:-(\d+))?$/);
  const vs = textos[v][l][c - 1].slice(a - 1, b || a);
  if (!vs.length || vs.some((x) => !x)) throw new Error(`Falta ${ref} en ${v}`);
  return limpiar(vs.join(' '));
}
/** Lo que llega como notificación a la pantalla bloqueada: primero lo más importante, porque iOS recorta. */
export function explicacion(c) {
  const l = LIBROS.find((x) => x.id === c.ref.split(' ')[0]);
  return `${c.cita}: ${c.simple}\n\n${c.reflexion}\n\nPara hoy: ${c.hoy}\n\n¿De dónde sale? Del libro de ${l.nombre}. ${l.quien} ${l.porque}\n`;
}
export function armarCitas() {
  const porTema = {}; let tema;
  for (const l of (leer('contenido/citas-1.txt') + '\n' + leer('contenido/citas-2.txt')).split('\n')) {
    if (l.startsWith('# ')) porTema[(tema = l.slice(2).trim())] = [];
    else if (l.trim()) { const [ref, reflexion, oracion] = l.split('|'); porTema[tema].push({ ref, tema, reflexion, oracion }); }
  }
  const ids = Object.keys(TEMAS), citas = [];
  // Alterna los temas para que no salgan quince días seguidos de lo mismo.
  for (let k = 0; k < 15; k++) for (const t of ids) {
    const c = porTema[t][k], i = citas.length, [l, cv] = c.ref.split(' ');
    citas.push({ ...c, ...BAJADAS[c.ref], cita: `${LIBROS.find((x) => x.id === l).nombre} ${cv}`, rv: pasaje('rv', c.ref), vbl: pasaje('vbl', c.ref), escena: escenaDe(i) });
  }
  return citas;
}
