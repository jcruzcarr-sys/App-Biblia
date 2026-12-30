import { indiceCita, ahoraEn, enPantalla, archivoFondo, HORA_TARDE } from './dia.js';
import { E, guardar, PASOS, hechosDe, completo, marcarPaso, diaHecho, racha, sumarDias, copia, restaurar } from './estado.js';
import { B, cargar, VERSIONES, libro, nombreRef, texto, leerReferencia, buscar, PLANES, diasDelPlan } from './biblia.js';
import { crearImagen, compartirArchivo } from './imagen.js';
import { leer, callar, hayVoz } from './voz.js';
import { I } from './iconos.js';

const $ = (s, r = document) => r.querySelector(s);
const vista = $('#vista'), tabs = $('#tabs'), hoja = $('#hoja');
const h = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fechaLarga = (clave) => new Date(clave + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
const mayus = (s) => s[0].toUpperCase() + s.slice(1);
const versionUna = () => (E.version === 'rv' ? 'rv' : 'vbl');
const otra = (v) => (v === 'rv' ? 'vbl' : 'rv');
const escena = (id) => B.base.escenas.find((e) => e.id === id);
let elegido = null; // día y momento que se está mirando en Hoy
let oyendo = false;

function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove('ver'), 2800); }
/** El aviso anterior se borra al cambiar de pantalla; este aparece en la nueva. */
const avisarAlLlegar = (t) => setTimeout(() => avisar(t), 60);
const ir = (r, reemplazar) => { if (reemplazar) { history.replaceState(null, '', '#/' + r); pintar(); } else location.hash = '#/' + r; };
const citaDe = (clave, m) => { const i = indiceCita(clave, m, E.modo); return { ...B.base.citas[i], i }; };
const refPunto = (c) => c.ref.replace(' ', '.').replace(':', '.').replace(/-.*/, '');

// ───────── Aspecto
function aplicarAspecto() {
  document.documentElement.dataset.aspecto = E.aspecto; document.documentElement.style.setProperty('--letra', E.letra);
}

// ───────── Hoy
const CONEXION = [
  ['paz', 'Con paz', 'gratitud', 'Qué bueno. Quedate un momento en esa calma y dale gracias a Dios por ella.'],
  ['gratitud', 'Con gratitud', 'gratitud', 'Pensá en algo concreto de hoy por lo que quieras decir gracias.'],
  ['cansancio', 'Con cansancio', 'paz', 'No hace falta llegar con fuerzas. Respirá hondo: acá podés descansar un rato.'],
  ['miedo', 'Con miedo', 'confianza', 'Ponele nombre a lo que te preocupa y contáselo a Dios, sin adornos.'],
  ['tristeza', 'Con tristeza', 'esperanza', 'Dios está cerca de quien tiene el corazón roto. Si el dolor pesa mucho, hablá hoy también con alguien de confianza.'],
  ['dudas', 'Con dudas', 'fe', 'Las dudas también se pueden orar. Muchos personajes de la Biblia lo hicieron.'],
];
const NOMBRE_PASO = { conexion: 'Conexión', versiculo: 'Versículo', devocion: 'Devoción', oracion: 'Oración' };
const DESC_PASO = { conexion: '¿Cómo llegás a este momento?', versiculo: 'Leé la cita del día', devocion: 'Entendé qué quiere decir', oracion: 'Hablá con Dios' };

function verHoy() {
  const hoy = ahoraEn(); elegido ??= { ...hoy };
  if (E.modo === 1) elegido.momento = 'am';
  const { clave, momento } = elegido, c = citaDe(clave, momento), v = versionUna(), hechos = hechosDe(clave, momento), r = racha(hoy.clave);
  const dom = sumarDias(hoy.clave, -new Date(hoy.clave + 'T12:00:00').getDay());
  const semana = Array.from({ length: 7 }, (_, i) => sumarDias(dom, i));
  const listo = completo(clave, momento);
  return `<section class="heroe" style="background-image:linear-gradient(180deg,${escena(c.escena).color}cc,${escena(c.escena).color}99 60%,${escena(c.escena).color}22),url(/arte/${c.escena}-m.jpg)">
    <header><div><h1>${clave === hoy.clave ? 'Hoy' : mayus(fechaLarga(clave).split(',')[0])}</h1><p>${mayus(fechaLarga(clave))}</p></div>
      <span class="racha" title="Días seguidos">${I('sol')}<b>${r}</b> ${r === 1 ? 'día' : 'días'}</span><a class="redondo" href="#/ajustes" aria-label="Ajustes">${I('ajustes')}</a></header>
    ${E.modo === 2 ? `<div class="segmento" role="group" aria-label="Momento del día">${[['am', 'sol', 'Mañana'], ['pm', 'luna', 'Tarde']].map(([m, ic, n]) => `<button data-a="momento" data-m="${m}" aria-pressed="${m === momento}">${I(ic)}${n}${completo(clave, m) ? I('ok', 'chico') : ''}</button>`).join('')}</div>` : ''}
    <blockquote class="${c[v].length > 210 ? 'larga' : ''}">${h(c[v])}<cite>${h(c.cita)}</cite><span class="bajada">${h(c.simple)}</span></blockquote>
    <a class="boton claro" href="#/momento/${clave}/${momento}/${listo ? 1 : Math.max(0, PASOS.findIndex((p) => !hechos.includes(p)))}">${listo ? 'Volver a leer' : hechos.length ? 'Continuar' : 'Empezar · 4 min'}</a>
  </section>
  <div class="cuerpo">
    <div class="semana">${semana.map((d, i) => { const fut = d > hoy.clave; return `<button data-a="dia" data-d="${d}" ${fut ? 'disabled' : ''} aria-label="${h(fechaLarga(d))}${diaHecho(d) ? ', completo' : ''}" aria-pressed="${d === clave}" class="${diaHecho(d) ? 'hecho' : ''} ${d === hoy.clave ? 'hoy' : ''}"><span>${'DLMMJVS'[i]}</span><i>${diaHecho(d) ? I('ok') : +d.slice(8)}</i></button>`; }).join('')}</div>
    <ol class="pasos">${PASOS.map((p, i) => `<li class="${hechos.includes(p) ? 'hecho' : ''}"><a href="#/momento/${clave}/${momento}/${i}"><i>${hechos.includes(p) ? I('ok') : i + 1}</i><span><b>${NOMBRE_PASO[p]}</b><small>${DESC_PASO[p]}</small></span>${I('sig', 'tenue')}</a></li>`).join('')}</ol>
    ${E.plan ? tarjetaPlan() : ''}
    <a class="tarjeta fila" href="#/fondo"><span class="mini" style="background-image:url(/arte/${c.escena}-m.jpg)"></span><span><b>Ponela en tu pantalla de bloqueo</b><small>Con su explicación, sin desbloquear</small></span>${I('sig', 'tenue')}</a>
  </div>`;
}
function tarjetaPlan() {
  const p = PLANES.find((x) => x.id === E.plan.id), d = diasDelPlan(p), k = d.findIndex((_, i) => !E.plan.hechos.includes(i));
  return `<a class="tarjeta fila" href="#/plan">${I('plan', 'grande')}<span><b>${k < 0 ? '¡Plan terminado!' : `Plan de lectura · día ${k + 1}`}</b><small>${k < 0 ? h(p.nombre) : h(resumirCaps(d[k]))}</small></span>${I('sig', 'tenue')}</a>`;
}
function resumirCaps(caps) {
  const g = []; for (const r of caps) { const [l, c] = r.split('.'), u = g.at(-1); if (u?.l === l) u.b = c; else g.push({ l, a: c, b: c }); }
  return g.map((x) => `${libro(x.l).nombre} ${x.a}${x.b !== x.a ? '-' + x.b : ''}`).join(', ');
}

// ───────── Recorrido del momento (4 pasos)
function verMomento(clave, m, paso) {
  const hoy = ahoraEn().clave;
  if (!/^\d{4}-\d\d-\d\d$/.test(clave) || clave > hoy || !['am', 'pm'].includes(m)) return ir('hoy', true), '';
  paso = Math.min(3, Math.max(0, +paso || 0));
  const c = citaDe(clave, m), v = versionUna(), p = PASOS[paso], hechos = hechosDe(clave, m), e = escena(c.escena);
  const fav = E.favoritos.includes('c.' + c.i), an = E.animo[`${clave}.${m}`], op = CONEXION.find((x) => x[0] === an);
  const acciones = `<div class="acciones"><button data-a="fav-cita" data-i="${c.i}" aria-pressed="${fav}" aria-label="Guardar en favoritos">${I('corazon', fav ? 'lleno' : '')}</button><button data-a="imagen-cita" data-i="${c.i}" aria-label="Compartir como imagen">${I('compartir')}</button><button data-a="letra" aria-label="Tamaño de letra">${I('letra')}</button></div>`;
  const cuerpo = {
    conexion: () => `<h2 class="pregunta">¿Cómo llegás a este momento?</h2><div class="opciones">${CONEXION.map(([id, n]) => `<button data-a="animo" data-id="${id}" data-k="${clave}.${m}" aria-pressed="${id === an}">${n}</button>`).join('')}</div>${op ? `<p class="respuesta" id="respuesta">${op[3]}</p><a class="enlace" href="#/tema/${op[2]}">Ver citas sobre ${B.base.temas[op[2]].toLowerCase()}</a>` : ''}`,
    versiculo: () => `<blockquote class="centro ${c[v].length > 230 ? 'larga' : ''}">${h(c[v])}<cite>${h(c.cita)}</cite></blockquote>${acciones}<details><summary>${v === 'rv' ? 'Leerlo en español latino' : 'Leerlo en Reina-Valera'}</summary><p>${h(c[otra(v)])}</p></details><a class="enlace" href="#/leer/${refPunto(c).replaceAll('.', '/')}">Ver el capítulo completo</a>`,
    devocion: () => `<div class="barra"><h2>${h(c.cita)}</h2>${acciones}</div><p class="en-simple">${h(c.simple)}</p><p class="lectura">${h(c.reflexion)}</p>${preguntas(c, v).replace(/^<details.*?<\/details>/, '')}`,
    oracion: () => `<div class="barra"><h2>${h(c.cita)}</h2>${acciones}</div><p class="lectura">${h(c.oracion)}</p><button class="enlace" data-a="oracion-nueva">Agregar un pedido propio</button>`,
  }[p]();
  return `<section class="momento" style="background-image:linear-gradient(180deg,${e.color}e6,${e.color}b3 55%,${e.color}40),url(/arte/${c.escena}.jpg)">
    <header><button class="redondo" data-a="paso" data-r="${paso ? `momento/${clave}/${m}/${paso - 1}` : 'hoy'}" aria-label="Atrás">${I('atras')}</button><h1>${NOMBRE_PASO[p]}</h1><a class="redondo" href="#/hoy" aria-label="Cerrar">${I('cerrar')}</a></header>
    <ol class="progreso">${PASOS.map((x, i) => `<li class="${hechos.includes(x) ? 'hecho' : ''}" ${i === paso ? 'aria-current="step"' : ''}><a href="#/momento/${clave}/${m}/${i}"><i>${hechos.includes(x) && i !== paso ? I('ok') : i + 1}</i>${NOMBRE_PASO[x]}</a></li>`).join('')}</ol>
    <div class="contenido">${cuerpo}</div>
    <footer>${hayVoz && p !== 'conexion' ? `<button class="pastilla" data-a="oir-cita" data-i="${c.i}" data-p="${p}">${I('oir')}<span>Escuchar</span></button>` : '<span></span>'}<button class="boton claro" data-a="avanzar" data-k="${clave}" data-m="${m}" data-p="${paso}" ${p === 'conexion' && !an ? 'disabled' : ''}>${paso === 3 ? 'Amén' : 'Seguir'}</button></footer>
  </section>`;
}

// ───────── Explicación de la cita que está en la pantalla (la abre el botón del iPhone)
const libroDe = (c) => libro(c.ref.split(' ')[0]);
const pregunta = (t, cuerpo, abierta) => `<details class="pregunta-r" ${abierta ? 'open' : ''}><summary>${t}</summary><p>${h(cuerpo)}</p></details>`;
const preguntas = (c, v, abierta) => { const l = libroDe(c); return pregunta('¿Qué quiere decir?', c.reflexion, abierta) + pregunta(`¿Qué es ${h(l.nombre)}?`, l.intro) + pregunta('¿Quién lo escribió?', l.quien) + pregunta('¿Por qué se escribió?', l.porque) + pregunta('¿Qué hago hoy con esto?', c.hoy) + pregunta(v === 'rv' ? '¿Cómo lo dice en español latino?' : '¿Cómo lo dice la Reina-Valera?', c[otra(v)]); };
const formPreguntar = (cita, texto) => `<form class="preguntar" data-f="preguntar" data-cita="${h(cita)}" data-texto="${h(texto)}"><label for="duda">¿Te quedó otra duda?</label><div class="agregar"><input id="duda" name="t" maxlength="300" placeholder="Escribila con tus palabras" autocomplete="off" required><button class="redondo lleno" aria-label="Preguntar">${I('sig')}</button></div><small>Se abre en Claude, una inteligencia artificial, con tu propia cuenta. Puede equivocarse.</small></form>`;
function verAhora(modo, v, paso) {
  modo = modo === '1' || modo === '2' ? +modo : E.modo; v = ['rv', 'vbl'].includes(v) ? v : versionUna();
  let { clave, momento } = enPantalla(); if (modo === 1) momento = 'am';
  const atras = paso === 'anterior';
  if (atras) { if (modo === 2 && momento === 'pm') momento = 'am'; else { clave = sumarDias(clave, -1); if (modo === 2) momento = 'pm'; } }
  const c = B.base.citas[indiceCita(clave, momento, modo)], e = escena(c.escena);
  return `<section class="heroe corto" style="background-image:linear-gradient(180deg,${e.color}d9,${e.color}a6),url(/arte/${c.escena}-m.jpg)"><header><div><h1>${h(c.cita)}</h1><p>${mayus(fechaLarga(clave))}${modo === 2 ? (momento === 'am' ? ', a la mañana' : ', a la tarde') : ''}</p></div><a class="redondo" href="#/hoy" aria-label="Ir a Hoy">${I('cerrar')}</a></header><blockquote class="larga">${h(c[v])}</blockquote></section>
  <div class="cuerpo"><p class="simple"><small>En simple</small>${h(c.simple)}</p>${preguntas(c, v, true)}${formPreguntar(c.cita, c[v])}
    <div class="doble"><a class="boton suave" href="#/leer/${refPunto(c).replaceAll('.', '/')}">Ver el capítulo</a><a class="boton suave" href="#/momento/${clave}/${momento}/3">Orar</a></div>
    <a class="enlace" href="#/ahora/${modo}/${v}${atras ? '' : '/anterior'}">${atras ? 'Ver la cita más nueva' : '¿Tu pantalla muestra otra? Ver la cita anterior'}</a></div>`;
}

// ───────── Biblia
let testamento = 'AT';
function verBiblia() {
  const u = E.ultima, nt = B.base.libros.findIndex((l) => l.id === 'MAT'), lista = testamento === 'AT' ? B.base.libros.slice(0, nt) : B.base.libros.slice(nt);
  const grupos = [...new Set(lista.map((l) => l.grupo))];
  return `<div class="cuerpo"><header class="titulo"><h1>Biblia</h1><a class="redondo" href="#/ajustes" aria-label="Ajustes">${I('ajustes')}</a></header>
    ${formBuscar('')}
    <div class="doble">${u ? `<a class="tarjeta" href="#/leer/${u.replace('.', '/')}"><small>Seguir leyendo</small><b>${h(nombreRef(u))}</b></a>` : `<a class="tarjeta" href="#/leer/MRK/1"><small>¿Por dónde empezar?</small><b>Marcos 1</b></a>`}<a class="tarjeta" href="#/plan"><small>Plan de lectura</small><b>${E.plan ? h(PLANES.find((p) => p.id === E.plan.id).nombre) : 'Elegir uno'}</b></a></div>
    <div class="segmento suelto" role="group" aria-label="Testamento">${[['AT', 'Antiguo Testamento'], ['NT', 'Nuevo Testamento']].map(([id, n]) => `<button data-a="testamento" data-t="${id}" aria-pressed="${testamento === id}">${n}</button>`).join('')}</div>
    ${grupos.map((g) => `<h2 class="grupo">${g}</h2><div class="libros">${lista.filter((l) => l.grupo === g).map((l) => { const n = Object.keys(E.leidos).filter((k) => k.startsWith(l.id + '.')).length; return `<a href="#/libro/${l.id}"><b>${l.nombre}</b><small>${n ? `${n} de ${l.caps}` : l.caps}</small></a>`; }).join('')}</div>`).join('')}</div>`;
}
const formBuscar = (q) => `<form class="buscador" data-f="buscar" role="search">${I('buscar')}<input name="q" type="search" value="${h(q)}" placeholder="Juan 3:16, esperanza, no temas…" aria-label="Buscar en la Biblia" enterkeyhint="search" autocomplete="off"></form>`;
const cabeza = (t, atras) => `<header class="titulo sub"><a class="redondo" href="#/${atras}" aria-label="Atrás">${I('atras')}</a><h1>${h(t)}</h1></header>`;
function verLibro(id) {
  const l = libro(id); if (!l) return ir('biblia', true), '';
  testamento = B.base.libros.indexOf(l) < 39 ? 'AT' : 'NT';
  return `<div class="cuerpo">${cabeza(l.nombre, 'biblia')}<p class="intro">${h(l.intro)}</p><div class="origen-libro">${pregunta('¿Quién lo escribió?', l.quien)}${pregunta('¿Por qué se escribió?', l.porque)}</div><div class="capitulos">${Array.from({ length: l.caps }, (_, i) => `<a href="#/leer/${id}/${i + 1}" class="${E.leidos[`${id}.${i + 1}`] ? 'leido' : ''}">${i + 1}</a>`).join('')}</div></div>`;
}
async function verCapitulo(id, cap, ver) {
  const l = libro(id); cap = +cap; if (!l || !(cap >= 1 && cap <= l.caps)) return ir('biblia', true), '';
  const v = E.version, vs = v === 'ambas' ? ['vbl', 'rv'] : [v];
  await Promise.all([...vs, 'titulos'].map(cargar));
  E.ultima = `${id}.${cap}`; guardar();
  const n = Math.max(...vs.map((x) => B[x][id][cap - 1].length)), i = B.base.libros.indexOf(l);
  const ant = cap > 1 ? [id, cap - 1] : i ? [B.base.libros[i - 1].id, B.base.libros[i - 1].caps] : null, sig = cap < l.caps ? [id, cap + 1] : i < 65 ? [B.base.libros[i + 1].id, 1] : null;
  const tit = id === 'PSA' && v !== 'vbl' ? B.titulos[cap] : '';
  return `<div class="lector"><header><a class="redondo" href="#/libro/${id}" aria-label="Capítulos de ${h(l.nombre)}">${I('atras')}</a><h1>${h(l.nombre)} ${cap}</h1>${hayVoz ? `<button class="redondo" data-a="oir-cap" data-l="${id}" data-c="${cap}" aria-label="Escuchar el capítulo">${I('oir')}</button>` : ''}<button class="redondo" data-a="letra" aria-label="Tamaño de letra">${I('letra')}</button></header>
    <div class="segmento suelto tres" role="group" aria-label="Traducción">${[['vbl', 'Español latino'], ['rv', 'Reina-Valera'], ['ambas', 'Las dos']].map(([k, t]) => `<button data-a="version" data-v="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>
    ${cap === 1 ? `<p class="intro">${h(l.intro)}</p>` : ''}${tit ? `<p class="titulo-salmo">${h(tit)}</p>` : ''}
    <div class="texto ${v === 'ambas' ? 'ambas' : ''}">${Array.from({ length: n }, (_, k) => {
      const ref = `${id}.${cap}.${k + 1}`, t = vs.map((x) => B[x][id][cap - 1][k]);
      if (!t.some(Boolean)) return '';
      return `<p id="v${k + 1}" class="v ${E.marcas[ref] ? 'm-' + E.marcas[ref] : ''} ${+ver === k + 1 ? 'foco' : ''}" data-a="versiculo" data-r="${ref}" role="button" tabindex="0"><sup>${k + 1}</sup>${t.map((x, j) => (x ? `<span class="${j ? 'segunda' : ''}">${h(x)}</span>` : '')).join('')}${E.notas[ref] ? I('nota', 'chico') : ''}${E.favoritos.includes(ref) ? I('corazon', 'chico lleno') : ''}</p>`;
    }).join('')}</div>
    <button class="boton ancho ${E.leidos[`${id}.${cap}`] ? 'suave' : ''}" data-a="leido" data-r="${id}.${cap}">${E.leidos[`${id}.${cap}`] ? I('ok') + 'Capítulo leído' : 'Marcar como leído'}</button>
    <nav class="saltos" aria-label="Capítulos">${ant ? `<a href="#/leer/${ant.join('/')}">${I('atras')}${h(libro(ant[0]).nombre)} ${ant[1]}</a>` : '<span></span>'}${sig ? `<a href="#/leer/${sig.join('/')}">${h(libro(sig[0]).nombre)} ${sig[1]}${I('sig')}</a>` : ''}</nav></div>`;
}
const COLORES = { sol: 'Amarillo', coral: 'Coral', mar: 'Celeste', oliva: 'Verde' };
async function hojaVersiculo(ref) {
  await cargar('notas').catch(() => {});
  const fav = E.favoritos.includes(ref), v = versionUna(), t = texto(v, ref) || texto(otra(v), ref), alt = E.version !== 'ambas' && B[otra(v)] ? texto(otra(v), ref) : '', notas = B.notas?.[ref];
  const lb = libro(ref.split('.')[0]), expl = B.base.citas.find((c) => { const [l, cv] = c.ref.split(' '), [cp, vv] = cv.split(':'), [a, z = a] = vv.split('-'), [l2, c2, n2] = ref.split('.'); return l === l2 && cp === c2 && +n2 >= +a && +n2 <= +z; });
  abrir(`<h2>${h(nombreRef(ref))}</h2><p class="cita-hoja">${h(t)}</p>${expl ? `<p class="simple"><small>En simple</small>${h(expl.simple)}</p>${pregunta('¿Qué quiere decir?', expl.reflexion)}` : ''}${pregunta(`¿De dónde sale ${h(lb.nombre)}?`, `${lb.intro} ${lb.quien} ${lb.porque}`)}
    ${alt ? `<details><summary>${VERSIONES[otra(v)]}</summary><p>${h(alt)}</p></details>` : ''}${notas ? `<details><summary>Nota de los traductores</summary>${notas.map((x) => `<p>${h(x)}</p>`).join('')}</details>` : ''}
    <div class="colores" role="group" aria-label="Resaltar">${Object.entries(COLORES).map(([k, n]) => `<button class="c-${k}" data-a="marcar" data-r="${ref}" data-c="${k}" aria-label="${n}" aria-pressed="${E.marcas[ref] === k}"></button>`).join('')}<button data-a="marcar" data-r="${ref}" data-c="" aria-label="Quitar color">${I('cerrar')}</button></div>
    <div class="botonera"><button data-a="fav" data-r="${ref}" aria-pressed="${fav}">${I('corazon', fav ? 'lleno' : '')}${fav ? 'Guardado' : 'Guardar'}</button><button data-a="nota" data-r="${ref}">${I('nota')}Nota</button><button data-a="copiar" data-r="${ref}">${I('copiar')}Copiar</button><button data-a="imagen" data-r="${ref}">${I('imagen')}Imagen</button></div>${formPreguntar(nombreRef(ref), t)}`);
}
async function verBuscar(q) {
  q = decodeURIComponent(q || ''); const v = versionUna(), r = leerReferencia(q);
  await cargar(v); const { total, lista } = buscar(q, v);
  return `<div class="cuerpo">${cabeza('Buscar', 'biblia')}${formBuscar(q)}
    ${r ? `<a class="tarjeta fila" href="#/leer/${r.l}/${r.c}${r.v ? '/' + r.v : ''}">${I('biblia', 'grande')}<span><b>${h(libro(r.l).nombre)} ${r.c}${r.v ? ':' + r.v : ''}</b><small>Ir al pasaje</small></span>${I('sig', 'tenue')}</a>` : ''}
    <p class="cuenta">${total ? `${total.toLocaleString('es-AR')} ${total === 1 ? 'versículo' : 'versículos'} en ${VERSIONES[v]}${total > lista.length ? `. Se muestran los primeros ${lista.length}` : ''}` : r ? '' : q.length < 3 ? 'Escribí al menos tres letras.' : `No aparece «${h(q)}» en ${VERSIONES[v]}. Probá con otra palabra o cambiá de traducción en Ajustes.`}</p>
    <ul class="lista">${lista.map((x) => itemRef(x)).join('')}</ul></div>`;
}
const itemRef = (ref, extra = '') => `<li><a href="#/leer/${ref.replaceAll('.', '/')}"><b>${h(nombreRef(ref))}</b><span>${h(texto(versionUna(), ref) || texto(otra(versionUna()), ref))}</span>${extra}</a></li>`;
function verPlan() {
  if (!E.plan) return `<div class="cuerpo">${cabeza('Plan de lectura', 'biblia')}<p class="intro">Elegí un recorrido. Avanzá a tu ritmo: si un día no leés, el plan te espera.</p>${PLANES.map((p) => `<button class="tarjeta fila" data-a="plan" data-id="${p.id}"><span><b>${p.nombre}</b><small>${p.dias} días. ${p.nota}</small></span>${I('sig', 'tenue')}</button>`).join('')}</div>`;
  const p = PLANES.find((x) => x.id === E.plan.id), dias = diasDelPlan(p), hechos = E.plan.hechos, k = dias.findIndex((_, i) => !hechos.includes(i));
  const pct = Math.round(hechos.length / dias.length * 100), desde = Math.max(0, (k < 0 ? dias.length : k) - 2);
  return `<div class="cuerpo">${cabeza(p.nombre, 'biblia')}<div class="avance" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Avance del plan"><i style="width:${pct}%"></i></div><p class="cuenta">${hechos.length} de ${dias.length} días</p>
    ${dias.slice(desde, desde + 14).map((d, j) => { const i = desde + j, ok = hechos.includes(i); return `<div class="tarjeta dia ${i === k ? 'actual' : ''}"><button data-a="plan-dia" data-i="${i}" aria-pressed="${ok}" aria-label="Marcar día ${i + 1}">${I('ok')}</button><div><b>Día ${i + 1}</b><p>${d.map((r) => `<a href="#/leer/${r.replace('.', '/')}">${h(nombreRef(r))}</a>`).join('')}</p></div></div>`; }).join('')}
    <button class="enlace peligro" data-a="plan-salir">Cambiar de plan</button></div>`;
}

// ───────── Orar
function verOrar() {
  const act = E.oraciones.filter((o) => !o.ok), ok = E.oraciones.filter((o) => o.ok), hoy = ahoraEn(), c = citaDe(hoy.clave, E.modo === 1 ? 'am' : hoy.momento);
  const fila = (o) => `<li class="pedido"><button data-a="pedido-ok" data-id="${o.id}" aria-pressed="${o.ok}" aria-label="Marcar como respondida">${I('ok')}</button><span>${h(o.t)}<small>${h(new Date(o.f).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' }))}</small></span><button data-a="pedido-borrar" data-id="${o.id}" aria-label="Borrar">${I('borrar')}</button></li>`;
  return `<div class="cuerpo"><header class="titulo"><h1>Orar</h1><a class="redondo" href="#/ajustes" aria-label="Ajustes">${I('ajustes')}</a></header>
    <a class="oracion-hoy" href="#/momento/${hoy.clave}/${E.modo === 1 ? 'am' : hoy.momento}/3" style="background-image:linear-gradient(${escena(c.escena).color}b3,${escena(c.escena).color}80),url(/arte/${c.escena}-m.jpg)"><small>Oración de ${E.modo === 1 ? 'hoy' : hoy.momento === 'am' ? 'la mañana' : 'la tarde'}</small><p>${h(c.oracion)}</p></a>
    <h2 class="grupo">Mis pedidos</h2>
    <form class="agregar" data-f="pedido"><input name="t" maxlength="400" placeholder="Por qué o por quién querés orar" aria-label="Nuevo pedido" autocomplete="off" required><button class="redondo lleno" aria-label="Agregar">${I('mas')}</button></form>
    ${act.length ? `<ul class="pedidos">${act.map(fila).join('')}</ul>` : '<p class="vacio">Anotá acá tus pedidos. Solo se guardan en este teléfono.</p>'}
    ${ok.length ? `<h2 class="grupo">Respondidas</h2><ul class="pedidos respondidas">${ok.map(fila).join('')}</ul>` : ''}
    <h2 class="grupo">Citas y oraciones por tema</h2><div class="temas">${Object.entries(B.base.temas).map(([id, n]) => { const s = B.base.escenas[Object.keys(B.base.temas).indexOf(id)]; return `<a href="#/tema/${id}" style="background-image:linear-gradient(${s.color}66,${s.color}b3),url(/arte/${s.id}-m.jpg)">${n}</a>`; }).join('')}</div></div>`;
}
function verTema(t) {
  if (!B.base.temas[t]) return ir('orar', true), '';
  const v = versionUna();
  return `<div class="cuerpo">${cabeza(B.base.temas[t], 'orar')}${B.base.citas.map((c, i) => ({ c, i })).filter((x) => x.c.tema === t).map(({ c, i }) => `<article class="tarjeta cita"><p class="biblico">${h(c[v])}</p><b>${h(c.cita)}</b><p class="en-simple">${h(c.simple)}</p><details><summary>Qué quiere decir</summary><p>${h(c.reflexion)}</p><p class="oracion">${h(c.oracion)}</p></details><div class="acciones"><button data-a="fav-cita" data-i="${i}" aria-pressed="${E.favoritos.includes('c.' + i)}" aria-label="Guardar">${I('corazon', E.favoritos.includes('c.' + i) ? 'lleno' : '')}</button><button data-a="imagen-cita" data-i="${i}" aria-label="Compartir como imagen">${I('compartir')}</button></div></article>`).join('')}</div>`;
}

// ───────── Guardado
let filtro = 'favoritos';
async function verGuardado() {
  const orden = (a) => a.sort((x, y) => { const [a1, a2, a3] = x.split('.'), [b1, b2, b3] = y.split('.'); return B.base.libros.findIndex((l) => l.id === a1) - B.base.libros.findIndex((l) => l.id === b1) || a2 - b2 || a3 - b3; });
  const marcas = orden(Object.keys(E.marcas)), notas = orden(Object.keys(E.notas)), sueltos = E.favoritos.filter((r) => !r.startsWith('c.'));
  if (sueltos.length + marcas.length + notas.length) await cargar(versionUna());
  const v = versionUna(), listas = {
    favoritos: E.favoritos.toReversed().map((r) => { if (!r.startsWith('c.')) return itemRef(r); const c = B.base.citas[+r.slice(2)]; return c ? `<li><a href="#/leer/${refPunto(c).replaceAll('.', '/')}"><b>${h(c.cita)}</b><span>${h(c[v])}</span></a></li>` : ''; }),
    resaltados: marcas.map((r) => itemRef(r).replace('<li>', `<li class="m-${E.marcas[r]}">`)),
    notas: notas.map((r) => itemRef(r, `<em>${h(E.notas[r])}</em>`)),
  };
  const vacio = { favoritos: 'Tocá el corazón en una cita o en un versículo y lo vas a encontrar acá.', resaltados: 'En la Biblia, tocá un versículo y elegí un color para resaltarlo.', notas: 'En la Biblia, tocá un versículo y escribí lo que te hizo pensar.' };
  return `<div class="cuerpo"><header class="titulo"><h1>Guardado</h1><a class="redondo" href="#/ajustes" aria-label="Ajustes">${I('ajustes')}</a></header>
    <div class="segmento suelto tres" role="group" aria-label="Qué ver">${Object.keys(listas).map((k) => `<button data-a="filtro" data-k="${k}" aria-pressed="${k === filtro}">${mayus(k)}</button>`).join('')}</div>
    ${listas[filtro].length ? `<ul class="lista">${listas[filtro].join('')}</ul>` : `<p class="vacio">${vacio[filtro]}</p>`}</div>`;
}

// ───────── Fondo de pantalla
const params = () => `?modo=${E.modo}&v=${versionUna()}&tz=${Intl.DateTimeFormat().resolvedOptions().timeZone}`;
const URLS = { fondo: () => location.origin + '/fondo.jpg' + params(), explicacion: () => location.origin + '/explicacion.txt' + params(), ahora: () => `${location.origin}/#/ahora/${E.modo}/${versionUna()}` };
function verFondo() {
  const hoy = ahoraEn(), v = versionUna(), ms = E.modo === 1 ? ['am'] : ['am', 'pm'], android = /Android/i.test(navigator.userAgent);
  const tel = (m) => { const c = citaDe(hoy.clave, m), f = archivoFondo(c.i, v); return `<figure><div class="telefono"><img src="${f}" alt="Fondo con ${h(c.cita)}" width="1290" height="2796"><span class="reloj" aria-hidden="true"><small>${h(new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }))}</small>${m === 'am' ? '7:00' : '14:00'}</span></div><figcaption>${E.modo === 1 ? 'Hoy' : m === 'am' ? 'Mañana' : 'Tarde'}</figcaption><button class="pastilla" data-a="bajar" data-f="${f}">${I('bajar')}Guardar</button></figure>`; };
  return `<div class="cuerpo"><header class="titulo"><h1>Fondo de pantalla</h1><a class="redondo" href="#/ajustes" aria-label="Ajustes">${I('ajustes')}</a></header>
    <div class="segmento suelto" role="group" aria-label="Cuántas citas por día">${[[1, 'Una por día'], [2, 'Mañana y tarde']].map(([n, t]) => `<button data-a="modo" data-n="${n}" aria-pressed="${E.modo === n}">${t}</button>`).join('')}</div>
    <div class="telefonos">${ms.map(tel).join('')}</div>
    <h2 class="seccion">Que se cambie solo</h2>
    ${android ? `<p class="intro">En Android podés hacerlo con una app de automatización, como MacroDroid: creá una regla por horario que descargue esta dirección y la ponga como fondo de la pantalla de bloqueo. O guardá la imagen y ponela a mano.</p>${copiarDireccion('fondo')}` : `<p class="intro">Se configura una sola vez, en unos diez minutos, con <b>Atajos</b>, una app de Apple que ya viene en el iPhone.</p>
    <h3>1. Creá el atajo</h3>${copiarDireccion('fondo', 'Dirección del fondo')}<ol class="guia"><li>Abrí <b>Atajos</b> y tocá <b>+</b> arriba a la derecha.</li><li>Buscá la acción <b>Obtener contenido de URL</b> y agregala. Pegá la dirección que copiaste.</li><li>Buscá <b>fondo de pantalla</b> y agregá la acción que <b>define o cambia la foto</b> del fondo. Tiene que usar el resultado del paso anterior.</li><li>En las opciones de esa acción (la flechita), dejá elegida solo la <b>pantalla de bloqueo</b> y apagá <b>Mostrar vista previa</b> y <b>Recortar al sujeto</b>, si aparecen.</li></ol><h3>2. Sumale la explicación, sin desbloquear</h3><p class="intro">Te llega como notificación a la pantalla bloqueada. Mantenela apretada para leerla completa.</p>${copiarDireccion('explicacion', 'Dirección de la explicación')}<ol class="guia"><li>En el mismo atajo, abajo de todo, agregá otra vez <b>Obtener contenido de URL</b> y pegá esta segunda dirección.</li><li>Agregá <b>Mostrar notificación</b>. Borrá el texto de ejemplo y elegí la variable <b>Contenido de la URL</b>, la del paso anterior.</li><li>Ponele de nombre <b>Luz Diaria</b> y tocá <b>▶</b> para probarlo. La primera vez, aceptá los permisos.</li></ol>
    <h3>3. Ponele horario</h3><ol class="guia"><li>En Atajos, andá a <b>Automatización</b> y tocá <b>+</b>.</li><li>Elegí <b>Hora del día</b>, <b>7:00</b>, <b>Diariamente</b>.</li><li>Marcá <b>Ejecutar inmediatamente</b>, para que no te pregunte cada vez.</li><li>Elegí el atajo <b>Luz Diaria</b>.</li>${E.modo === 2 ? `<li>Repetí estos pasos con las <b>${HORA_TARDE}:05</b> para la cita de la tarde.</li>` : ''}</ol>
    <h3>4. Un botón para entender la cita</h3><p class="intro">El iPhone no deja tocar el fondo en sí, pero un botón puede abrir la explicación con todas las preguntas. Te pide Face ID y la abre directo.</p>${copiarDireccion('ahora', 'Dirección del botón')}<ol class="guia"><li>En Atajos, creá otro atajo con la acción <b>Abrir URL</b>, pegá esta dirección y ponele de nombre <b>Explicame</b>.</li><li>Elegí cómo abrirlo:<br><b>Dos toques atrás del teléfono:</b> Ajustes, Accesibilidad, Tocar, Tocar atrás.<br><b>Botón de acción</b>, si tu iPhone lo tiene: Ajustes, Botón de acción, Atajo.<br><b>En la pantalla bloqueada</b>, con iOS 18 o posterior: mantenela apretada, tocá Personalizar y cambiá la linterna o la cámara por el atajo.</li></ol><a class="boton suave ancho" href="#/ahora">Ver cómo queda</a>
    <details class="ayuda"><summary>Si algo no funciona</summary><p><b>No cambia el fondo:</b> mantené apretada la pantalla de bloqueo, tocá + y creá una de tipo <b>Fotos</b>. Dejala elegida y ejecutá el atajo de nuevo.</p><p><b>No aparece la explicación:</b> en Ajustes, Notificaciones, Atajos, activá <b>Pantalla bloqueada</b> y poné las previsualizaciones en <b>Siempre</b>. Si ya desbloqueaste el teléfono, deslizá hacia arriba en la pantalla bloqueada para volver a verla.</p><p><b>Pregunta antes de cambiar:</b> abrí la automatización y revisá que diga «Ejecutar inmediatamente».</p><p><b>Los nombres no coinciden:</b> pueden variar un poco según la versión de iOS. Hace falta iOS 16.2 o posterior.</p><p><b>Cambiaste de traducción o de una cita a dos:</b> copiá de nuevo las direcciones y reemplazalas en los atajos.</p></details>`}</div>`;
}
const copiarDireccion = (k, t = 'Dirección') => `<div class="direccion"><b>${t}</b><code>${h(URLS[k]())}</code><button class="boton" data-a="copiar-url" data-k="${k}">${I('copiar')}Copiar</button></div>`;

// ───────── Ajustes
function verAjustes() {
  const op = (a, valor, xs) => `<div class="segmento suelto ${xs.length > 2 ? 'tres' : ''}" role="group">${xs.map(([k, t]) => `<button data-a="ajuste" data-k="${a}" data-v="${k}" aria-pressed="${String(valor) === String(k)}">${t}</button>`).join('')}</div>`;
  return `<div class="cuerpo">${cabeza('Ajustes', 'hoy')}
    <h2 class="grupo">Citas por día</h2>${op('modo', E.modo, [[1, 'Una'], [2, 'Mañana y tarde']])}
    <h2 class="grupo">Traducción</h2>${op('version', versionUna(), [['vbl', 'Español latino'], ['rv', 'Reina-Valera 1909']])}<p class="nota">Se usa en las citas y en el fondo de pantalla. En la Biblia podés ver las dos a la vez.</p>
    <h2 class="grupo">Tamaño de letra</h2>${op('letra', E.letra, [[.9, 'Chica'], [1, 'Normal'], [1.2, 'Grande'], [1.4, 'Enorme']]).replace('tres', 'cuatro')}
    <h2 class="grupo">Aspecto</h2>${op('aspecto', E.aspecto, [['auto', 'Automático'], ['claro', 'Claro'], ['oscuro', 'Oscuro']])}
    <h2 class="grupo">Copia de seguridad</h2><p class="nota">Tus notas, pedidos y favoritos están solo en este dispositivo. Guardá una copia si vas a cambiar de teléfono.</p>
    <div class="doble"><button class="boton suave" data-a="exportar">Guardar copia</button><label class="boton suave">Restaurar<input type="file" accept="application/json,.json" data-c="importar" hidden></label></div>
    <h2 class="grupo">Sobre los textos</h2><p class="nota"><b>Reina-Valera 1909</b>: dominio público, con ortografía actualizada (fué → fue).</p><p class="nota"><b>Versión Biblia Libre</b> © 2018-2020 Jonathan Gallagher y Shelly Barrios de Avila, licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Se corrigieron algunas erratas y se quitaron los títulos.</p><p class="nota">Las explicaciones y oraciones se escribieron con ayuda de inteligencia artificial. Son una guía para empezar: comparalas con tu comunidad o con alguien que conozca la Biblia.</p></div>`;
}

// ───────── Hoja inferior
function abrir(html) { hoja.innerHTML = `<button class="redondo cerrar" data-a="cerrar" aria-label="Cerrar">${I('cerrar')}</button>${html}`; if (!hoja.open) hoja.showModal(); }
const cerrar = () => hoja.open && hoja.close();
hoja.addEventListener('click', (e) => { if (e.target === hoja) cerrar(); });

// ───────── Navegación
const RUTAS = { hoy: verHoy, ahora: verAhora, momento: verMomento, biblia: verBiblia, libro: verLibro, leer: verCapitulo, buscar: verBuscar, plan: verPlan, orar: verOrar, tema: verTema, guardado: verGuardado, fondo: verFondo, ajustes: verAjustes };
const TAB = { hoy: 'hoy', ahora: 'hoy', biblia: 'biblia', libro: 'biblia', leer: 'biblia', buscar: 'biblia', plan: 'biblia', orar: 'orar', tema: 'orar', guardado: 'guardado', fondo: 'fondo' };
const posicion = {}; let turno = 0;
async function pintar(mantener) {
  const yo = ++turno, [r, ...a] = location.hash.replace(/^#\//, '').split('/'), ruta = RUTAS[r] ? r : 'hoy';
  if (!mantener) { callar(); oyendo = false; cerrar(); $('#aviso').classList.remove('ver'); }
  const espera = setTimeout(() => { if (yo === turno) vista.innerHTML = '<p class="vacio espera">Abriendo…</p>'; }, 250);
  let html; try { html = await RUTAS[ruta](...a); } catch (e) { console.error(e); html = `<div class="cuerpo"><p class="vacio">No se pudo cargar el texto. Revisá tu conexión: solo hace falta la primera vez.</p><button class="boton" data-a="reintentar">Reintentar</button></div>`; }
  clearTimeout(espera); if (yo !== turno || !html) return;
  const y = mantener === true ? scrollY : 0;
  vista.innerHTML = html; document.body.dataset.ruta = ruta;
  tabs.innerHTML = [['hoy', 'Hoy'], ['biblia', 'Biblia'], ['orar', 'Orar'], ['guardado', 'Guardado'], ['fondo', 'Fondo']].map(([k, n]) => `<a href="#/${k}" ${TAB[ruta] === k ? 'aria-current="page"' : ''}>${I(k)}${n}</a>`).join('');
  document.title = `${$('h1', vista)?.textContent || 'Hoy'} · Luz Diaria`;
  const foco = !mantener && $('.v.foco', vista);
  if (foco) foco.scrollIntoView({ block: 'center' }); else scrollTo(0, mantener ? y : posicion[location.hash] && volviendo ? posicion[location.hash] : 0);
  volviendo = false;
}
let volviendo = false;
addEventListener('popstate', () => { volviendo = true; });
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) setTimeout(() => { volviendo = false; }); posicion[location.hash] = scrollY; }, true);
addEventListener('hashchange', () => pintar());

// ───────── Acciones
const alternar = (l, x) => { const i = l.indexOf(x); if (i < 0) l.push(x); else l.splice(i, 1); return i < 0; };
async function copiarTexto(t, msg) { try { await navigator.clipboard.writeText(t); avisar(msg); } catch { abrir(`<h2>Copiá este texto</h2><textarea readonly rows="4">${h(t)}</textarea>`); $('textarea', hoja).select(); } }
/** Un versículo suelto puede traer una comilla que se abre o se cierra en otro. */
const sinComillas = (t) => ((t.match(/“/g) || []).length === (t.match(/”/g) || []).length ? t : t.replace(/[“”]/g, ''));
function hojaImagen(datos) {
  let esc = datos.escena; const pinta = () => {
    abrir(`<h2>Compartir como imagen</h2><div class="previa" style="background-image:linear-gradient(${escena(esc).color}a6,${escena(esc).color}8c),url(/arte/${esc}-m.jpg)"><p>${h(datos.texto)}</p><small>${h(datos.cita)}</small></div><div class="escenas" role="group" aria-label="Paisaje">${B.base.escenas.map((s) => `<button data-e="${s.id}" aria-label="${h(s.nombre)}" aria-pressed="${s.id === esc}" style="background-image:url(/arte/${s.id}-m.jpg)"></button>`).join('')}</div><button class="boton ancho" id="crear">${I('imagen')}Crear imagen</button>`);
    hoja.querySelectorAll('[data-e]').forEach((b) => b.addEventListener('click', () => { const x = $('.escenas', hoja).scrollLeft; esc = b.dataset.e; pinta(); $('.escenas', hoja).scrollLeft = x; }));
    $('#crear', hoja).addEventListener('click', async (ev) => {
      const b = ev.currentTarget;
      if (b.archivo) { if ((await compartirArchivo(b.archivo)) !== 'cancelado') cerrar(); return; }
      b.disabled = true; b.textContent = 'Creando…';
      try { b.archivo = await crearImagen({ ...datos, escena: esc, color: escena(esc).color }); b.innerHTML = `${I('compartir')}Compartir o guardar`; } catch { b.textContent = 'Reintentar'; avisar('No se pudo crear la imagen'); } b.disabled = false;
    });
  }; pinta();
}
function oir(b, partes, alPaso) {
  const fin = () => { oyendo = false; if (b.isConnected) { b.innerHTML = b.dataset.html; b.setAttribute('aria-pressed', 'false'); } document.querySelectorAll('.sonando').forEach((x) => x.classList.remove('sonando')); };
  if (oyendo) { callar(); return fin(); }
  oyendo = true; b.dataset.html = b.innerHTML; b.innerHTML = I('parar') + ($('span', b) ? '<span>Detener</span>' : ''); b.setAttribute('aria-pressed', 'true'); leer(partes, alPaso, fin);
}
const A = {
  momento: (d) => { elegido.momento = d.m; pintar(true); }, dia: (d) => { elegido.clave = d.d; pintar(true); },
  paso: (d) => ir(d.r),
  animo: (d) => { E.animo[d.k] = d.id; guardar(); pintar(true); },
  avanzar: (d) => { const p = +d.p; marcarPaso(d.k, d.m, PASOS[p]); if (p < 3) return ir(`momento/${d.k}/${d.m}/${p + 1}`); const r = racha(ahoraEn().clave); elegido = { clave: d.k, momento: d.m }; ir('hoy'); avisarAlLlegar(completo(d.k, d.m) ? `Momento completo. Llevás ${r} ${r === 1 ? 'día' : 'días seguidos'}.` : 'Oración hecha. Te quedan pasos por leer.'); },
  'fav-cita': (d) => { avisar(alternar(E.favoritos, 'c.' + d.i) ? 'Guardado en favoritos' : 'Quitado de favoritos'); guardar(); pintar(true); },
  'imagen-cita': (d) => { const c = B.base.citas[d.i]; hojaImagen({ texto: c[versionUna()], cita: c.cita, escena: c.escena }); },
  'oir-cita': (d, b) => { const c = B.base.citas[d.i]; oir(b, d.p === 'versiculo' ? [c[versionUna()], c.cita.replace(':', ', ')] : [d.p === 'devocion' ? c.reflexion : c.oracion]); },
  'oracion-nueva': () => { abrir(`<h2>Nuevo pedido</h2><form data-f="pedido"><textarea name="t" rows="4" maxlength="400" placeholder="Por qué o por quién querés orar" aria-label="Nuevo pedido" required></textarea><button class="boton ancho">Agregar</button></form>`); $('textarea', hoja).focus(); },
  letra: () => { const t = [.9, 1, 1.2, 1.4], i = t.indexOf(E.letra); E.letra = t[(i + 1) % 4]; guardar(); aplicarAspecto(); avisar(`Letra ${['chica', 'normal', 'grande', 'enorme'][(i + 1) % 4]}`); },
  testamento: (d) => { testamento = d.t; pintar(true); }, version: (d) => { callar(); oyendo = false; E.version = d.v; guardar(); pintar(true); },
  versiculo: (d) => hojaVersiculo(d.r),
  marcar: (d) => { if (d.c && E.marcas[d.r] !== d.c) E.marcas[d.r] = d.c; else delete E.marcas[d.r]; guardar(); cerrar(); pintar(true); },
  fav: (d) => { avisar(alternar(E.favoritos, d.r) ? 'Guardado en favoritos' : 'Quitado de favoritos'); guardar(); cerrar(); pintar(true); },
  nota: (d) => { abrir(`<h2>Nota en ${h(nombreRef(d.r))}</h2><form data-f="nota" data-r="${d.r}"><textarea name="t" rows="6" maxlength="4000" placeholder="¿Qué te hizo pensar?" aria-label="Nota">${h(E.notas[d.r])}</textarea><button class="boton ancho">Guardar nota</button></form>`); $('textarea', hoja).focus(); },
  copiar: (d) => { const v = versionUna(), t = texto(v, d.r); copiarTexto(`${t || texto(otra(v), d.r)}\n${nombreRef(d.r)} (${VERSIONES[t ? v : otra(v)]})`, 'Versículo copiado'); cerrar(); },
  imagen: (d) => { const n = +d.r.split('.')[2]; hojaImagen({ texto: sinComillas(texto(versionUna(), d.r) || texto(otra(versionUna()), d.r)), cita: nombreRef(d.r), escena: B.base.escenas[n % 12].id }); },
  'oir-cap': (d, b) => { const v = versionUna(), refs = B[v][d.l][d.c - 1].map((t, i) => [t, i + 1]).filter((x) => x[0]); oir(b, refs.map((x) => x[0]), (i) => { document.querySelectorAll('.sonando').forEach((x) => x.classList.remove('sonando')); const p = $(`#v${refs[i][1]}`); p?.classList.add('sonando'); p?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }); },
  leido: (d) => { if (E.leidos[d.r]) delete E.leidos[d.r]; else E.leidos[d.r] = 1; revisarPlan(); guardar(); pintar(true); },
  plan: (d) => { E.plan = { id: d.id, hechos: [] }; revisarPlan(); guardar(); pintar(); },
  'plan-dia': (d) => { alternar(E.plan.hechos, +d.i); guardar(); pintar(true); },
  'plan-salir': () => abrir('<h2>¿Cambiar de plan?</h2><p>Se borra el avance de este plan. Los capítulos leídos se conservan.</p><button class="boton ancho" data-a="plan-borrar">Cambiar de plan</button>'),
  'plan-borrar': () => { E.plan = null; guardar(); cerrar(); pintar(); },
  'pedido-ok': (d) => { const o = E.oraciones.find((x) => x.id === d.id); o.ok = !o.ok; guardar(); pintar(true); },
  'pedido-borrar': (d) => { const i = E.oraciones.findIndex((x) => x.id === d.id); if (i >= 0) E.oraciones.splice(i, 1); guardar(); pintar(true); avisar('Pedido borrado'); },
  filtro: (d) => { filtro = d.k; pintar(true); }, modo: (d) => { E.modo = +d.n; guardar(); pintar(true); },
  bajar: async (d, b) => { b.disabled = true; try { const r = await fetch(d.f); if (!r.ok) throw 0; await compartirArchivo(new File([await r.blob()], 'luz-diaria.jpg', { type: 'image/jpeg' })); } catch { avisar('No se pudo descargar la imagen'); } b.disabled = false; },
  'copiar-url': (d) => copiarTexto(URLS[d.k](), 'Dirección copiada. Ahora abrí Atajos.'),
  ajuste: (d) => { E[d.k] = ['modo', 'letra'].includes(d.k) ? +d.v : d.v; guardar(); aplicarAspecto(); pintar(true); },
  exportar: () => compartirArchivo(new File([copia()], `luz-diaria-${ahoraEn().clave}.json`, { type: 'application/json' })),
  cerrar, reintentar: () => pintar(),
};
/** Si ya se leyeron todos los capítulos de un día del plan, se marca solo. */
function revisarPlan() { if (!E.plan) return; diasDelPlan(PLANES.find((p) => p.id === E.plan.id)).forEach((d, i) => { if (!E.plan.hechos.includes(i) && d.every((r) => E.leidos[r])) E.plan.hechos.push(i); }); }

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b.dataset, b); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.v')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('submit', (e) => {
  const f = e.target, t = new FormData(f); e.preventDefault();
  if (f.dataset.f === 'buscar') { const q = t.get('q').trim(); if (!q) return; const r = leerReferencia(q); if (r?.exacta) ir(`leer/${r.l}/${r.c}${r.v ? '/' + r.v : ''}`); else ir('buscar/' + encodeURIComponent(q)); }
  if (f.dataset.f === 'pedido') { const x = t.get('t').trim(); if (!x) return; E.oraciones.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: x, f: new Date().toISOString(), ok: false }); guardar(); cerrar(); avisar('Pedido agregado'); pintar(true); }
  if (f.dataset.f === 'preguntar') {
    const q = `Explicame en español rioplatense, simple y bajado a tierra, sobre ${f.dataset.cita}: «${f.dataset.texto}». Mi pregunta: ${t.get('t').trim()}`;
    open(`https://claude.ai/new?q=${encodeURIComponent(q)}`, '_blank', 'noopener'); navigator.clipboard?.writeText(q).then(() => avisar('También copiamos tu pregunta'), () => {}); f.reset();
  }
  if (f.dataset.f === 'nota') { const x = t.get('t').trim(); if (x) E.notas[f.dataset.r] = x; else delete E.notas[f.dataset.r]; guardar(); cerrar(); avisar(x ? 'Nota guardada' : 'Nota borrada'); pintar(true); }
});
document.addEventListener('change', async (e) => { if (e.target.dataset.c !== 'importar' || !e.target.files[0]) return; const ok = restaurar(await e.target.files[0].text()); aplicarAspecto(); pintar(); avisar(ok ? 'Copia restaurada' : 'Ese archivo no es una copia de Luz Diaria'); });
// Si la app quedó abierta de un día para el otro (o de la mañana a la tarde), muestra la cita nueva.
let ultimo = JSON.stringify(ahoraEn());
document.addEventListener('visibilitychange', () => { if (document.hidden) return; const a = ahoraEn(); if (JSON.stringify(a) !== ultimo) { ultimo = JSON.stringify(a); elegido = a; if (['hoy', 'orar', 'fondo'].includes(document.body.dataset.ruta)) pintar(); } });

aplicarAspecto();
try {
  await cargar('base'); await pintar();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(() => {
    // Descarga la Biblia completa en segundo plano para poder leerla sin conexión.
    if (!navigator.connection?.saveData) setTimeout(() => ['rv', 'vbl', 'titulos', 'notas'].reduce((p, n) => p.then(() => cargar(n)), Promise.resolve()).catch(() => {}), 1500);
  }).catch(() => {});
  navigator.storage?.persist?.();
} catch (e) { console.error(e); vista.innerHTML = '<p class="vacio espera">No se pudo abrir la app. Revisá tu conexión y volvé a intentarlo.</p>'; }
