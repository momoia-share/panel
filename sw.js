/* Lo que deja abrir el panel sin conexión y lo que enseña los avisos al móvil.
   - Guarda la propia app (no los datos ni la llave). Primero la red: si hay conexión, siempre la
     versión nueva; si no, la guardada.
   - Nunca toca lo que va a api.github.com (las peticiones de otro sitio ni se miran).
   - Los avisos los manda el Mac de Jota (scripts/vigia.mjs), cifrados para este aparato. Aquí solo
     se enseñan, y al tocarlos se abre el panel donde toca: siempre dentro del propio panel. */
const CAJA = 'panel-jota-v5';
const APP = ['./', 'index.html', 'estilo.css', 'app.js', 'secciones.js', 'ficha.js', 'modelo.js', 'tablero.js', 'agentes.js', 'lottie.js', 'vendor/motion-mini.js', 'manifest.webmanifest',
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

/* ---------- avisos ---------- */
/* Solo una parte del propio panel («hoy», «tarea-723»…): nunca otra dirección. */
const rutaSegura = r => (typeof r === 'string' && /^[a-z0-9-]{1,40}$/.test(r)) ? r : 'inicio';
const texto = (s, n) => String(s == null ? '' : s).slice(0, n);

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = {}; }
  /* iPhone exige enseñar algo con cada aviso: si no se entiende, se dice igual. */
  const titulo = texto(d.titulo, 80) || 'La Agenda de Momo';
  e.waitUntil(self.registration.showNotification(titulo, {
    body:texto(d.texto, 300) || 'Hay algo nuevo en tu panel.',
    tag:texto(d.tema, 40) || undefined,
    renotify:!!texto(d.tema, 40), /* con el mismo tema (tag), el nuevo suena aunque sustituya al anterior */
    icon:'iconos/momo-192.png',
    badge:'iconos/momo-192.png',
    lang:'es',
    data:{ ruta:rutaSegura(d.ruta) }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const ruta = rutaSegura(e.notification.data && e.notification.data.ruta);
  const url = new URL('./#' + ruta, self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type:'window', includeUncontrolled:true }).then(ls => {
    const propio = ls.find(c => c.url.indexOf(self.registration.scope) === 0);
    if (propio){ propio.postMessage({ ir:ruta }); return propio.focus(); }
    return self.clients.openWindow(url);
  }));
});
