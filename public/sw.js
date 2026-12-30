// Guarda la app para usarla sin conexión. build.mjs completa la versión y la lista de archivos.
const VERSION = '__VERSION__';
const ARCHIVOS = ['__ARCHIVOS__'];
const APP = 'luz-app-' + VERSION, DATOS = 'luz-datos-' + '__DATOS__';

self.addEventListener('install', (e) => e.waitUntil(caches.open(APP).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('luz-') && k !== APP && k !== DATOS) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || /^\/(fondo\.jpg|explicacion\.txt)$/.test(u.pathname)) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(() => caches.match('/'))); return; }
  // Los textos, paisajes y fondos se guardan la primera vez que se usan.
  if (/^\/(datos\/(rv|vbl|notas|titulos)|arte|fondos)/.test(u.pathname)) {
    e.respondWith((async () => {
      const enApp = await caches.match(e.request); if (enApp) return enApp;
      const r = await fetch(e.request);
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(DATOS).then((c) => c.put(e.request, copia))); }
      return r;
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
});
