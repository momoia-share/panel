/* El Momo de Lottie en el panel (#768, tanda 5, parte B, 3-dic).
   El MISMO dibujo que las webs (momoia-web, deploy/comun/momo.json, con lottie_light 5.13.0), traído a
   vendor/ por scripts/rehacer-lottie.mjs (la guarda 14 compara su huella). Jota lo quiere en pocos sitios:
   - cuando no hay nada pendiente: los estados vacíos que lo merecen (momo(…, { lottie:'contenta' }));
   - en los avisos breves (las tostadas), con su gesto: hecho, falta o contenta;
   - al terminar algo (marcar hecha): la tostada de «Hecho» hace el gesto «hecho» de Lottie.
   El Momo de SVG de siempre sigue debajo: es el que se ve mientras llega Lottie, si no llega o si falla.
   El de Lottie se pinta encima, en el mismo sitio y tamaño, y solo entonces se esconde el de SVG.

   Cómo se porta (lo que pide «Suavidad en el móvil» y «Motion, muy poco» de CLAUDE.md):
   - Se trae DESPUÉS de pintar: en un rato libre unos segundos después de abrir, o en cuanto un Momo lo
     necesita. Con «Reducir movimiento», el panel quieto (MOV) o «Ahorro de datos», no se baja nada.
   - Lottie dibuja en el hilo principal en cada fotograma, así que NO se mueve sin parar: hace su gesto
     y se queda quieto; los de los estados vacíos, cada 9-16 s un gesto corto, solo si se ven.
   - Fuera de la vista, parado. Al poner el panel quieto, se quitan y vuelve el de SVG (quieto y entero).
   - Al releer el tablero la sección se pinta de nuevo: si el mismo estado vacío vuelve, el Momo de Lottie
     se muda al nuevo sin empezar otra vez (sin parpadeo ni otro saludo).
   - Claro/oscuro: los colores salen del CSS de cada Momo; al cambiar de tema se rehacen.
   window.momoLottie dice cómo va (estado, motivo y cuántos hay), para las pruebas. */

/* Los tramos del dibujo (sus marcadores; los mismos que `var T` de momo.js de la web). */
var T = { reposo:[0, 240], contenta:[240, 360], hecho:[360, 480], falta:[480, 600], risa:[600, 720], reverencia:[720, 840], estira:[840, 960], saluda:[960, 1080],
  guino:[1080, 1200], rubor:[1200, 1320], duerme:[1320, 1560], clic:[1560, 1620], sorpresa:[1620, 1740] };
var QUIETO = { hecho:420, falta:540 }; /* quieto, el gesto entero (con su ✓ o su !); los demás, el primer fotograma */
var VIDA = ['reposo', 'reposo', 'saluda', 'guino', 'contenta'];
var OJOS = ['ojoI', 'ojoD', 'arcos', 'boca', 'bocao'], LIMA = 'c3f53c', TINTA = '211f26';

var ML = window.momoLottie = { estado:'esperando', motivo:'', momos:[] };
var MOV = function(){ return false; }, LIB = null, DATOS = null, FIN = 2340, CARGA = null, PREPARADO = false, PEND = [];
var conIO = typeof IntersectionObserver === 'function';

/* Lo pesado (traer el reproductor y crear cada Momo: 40-90 ms con el procesador del móvil frenado) se hace
   en un rato libre y cuando Jota lleva un momento sin tocar ni desplazar la pantalla: así no cae encima de
   una pasada del dedo ni de la sección que se acaba de abrir. Mientras, se ve el Momo de SVG (es igual). */
var TOCADO = 0;
['scroll', 'wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'].forEach(function(ev){ addEventListener(ev, function(){ TOCADO = Date.now(); }, { passive:true, capture:true }); });
var libre = window.requestIdleCallback ? function(f, t){ requestIdleCallback(f, { timeout:t }); } : function(f){ setTimeout(f, 1); };
function cuandoQuieto(ms, f){
  (function mirar(){
    var falta = TOCADO + ms - Date.now();
    if (falta > 0) return setTimeout(mirar, falta + 30);
    libre(function(){ if (Date.now() - TOCADO < ms) return mirar(); f(); }, 1000);
  })();
}

function puede(){
  if (!conIO) return 'sin IntersectionObserver';
  if (!MOV()) return 'sin movimiento';
  var cx = navigator.connection; if (cx && cx.saveData) return 'ahorro de datos';
  return '';
}

/* ---------- colores: los del CSS de cada Momo ---------- */
function rgb(c){
  var n = (String(c).match(/-?\d*\.?\d+(e-?\d+)?/g) || []).map(Number);
  if (n.length < 3) return null;
  var k = /^color\(/.test(c) ? 1 : 255;
  return [n[0] / k, n[1] / k, n[2] / k, 1];
}
function colorVar(m, v){
  var i = document.createElement('i'); i.style.cssText = 'display:none;color:var(' + v + ')'; m.appendChild(i);
  var c = getComputedStyle(i).color; i.remove(); return rgb(c);
}
function hex(k){ return k.slice(0, 3).map(function(x){ return ('0' + Math.round(x * 255).toString(16)).slice(-2); }).join(''); }
function tenir(o, col, grupo){
  if (Array.isArray(o)){ for (var i = 0; i < o.length; i++) tenir(o[i], col, grupo); return; }
  if (!o || typeof o !== 'object') return;
  if (o.ty === 'gr' && o.nm) grupo = OJOS.indexOf(o.nm) >= 0 ? 'ojo' : o.nm === 'sombra' ? 'sombra' : grupo;
  if ((o.ty === 'fl' || o.ty === 'st') && o.c && o.c.a === 0){
    var h = hex(o.c.k);
    if (grupo === 'sombra'){ if (col.sombra) o.c.k = col.sombra; }
    else if (h === LIMA && col.c) o.c.k = col.c;
    else if (h === TINTA && col.tinta) o.c.k = col.tinta;
  }
  for (var k in o) if (k !== 'c' && o[k] && typeof o[k] === 'object') tenir(o[k], col, grupo);
}
function colores(m){
  /* El cuerpo es el segundo trazo del SVG de momo() (el primero es la sombra): su color ya calculado. */
  var cuerpo = m.querySelector(':scope > svg > .m-todo > :nth-child(2)');
  return { c:cuerpo ? rgb(getComputedStyle(cuerpo).fill) : null, tinta:colorVar(m, '--momo-tinta'), sombra:colorVar(m, '--momo-sombra') };
}

/* ---------- cada Momo ---------- */
/* Tapado por otra capa (la ficha de una tarea, el buscador): lo que hay en su centro no es él. */
function tapado(m){
  var r = m.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !e || !m.contains(e) && !e.contains(m);
}
function clave(m){ var p = m.parentElement; return (m.getAttribute('data-lottie') || '') + '|' + (p ? p.textContent.replace(/\s+/g, ' ').trim().slice(0, 120) : ''); }
var ver = conIO ? new IntersectionObserver(function(es){
  es.forEach(function(e){
    var c = e.target._lottie; if (!c) return;
    c.ve = e.isIntersecting;
    if (!c.listo) return;
    if (!c.ve){ if (c.enGesto) c.a.pause(); return; }
    if (!c.visto) primero(c);
    else if (c.enGesto) c.a.play();
  });
}) : null;
var COLA = [], EN_COLA = false;
function crearEnCola(){
  EN_COLA = false;
  var l = COLA; COLA = [];
  l.forEach(function(m){ m._lottieCola = false; if (nuevo(m) && cerca) cerca.unobserve(m); });
}
var cerca = conIO ? new IntersectionObserver(function(es){
  es.forEach(function(e){
    if (!e.isIntersecting || e.target._lottieCola) return;
    e.target._lottieCola = true; COLA.push(e.target);
  });
  if (COLA.length && !EN_COLA){ EN_COLA = true; cuandoQuieto(400, crearEnCola); }
}, { rootMargin:'300px 0px' }) : null;

/* Su primer gesto, cuando se ve de verdad: si otra capa lo tapa (una ficha abierta), espera a que se destape. */
function primero(c){
  if (!c.ve || !c.listo || c.visto) return;
  if (tapado(c.m)){ clearTimeout(c.t); c.t = setTimeout(function(){ primero(c); }, 1500); return; }
  c.visto = true; c.tocar(c.g);
}
/* Desde el 4-dic momo.json trae dentro los gorros de temporada (grupos «t-navidad»…, tanda 3 de la web).
   El panel no tiene temporadas: se quitan todos (si no, saldría con los siete puestos a la vez).
   Sin ellos, el dibujo es exactamente el de antes. */
function sinGorros(d){
  d.layers.forEach(function(l){ if (Array.isArray(l.shapes)) l.shapes = l.shapes.filter(function(x){ return !/^t-/.test((x && x.nm) || ''); }); });
}
function crear(m, o){
  var datos = typeof structuredClone === 'function' ? structuredClone(DATOS) : JSON.parse(JSON.stringify(DATOS));
  tenir(datos, colores(m));
  sinGorros(datos);
  var caja = document.createElement('div'); caja.className = 'momo-lottie'; caja.setAttribute('aria-hidden', 'true');
  m.appendChild(caja);
  var a;
  try { a = LIB.loadAnimation({ container:caja, renderer:'svg', loop:false, autoplay:false, animationData:datos, rendererSettings:{ progressiveLoad:false } }); }
  catch (x){ caja.remove(); ML.motivo = 'no se pudo dibujar: ' + (x && x.message); return null; }
  var g = T[m.getAttribute('data-lottie')] ? m.getAttribute('data-lottie') : 'reposo'; /* uno que no es del dibujo («duda»): neutro */
  var c = { a:a, m:m, caja:caja, g:g, k:m._k || clave(m), ve:!!(o && o.ve), visto:false, listo:false, enGesto:false, t:0,
    vida:m.hasAttribute('data-lottie-vida') };
  c.tocar = function(n){
    clearTimeout(c.t); c.enGesto = true;
    a.playSegments([T[n][0], T[n][1]], true); /* playSegments arranca: fuera de la vista, quieto */
    if (!c.ve) a.pause();
  };
  c.parar = function(){ c.enGesto = false; a.setSegment(0, FIN); a.goToAndStop(QUIETO[c.g] || 0, true); };
  c.programar = function(){
    clearTimeout(c.t); if (!c.vida) return;
    c.t = setTimeout(function(){
      if (!c.listo || !c.m.isConnected) return;
      if (!c.ve || document.visibilityState !== 'visible' || tapado(c.m)) return c.programar();
      c.tocar(VIDA[Math.floor(Math.random() * VIDA.length)]);
    }, 9000 + Math.random() * 7000);
  };
  function cargado(){
    if (c.listo || m._lottie !== c) return; /* ya estaba, o se quitó mientras se pintaba */
    c.listo = true;
    if (c.visto) c.parar(); else { a.setSegment(0, FIN); a.goToAndStop(T[c.g][0], true); } /* aún sin su gesto: desde el principio, no la pose final */
    c.m.classList.add('momo-con-lottie');
    primero(c);
  }
  a.addEventListener('complete', function(){ if (!c.listo) return; c.parar(); c.programar(); });
  a.addEventListener('DOMLoaded', cargado);
  m._lottie = c; ML.momos.push(c);
  if (ver) ver.observe(m);
  if (a.isLoaded) cargado();
  return c;
}
function soltar(c){
  c.listo = false; clearTimeout(c.t);
  try { c.a.destroy(); } catch (_){ /* ya no estaba: no hay nada que soltar */ }
  c.caja.remove(); c.m.classList.remove('momo-con-lottie');
  if (c.m._lottie === c) c.m._lottie = null;
  if (ver) ver.unobserve(c.m);
}
/* El mismo estado vacío, pintado otra vez (una lectura nueva): el Momo de Lottie se muda al nuevo. */
function mudar(c, m){
  if (ver) ver.unobserve(c.m);
  c.m._lottie = null; c.m = m; m._lottie = c;
  m.appendChild(c.caja);
  if (c.listo) m.classList.add('momo-con-lottie');
  if (ver) ver.observe(m);
}
/* Un gesto que no está en el dibujo («duda»): ese Momo se queda con el de SVG, que sí lo sabe hacer. */
function vale(m){ return !!T[m.getAttribute('data-lottie')] && !!m.querySelector(':scope > svg'); }
function nuevo(m){
  if (ML.estado !== 'listo' || m._lottie) return true;
  if (!m.isConnected) return true;
  if (!m.offsetWidth || !vale(m)) return false;
  crear(m); return true;
}
function quitarTodos(motivo){
  ML.momos.forEach(soltar); ML.momos = [];
  if (cerca) cerca.disconnect();
  PEND.forEach(function(m){ m._lottiePend = false; }); PEND = [];
  if (motivo){ ML.estado = 'apagado'; ML.motivo = motivo; }
}
/* Mira la página: suelta (o muda) los que se fueron y vigila los nuevos. Corre dentro del observador de
   cambios, antes de que el navegador pinte: así el Momo mudado no parpadea. */
function revisar(){
  var idos = new Map();
  ML.momos = ML.momos.filter(function(c){
    if (c.m.isConnected) return true;
    if (c.vida && !idos.has(c.k)) idos.set(c.k, c); else soltar(c);
    return false;
  });
  /* Los que esperaban a acercarse y ya no están, se dejan de vigilar. */
  PEND = PEND.filter(function(m){
    if (m.isConnected && !m._lottie) return true;
    if (cerca) cerca.unobserve(m); m._lottiePend = false; return false;
  });
  /* Dos estados vacíos con el mismo texto: cada uno con su número de orden, para mudar cada cual al suyo. */
  var vistos = {};
  if (ML.estado === 'listo') document.querySelectorAll('.momo[data-lottie]').forEach(function(m){
    var k = clave(m); vistos[k] = (vistos[k] || 0) + 1; if (!m._lottie) m._k = k + '#' + vistos[k];
    if (m._lottie || m._lottiePend || !vale(m)) return;
    var c = idos.get(m._k);
    if (c){ idos.delete(c.k); mudar(c, m); ML.momos.push(c); return; }
    m._lottiePend = true; PEND.push(m);
    if (cerca) cerca.observe(m);
  });
  idos.forEach(soltar);
}
function tocaLottie(n){ return n.nodeType === 1 && !n.closest('.momo-lottie') && (n.matches('[data-lottie]') || !!n.querySelector('[data-lottie]')); }
var obs = typeof MutationObserver === 'function' ? new MutationObserver(function(ms){
  var hay = false;
  for (var i = 0; i < ms.length && !hay; i++){
    var r = ms[i];
    if (r.target.closest && r.target.closest('.momo-lottie')) continue;
    if (ML.momos.length && r.removedNodes.length) hay = true;
    for (var j = 0; j < r.addedNodes.length && !hay; j++) if (tocaLottie(r.addedNodes[j])) hay = true;
  }
  if (hay) revisar();
}) : null;

/* ---------- traerlo ---------- */
function cargar(){
  var no = puede(); if (no){ ML.estado = 'apagado'; ML.motivo = no; return; }
  if (ML.estado === 'listo' || ML.estado === 'fallo') return;
  ML.estado = 'cargando'; ML.motivo = '';
  /* Dos imports dinámicos y nada más (guarda 14): el reproductor (deja window.lottie) y el dibujo, ya como datos. */
  CARGA = CARGA || Promise.all([import('./vendor/lottie_light.min.js'), import('./vendor/momo-json.js')]);
  CARGA.then(function(r){
    var l = window.lottie;
    if (!l || typeof l.loadAnimation !== 'function') throw new Error('lottie no está');
    LIB = l; DATOS = r[1].default; FIN = DATOS.op || FIN;
    if (ML.estado !== 'cargando') return; /* se apagó mientras llegaba */
    var no2 = puede(); if (no2){ ML.estado = 'apagado'; ML.motivo = no2; return; }
    ML.estado = 'listo'; revisar();
  }).catch(function(e){ ML.estado = 'fallo'; ML.motivo = String(e && e.message || e); }); /* se queda el de SVG */
}

/* Lo que llama app.js. */
export function iniciarLottie(mov){
  MOV = mov;
  if (obs) obs.observe(document.body, { childList:true, subtree:true });
  /* Al cambiar de tema, los colores son otros: se rehacen. */
  function rehacer(){ if (ML.estado !== 'listo') return; quitarTodos(); revisar(); }
  if (typeof MutationObserver === 'function') new MutationObserver(rehacer).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
  var oscuro = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
  if (oscuro && oscuro.addEventListener) oscuro.addEventListener('change', rehacer);
  var red = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  if (red && red.addEventListener) red.addEventListener('change', movimientoLottie);
}
/* Después de la primera pintura: en un rato libre, para que la tostada de «Hecho» ya lo tenga. */
export function prepararLottie(){
  if (PREPARADO) return; PREPARADO = true;
  var no = puede(); if (no){ ML.estado = 'apagado'; ML.motivo = no; return; }
  setTimeout(function(){ cuandoQuieto(1200, cargar); }, 2500);
}
/* Para las tostadas: si ya está, el Momo de Lottie sale en el acto; si no, se pide (para la siguiente). */
export function momoLottieYa(m){
  if (!m) return false;
  /* Si no puede salir ya, esta tostada se queda con el de SVG entera (no cambia de Momo a media vida). */
  if (puede() || ML.estado !== 'listo' || !vale(m)){ m.removeAttribute('data-lottie'); if (!puede() && ML.estado === 'esperando') cuandoQuieto(400, cargar); return false; }
  if (m._lottie) return true;
  m._lottiePend = true;
  return !!crear(m, { ve:true }); /* la tostada se ve seguro: su gesto empieza en el acto */
}
/* El interruptor del panel o «Reducir movimiento» cambiaron. */
export function movimientoLottie(){
  var no = puede();
  if (no){ if (ML.estado === 'listo' || ML.estado === 'cargando') quitarTodos(no); else { ML.estado = 'apagado'; ML.motivo = no; } return; }
  if (ML.estado === 'apagado' && LIB){ ML.estado = 'listo'; ML.motivo = ''; revisar(); }
  else if (ML.estado === 'apagado' || ML.estado === 'esperando') { ML.estado = 'esperando'; cargar(); }
}
