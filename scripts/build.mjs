// Arma dist/: la app, los datos y los fondos. Es un sitio estático.
import { cpSync, rmSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { armarCitas, explicacion, LIBROS, TEMAS } from './citas.mjs';
import { ESCENAS } from './escenas.mjs';
import { archivoTexto } from '../public/js/dia.js';
import { hacerFondos } from './fondos.mjs';
process.chdir(new URL('..', import.meta.url).pathname);
const sinFondos = process.argv.includes('--sin-fondos'); // para probar cambios de la app sin redibujar
if (!sinFondos) rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
const citas = armarCitas();
const rv = JSON.parse(readFileSync('public/datos/rv.json', 'utf8'));
writeFileSync('dist/datos/base.json', JSON.stringify({
  citas, temas: TEMAS, libros: LIBROS.map((l) => ({ ...l, caps: rv[l.id].length })),
  escenas: ESCENAS.map(({ id, nombre, color, momento }) => ({ id, nombre, color, momento })),
}));
mkdirSync('dist/textos', { recursive: true });
citas.forEach((c, i) => writeFileSync('dist' + archivoTexto(i), explicacion(c)));
const listar = (d) => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? listar(p) : [p.slice(4)]; });
const archivos = listar('dist').filter((f) => f !== '/sw.js' && f !== '/_headers' && !/^\/(fondos|textos)\//.test(f));
const nucleo = archivos.filter((f) => !/^\/datos\/(rv|vbl|notas|titulos)/.test(f) && !/^\/arte\/[a-z-]+(?<!-m)\.jpg$/.test(f) && f !== '/index.html');
const huella = createHash('sha1'); archivos.forEach((f) => huella.update(f).update(readFileSync('dist' + f)));
const huellaDatos = createHash('sha1'); archivos.filter((f) => /^\/(datos|arte)\//.test(f)).forEach((f) => huellaDatos.update(readFileSync('dist' + f)));
writeFileSync('dist/sw.js', readFileSync('public/sw.js', 'utf8').replace("'__VERSION__'", JSON.stringify(huella.digest('hex').slice(0, 10))).replace("'__DATOS__'", JSON.stringify(huellaDatos.digest('hex').slice(0, 10))).replace("['__ARCHIVOS__']", JSON.stringify(['/', ...nucleo])));
if (!sinFondos) console.log(await hacerFondos(citas, 'dist'), 'fondos');
console.log(`${citas.length} citas, ${nucleo.length} archivos en el núcleo sin conexión`);
