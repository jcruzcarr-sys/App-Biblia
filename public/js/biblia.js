// Lectura y búsqueda de la Biblia.
export const B = { base: null, rv: null, vbl: null, notas: null, titulos: null };
const pend = {};
export function cargar(n) {
  return (pend[n] ??= fetch(`/datos/${n}.json`).then((r) => { if (!r.ok) throw new Error(n); return r.json(); }).then((d) => (B[n] = d)).catch((e) => { delete pend[n]; throw e; }));
}
export const VERSIONES = { rv: 'Reina-Valera 1909', vbl: 'Versión Biblia Libre' };
export const libro = (id) => B.base.libros.find((l) => l.id === id);
export const nombreRef = (ref) => { const [l, c, v] = ref.split('.'); return `${libro(l).nombre} ${c}${v ? ':' + v : ''}`; };
export const texto = (v, ref) => { const [l, c, n] = ref.split('.'); return B[v]?.[l]?.[c - 1]?.[n - 1] || ''; };
export const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

/** «Juan 3:16», «1 co 13», «sal 23» → { l, c, v } */
export function leerReferencia(q, libros = B.base.libros) {
  const m = q.trim().match(/^(\d?\s*[^\d:.,]+?)\.?\s*(\d+)?(?:\s*[:.,\s]\s*(\d+))?(?:\s*-\s*\d+)?$/);
  if (!m) return null;
  const n = normalizar(m[1]).replace(/\s/g, ''); if (!n) return null;
  const clave = (s) => normalizar(s).replace(/\s/g, '');
  const b = libros.find((l) => clave(l.nombre) === n || clave(l.abrev) === n) || (n.length >= 3 && libros.find((l) => clave(l.nombre).startsWith(n)));
  if (!b) return null;
  const c = +(m[2] || 1); if (c < 1 || c > b.caps) return null;
  return { l: b.id, c, v: m[3] ? +m[3] : 0, exacta: !!m[2] || clave(b.nombre) === n };
}
const indice = {};
export function buscar(q, v, max = 200) {
  const terminos = normalizar(q).split(' ').filter(Boolean);
  if (terminos.join('').length < 3) return { total: 0, lista: [] };
  indice[v] ??= B.base.libros.flatMap((l) => B[v][l.id].flatMap((c, i) => c.map((t, j) => [`${l.id}.${i + 1}.${j + 1}`, ` ${normalizar(t)}`])));
  const frase = ' ' + terminos.join(' '), exactas = [], otras = [];
  for (const [ref, t] of indice[v]) {
    if (t.includes(frase)) exactas.push(ref);
    else if (terminos.length > 1 && terminos.every((x) => t.includes(' ' + x))) otras.push(ref);
  }
  const r = [...exactas, ...otras];
  return { total: r.length, lista: r.slice(0, max) };
}
export const PLANES = [
  { id: 'evangelios', nombre: 'Los cuatro evangelios', dias: 30, nota: 'Unos 3 capítulos por día. Ideal para empezar.', libros: ['MRK', 'MAT', 'LUK', 'JHN'] },
  { id: 'salmos', nombre: 'Salmos', dias: 30, nota: '5 salmos por día.', libros: ['PSA'] },
  { id: 'proverbios', nombre: 'Proverbios', dias: 31, nota: 'Un capítulo por día, durante un mes.', libros: ['PRO'] },
  { id: 'nt', nombre: 'Nuevo Testamento', dias: 90, nota: 'Unos 3 capítulos por día.', desde: 'MAT' },
  { id: 'biblia', nombre: 'La Biblia en un año', dias: 365, nota: 'De 3 a 4 capítulos por día, de Génesis a Apocalipsis.', desde: 'GEN' },
];
export function diasDelPlan(p, libros = B.base.libros) {
  const ids = p.libros || libros.slice(libros.findIndex((l) => l.id === p.desde)).map((l) => l.id);
  const caps = ids.flatMap((id) => Array.from({ length: libros.find((l) => l.id === id).caps }, (_, i) => `${id}.${i + 1}`));
  return Array.from({ length: p.dias }, (_, d) => caps.slice(Math.floor(d * caps.length / p.dias), Math.floor((d + 1) * caps.length / p.dias)));
}
