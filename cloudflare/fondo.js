// Las dos direcciones fijas que usa el atajo del iPhone: la imagen y la explicación de este momento.
// Todo lo demás son archivos estáticos: Cloudflare los entrega sin pasar por acá.
import { archivoDeAhora } from '../public/js/dia.js';

export default {
  async fetch(req, env) {
    const url = new URL(req.url), texto = url.pathname === '/explicacion.txt';
    if (!texto && url.pathname !== '/fondo.jpg') return new Response('No encontrado', { status: 404 });
    const res = await env.ASSETS.fetch(new URL(archivoDeAhora(url.pathname, url.searchParams, req.cf?.timezone), url));
    if (!res.ok) return new Response('No se encontró la cita', { status: 502 });
    return new Response(res.body, {
      headers: { 'content-type': texto ? 'text/plain; charset=utf-8' : 'image/jpeg', 'cache-control': 'no-store', 'content-disposition': `inline; filename="${texto ? 'explicacion.txt' : 'fondo.jpg'}"` },
    });
  },
};
