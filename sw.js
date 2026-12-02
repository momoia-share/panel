/* Lo que deja abrir el panel sin conexión: guarda la propia app (no los datos ni la llave).
   - Primero la red: si hay conexión, siempre la versión nueva; si no, la guardada.
   - Nunca toca lo que va a api.github.com (las peticiones de otro sitio ni se miran). */
const CAJA = 'panel-jota-v2';
const APP = ['./', 'index.html', 'estilo.css', 'app.js', 'modelo.js', 'tablero.js', 'manifest.webmanifest',
  'iconos/momo.svg', 'iconos/momo-180.png', 'iconos/momo-192.png', 'iconos/momo-512.png',
  'fuentes/inter-latin-wght.woff2', 'fuentes/bricolage-grotesque-latin-opsz.woff2', 'fuentes/jetbrains-mono-latin-wght.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CAJA).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    /* no-cache: pregunta siempre a GitHub si hay versión nueva (si no, sirve la suya hasta 10 minutos) */
    fetch(r, { cache:'no-cache' }).then(resp => {
      if (resp.ok) { const copia = resp.clone(); caches.open(CAJA).then(c => c.put(r, copia)); }
      return resp;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('index.html')))
  );
});
