// Las dos direcciones fijas que usa el atajo del iPhone: la imagen y la explicación de este momento.
import { archivoDeAhora } from '../../public/js/dia.js';

export default async (req, context) => {
  const url = new URL(req.url), texto = url.pathname === '/explicacion.txt';
  const res = await fetch(new URL(archivoDeAhora(url.pathname, url.searchParams, context.geo?.timezone), url));
  if (!res.ok) return new Response('No se encontró la cita', { status: 502 });
  return new Response(res.body, {
    headers: { 'content-type': texto ? 'text/plain; charset=utf-8' : 'image/jpeg', 'cache-control': 'no-store', 'content-disposition': `inline; filename="${texto ? 'explicacion.txt' : 'fondo.jpg'}"` },
  });
};

export const config = { path: ['/fondo.jpg', '/explicacion.txt'] };
