// Qué cita toca en cada momento. Lo usan la app, el generador de fondos y la dirección /fondo.jpg,
// por eso la pantalla de bloqueo y la app siempre muestran lo mismo.
export const TOTAL = 180;
export const HORA_TARDE = 14;
const AM = ['cruz-alba', 'mar-sereno', 'trigal', 'montes-niebla', 'dunas', 'olivo'];
const PM = ['noche-estrellada', 'atardecer-mar', 'luna-lago', 'camino', 'tres-cruces', 'belen'];

/** 'AAAA-MM-DD' → días desde el 1/1/2026 (sin husos horarios de por medio). */
export const numeroDeDia = (clave) => Math.round((Date.UTC(...clave.split('-').map((n, i) => (i === 1 ? n - 1 : +n))) - Date.UTC(2026, 0, 1)) / 864e5);
const mod = (n, m) => ((n % m) + m) % m;

/** Con dos citas por día (modo 2) la mañana usa los pares y la tarde los impares. */
export function indiceCita(clave, momento, modo = 2) {
  const n = numeroDeDia(clave);
  return mod(modo === 1 ? n : 2 * n + (momento === 'pm' ? 1 : 0), TOTAL);
}
export function escenaDe(i) {
  const k = Math.floor(i / 2) + Math.floor(i / 12);
  return (i % 2 ? PM : AM)[k % 6];
}
/** Fecha y momento locales, en el huso indicado o en el del dispositivo. */
export function ahoraEn(fecha = new Date(), tz) {
  let p;
  const partes = (timeZone) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(fecha).map((x) => [x.type, x.value]));
  try { p = partes(tz || undefined); } catch { p = partes('UTC'); }
  return { clave: `${p.year}-${p.month}-${p.day}`, momento: +p.hour >= HORA_TARDE ? 'pm' : 'am' };
}
export const archivoFondo = (i, version) => `/fondos/${version === 'rv' ? 'rv' : 'vbl'}-${String(i).padStart(3, '0')}.jpg`;

export const archivoTexto = (i) => `/textos/${String(i).padStart(3, '0')}.txt`;
/** La cita que se ve en la pantalla: hasta las 7 sigue puesta la del día anterior. */
export function enPantalla(fecha = new Date(), tz) {
  const a = ahoraEn(fecha, tz), antes = ahoraEn(new Date(fecha - 7 * 36e5), tz);
  return antes.clave < a.clave ? { clave: antes.clave, momento: 'pm' } : a;
}

/** /fondo.jpg?tz=…&modo=1|2&v=rv|vbl → el archivo que corresponde ahora. /explicacion.txt funciona igual. */
export function archivoDeAhora(ruta, params, tzPorDefecto, fecha = new Date()) {
  const { clave, momento } = ahoraEn(fecha, params.get('tz') || tzPorDefecto || 'UTC');
  const i = indiceCita(clave, momento, params.get('modo') === '1' ? 1 : 2);
  return ruta === '/explicacion.txt' ? archivoTexto(i) : archivoFondo(i, params.get('v'));
}
