// La dirección fija que usa el atajo del iPhone. Entrega la imagen que toca en este momento.
import { fondoDeAhora } from '../../public/js/dia.js';

export default async (req, context) => {
  const url = new URL(req.url);
  const res = await fetch(new URL(fondoDeAhora(url.searchParams, context.geo?.timezone), url));
  if (!res.ok) return new Response('No se encontró el fondo', { status: 502 });
  return new Response(res.body, {
    headers: { 'content-type': 'image/jpeg', 'cache-control': 'no-store', 'content-disposition': 'inline; filename="fondo.jpg"' },
  });
};

export const config = { path: '/fondo.jpg' };
