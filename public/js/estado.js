// Todo lo personal vive en este dispositivo (localStorage). Nada se envía a ningún servidor.
const CLAVE = 'luz-diaria';
export const INICIAL = { modo: 2, version: 'vbl', letra: 1, aspecto: 'auto', hechos: {}, animo: {}, favoritos: [], marcas: {}, notas: {}, oraciones: [], leidos: {}, plan: null, ultima: null, bienvenida: false };
function cargar() {
  try { return { ...structuredClone(INICIAL), ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { return structuredClone(INICIAL); }
}
export const E = cargar();
export function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(E)); return true; } catch { return false; } }

/** Acepta solo copias con la forma esperada, para que un archivo equivocado no rompa la app. */
export function validarCopia(o) {
  if (!o || typeof o !== 'object' || o.app !== CLAVE || !o.datos || typeof o.datos !== 'object') return null;
  const d = {};
  for (const [k, v] of Object.entries(INICIAL)) {
    const n = o.datos[k]; if (n === undefined) continue;
    const ok = v === null ? n === null || typeof n === 'object' : Array.isArray(v) ? Array.isArray(n) : typeof n === typeof v && !Array.isArray(n) && n !== null;
    if (ok) d[k] = n;
  }
  return d;
}
export const copia = () => JSON.stringify({ app: CLAVE, fecha: new Date().toISOString(), datos: E }, null, 1);
export function restaurar(texto) {
  let o; try { o = JSON.parse(texto); } catch { return false; }
  const d = validarCopia(o); if (!d) return false;
  Object.assign(E, structuredClone(INICIAL), d); return guardar();
}

export const PASOS = ['conexion', 'versiculo', 'devocion', 'oracion'];
export const hechosDe = (clave, m) => E.hechos[clave]?.[m] || [];
export const completo = (clave, m) => hechosDe(clave, m).length >= PASOS.length;
export function marcarPaso(clave, m, paso) {
  const h = (E.hechos[clave] ??= {}), l = (h[m] ??= []);
  if (!l.includes(paso)) l.push(paso);
  guardar();
}
export const diaHecho = (clave) => completo(clave, 'am') || completo(clave, 'pm');
export function sumarDias(clave, n) { const d = new Date(clave + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
/** Días seguidos hasta hoy. Si hoy todavía no se completó, la racha de ayer sigue viva. */
export function racha(hoy) {
  let n = 0, d = diaHecho(hoy) ? hoy : sumarDias(hoy, -1);
  while (diaHecho(d)) { n++; d = sumarDias(d, -1); }
  return n;
}
