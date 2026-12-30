// Paisajes de los fondos: SVG dibujado por código, 1290×2796 (iPhone).
// El reloj va arriba (hasta ~30 %) y el texto en el medio, así que ambos quedan sobre cielo tranquilo.
export const W = 1290, H = 2796;

function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const lin = (id, paradas, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${paradas.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rad = (id, x, y, r, paradas) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${paradas.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const todo = (f, extra = '') => `<rect width="${W}" height="${H}" fill="${f}" ${extra}/>`;

/** Perfil de terreno por desplazamiento del punto medio. */
function perfil(r, y, alto, rugoso) {
  let p = [y + (r() - .5) * alto, y + (r() - .5) * alto], amp = alto;
  for (let i = 0; i < 8; i++) {
    const q = [];
    for (let j = 0; j < p.length - 1; j++) q.push(p[j], (p[j] + p[j + 1]) / 2 + (r() - .5) * amp);
    q.push(p.at(-1)); p = q; amp *= rugoso;
  }
  return p;
}
const capa = (p, fill, extra = '') => `<path d="M0 ${H}L${p.map((y, i) => `${(i / (p.length - 1) * W).toFixed(1)} ${y.toFixed(1)}`).join('L')}L${W} ${H}Z" fill="${fill}" ${extra}/>`;
/** Loma suave con curvas. */
const loma = (y0, y1, y2, fill) => `<path d="M0 ${y0}C${W * .3} ${y1} ${W * .62} ${y1} ${W} ${y2}V${H}H0Z" fill="${fill}"/>`;

function estrellas(r, n, hasta, color = '#fff') {
  let s = '';
  for (let i = 0; i < n; i++) {
    const g = r(), t = g > .97 ? 4.2 : g > .85 ? 2.6 : 1.5;
    s += `<circle cx="${(r() * W).toFixed(1)}" cy="${(Math.pow(r(), 1.25) * hasta).toFixed(1)}" r="${t}" fill="${color}" opacity="${(.25 + r() * .7).toFixed(2)}"/>`;
  }
  return s;
}
function nubes(r, n, y, alto, color, op) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const cx = r() * W, cy = y + (r() - .5) * alto;
    for (let k = 0; k < 5; k++) s += `<ellipse cx="${(cx + (r() - .5) * 520).toFixed()}" cy="${(cy + (r() - .5) * 50).toFixed()}" rx="${(160 + r() * 330).toFixed()}" ry="${(9 + r() * 24).toFixed()}" fill="${color}" opacity="${(op * (.4 + r() * .6)).toFixed(2)}"/>`;
  }
  return `<g filter="url(#suave)">${s}</g>`;
}
const cruz = (x, y, h, color) => `<g fill="${color}"><rect x="${x - h * .035}" y="${y - h}" width="${h * .07}" height="${h * 1.1}"/><rect x="${x - h * .27}" y="${y - h * .74}" width="${h * .54}" height="${h * .065}"/></g>`;
function rayos(r, x, y, n, color, op) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (.08 + .84 * (i + r() * .7) / n), d = .018 + r() * .035, L = 2700;
    s += `<path d="M${x} ${y}L${(x + Math.cos(a - d) * L).toFixed()} ${(y + Math.sin(a - d) * L).toFixed()}L${(x + Math.cos(a + d) * L).toFixed()} ${(y + Math.sin(a + d) * L).toFixed()}Z" fill="${color}" opacity="${(op * (.35 + r() * .65)).toFixed(3)}"/>`;
  }
  return `<g filter="url(#rayo)">${s}</g>`;
}
function mar(r, y, x, colorLuz, ancho) {
  let s = '';
  for (let i = 0; i < 230; i++) {
    const t = Math.pow(r(), 1.4), yy = y + 6 + t * (H - y), w = (14 + t * 190) * (.4 + r());
    const dx = (r() + r() - 1) * (ancho + t * ancho * 1.7);
    s += `<ellipse cx="${(x + dx).toFixed()}" cy="${yy.toFixed()}" rx="${w.toFixed()}" ry="${(1.2 + t * 5.5).toFixed(1)}" fill="${colorLuz}" opacity="${(.12 + r() * .5 * (1 - t * .55)).toFixed(2)}"/>`;
  }
  return s;
}
function trigo(r, y, n, colores, escala = 1) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = r() * (W + 100) - 50, h = (330 + r() * 260) * escala, by = y + r() * 220, k = (r() - .4) * 150 * escala, c = colores[i % colores.length];
    const tx = x + k, ty = by - h;
    s += `<path d="M${x.toFixed()} ${H}L${x.toFixed()} ${by.toFixed()}Q${x.toFixed()} ${(by - h * .6).toFixed()} ${tx.toFixed()} ${ty.toFixed()}" stroke="${c}" stroke-width="${(3.4 * escala).toFixed(1)}" fill="none"/>`;
    const ang = Math.atan2(-h * .4, k) * 180 / Math.PI;
    let e = '';
    for (let j = 0; j < 7; j++) e += `<ellipse cx="${j * 17}" cy="-7" rx="13" ry="5.5" transform="rotate(-20 ${j * 17} -7)"/><ellipse cx="${j * 17}" cy="7" rx="13" ry="5.5" transform="rotate(20 ${j * 17} 7)"/><path d="M${j * 17} 0l62 ${j % 2 ? -22 : 22}" stroke="${c}" stroke-width="1.6"/>`;
    s += `<g transform="translate(${tx.toFixed()} ${ty.toFixed()}) rotate(${ang.toFixed(1)}) scale(${escala})" fill="${c}">${e}</g>`;
  }
  return s;
}
function olivo(r, x, y, t, tronco, hojas) {
  let s = '';
  const puntas = [];
  const rama = (x1, y1, a, l, g) => {
    const x2 = x1 + Math.cos(a) * l, y2 = y1 + Math.sin(a) * l, c = (r() - .5) * l * .35;
    s += `<path d="M${x1.toFixed()} ${y1.toFixed()}Q${((x1 + x2) / 2 + c).toFixed()} ${((y1 + y2) / 2).toFixed()} ${x2.toFixed()} ${y2.toFixed()}" stroke="${tronco}" stroke-width="${g.toFixed(1)}" stroke-linecap="round" fill="none"/>`;
    if (g < 7) { puntas.push([x2, y2]); return; }
    const n = g > 25 ? 3 : 2;
    for (let i = 0; i < n; i++) rama(x2, y2, a + (i - (n - 1) / 2) * .72 + (r() - .5) * .4, l * (.68 + r() * .16), g * .6);
  };
  rama(x, y, -Math.PI / 2 + .1, t * .3, t * .105);
  let h = '';
  for (const [px, py] of puntas) for (let i = 0; i < 46; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * t * .155, hx = px + Math.cos(a) * d, hy = py + Math.sin(a) * d * .75;
    h += `<ellipse cx="${hx.toFixed()}" cy="${hy.toFixed()}" rx="${(t * .017).toFixed(1)}" ry="${(t * .0055).toFixed(1)}" fill="${hojas[Math.floor(r() * hojas.length)]}" transform="rotate(${(r() * 180).toFixed()} ${hx.toFixed()} ${hy.toFixed()})"/>`;
  }
  return s + h;
}
function ciudad(r, y, color, luz) {
  let s = '', v = '', x = -20;
  while (x < W + 20) {
    const w = 55 + r() * 95, h = 45 + r() * 130;
    s += `<rect x="${x.toFixed()}" y="${(y - h).toFixed()}" width="${(w + 2).toFixed()}" height="${(h + 400).toFixed()}"/>`;
    if (r() > .68) s += `<path d="M${(x + w * .2).toFixed()} ${(y - h + 1).toFixed()}a${(w * .3).toFixed()} ${(w * .32).toFixed()} 0 0 1 ${(w * .6).toFixed()} 0z"/>`;
    if (r() > .45) v += `<path d="M${(x + w * .35).toFixed()} ${(y - h * .35).toFixed()}v-16a7 8 0 0 1 14 0v16z" opacity="${(.5 + r() * .5).toFixed(2)}"/>`;
    x += w * (.8 + r() * .25);
  }
  return `<g fill="${color}">${s}</g><g fill="${luz}">${v}</g>`;
}
const envolver = (defs, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
<filter id="suave" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26 9"/></filter>
<filter id="rayo" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="22"/></filter>
${defs}</defs>${cuerpo}</svg>`;

// Las seis primeras son de mañana; las seis últimas, de tarde y noche.
export const ESCENAS = [
  { id: 'cruz-alba', nombre: 'Cruz al alba', momento: 'am', color: '#3c3f73', svg() {
    const r = azar(11), x = 880, y = 2130;
    return envolver(lin('c', [[0, '#2b3266'], [.3, '#5a568f'], [.55, '#b0799c'], [.7, '#eba48f'], [.8, '#fbd3a0']]) + rad('s', x, y, 900, [[0, '#fff3cf'], [.12, '#ffe2a6', .85], [1, '#ffb98a', 0]]),
      todo('url(#c)') + estrellas(r, 60, 700) + rayos(r, x, y, 11, '#ffe9c4', .16) + nubes(r, 9, 1850, 460, '#ffd9bd', .34) + todo('url(#s)') +
      capa(perfil(r, 2210, 90, .5), '#a77492') + capa(perfil(r, 2300, 80, .48), '#74547f') + cruz(700, 2275, 330, '#2b264a') + loma(2470, 2180, 2370, '#3d3560') + loma(2590, 2520, 2680, '#282446'));
  } },
  { id: 'mar-sereno', nombre: 'Mar sereno', momento: 'am', color: '#2d5f7c', svg() {
    const r = azar(23), x = 645, y = 2150;
    return envolver(lin('c', [[0, '#1f4a6b'], [.35, '#43819b'], [.6, '#9cc0bb'], [.74, '#f4dcae'], [.77, '#ffe8bd']]) + lin('m', [[0, '#e7cfa5'], [.16, '#6fa3a6'], [.5, '#2f6b82'], [1, '#143d57']]) + rad('s', x, y, 760, [[0, '#fffbe8'], [.09, '#fff1c4'], [.13, '#ffe7ae', .6], [1, '#ffe0a0', 0]]),
      todo('url(#c)') + nubes(r, 10, 1780, 560, '#fff3dc', .4) + rayos(r, x, y, 13, '#fff6dd', .15) + todo('url(#s)') + `<rect y="${y}" width="${W}" height="${H - y}" fill="url(#m)"/>` + mar(r, y, x, '#fff4d2', 230));
  } },
  { id: 'trigal', nombre: 'Trigal', momento: 'am', color: '#7a5a2c', svg() {
    const r = azar(37), x = 330, y = 2080;
    return envolver(lin('c', [[0, '#3f5f86'], [.35, '#7a94a6'], [.6, '#d9c39a'], [.75, '#f8d88f']]) + rad('s', x, y, 950, [[0, '#fffbe2'], [.1, '#ffeeb4', .95], [1, '#ffd77e', 0]]) + lin('g', [[0, '#d29a3d'], [1, '#6b4517']]),
      todo('url(#c)') + nubes(r, 9, 1500, 700, '#fff2d6', .36) + todo('url(#s)') + capa(perfil(r, 2230, 60, .45), '#c49a5c') + `<rect y="2330" width="${W}" height="500" fill="url(#g)"/>` + trigo(r, 2700, 130, ['#c08a35', '#d8a548', '#e9bd62'], .72) + trigo(r, 2900, 70, ['#8a5a1e', '#a8742a', '#74490f'], 1));
  } },
  { id: 'montes-niebla', nombre: 'Montes en la niebla', momento: 'am', color: '#3f5d6e', svg() {
    const r = azar(58);
    const cs = ['#a9bfc4', '#86a5ae', '#648897', '#456b7c', '#2c4e60', '#193645'];
    return envolver(lin('c', [[0, '#48697d'], [.4, '#8aa8b0'], [.66, '#e4dccb'], [.8, '#f3e3c8']]) + rad('s', 900, 1800, 800, [[0, '#fff8e4', .95], [1, '#fff0d0', 0]]) + lin('n', [[0, '#eef0ea', 0], [.6, '#eef0ea', .4], [1, '#eef0ea', 0]]),
      todo('url(#c)') + todo('url(#s)') + cs.map((c, i) => { const y = 1900 + i * 150; return capa(perfil(r, y, 330 - i * 26, .5), c) + (i < 5 ? `<rect y="${y - 60}" width="${W}" height="420" fill="url(#n)"/>` : ''); }).join(''));
  } },
  { id: 'dunas', nombre: 'Desierto', momento: 'am', color: '#8a4f3a', svg() {
    const r = azar(71), x = 960, y = 1980;
    const duna = (y0, c1, y1, y2, f, s) => `<path d="M0 ${y0}C${W * .25} ${c1} ${W * .5} ${y1} ${W * .62} ${y1}S${W * .9} ${y2} ${W} ${y2}V${H}H0Z" fill="${f}"/><path d="M${W * .62} ${y1}C${W * .74} ${y1 + 30} ${W * .9} ${y2} ${W} ${y2}V${H}H${W * .3}C${W * .5} ${y1 + 420} ${W * .5} ${y1 + 160} ${W * .62} ${y1}Z" fill="${s}"/>`;
    return envolver(lin('c', [[0, '#4c4a76'], [.35, '#9a6a80'], [.6, '#e09a7a'], [.75, '#fbd09a']]) + rad('s', x, y, 820, [[0, '#fffae6'], [.1, '#fff0c6'], [.105, '#ffe2a4', .55], [1, '#ffcf8f', 0]]),
      todo('url(#c)') + estrellas(r, 50, 600) + nubes(r, 6, 1650, 420, '#ffd6b4', .32) + todo('url(#s)') + capa(perfil(r, 2130, 70, .5), '#cf8a70') + duna(2260, 2200, 2130, 2280, '#e0a070', '#b8704f') + duna(2480, 2420, 2330, 2440, '#c98253', '#8f4f39') + duna(2740, 2700, 2570, 2690, '#a35f3f', '#66352c'));
  } },
  { id: 'olivo', nombre: 'Olivo', momento: 'am', color: '#4c5f43', svg() {
    const r = azar(84), x = 300, y = 2050;
    return envolver(lin('c', [[0, '#3f6470'], [.4, '#86a493'], [.62, '#e2d6a6'], [.76, '#fae3ab']]) + rad('s', x, y, 900, [[0, '#fffbe4'], [.1, '#fff2c0', .9], [1, '#ffe4a0', 0]]),
      todo('url(#c)') + nubes(r, 8, 1600, 600, '#fff7e0', .34) + todo('url(#s)') + capa(perfil(r, 2190, 80, .48), '#a7ab7e') + capa(perfil(r, 2300, 70, .48), '#7a8a60') + loma(2560, 2380, 2470, '#4d6143') + olivo(r, 880, 2475, 640, '#33291f', ['#3f5738', '#5a7349', '#78905f', '#93a677', '#2f452c']) + loma(2680, 2600, 2740, '#2c3c2a'));
  } },
  { id: 'noche-estrellada', nombre: 'Noche estrellada', momento: 'pm', color: '#141d3d', svg() {
    const r = azar(97);
    let via = ''; for (let i = 0; i < 34; i++) { const t = i / 34; via += `<ellipse cx="${(150 + t * 1000 + (r() - .5) * 220).toFixed()}" cy="${(1900 - t * 1900 + (r() - .5) * 180).toFixed()}" rx="${(110 + r() * 170).toFixed()}" ry="${(60 + r() * 100).toFixed()}" fill="${['#6d7fc4', '#8f7cc0', '#5b8bc0'][i % 3]}" opacity="${(.06 + r() * .1).toFixed(2)}"/>`; }
    return envolver(lin('c', [[0, '#080d24'], [.45, '#15224d'], [.72, '#33477f'], [.82, '#6b76a6']]) + '<filter id="v" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>',
      todo('url(#c)') + `<g filter="url(#v)">${via}</g>` + estrellas(r, 950, 2150) + `<path d="M210 520L520 700" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>` + capa(perfil(r, 2180, 330, .52), '#2b3a6b') + capa(perfil(r, 2380, 260, .52), '#17224a') + capa(perfil(r, 2600, 170, .5), '#0a1029'));
  } },
  { id: 'atardecer-mar', nombre: 'Atardecer en el mar', momento: 'pm', color: '#5a2f55', svg() {
    const r = azar(113), x = 400, y = 2170;
    return envolver(lin('c', [[0, '#231b46'], [.35, '#5a2f63'], [.58, '#b24b62'], [.72, '#f0815a'], [.78, '#fdb46a']]) + lin('m', [[0, '#e07a58'], [.25, '#8c3f5f'], [.6, '#4a2752'], [1, '#1d1636']]) + rad('s', x, y - 40, 780, [[0, '#fff0c8'], [.11, '#ffdc98'], [.115, '#ffbd74', .55], [1, '#ff9a5a', 0]]),
      todo('url(#c)') + estrellas(r, 90, 800) + nubes(r, 14, 1800, 640, '#ff9a78', .4) + nubes(r, 7, 1500, 500, '#7d3b66', .4) + todo('url(#s)') + `<rect y="${y}" width="${W}" height="${H - y}" fill="url(#m)"/>` + mar(r, y, x, '#ffc98c', 210) + `<path d="M${W} 2030C1180 2040 1130 2085 1060 2105S960 2165 905 ${y + 4}C985 2215 1010 2290 1100 2380S1230 2600 ${W} 2640Z" fill="#3a1f45"/>`);
  } },
  { id: 'luna-lago', nombre: 'Luna sobre el lago', momento: 'pm', color: '#1c3552', svg() {
    const r = azar(131), x = 900, y = 2260;
    return envolver(lin('c', [[0, '#0b1a30'], [.45, '#1e3e5e'], [.75, '#56809a'], [.81, '#86a8b6']]) + lin('m', [[0, '#7298ab'], [.3, '#315a75'], [1, '#0b1c30']]) + rad('s', x, 1900, 620, [[0, '#f2f6f2', .5], [1, '#a9c6d4', 0]]),
      todo('url(#c)') + estrellas(r, 330, 1800) + todo('url(#s)') + `<circle cx="${x}" cy="1900" r="78" fill="#fbf8ea"/><g fill="#dcdcd0" opacity=".6"><circle cx="${x - 22}" cy="1880" r="17"/><circle cx="${x + 26}" cy="1915" r="12"/><circle cx="${x + 6}" cy="1865" r="8"/></g>` + nubes(r, 6, 2000, 260, '#c6d8de', .22) + capa(perfil(r, 2130, 210, .5), '#3d6078') + capa(perfil(r, 2215, 80, .5), '#23425a') + `<rect y="${y}" width="${W}" height="${H - y}" fill="url(#m)"/>` + mar(r, y, x, '#f2f3e2', 90));
  } },
  { id: 'camino', nombre: 'El camino', momento: 'pm', color: '#4a3560', svg() {
    const r = azar(149), x = 645, y = 2110;
    let pasto = ''; for (let i = 0; i < 420; i++) { const t = Math.pow(r(), .6), py = 2330 + t * 480, px = r() * W; pasto += `<path d="M${px.toFixed()} ${py.toFixed()}q${((r() - .5) * 30).toFixed()} ${(-20 - t * 40).toFixed()} ${((r() - .5) * 60).toFixed()} ${(-40 - t * 80).toFixed()}" stroke="${['#241c3a', '#3a2c52', '#54406a'][i % 3]}" stroke-width="${(1.5 + t * 3).toFixed(1)}" fill="none"/>`; }
    return envolver(lin('c', [[0, '#1d1f48'], [.4, '#54437f'], [.62, '#a5668f'], [.75, '#f0a184'], [.8, '#ffcf9c']]) + rad('s', x, y, 760, [[0, '#fff3d2'], [.08, '#ffe5b0', .8], [1, '#ffb98a', 0]]) + lin('p', [[0, '#ffdcae'], [.3, '#c98f8c'], [1, '#6a4a74']]),
      todo('url(#c)') + estrellas(r, 170, 1200) + nubes(r, 9, 1750, 520, '#f2a59a', .34) + rayos(r, x, y, 10, '#ffe2c0', .1) + todo('url(#s)') + capa(perfil(r, 2170, 150, .5), '#8a5a86') + loma(2300, 2190, 2280, '#4a3566') + loma(2400, 2300, 2360, '#35284f') + pasto +
      `<path d="M640 2222C560 2290 800 2340 720 2430S330 2600 250 ${H}H1010C900 2640 960 2520 860 2420S700 2300 652 2222Z" fill="url(#p)"/>`);
  } },
  { id: 'tres-cruces', nombre: 'Monte de las cruces', momento: 'pm', color: '#4a2233', svg() {
    const r = azar(167), x = 645, y = 2120;
    return envolver(lin('c', [[0, '#170f26'], [.4, '#4a2140'], [.62, '#a03e45'], [.76, '#ec8b4b'], [.82, '#fcc476']]) + rad('s', x, y, 720, [[0, '#fff0c4'], [.1, '#ffd890', .85], [1, '#ff9d55', 0]]),
      todo('url(#c)') + estrellas(r, 120, 900) + nubes(r, 15, 1750, 700, '#d8604f', .3) + nubes(r, 8, 1400, 500, '#2e1733', .5) + rayos(r, x, y, 12, '#ffd9a0', .13) + todo('url(#s)') + capa(perfil(r, 2330, 80, .5), '#7a3442') + cruz(645, 2320, 380, '#1b0b17') + cruz(400, 2345, 250, '#1f0d1a') + cruz(890, 2345, 250, '#1f0d1a') + loma(2520, 2230, 2520, '#25101f') + capa(perfil(r, 2620, 40, .55), '#140811'));
  } },
  { id: 'belen', nombre: 'Belén', momento: 'pm', color: '#1b2a4d', svg() {
    const r = azar(191), x = 860, y = 1830;
    return envolver(lin('c', [[0, '#070c22'], [.45, '#152a55'], [.74, '#3a5a86'], [.83, '#7f8fa8']]) + rad('s', x, y, 560, [[0, '#fffbe6', .95], [.06, '#fff1c0', .55], [1, '#9fc0e8', 0]]) + rad('g', 645, 2420, 800, [[0, '#ffc877', .4], [1, '#ffc877', 0]]),
      todo('url(#c)') + estrellas(r, 620, 2100) + todo('url(#s)') + `<g fill="#fffdf0"><path d="M${x} ${y - 190}L${x + 9} ${y}L${x} ${y + 420}L${x - 9} ${y}Z"/><path d="M${x - 120} ${y}L${x} ${y - 8}L${x + 120} ${y}L${x} ${y + 8}Z"/><circle cx="${x}" cy="${y}" r="17"/></g>` + capa(perfil(r, 2270, 90, .5), '#24375f') + todo('url(#g)') + ciudad(r, 2430, '#141d3a', '#ffd38a') + ciudad(r, 2570, '#0c1229', '#ffbf68') + capa(perfil(r, 2680, 50, .5), '#070b1b'));
  } },
];
