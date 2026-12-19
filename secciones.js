/* Las hojas de sección del panel, sacadas de app.js (#887; cinco secciones desde el 17-dic): «Te toca», «Por
   publicar», «Cómo vamos» (el foco, ¿avanzamos?, el dinero, los informes y Google), la campana y la de cada
   producto (con su salud, sus fechas, los fallos que vuelven y sus ideas), y lo nuevo del parte. Solo declara: lo que se ejecuta al cargar sigue en app.js, en su sitio y en su orden,
   y aquí no se cambia nada que sea de app.js (pruebas/trozos.test.mjs lo vigila). */
import { $, $$, CERRADAS, CLAVE, D, DEC_SABIDO, DESDE_CACHE, DET, DIA, E, FOCO_EST, HECHAS_AQUI, HECHAS_DATOS, HOY, INTERNAS, ISSUES, LEIDO_EMP, LIBRE, MOV, MQ_MOV,
  NOMBRES, PROD, SEM, SEM_L, T, TAB, TABLERO, TT, ULT_SABIDO, VISTAS, abiertas,
  actualizarParte, animar, avisoError, avisosMovilHTML, avisosQuietos, cajonDe, cajonSesiones, cifrasAlVolver, colorP, cuentas, deIso, dias, diasCal,
  diasQuedanMes, enMovil, entreSesiones, esContestada, esMal, esMia, espera, estadoFecha, fEf,
  fiestasFoco, fila, fmtCorta, fmtLarga, gesto, grupo, guardar, ico, ideasDe, infoSec, ir, iso,
  leerAparatos2, lineaTu, metas, momo, momoDeNoche, n, nombresEtq,
  ocupando, ordenar, pad, pasaron, pintarInsignia, pintarPila, plegable, ponerErrorFicha, ponerQuieto,
  porFecha, recortar, refrescar, refrescarDeFondo, refrescarSeccion, ruta,
  salirDeTarea, siguienteHTML, sinMarcas, sumar, textoLeido, textoLibre, textoPerdido, ticket,
  tituloT, tostada, yaDe } from './app.js';
import { ACCIONES_PROPUESTA, CAJON_PROPUESTA, ETQ, FESTIVOS, NOMBRE_TOCA, PRODUCTOS, TAREA_SALUD, TAREA_SEO, TIPOS_TOCA, avisosCampana,
  conMarca, conVistos, dependeDe, desbloqueos, enLinea, esc,
  estadoRutinas, estadoTuyo, fallosQueVuelven, faltaLoContestado, festivosSabidos,
  grupoToca, ingresosDe, leerEsperaOk, leerEstadoSesiones, leerInformeSEO, leerPortada, leerPropuestas, leerRastro, leerRespuestas, leerResumen, leerRetoquesSEO, leerSalud, leerVistos, lineasConTarea, noCuadra, ordenDesbloqueo, ordenarToca, pasoCorto,
  publicadosConFallo, puedeUrgente, queTeToca, rutinasEnRojo, semanasAtras, serieSemanas, sinFormato, tareaDeIssue,
  textoCajonPropuesta, textoCierreInforme, textoMirarSalud, textoRespuesta, textoTareaPropuesta,
  textoTareaSalud, tituloDeApunte, tituloPropuesta, todasContestadas, visitaDesde, leerPublicar, funcionesMomoCheck, cuentaPublicar, fusionadosPublicar, GRUPO_PUB, tituloLlano, avisoPub } from './modelo.js';
import { AFECTA, PEDIDAS, anotarMio, cargarDetalle, pintarDetalle, sinHacerHTML, sinHacerSemana } from './ficha.js';
import { movimientoLottie } from './lottie.js';
import { FOCO, PUB_PROD, SECCION_PROD, esProducto, secDeProd } from './app.js';
import { DIAS_QUIETA, okDeLoListo, vaAlgunDia } from './modelo.js';

/* ================= «Te toca» y la barra de abajo (Jota, 6-dic: «hazlo todo») =================
   - «Lo siguiente que te toca», la tarjeta de arriba de la portada, se quitó el 9-dic (#834, «Sí, las cinco»): lo
     mismo estaba en «Te toca». Arriba solo queda la alerta roja, cuando la hay. Si no se pudo leer, lo dice el parte.
   - «Decisiones», «Espera tu OK», «Todo lo tuyo» y la «Hoja» son, desde el 17-dic, una sola lista: «Te toca»
     (`listaToca`). Las rutas viejas (`#tetoca`, `#hoja`, `#decisiones`…) la abren (`ALIAS_SEC`).
   - En el móvil, la barra de abajo (Inicio · Te toca · Por publicar · Cómo vamos), como en las apps del iPhone. */
/* ================= publicado con fallo (Jota, 9-dic) =================
   Si alguna tarea abierta lleva «🚨 publicado con fallo» (un 🟠 o 🔴 del revisor que ya está en producción), sale
   arriba del todo de la portada, en rojo y grande: es lo primero que se ve. Primero MomoCheck, MomoTPV y
   MomoFactu, que son los que usan clientes (`publicadosConFallo`). Sin ninguna, no sale nada. El panel solo la lee:
   la etiqueta la ponen y la quitan las sesiones. Mientras se lee, o si no se pudo leer, no se enseña nada inventado
   (eso ya lo dice el parte); con lo guardado, dice de qué hora es. */
/* Los fallos que vuelven ya no salen aquí (Jota, 10-dic: «quítame los errores recurrentes en rojo de la pantalla
   principal y hazme una sección con esos errores»): tienen su sección, «Fallos que vuelven», con su baldosa en Negocio. */
/* Un fallo que vuelve tampoco se cierra desde el panel (revisor, #858): el centro solo lo cierra con la prueba que lo para. */
var TXT_VUELVE = 'Es un fallo que vuelve: se cierra cuando haya una prueba que lo pare, y eso lo hace la sesión de ese producto.';
function noSeCierra(t){ return !!(t && (t.conFallo || t.vuelve)); }
function txtNoCierra(t){ return t.conFallo ? TXT_CON_FALLO : TXT_VUELVE; }
var TXT_CON_FALLO = 'Está publicada con un fallo: se cierra cuando el arreglo esté publicado, y eso lo hace la sesión de ese producto.';
function htmlFallos(){
  var todas = Array.from(ISSUES.values()), l = publicadosConFallo(todas);
  if (!l.length) return '';
  var nota = DESDE_CACHE ? '<p class="fallo-nota">Es lo leído ' + esc(textoLeido()) + ': esto y lo de abajo puede haber cambiado.</p>' : '';
  return '<div class="fallo" role="alert">' + (l.length ? '<p class="fallo-et">' + ico('aviso') + '<span>Publicado con fallo</span></p>' +
    '<h2>' + (l.length === 1 ? 'Hay algo publicado con un fallo' : 'Hay ' + l.length + ' cosas publicadas con un fallo') + ': va antes que todo lo demás</h2>' +
    '<ul class="fallo-lista">' + l.map(function(t){
      var tv = T(t.n) || t, p = PROD[t.producto], r = tv.resumen;
      return '<li><button type="button" class="fallo-t" data-tarea="' + t.n + '"><span class="fallo-prod" style="--c:' + colorP(t.producto) + ';--s:var(--s-' + t.producto + ')">' + esc(t.sinProducto || !p ? 'Sin producto' : p.nombre) + '</span>' +
        '<span class="fallo-tit">' + esc(t.t) + '</span>' + (r && r.afecta && AFECTA[r.afecta] ? '<span class="fallo-cli">Para los clientes: ' + AFECTA[r.afecta] + '</span>' : '') +
        '<span class="fallo-ir">Abrirla ' + ico('flecha') + '</span></button></li>';
    }).join('') + '</ul>' +
    '<p class="fallo-pie">Lo arregla la sesión de ese producto antes que cualquier otro encargo. Esto se quita solo cuando el arreglo está publicado.</p>' : '') +
   '' + nota + '</div>';
}
function pintarFallos(o){
  var el = $('#fallos'); if (!el) return;
  var h = o && o.esconder ? '' : htmlFallos(); /* mientras se lee, nada: lo guardado solo sale pasados 3 s o sin conexión */
  el.hidden = !h; $('#inicio').classList.toggle('con-fallo', !!h);
  if (el._h === h) return;
  el.innerHTML = h; el._h = h;
}
/* El número de la barra: solo si se sabe todo. */
function numTT(){
  if (!TT.length) return null;
  var lt = listaToca(); return lt.completa ? lt.items.length : null;
}
/* ================= «Te toca»: una sola lista, corta y calculada (Jota, 9-dic, #828 D4, y 17-dic) =================
   Lo de Jota, calculado y no copiado de una etiqueta que una sesión pone y quita a mano:
   - dar el OK: los cambios que de verdad están listos en «Por publicar» (lo que el vigía deja en la #951, `okDeLoListo`),
     no la etiqueta ✋. Un arreglo listo sin ✋ sale; una tarea con ✋ cuyo cambio no está listo, no (va a «no se
     explican bien»). Sin la #951 leída, la lista no está completa y lo dice: «—» y el motivo;
   - decidir (🗳️, o una ficha) y los recados («espera: jota» y «espera: cacharro»), de las etiquetas (`queTeToca`).
   - las propuestas de los informes por contestar (revisor R1-H2), una línea por informe.
   Lo que lleva más de DIAS_QUIETA días esperando a Jota no sale arriba: va a «Algún día», plegado al final
   (`vaAlgunDia`: desde que se le puso «espera: jota» o «para decidir», no desde su último cambio, que las sesiones
   tocan casi todas cada semana). */
function quieta(t){ return vaAlgunDia(t, ISSUES.get(t.n), Date.now(), fEf(t)); }
/* Lo que espera el OK, de «Por publicar». Las tareas de cada cambio: las que cita su título y las ✋ cuyo «Listo para
   publicar» lo enlaza (eso lo lee leerOkPanel de sus comentarios). */
function okListos(){
  var okPr = new Map();
  OKL.cache.forEach(function(c, nn){ if (c.ok && c.ok.pr && ISSUES.has(nn) && c.upd === ISSUES.get(nn).updated_at) okPr.set(nn, c.ok.pr); });
  var abiertas = new Set(TT.filter(function(t){ return !t.hecha; }).map(function(t){ return t.n; }));
  return okDeLoListo(PUB.estado, { abiertas:abiertas, okPr:okPr, ahora:Date.now(),
    motivo:PUB.error ? 'qué cambios están listos para publicar (no he podido leer «Por publicar»: ' + String(PUB.error).replace(/[.\s]+$/, '') + ')' : 'qué cambios están listos para publicar (aún lo leo)' });
}
/* ¿Tiene esta tarea un cambio listo? true / false, o undefined si no se sabe (sin «Por publicar» leído). */
function okListoDe(nn, ol){
  ol = ol || okListos(); if (!PUB.estado) return undefined;
  if (ol.items.some(function(x){ return x.tareas.indexOf(nn) >= 0; })) return true;
  /* Si su «✋» aún no se ha leído, no sé a qué cambio apunta: ni sí ni no. */
  var i = ISSUES.get(nn), c = OKL.cache.get(nn);
  return i && okIssues().indexOf(i) >= 0 && !(c && c.upd === i.updated_at) ? undefined : false;
}
function listaToca(){
  var items = [], algun = [], esperando = 0, esperan = [], lunes = 0, faltan = [];
  var ya = {}, cont = {}, ol = okListos();
  if (ol.motivo) faltan.push(ol.motivo);
  ol.items.forEach(function(x, i){
    var t = x.tareas.map(T).filter(Boolean)[0] || null;
    x.tareas.forEach(function(nn){ ya[nn] = 1; });
    items.push({ tipo:'ok', n:t ? t.n : null, t:t, pr:x.pr, otras:x.tareas.filter(function(nn){ return !t || nn !== t.n; }), orden:i, fecha:null });
  });
  /* Las propuestas de los informes por contestar: un informe sale una vez, como informe, aunque su tarea lleve
     «espera: jota». Sin leerlos, la lista no está completa y lo dice. */
  var est = estadoInformes();
  if (!est) faltan.push(INF.error ? 'los informes (no he podido leerlos: ' + String(INF.error).replace(/[.\s]+$/, '') + ')' : 'los informes (aún los leo)');
  else est.forEach(function(r){
    if (!r.informe || ya[r.informe.tarea]) return;
    var x = INF.inf.get(r.informe.tarea);
    if (!x || x.error){ faltan.push('el informe «' + r.nombre + '»' + (x && x.error ? ' (' + x.error + ')' : '')); return; }
    var pc = porContestar(x); if (!pc) return;
    ya[r.informe.tarea] = 1;
    items.push({ tipo:'informe', n:r.informe.tarea, t:null, nombre:r.nombre, cuantas:pc, fecha:null });
  });
  TT.forEach(function(t){
    var k = queTeToca(t, false); /* lo listo ya salió arriba */
    if (!k || ya[t.n]) return;
    if (esContestada(t) || (k === 'decidir' && t.dec && t.dec.tipo !== 'lunes')){ if (!cont[t.n]){ cont[t.n] = 1; esperando++; esperan.push(t.n); } return; } /* ya contestaste */
    if (t.dec && t.dec.tipo === 'lunes'){ lunes++; return; } /* apartada para el lunes: no se le vuelve a poner delante */
    /* Lo que no dice qué tienes que hacer no es tuyo todavía: va a «no se explican bien» (Jota, 9-dic). */
    var et = estadoTuyo(t); if (et && et.estado === 'mal') return;
    ya[t.n] = 1;
    (quieta(t) ? algun : items).push({ tipo:k, grupo:grupoToca(k, et && et.texto), n:t.n, t:t, fecha:fEf(t) });
  });
  var fc = faltaLoContestado(DEC_SABIDO, ULT_SABIDO, items.concat(algun).map(function(x){ return x.tipo; })); if (fc) faltan.unshift(fc);
  return { items:ordenarToca(items), algun:ordenarToca(algun), esperando:esperando, esperan:esperan, lunes:lunes, faltan:faltan, completa:!faltan.length };
}
/* Qué hay que hacer con cada cosa, en una línea (lo de las tareas, de su resumen; nada inventado). */
function queHacer(it){
  var r = it.t && it.t.resumen, tu = r && r.tu && r.tuTipo !== 'nada' ? sinMarcas(r.tu) : '';
  if (it.tipo === 'ok'){ var c = it.n ? OKL.cache.get(it.n) : null, riesgo = c && c.ok && c.ok.riesgo; return 'Dar el OK en ' + sesionDe(it.pr.nombre) + ': su cambio está listo' + (riesgo ? ' · riesgo ' + riesgo : ''); }
  if (it.tipo === 'informe') return it.cuantas + (it.cuantas === 1 ? ' propuesta por contestar' : ' propuestas por contestar');
  if (it.tipo === 'decidir') return tu;
  if (it.tipo === 'aparato') return tu || 'Necesita un aparato (su resumen no dice cuál)';
  return tu || '— (no dice qué hace falta: una sesión tiene que ponerlo)';
}
function tituloItem(it){ return it.t ? it.t.t : it.tipo === 'informe' ? 'Informe: ' + it.nombre : it.pr ? tituloLlano(it.pr.titulo) : 'La tarea ' + it.n; }
/* «la sesión de MomoCheck», «la sesión del panel», «la sesión de la web»: donde se da el OK de cada cambio. */
function sesionDe(nombre){ var m = String(nombre || '').match(/^(El|La) (.+)$/); return m ? 'la sesión ' + (m[1] === 'El' ? 'del ' : 'de la ') + m[2] : 'la sesión de ' + (nombre || 'su producto'); }
function productoItem(it){
  if (it.t){ var p = PROD[it.t.producto]; return p && !it.t.sinProducto ? p : null; }
  return it.pr ? PROD[secDeProd(it.pr.prod)] || null : null;
}
function filaToca(it){
  var p = productoItem(it), f = it.t && it.fecha ? estadoFecha(it.t) : null;
  /* Un cambio listo que no nombra ninguna tarea abierta se abre en GitHub, donde está. */
  var abrir = it.t ? '<button type="button" data-tarea="' + it.n + '">' + tituloT(it.t) + '</button>' : it.tipo === 'informe' ? '<button type="button" data-inf-abrir="' + it.n + '">' + esc(tituloItem(it)) + '</button>' : '<a href="' + esc(it.pr.url) + '" target="_blank" rel="noopener noreferrer">' + esc(tituloItem(it)) + '</a>';
  var mas = it.tipo === 'ok' ? '<span class="ped-linea">' + (it.t ? 'El cambio: ' + esc(tituloLlano(it.pr.titulo)) : 'No nombra ninguna tarea abierta') + (it.otras && it.otras.length ? ' · también ' + it.otras.map(function(nn){ return '<button type="button" data-tarea="' + nn + '">' + nn + '</button>'; }).join(', ') : '') + '</span>' : '';
  return '<div class="fila toca-fila"' + (it.t ? ' data-vt="t-' + it.n + '"' : '') + '><span class="punto-color" style="--c:' + (p ? colorP(p.id) : 'var(--suave)') + '"></span><span class="f-n">' + (it.n || '') + '</span>' +
    '<span class="f-t">' + abrir + '<span class="ped-linea"><b>Te toca:</b> ' + esc(queHacer(it)) + '</span>' + mas + '</span>' +
    '<span class="f-der">' + (f ? '<span class="chip' + (f.tarde ? ' tarde' : '') + '">' + esc(f.txt) + '</span>' : '') + '</span></div>';
}
function noCuadranTodas(){
  var ol = PUB.estado ? okListos() : null;
  var l = []; TT.forEach(function(t){
    if (INTERNAS().indexOf(t.n) >= 0) return;
    var m = noCuadra(t), et = estadoTuyo(t); if (et && et.estado === 'mal' && queTeToca(t) && !m.length) m = [et.texto];
    /* Pide tu OK, pero su cambio no está listo (o no la nombra): no te toca todavía, y la etiqueta sobra. */
    if (ol && (t.etiquetas || []).indexOf(ETQ.esperaOk) >= 0 && (t.etiquetas || []).indexOf(ETQ.publicado) < 0 && okListoDe(t.n, ol) === false) m = m.concat(['Lleva «✋ espera tu OK», pero en «Por publicar» no hay ningún cambio listo que la nombre.']);
    if (m.length) l.push({ t:t, m:m });
  });
  return l.sort(function(a, b){ return b.t.n - a.t.n; });
}
function gruposToca(l){
  return TIPOS_TOCA.map(function(k){
    var g = l.filter(function(x){ return (x.grupo || x.tipo) === k; }); if (!g.length) return '';
    return cabGrupo(NOMBRE_TOCA[k], g.length, '', 'td-' + k) + '<div class="filas">' + g.map(filaToca).join('') + '</div></section>';
  }).join('');
}
function seccionTodo(r){
  var lt = listaToca(), l = lt.items;
  r.titulo = 'Te toca';
  r.sub = 'Lo que espera algo de ti, en una sola lista: dar el OK a lo que está listo, decidir y los recados. Toca una para ver su contexto.';
  /* Si falta algo por saber, la cifra es «como poco» (lo que sí se sabe), nunca la de una lista completa. */
  r.cuentas = cuenta(l.length, lt.completa ? 'te tocan' : 'te tocan, como poco', 'td1') + cuenta(lt.algun.length, 'algún día', 'td2');
  var cuerpo = '';
  if (!lt.completa) cuerpo += '<p class="hoja-aviso">— Puede faltar algo: no sé aún ' + lt.faltan.map(esc).join(', ') + '.</p>';
  if (PUB.estado && viejoPub(PUB.estado)) cuerpo += '<p class="th-nota pub-viejo">Lo que está listo para publicar lo miró el Mac ' + esc(haceTxt(PUB.estado.leido)) + '.</p>';
  cuerpo += gruposToca(l);
  if (!l.length) cuerpo += vacioNv(lt.completa ? 'Nada te toca ahora mismo.' : 'De lo que he podido leer, nada te toca.');
  /* Lo que ya contestaste, plegado: vuelve arriba cuando una sesión conteste. */
  var espT = esperanClaude(lt);
  cuerpo += plegable('esperan-claude', 'Contestadas, esperando a una sesión', 'Ya dijiste lo tuyo: vuelven arriba cuando una sesión conteste', espT.length,
    grupo('Contestadas, esperando a una sesión', espT, { filas:true, der:function(t){ return '<span class="chip">' + (t.decidir ? 'Decidida' : 'Contestada') + '</span>'; } }));
  if (lt.lunes) cuerpo += '<p class="th-nota">' + (lt.lunes === 1 ? 'Una decisión apartada' : lt.lunes + ' decisiones apartadas') + ' para el lunes: vuelven solas ese día.</p>';
  /* Lo que lleva más de un mes sin moverse, al final y plegado (Jota, 17-dic: «Te toca» llegó a 46 cosas). */
  cuerpo += plegable('algun-dia', 'Algún día', 'Llevan más de ' + DIAS_QUIETA + ' días esperando', lt.algun.length, gruposToca(lt.algun));
  var nc = noCuadranTodas();
  if (nc.length) cuerpo += '<details class="plegado no-cuadra"><summary><b>No se explican bien: las arregla una sesión</b><span class="cnt mono">' + nc.length + '</span></summary>' +
    '<p class="th-nota" style="border:0;margin:0 0 8px;padding:0">No dicen bien qué te toca, así que no cuentan como tuyas. Lo arregla una sesión; tú no tienes que hacer nada.</p>' +
    '<div class="filas">' + nc.map(function(x){ return '<div class="fila"><span class="punto-color" style="--c:' + colorP(x.t.producto) + '"></span><span class="f-n">' + x.t.n + '</span><span class="f-t"><button type="button" data-tarea="' + x.t.n + '">' + esc(x.t.t) + '</button>' + x.m.map(function(m){ return '<span class="ped-linea">' + esc(m) + '</span>'; }).join('') + '</span></div>'; }).join('') + '</div></details>';
  r.cuerpo = cuerpo;
  r.despues = function(){ leerOkPanel(); leerPublicarPanel(); };
}
/* Las que ya contestaste y esperan a una sesión, sin lo que ya sale arriba. */
function esperanClaude(lt){
  var ya = {}, esp = {};
  lt.items.concat(lt.algun).forEach(function(x){ if (x.n) ya[x.n] = 1; });
  lt.esperan.forEach(function(nn){ esp[nn] = 1; });
  cuentas().ab.filter(esContestada).forEach(function(t){ esp[t.n] = 1; });
  return ordenar(Object.keys(esp).map(Number).filter(function(nn){ return !ya[nn]; }).map(T).filter(Boolean));
}
/* La barra de abajo del móvil, como en las apps del iPhone: la portada, «Te toca», «Por publicar» y «Cómo vamos». No
   sale con una ficha, «¿Qué apunto?», el buscador o la llave encima (lo dice el CSS). */
var PIE_TABS = [['inicio', 'Inicio', 'sol'], ['todo', 'Te toca', 'bandeja'], ['publicar', 'Por publicar', 'caja'], ['vamos', 'Cómo vamos', 'diana']];
function pieActivo(){ var s = ruta.sec; return s === 'todo' || s === 'publicar' || s === 'vamos' ? s : 'inicio'; }
function marcarPie(){
  var nav = $('#pie-tabs'); if (!nav || !nav.firstChild || !enMovil()) return;
  var act = pieActivo();
  $$('.pie-tab', nav).forEach(function(b){ var si = b.dataset.pie === act; b.classList.toggle('act', si); if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
function pintarPie(){
  var nav = $('#pie-tabs'); if (!nav) return;
  if (!nav.firstChild) nav.innerHTML = PIE_TABS.map(function(x){
    return '<button type="button" class="pie-tab" data-pie="' + x[0] + '"><span class="pie-ico">' + ico(x[2]) + (x[0] === 'todo' ? '<span class="pie-num mono" hidden></span>' : '') + '</span><span class="pie-nom">' + x[1] + '</span></button>';
  }).join('');
  marcarPie();
  var k = numTT(), num = $('.pie-num', nav), txt = k > 99 ? '99+' : String(k || '');
  num.hidden = !(k > 0); if (num.textContent !== txt) num.textContent = txt;
  $('[data-pie="todo"]', nav).setAttribute('aria-label', 'Te toca' + (k != null ? ': ' + k : ''));
}
function irPie(k){
  if (k !== 'inicio'){ ir(k); return; }
  if (ruta.sec || ruta.tarea != null) ir('inicio'); else window.scrollTo({ top:0, behavior:MOV() ? 'smooth' : 'auto' });
}

/* ================= hojas de sección ================= */
function cuenta(v, et, clave){ return '<div class="cuenta"><b data-odo="' + clave + '" data-v="' + (v == null ? '' : v) + '"></b><span>' + esc(et) + '</span></div>'; }
function construirSeccion(id){
  var info = infoSec(id), r = { titulo:esc(info.nombre), sub:'', cuentas:'', cuerpo:'', momo:'', despues:null };
  r.momo = info.p ? momo(colorP(info.p.id), 118, { id:'momo-portada', toca:true }) : momo('var(--lima)', 118, { id:'momo-portada', toca:true });
  if (id === 'todo') seccionTodo(r);
  else if (id === 'publicar') seccionPublicar(r);
  else if (id === 'vamos') seccionVamos(r);
  else if (id === 'avisos') seccionCampana(r);
  else if (info.p) seccionProducto(r, info.p);
  return r;
}
/* ================= cómo vamos (Jota, 17-dic) =================
   En una: el foco del mes (el marcador), «¿Avanzamos?», el dinero y los informes de las tareas programadas, con el
   resumen de la semana arriba. Cada trozo es lo que era su sección: aquí solo se juntan, con su título. */
function seccionVamos(r){
  var trozos = [['foco', seccionFoco], ['avance', seccionAvance], ['dinero', seccionDinero], ['informes', seccionInformes]].map(function(x){
    var t = { titulo:'', sub:'', cuentas:'', cuerpo:'', despues:null, junto:true }; x[1](t); t.id = x[0]; return t;
  });
  var c = cuentas();
  r.titulo = 'Cómo vamos';
  r.sub = 'El foco del mes, si avanzamos o se acumula, el dinero y lo que dicen las tareas programadas, en una.';
  r.cuentas = cuenta(c.focoPct, '% del foco', 'cv1') + cuenta(diasQuedanMes(), 'días de trabajo quedan', 'cv2');
  r.cuerpo = trozos.map(function(t){ return '<section class="vamos-trozo" id="vamos-' + t.id + '"><h2 class="vamos-tit">' + t.titulo + '</h2>' + (t.sub ? '<p class="th-nota vamos-sub">' + t.sub + '</p>' : '') + t.cuerpo + '</section>'; }).join('');
  r.despues = function(){ trozos.forEach(function(t){ if (t.despues) t.despues(); }); };
}
function seccionFoco(r){
  var ms = metas(), c = cuentas();
  r.titulo = esc(FOCO.nombre);
  if (!D.foco){
    r.sub = 'El foco del mes vive en una tarea del tablero con la etiqueta 🎯.';
    r.cuerpo = '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>No hay tarea de foco abierta en el tablero. Cuando una sesión abra la del mes, sale aquí.</span></div>';
    return r;
  }
  r.sub = 'Las metas del mes. Lo que no empuja ninguna no se empieza.';
  r.cuentas = cuenta(c.focoPct, '% hecho', 'f1') + cuenta(diasQuedanMes(), 'días de trabajo quedan', 'f2');
  if (!ms.length){
    r.cuerpo = '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>No sé leer las metas de la tarea del foco. <a href="' + TABLERO(D.foco.n) + '" target="_blank" rel="noopener noreferrer">Ábrela en el tablero</a>.</span></div>';
    return r;
  }
  r.cuerpo = fiestasFoco(ms) + marcadorHTML(ms) + '<div style="height:18px"></div>' + ms.map(function(x){
    var ts = x.ns.map(T).filter(Boolean);
    var cerradas = x.ns.filter(function(nn){ return !T(nn) && (HECHAS_DATOS.has(nn) || FOCO_EST.get(nn) === 'cerrada'); });
    var dudas = x.ns.filter(function(nn){ return !T(nn) && !HECHAS_DATOS.has(nn) && FOCO_EST.get(nn) !== 'cerrada' && FOCO_EST.get(nn) !== 'abierta'; });
    /* Dentro de «Cómo vamos», las tareas de cada meta van plegadas: arriba, el marcador (17-dic). */
    return plegable('meta-' + x.i, pad(x.i + 1) + ' · ' + x.m.t, (x.m.cumplida ? 'Se cumple cuando: ' + x.m.cumplida + ' · ' : '') + x.hechas + ' de ' + x.total + ' hechas', x.total || 1,
      '<div class="lista-tickets">' + ts.map(function(t){ return ticket(t); }).join('') + '</div>' +
      (cerradas.length ? '<p class="mono" style="font-size:12px;color:var(--suave)">Ya cerradas en el tablero: ' + cerradas.map(function(nn){ return '<a href="' + TABLERO(nn) + '" target="_blank" rel="noopener noreferrer">' + nn + '</a>'; }).join(', ') + '</p>' : '') +
      (dudas.length ? '<p class="mono" style="font-size:12px;color:var(--tarde-texto)">No sé cómo están: ' + dudas.join(', ') + ' (no se pudieron leer).</p>' : ''));
  }).join('');
  r.despues = function(){ rodarMarcador(); };
  return r;
}
/* La campana: arriba, lo nuevo que te toca, lo roto y lo que vence; debajo, el resumen del día, este aparato y sus avisos. */
function seccionCampana(r){
  var c = cuentas(), ab = c.ab;
  r.titulo = 'La campana';
  r.sub = 'Arriba, lo nuevo que te toca, lo roto y lo que vence. Debajo, el resumen del día, este aparato y sus avisos.';
  var semana = ab.filter(function(t){ var d = diasCal(t); return t.f && !t.f.sinDia && d >= 0 && d < 7; });
  var comp = ordenar(ab.filter(function(t){ return t.compartido; }));
  var nv = VIS.estado ? nuevosCampana().length : null;
  r.cuentas = cuenta(nv, 'nuevos', 'a0') + cuenta(c.tarde.length, LIBRE ? pasaron(c.tarde.length) : 'con retraso', 'a1') + cuenta(semana.length, 'vencen en 7 días', 'a2');
  var sinHacer = sinHacerSemana();
  function plegado(titulo, n, html){ return '<details class="plegado"><summary><b>' + esc(titulo) + '</b><span class="cnt mono">' + n + '</span></summary>' + html + '</details>'; }
  r.cuerpo = campanaHTML() +
    '<section class="grupo"><div class="grupo-cab"><h2>El resumen del día</h2><span class="nota">Sin número rojo: lo miras cuando quieras</span></div>' +
    plegado(LIBRE ? 'Ya pasó su fecha' : 'Con retraso', c.tarde.length, grupo(LIBRE ? 'Ya pasó su fecha' : 'Con retraso', porFecha(c.tarde), { filas:true, der:chipFecha })) +
    plegado('Vence en los próximos siete días', semana.length, grupo('Vence en los próximos siete días', porFecha(semana), { filas:true, der:chipFecha })) +
    plegado('Avisos entre productos', comp.length, grupo('Avisos compartidos entre productos', comp, { filas:true, nota:'Cambios que deben saber las demás sesiones' })) +
    plegado('Hecho en los últimos siete días', D.hechas.length, hechoSemanaHTML()) +
    plegado('Cerradas sin hacer (siete días)', sinHacer.length, sinHacerHTML(sinHacer)) + '</section>' +
    avisosMovilHTML() + festivosHTML() + aparatoHTML();
  r.despues = function(){ leerAparatos2(); };
}
function chipFecha(t){ var f = estadoFecha(t); return '<span class="chip' + (f.tarde ? ' tarde' : '') + '">' + esc(f.txt) + '</span>'; }
/* ================= cada producto (Jota, 17-dic) =================
   Arriba, cuatro cosas: lo publicado con fallo, lo que espera algo de Jota, lo que sale en la tanda (por publicar) y lo
   que está en marcha (sus tareas, en el orden de #851: lo que más desbloquea y lo urgente, con de quién depende cada
   una). Debajo: sus fechas, su salud con sus fallos que vuelven, y sus ideas. MomoFactu va con MomoTPV y lo personal
   con MomoIA (SECCION_PROD). Lo de las sesiones entre ellas, plegado al final, como antes. */
function seccionProducto(r, p){
  var c = cuentas(), ab = c.ab, ps = SECCION_PROD[p.id] || [p.id];
  var mias = ab.filter(function(t){ return ps.indexOf(t.producto) >= 0; });
  var gS = mias.filter(entreSesiones), vis = mias.filter(function(t){ return !entreSesiones(t); });
  var ds = desbloqueos(ab), orden = delanteVuelve(ordenDesbloqueo(vis, ds.mapa, prisaFecha)), sinLeerP = vis.filter(function(t){ return !t.refs; }).length;
  var urg = mias.filter(function(t){ return t.urgencia === 'urgente'; }).length;
  r.momo = momo(colorP(p.id), 118, { id:'momo-portada', toca:true, estado:urg ? 'falta' : '' });
  r.sub = esc(ps.map(function(x){ return PROD[x].que; }).join(' · ')) + (p.web ? ' · <a href="https://' + esc(p.web) + '" target="_blank" rel="noopener noreferrer">' + esc(p.web) + '</a>' : '');
  /* 1 · publicado con fallo */
  var fallo = mias.filter(function(t){ return t.conFallo; });
  /* 2 · lo que espera algo de ti: lo de «Te toca» que es de este producto (la misma lista, no otra cuenta) */
  var lt = listaToca(), deAqui = function(it){ var q = productoItem(it); return q && secDeProd(q.id) === p.id; };
  var tuyo = lt.items.filter(deAqui), tuyoAlgun = lt.algun.filter(deAqui); /* lo de «Algún día» también es tuyo: plegado */
  /* 3 · por publicar: lo listo y lo fusionado de sus repos */
  var pub = pubDeProducto(p.id);
  r.cuentas = cuenta(fallo.length, 'publicado con fallo', 'pp0') + cuenta(tuyo.length, lt.completa ? 'te tocan' : 'te tocan, como poco', 'pp1') + cuenta(pub.listos, 'listos para la tanda', 'pp2') + cuenta(mias.length, 'abiertas', 'pp3');
  var cuerpo = '';
  if (fallo.length) cuerpo += '<section class="grupo prod-fallo"><div class="grupo-cab"><h2>Publicado con fallo</h2><span class="cnt mono">' + fallo.length + '</span><span class="nota">Va antes que todo lo demás</span></div><div class="lista-tickets">' + fallo.map(function(t){ return ticket(t); }).join('') + '</div></section>';
  cuerpo += '<section class="grupo" id="prod-tuyo"><div class="grupo-cab"><h2>Espera algo de ti</h2><span class="cnt mono">' + (tuyo.length + tuyoAlgun.length) + (lt.completa ? '' : '+') + '</span><span class="nota">Lo de «Te toca» de aquí</span></div>' +
    (tuyo.length ? '<div class="filas">' + tuyo.map(filaToca).join('') + '</div>' : '') +
    (!lt.completa ? '<p class="hoja-aviso">— Puede faltar algo: no sé aún ' + lt.faltan.map(esc).join(', ') + '.</p>' : !tuyo.length && !tuyoAlgun.length ? '<p class="th-nota">Nada te espera aquí ahora mismo.</p>' : '') +
    (tuyoAlgun.length ? plegable('algun-dia-' + p.id, 'Algún día', 'Llevan más de ' + DIAS_QUIETA + ' días esperando', tuyoAlgun.length, '<div class="filas">' + tuyoAlgun.map(filaToca).join('') + '</div>') : '') + '</section>';
  cuerpo += '<section class="grupo"><div class="grupo-cab"><h2>Por publicar</h2><span class="cnt mono">' + (pub.listos == null ? '—' : pub.listos) + '</span><span class="nota">Lo que entraría en la tanda con tu OK</span>' +
    '<button class="btn btn-chico" type="button" data-ir="publicar">Ver todo ' + ico('flecha') + '</button></div>' + pub.html + '</section>';
  var FILTROS = [['todas', 'Todas'], ['urg', 'Urgentes'], ['decidir', 'Decidir'], ['ok', 'Piden tu OK'], ['tuya', 'Tuyas'], ['otros', 'De otros']];
  var info2 = orden.map(function(t){ return { t:t, d:dependeDe(t, NOMBRES, yaProd(t)), des:ds.mapa.get(t.n) || [] }; });
  var cuantas = function(k){ return k === 'todas' ? info2.length : info2.filter(function(x){ return x.d.filtros.indexOf(k) >= 0; }).length; };
  var fil = FILTRO_PROD[p.id] || 'todas'; if (!cuantas(fil)) fil = FILTRO_PROD[p.id] = 'todas'; /* un filtro que se quedó en 0 no deja la lista vacía */
  var frena = orden[0] && (ds.mapa.get(orden[0].n) || []).length ? orden[0] : null;
  cuerpo += '<section class="grupo"><div class="grupo-cab"><h2>En marcha</h2><span class="cnt mono">' + vis.length + '</span><span class="nota">' +
    (frena ? 'Lo que más frena: ' + esc(frena.t) : !orden.length ? '' : sinLeerP === orden.length ? 'Aún no he leído sus textos: van por urgencia y fecha' : 'Por lo que desbloquean, la urgencia y la fecha') + '</span></div>' +
    (mias.length ? '' : '<div class="vacio">' + momo(colorP(p.id), 44, { vivo:false }) + '<span>En el tablero no hay tareas abiertas de ' + esc(infoSec('producto-' + p.id).nombre) + '.' + (p.id === 'negocio' ? ' Aquí también salen las que no llevan etiqueta de producto.' : '') + '</span></div>') +
    (info2.length ? '<div class="filtros-prod" role="group" aria-label="Filtrar">' + FILTROS.map(function(f){ var n = cuantas(f[0]); return '<button type="button" class="chip-filtro" data-filtro-prod="' + p.id + ':' + f[0] + '" aria-pressed="' + (fil === f[0]) + '"' + (n || f[0] === 'todas' ? '' : ' disabled') + '>' + f[1] + ' <em>' + n + '</em></button>'; }).join('') + '</div>' +
      '<div class="prod-orden" data-filtro="' + fil + '"><div class="lista-tickets">' + info2.map(tarjetaProd).join('') + '</div></div>' +
      (sinLeerP ? '<p class="th-nota">De ' + sinLeerP + (sinLeerP === 1 ? ' tarea' : ' tareas') + ' no he leído aún el texto: lo que desbloquean puede faltar en el orden.</p>' : '') : '') + '</section>';
  cuerpo += cajonSesiones(p.id, gS);
  /* Debajo: sus fechas, su salud y sus fallos que vuelven, y sus ideas. */
  var conF = porFecha(mias.filter(function(t){ return t.f; }));
  cuerpo += plegable('fechas-' + p.id, 'Sus fechas', 'Lo que vence, de lo más cerca a lo más lejos', conF.length, grupo('Sus fechas', conF, { filas:true, der:chipFecha }));
  cuerpo += saludProdHTML(p.id, ps);
  var vv = fallosQueVuelven(Array.from(ISSUES.values())).filter(function(t){ return ps.indexOf(t.producto) >= 0; });
  cuerpo += plegable('vuelven-' + p.id, 'Fallos que vuelven', 'Los paran las sesiones de cada producto, en la raíz y con una prueba', vv.length, '<div class="vuelven">' + vv.map(tarjetaVuelve).join('') + '</div>');
  cuerpo += ideasProdHTML(p, ps);
  r.cuerpo = cuerpo;
  r.despues = function(){ leerOkPanel(); leerPublicarPanel(); leerSaludPanel(); };
}
/* Lo de «Por publicar» de un producto: lo listo y lo fusionado de sus repos, con la misma cuenta que la sección. */
function pubDeProducto(pid){
  var e = PUB.estado, repos = PUB_PROD[pid] || [];
  if (!e) return { listos:null, html:'<p class="hoja-aviso">— No sé qué tiene por publicar: ' + esc(PUB.error || 'aún lo leo') + '.</p>' };
  var rs = e.repos.filter(function(rp){ return repos.indexOf(rp.prod) >= 0; }), mal = rs.filter(function(rp){ return rp.error; });
  var listos = [], conOk = [], marcha = 0;
  rs.forEach(function(rp){ rp.prs.forEach(function(x){ if (x.estado === 'listo') listos.push(filaPub(rp, x, true)); else if (x.estado === 'programado') conOk.push(filaPub(rp, x, true)); else if (GRUPO_PUB[x.estado] === 'marcha') marcha++; }); });
  var nose = rs.some(function(rp){ return rp.prs.some(function(x){ return x.estado === 'nose'; }); });
  return { listos:mal.length || nose ? (listos.length || null) : listos.length,
    html:(conOk.length ? '<p class="pub-et"><b>Con tu OK</b> · ' + conOk.length + ' <span>Ya lo aprobaste</span></p><div class="filas">' + conOk.join('') + '</div>' : '') +
      (listos.length ? (conOk.length ? '<p class="pub-et"><b>Espera tu OK</b> · ' + listos.length + '</p>' : '') + '<div class="filas">' + listos.join('') + '</div>' : '') +
      mal.map(function(rp){ return '<p class="hoja-aviso">— No sé qué tiene ' + esc(rp.nombre) + ' por publicar: ' + esc(rp.error) + '.</p>'; }).join('') +
      (nose ? '<p class="hoja-aviso">— De algún cambio no sé si el freno lo deja pasar.</p>' : '') +
      (!listos.length && !mal.length && !nose ? '<p class="th-nota">Nada listo para la tanda.' + (marcha ? ' ' + marcha + (marcha === 1 ? ' cambio abierto, en marcha.' : ' cambios abiertos, en marcha.') : '') + '</p>' : marcha ? '<p class="th-nota">Y ' + marcha + (marcha === 1 ? ' cambio abierto, en marcha.' : ' cambios abiertos, en marcha.') + '</p>' : '') };
}
/* El cajón de ideas de un producto (antes, la sección «Ideas»): la idea sale de aquí cuando entra en el foco. */
function ideasProdHTML(p, ps){
  var cj = [], l = [], cajs = [];
  ps.forEach(function(x){ l = l.concat(ideasDe(x)); cj = cj.concat(cajonDe(x)); cajs = cajs.concat(D.cajones[x] || []); });
  if (!l.length && !cajs.length) return '';
  var abierto = CAJON_ABIERTO[p.id], todo = cj.length + l.length;
  var visC = abierto ? cj : cj.slice(0, 6), visT = abierto ? l : l.slice(0, Math.max(0, 6 - visC.length));
  return plegable('ideas-' + p.id, 'Sus ideas', 'Una idea sale de aquí cuando entra en el foco', todo || cajs.length,
    '<div class="filas">' + cajs.map(function(caj){ return '<div class="fila"><span class="f-n">' + caj.n + '</span><span class="f-t">' + esc(caj.t) + '</span><span class="f-der"><a class="btn btn-chico" href="' + TABLERO(caj.n) + '" target="_blank" rel="noopener noreferrer">Abrir en el tablero ' + ico('flecha') + '</a></span></div>'; }).join('') +
    visC.map(function(x){ var k = x.caj + ':' + x.idx; return '<div class="fila"><span class="punto-color" style="--c:' + colorP(p.id) + '"></span><span class="f-t">' + esc(x.texto) + '</span><span class="f-der">' + (PEDIDAS[k] ? '<span class="chip">Pedida al foco</span>' : '<button class="btn btn-chico" type="button" data-foco-cajon="' + k + '">Pasar al foco</button>') + '</span></div>'; }).join('') +
    visT.map(function(t){ return fila(t, PEDIDAS[t.n] ? '<span class="chip">Pedida al foco</span>' : '<button class="btn btn-chico" type="button" data-foco-idea="' + t.n + '">Pasar al foco</button>'); }).join('') +
    (todo > 6 ? '<button class="btn btn-chico" type="button" data-cajon="' + p.id + '" style="justify-self:start">' + (abierto ? 'Recoger' : 'Ver las ' + todo) + '</button>' : '') + '</div>');
}
var CAJON_ABIERTO = {}, FILTRO_PROD = {};
/* Lo que vuelve a fallar, delante de lo demás en su producto (#858), y lo publicado con fallo antes aún. */
function delanteVuelve(l){ var k = function(t){ return t.conFallo ? 0 : t.vuelve ? 1 : 2; }; return l.map(function(t, i){ return [t, i]; }).sort(function(a, b){ return k(a[0]) - k(b[0]) || a[1] - b[1]; }).map(function(x){ return x[0]; }); }
function prisaFecha(t){ return !!(t.f && !t.f.sinDia && dias(t) <= 1); }
function yaProd(t){ var y = yaDe(t); return { contestada:y.contestada, claude:y.claude, mal:(t.espera === 'jota' || t.decidir) && esMal(t) }; }
/* Cada producto, con las tarjetas de siempre (Jota, 10-dic: «que es como se veían antes»), en el orden y con los filtros de #851. */
function tarjetaProd(x){
  var des = x.des.map(T).filter(Boolean);
  return ticket(x.t, { f:x.d.filtros.join(' '), de:x.d.quien, porque:des.length ? 'Desbloquea ' + des.length + ': ' + des.map(function(d){ return d.t; }).join(' · ') : '' });
}
function hechoSemanaHTML(){
  var dias7 = []; for (var i = 6; i >= 0; i--) dias7.push(sumar(HOY, -i));
  var porD = {}; D.hechas.forEach(function(h){ porD[h.cerrada] = (porD[h.cerrada] || 0) + 1; });
  var max = Math.max.apply(null, dias7.map(function(d){ return porD[iso(d)] || 0; }).concat([1]));
  var barras = '<div class="barras-semana" role="img" aria-label="Tareas cerradas por día en los últimos siete días">' + dias7.map(function(d){ var v = porD[iso(d)] || 0; return '<div class="b"><span>' + v + '</span><i style="height:' + Math.max(3, Math.round(v / max * 70)) + 'px"></i><em>' + SEM[d.getDay()] + ' ' + d.getDate() + '</em></div>'; }).join('') + '</div>';
  var mis = TT.filter(function(t){ return t.hecha && !t.vista; });
  var lista = '<div class="filas" style="margin-top:14px">' + mis.map(function(t){ return fila(t, '<span class="chip">Desde el panel</span>'); }).join('') +
    D.hechas.filter(function(h){ return !HECHAS_AQUI.has(h.n); }).map(function(h){ return '<div class="fila"><span class="punto-color" style="--c:' + colorP(h.producto) + '"></span><span class="f-n">' + h.n + '</span><span class="f-t" style="color:var(--suave)">' + esc(h.t) + '</span><span class="f-der"><span class="chip">' + esc(fmtCorta(deIso(h.cerrada))) + '</span><a class="btn btn-chico" href="' + TABLERO(h.n) + '" target="_blank" rel="noopener" aria-label="Abrir la ' + h.n + ' en el tablero">' + ico('flecha') + '</a></span></div>'; }).join('') + '</div>';
  return '<section class="grupo"><div class="grupo-cab"><h2>Hecho en los últimos siete días</h2><span class="cnt mono">' + D.hechas.length + '</span></div>' + barras + lista + '</section>';
}
/* Este aparato: cuándo se leyó el tablero, cuándo caduca la llave y desconectarlo. */
/* GitHub no deja que el navegador lea cuándo caduca la llave. Se cuenta desde el día que se
   conectó este aparato. La llave del botón dura 90 días (desde el 2-dic; antes, 366); la primera que
   creó Jota, el 2-dic, dura 30: un aparato sin el dato (los de entonces) cuenta 30. Es una cuenta, y
   se dice así; el aviso de verdad es la tarea ⏰ del tablero. */
var DIAS_LLAVE = 90;
function diasLlave(){ if (!E.conectada) return null; var d = sumar(deIso(E.conectada), E.llaveDias || 30); return Math.round((d - HOY) / DIA); }
/* El interruptor del movimiento (3-dic, #768): se recuerda en este aparato. Si el sistema tiene
   «Reducir movimiento», el panel ya va quieto y se dice; el interruptor no lo puede encender. */
function filaMovimiento(){
  var sis = !!(MQ_MOV && MQ_MOV.matches);
  var txt = sis ? 'Quieto: este aparato tiene «Reducir movimiento»' : E.quieto ? 'Quieto: nada se mueve' : 'Con movimiento';
  return '<div class="fila" id="fila-movimiento"><span class="f-t">' + esc(txt) + '</span><span class="f-der">' + (sis ? '' :
    '<button class="btn btn-chico" type="button" data-movimiento aria-pressed="' + (!E.quieto) + '">' + (E.quieto ? 'Poner movimiento' : 'Quitar movimiento') + '</button>') + '</span></div>';
}
function cambiarMovimiento(){
  E.quieto = !E.quieto; guardar(); ponerQuieto(); movimientoLottie(); if (E.quieto) avisosQuietos();
  momoDeNoche(); /* el Momo dormido respira con !important: hay que quitarle «dormido» ya, no al minuto */
  var f = $('#fila-movimiento'); if (f){ f.outerHTML = filaMovimiento(); var b = $('[data-movimiento]'); if (b) b.focus({ preventScroll:true }); }
  tostada(E.quieto ? '<b>Panel quieto.</b> Nada se mueve en este aparato.' : '<b>Movimiento puesto.</b> Las pantallas y las listas se mueven un poco.');
}
/* Los días de trabajo: de qué BOE salen las fiestas y, si falta el de este año o el siguiente, que no se saben. */
function festivosHTML(){
  var y = HOY.getFullYear(), faltan = [y, y + 1].filter(function(a){ return !festivosSabidos(a); });
  var tengo = Object.keys(FESTIVOS).filter(festivosSabidos).map(function(a){ return a + ' (' + FESTIVOS[a].boe + ')'; }).join(' y ');
  return '<section class="grupo"><div class="grupo-cab"><h2>Días de trabajo</h2><span class="nota">De lunes a viernes, sin las fiestas de toda España ni las de la Región de Murcia</span></div><div class="filas">' +
    '<div class="fila"><span class="f-t">' + (LIBRE ? esc(textoLibre()) + ': hoy nada sale con prisa.' : 'Hoy es día de trabajo.') + ' Las fechas que caen en día libre cuentan el siguiente de trabajo.</span></div>' +
    '<div class="fila"><span class="f-t">' + (tengo ? 'Fiestas del BOE de ' + esc(tengo) + '.' : 'No tengo las fiestas de ningún año: solo cuento los fines de semana.') + (faltan.length ? ' <b>No tengo las de ' + esc(faltan.join(' ni ')) + '</b>: ahí solo cuento los fines de semana.' : '') + '</span></div></div></section>';
}
function aparatoHTML(){
  var cad = diasLlave(), cd = cad == null ? null : sumar(HOY, cad);
  return '<section class="grupo"><div class="grupo-cab"><h2>Este aparato</h2></div><div class="filas">' +
    '<div class="fila"><span class="f-t">Tablero leído ' + esc(textoLeido()) + '</span><span class="f-der"><button class="btn btn-chico" type="button" data-recargar>Leer ahora</button></span></div>' +
    filaMovimiento() +
    '<div class="fila"><span class="f-t">' + (cd ? 'Si la llave se creó con el botón del panel, caduca hacia el ' + esc(fmtLarga(cd)) + ' de ' + cd.getFullYear() : 'No sé cuándo se conectó este aparato, así que no sé cuándo caduca la llave') + '</span><span class="f-der"><button class="btn btn-chico" type="button" data-desconectar>Desconectar este aparato</button></span></div>' +
    '</div><p class="th-nota">Desconectar borra de este aparato la llave, la última lectura y sus avisos. Las tareas no cambian.</p></section>';
}



/* ================= apuntar en un segundo (Jota, 2-dic) =================
   Un botón (y «apunta …» en el buscador, o el dictado) y lo apuntado entra en el tablero como una
   tarea con `📥 buzon`: la primera sesión del día la clasifica (arranque.mjs la enseña). Lo de
   Jota va con <!-- panel -->: es suyo, una instrucción. «Deshacer» la cierra como «no planeada»
   (GitHub no deja borrar tareas con esta llave) y lo dice en un comentario. */
var AP_N = { abierta:false, oyendo:null, prod:null };
function hayVoz(){ return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function abrirApuntar(texto){
  if (!TAB){ tostada('<b>Primero conecta el panel.</b>', { gesto:'falta' }); return; }
  if (!$('#buscador').hidden) $('#buscador').hidden = true;
  var c = $('#apuntar'); AP_N.abierta = true; AP_N.prod = null;
  c.innerHTML = '<div class="velo" data-cerrar-apuntar></div><div class="apuntar-caja" role="dialog" aria-modal="true" aria-labelledby="apuntar-tit">' +
    '<div class="apuntar-cab">' + momo('var(--lima)', 46, { id:'momo-apuntar' }) + '<h2 id="apuntar-tit" class="titular">¿Qué apunto?</h2><button class="btn btn-chico" type="button" data-cerrar-apuntar aria-label="Cerrar">Esc</button></div>' +
    '<label class="oculto" for="apuntar-texto">Lo que quieres apuntar</label>' +
    '<textarea id="apuntar-texto" class="caja-texto" maxlength="4000" rows="3" placeholder="«Llamar a Molina por lo del CRM»…">' + esc(texto || '') + '</textarea>' +
    '<div class="apuntar-prods" role="group" aria-label="De qué es (si lo sabes)">' + PRODUCTOS.map(function(p){ return '<button type="button" class="chip-prod" data-apuntar-prod="' + p.id + '" aria-pressed="false" style="--c:' + colorP(p.id) + '"><span class="punto-color" style="--c:' + colorP(p.id) + '"></span>' + esc(p.nombre) + '</button>'; }).join('') + '</div>' +
    '<div class="apuntar-pie">' + (hayVoz() ? '<button class="btn" type="button" id="apuntar-voz" aria-pressed="false">🎙️ Dictar</button>' : '<span class="th-nota" style="margin:0;border:0;padding:0">Para dictar, usa el micrófono del teclado.</span>') +
    '<span class="espacio"></span><button class="btn btn-lima" type="button" id="apuntar-ok">Apuntar en el buzón</button></div>' +
    '<p class="th-nota">Entra en el tablero como «📥 buzón». La primera sesión del día lo ordena: si es un cambio lo hace, si es una tarea la clasifica.</p></div>';
  c.hidden = false; document.documentElement.classList.add('con-capa');
  var t = $('#apuntar-texto'); t.focus(); t.setSelectionRange(t.value.length, t.value.length);
}
function cerrarApuntar(){ pararVoz(); var c = $('#apuntar'); c.hidden = true; c.innerHTML = ''; AP_N.abierta = false; if ($('#capa-seccion').hidden && $('#capa-tarea').hidden) { document.documentElement.classList.remove('con-capa'); cifrasAlVolver(); } }
function pararVoz(){ if (AP_N.oyendo){ try { AP_N.oyendo.stop(); } catch (_) {} AP_N.oyendo = null; } } // callado: parar algo que ya paró no importa
function dictar(btn){
  if (AP_N.oyendo){ pararVoz(); return; }
  var R = window.SpeechRecognition || window.webkitSpeechRecognition, r = new R(), t = $('#apuntar-texto'), base = t.value ? t.value.replace(/\s*$/, ' ') : '';
  r.lang = 'es-ES'; r.interimResults = true; r.continuous = false;
  r.onresult = function(e){ var s = ''; for (var i = 0; i < e.results.length; i++) s += e.results[i][0].transcript; t.value = base + s; };
  r.onerror = function(e){ tostada('<b>No te he oído.</b> ' + esc(e.error === 'not-allowed' ? 'Este aparato no deja usar el micrófono aquí: usa el del teclado.' : 'Prueba otra vez o escríbelo.'), { gesto:'falta' }); };
  r.onend = function(){ AP_N.oyendo = null; if (btn.isConnected){ btn.setAttribute('aria-pressed', 'false'); btn.classList.remove('oyendo'); } };
  try { r.start(); AP_N.oyendo = r; btn.setAttribute('aria-pressed', 'true'); btn.classList.add('oyendo'); gesto($('#momo-apuntar'), 'parpadea'); }
  catch (e){ tostada('<b>No puedo dictar aquí.</b> Usa el micrófono del teclado.', { gesto:'falta' }); }
}
async function apuntar(btn){
  var t = $('#apuntar-texto'), txt = (t && t.value || '').trim();
  if (!txt){ t.focus(); return; }
  var titulo = tituloDeApunte(txt);
  if (!titulo){ t.focus(); tostada('<b>Dime qué apunto.</b> Escribe algo después de «apunta».', { gesto:'falta' }); return; }
  if (AP_N.enviando) return;
  AP_N.enviando = true; pararVoz(); ocupando(btn, true);
  var cuerpo = txt + '\n\n_Lo apuntó Jota desde el panel._';
  var nueva;
  try { nueva = await TAB.apuntar(titulo, conMarca(cuerpo), AP_N.prod); }
  catch (e){ AP_N.enviando = false; ocupando(btn, false); avisoError(e, 'No se ha apuntado'); return; }
  AP_N.enviando = false; ocupando(btn, false);
  gesto($('#momo-apuntar'), 'hecho');
  ISSUES.set(nueva.number, recortar(nueva));
  await espera(MOV() ? 350 : 0);
  cerrarApuntar();
  tostada('<b>Apuntado en el buzón</b> (' + nueva.number + '). La primera sesión lo ordena.', { gesto:'hecho', deshacer:function(){ deshacerApunte(nueva.number); } });
  refrescar();
}
async function deshacerApunte(nn){
  try { await TAB.cerrarSinHacer(nn, conMarca('Lo apunté sin querer: no hay que hacer nada.')); ISSUES.delete(nn); tostada('<b>Quitado del buzón.</b> Queda cerrada como «no hacer».', { gesto:'contenta' }); refrescar(); }
  catch (e){ avisoError(e, 'No se ha podido quitar'); }
}



/* ---------- la señal de vida del Mac ----------
   El vigía del Mac reescribe la tarea cerrada TAREA_SESIONES al menos cada 15 minutos (la rutina
   «Hazla ya» la lee para no pisar una sesión del Mac). El panel solo mira su hora, para decir en
   Avisos si el Mac da señales: con él apagado no salen avisos. La sección «Sesiones de IA» se quitó
   el 2-dic (Jota: «para esto tengo la aplicación de Claude»). */
var SES = { estado:null, error:null, leyendo:false, cuando:0 };
async function leerSesionesPanel(forzar){
  if (!TAB || SES.leyendo || (!forzar && Date.now() - SES.cuando < 60000)) return;
  SES.leyendo = true;
  try { var i = await TAB.sesiones(); var e = leerEstadoSesiones(i.body); if (!e) throw new Error('El Mac todavía no ha dado señales.'); SES.estado = e; SES.error = null; }
  catch (e){ SES.error = e.message || 'error'; }
  SES.leyendo = false; SES.cuando = Date.now();
  if (ruta.sec === 'avisos') refrescarSeccion();
}
function minutosDesde(ts){ return Math.round((Date.now() - Date.parse(ts)) / 60000); }
function horaTxt(ts){ var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function haceTxt(ts){
  if (!ts) return '';
  var m = minutosDesde(ts); if (m < 1) return 'ahora';
  if (m < 60) return 'hace ' + m + ' min';
  var d = new Date(ts); if (iso(d) === iso(new Date())) return 'a las ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  return 'el ' + fmtCorta(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
}



/* ================= ¿avanzamos o se acumula? (Jota, 2-dic) =================
   Cuántas tareas entran y salen hechas cada semana (el buscador del tablero, una consulta), cuántas
   había abiertas al acabar cada una y cómo va el foco del mes. Lo que no se pudo contar, «—». */
var AVN = { filas:null, error:null, cuando:0, leyendo:false };
var SEMANAS_AV = 10;
async function leerAvance(forzar){
  if (!TAB || AVN.leyendo || (!forzar && (AVN.filas || AVN.error) && Date.now() - AVN.cuando < (AVN.error ? 60000 : 600000))) return;
  AVN.leyendo = true;
  var sem = semanasAtras(HOY, SEMANAS_AV);
  try { var d = await TAB.semanas(sem); AVN.filas = serieSemanas(sem, d, ISSUES.size); AVN.error = null; AVN.cuando = Date.now(); }
  catch (e){ AVN.error = e.message || 'error'; AVN.cuando = Date.now(); }
  AVN.leyendo = false;
  if (ruta.sec === 'vamos') refrescarSeccion();
  pintarPila();
}
function fechaSem(s){ return fmtCorta(deIso(s)); }
function graficaBarras(filas){
  var W = 640, H = 220, izq = 34, abajo = 30, arriba = 14, n = filas.length, ancho = (W - izq - 8) / n;
  var max = Math.max.apply(null, filas.map(function(f){ return Math.max(f.entran || 0, f.hechas || 0); }).concat([5]));
  var tope = Math.ceil(max / 10) * 10, y = function(v){ return arriba + (H - arriba - abajo) * (1 - v / tope); };
  var lineas = [0, tope / 2, tope].map(function(v){ return '<line x1="' + izq + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" class="g-guia"/><text x="' + (izq - 6) + '" y="' + (y(v) + 4) + '" class="g-eje" text-anchor="end">' + v + '</text>'; }).join('');
  var barras = filas.map(function(f, i){
    var x = izq + i * ancho, b = Math.min(18, (ancho - 10) / 2);
    var e = f.entran == null ? '' : '<rect x="' + (x + ancho / 2 - b - 1) + '" y="' + y(f.entran) + '" width="' + b + '" height="' + (y(0) - y(f.entran)) + '" rx="3" class="g-entran"><title>Entraron ' + f.entran + '</title></rect>';
    var h = f.hechas == null ? '' : '<rect x="' + (x + ancho / 2 + 1) + '" y="' + y(f.hechas) + '" width="' + b + '" height="' + (y(0) - y(f.hechas)) + '" rx="3" class="g-salen"><title>Salieron hechas ' + f.hechas + '</title></rect>';
    var et = (i % 2 === (n - 1) % 2) || n <= 6 ? '<text x="' + (x + ancho / 2) + '" y="' + (H - 10) + '" class="g-eje" text-anchor="middle">' + esc(f.actual ? 'esta' : fechaSem(f.desde)) + '</text>' : '';
    return e + h + et;
  }).join('');
  return '<svg class="grafica" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tareas que entran y que salen hechas, por semana">' + lineas + barras + '</svg>';
}
function graficaLinea(filas){
  var W = 640, H = 160, izq = 34, abajo = 26, arriba = 14, n = filas.length, paso = (W - izq - 16) / Math.max(1, n - 1);
  var vals = filas.map(function(f){ return f.abiertas; }).filter(function(v){ return v != null; });
  if (vals.length < 2) return '';
  var mn = Math.floor(Math.min.apply(null, vals) / 10) * 10, mx = Math.ceil(Math.max.apply(null, vals) / 10) * 10 || 10;
  if (mx === mn) mx = mn + 10;
  var y = function(v){ return arriba + (H - arriba - abajo) * (1 - (v - mn) / (mx - mn)); };
  var pts = filas.map(function(f, i){ return f.abiertas == null ? null : [izq + 8 + i * paso, y(f.abiertas), f]; }).filter(Boolean);
  var d = pts.map(function(p, i){ return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  var guia = [mn, mx].map(function(v){ return '<line x1="' + izq + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" class="g-guia"/><text x="' + (izq - 6) + '" y="' + (y(v) + 4) + '" class="g-eje" text-anchor="end">' + v + '</text>'; }).join('');
  var ult = pts[pts.length - 1];
  return '<svg class="grafica" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tareas abiertas al acabar cada semana">' + guia + '<path d="' + d + '" class="g-linea"/>' +
    pts.map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" class="g-punto"><title>' + p[2].abiertas + ' abiertas</title></circle>'; }).join('') +
    '<text x="' + Math.min(W - 4, ult[0]) + '" y="' + (ult[1] - 10) + '" class="g-valor" text-anchor="end">' + ult[2].abiertas + '</text></svg>';
}
function veredictoAvance(f){
  var esta = f[f.length - 1], ant = f[f.length - 2];
  if (!ant || ant.entran == null || ant.cerradas == null) return 'No he podido contar la semana pasada.';
  var neto = ant.entran - ant.cerradas;
  var s = 'La semana pasada entraron ' + n(ant.entran) + ' tareas y salieron ' + n(ant.cerradas) + ' (' + n(ant.hechas == null ? '—' : ant.hechas) + ' hechas). ';
  s += neto > 0 ? 'El tablero creció en ' + n(neto) + '.' : neto < 0 ? 'El tablero bajó en ' + n(-neto) + '. Vamos ganando.' : 'Quedó igual.';
  if (esta && esta.entran != null && esta.cerradas != null) s += ' Esta semana, de momento: ' + esta.entran + ' entran y ' + esta.cerradas + ' salen.';
  return s;
}
function seccionAvance(r){
  r.titulo = '¿Avanzamos?';
  r.sub = 'Lo que entra y lo que sale del tablero cada semana.';
  var f = AVN.filas;
  if (!f){
    r.cuerpo = AVN.error ? '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>No he podido contar las semanas: ' + esc(AVN.error) + ' <button class="btn btn-chico" type="button" data-avance-releer>Probar otra vez</button></span></div>' : '<p class="th-nota cargando">Contando las semanas…</p>';
    r.despues = function(){ leerAvance(); }; return r;
  }
  var ant = f[f.length - 2] || {};
  r.cuentas = cuenta(ant.entran, 'entraron', 'v1') + cuenta(ant.cerradas, 'salieron', 'v2') + cuenta(f[f.length - 1].abiertas, 'abiertas', 'v3');
  var tabla = '<details class="plegado"><summary><b>Las cifras de cada semana</b></summary><div class="md-tabla"><table><thead><tr><th>Semana</th><th>Entran</th><th>Hechas</th><th>Cerradas</th><th>Abiertas al final</th></tr></thead><tbody>' +
    f.slice().reverse().map(function(x){ var q = function(v){ return v == null ? '—' : v; }; return '<tr><td>' + esc(x.actual ? 'Esta (hasta hoy)' : 'Del ' + fechaSem(x.desde) + ' al ' + fechaSem(x.hasta)) + '</td><td>' + q(x.entran) + '</td><td>' + q(x.hechas) + '</td><td>' + q(x.cerradas) + '</td><td>' + q(x.abiertas) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
  r.cuerpo = '<div class="parte-mini">' + momo('var(--lima)', 46, { vivo:false, estado:(ant.entran > ant.cerradas ? 'falta' : 'contenta') }) + '<div class="burbuja">' + veredictoAvance(f) + '</div></div>' +
    '<section class="grupo"><div class="grupo-cab"><h2>Entran y salen, cada semana</h2><span class="leyenda"><i class="l-entran"></i>entran <i class="l-salen"></i>salen hechas</span></div>' + graficaBarras(f) + '</section>' +
    '<section class="grupo"><div class="grupo-cab"><h2>Abiertas al acabar cada semana</h2><span class="nota">Si baja, avanzamos</span></div>' + graficaLinea(f) + '</section>' +
    tabla +
    '<p class="th-nota">«Salen» son las cerradas; «hechas», las cerradas como hechas (sin las de «no hacer»). Lo cuenta el buscador de GitHub' + (AVN.cuando ? ', ' + esc(haceTxt(new Date(AVN.cuando).toISOString())) : '') + '.</p>';
  r.despues = function(){ leerAvance(); };
  return r;
}



/* ================= la salud de cada producto (Jota, 2-dic) =================
   La escribe el Mac en la tarea cerrada #734 (el Comprobador, el Cuidador y los errores de MomoCheck);
   el panel solo la lee. Un semáforo por producto; lo que no se pudo mirar, en rojo. */
var SAL = { estado:null, error:null, cuando:0, leyendo:false };
async function leerSaludPanel(forzar){
  /* Freno también si falló (si no, pintar → leer → fallar → pintar sería un bucle sin fin). */
  if (!TAB || SAL.leyendo || (!forzar && (SAL.estado || SAL.error) && Date.now() - SAL.cuando < (SAL.error ? 60000 : 300000))) return;
  SAL.leyendo = true;
  try { var i = await TAB.salud(); var e = leerSalud(i.body); if (!e) throw new Error('El Mac todavía no ha escrito cómo están los productos.'); SAL.estado = e; SAL.error = null; }
  catch (e){ SAL.error = e.message || 'error'; }
  SAL.cuando = Date.now();
  SAL.leyendo = false;
  if (ruta.sec === 'vamos' || ruta.sec === 'publicar' || esProducto(ruta.sec)) refrescarSeccion(); /* «Por publicar» lee de ella las funciones de MomoCheck */
  pintarPila();
}
var ORDEN_EST = { rojo:0, ambar:1, ello:2, info:3, ok:4 };
/* Sin nada mirado, no hay semáforo («—»), nunca un verde. Lo que tiene su tarea abierta no es rojo ni
   amarillo: «En ello» (Jota, 3-dic: «si yo veo esos errores, me da la impresión de que no están solucionados»). */
/* Lo de la salud de un producto que va en su baldosa: lo rojo sin tarea y lo que el Mac no pudo mirar (las sondas
   que fallaron son de MomoIA). null si aún no se ha leído. */
function saludDeProd(pid){
  var e = SAL.estado; if (!e) return null;
  var lc = lineasSalud(e), l = [];
  (SECCION_PROD[pid] || [pid]).forEach(function(x){ l = l.concat(lineasDe(e, x, lc)); });
  return { sem:semaforo(l), rojos:l.filter(function(x){ return !x.tarea && x.estado === 'rojo'; }).length, noMirado:pid === 'negocio' ? (e.fallos || []).length : 0 };
}
/* A dónde lleva «#salud»: el primer producto con algo en rojo o sin mirar; si no, la portada. */
function destinoSalud(){
  var ids = Object.keys(SECCION_PROD), sd = ids.map(saludDeProd);
  for (var i = 0; i < ids.length; i++) if (sd[i] && (sd[i].rojos > 0 || sd[i].noMirado > 0)) return 'producto-' + ids[i];
  return 'inicio';
}
function semaforo(l){
  var mal = l.filter(function(x){ return !x.tarea; });
  return !l.length ? 'nada' : mal.some(function(x){ return x.estado === 'rojo'; }) ? 'rojo' : mal.some(function(x){ return x.estado === 'ambar'; }) ? 'ambar' : l.some(function(x){ return x.tarea && (x.estado === 'rojo' || x.estado === 'ambar'); }) ? 'ello' : 'ok';
}
/* Las líneas con su clave y su tarea. Solo se sabe qué tarea mira cada una si las tareas leídas traen
   sus marcas (lo guardado de antes del 3-dic no): si no, ninguna sale «En ello». */
function lineasSalud(e){
  var saber = TT.length > 0 && TT.every(function(t){ return t.salud !== undefined; });
  SAL.saber = saber;
  var tareas = saber ? TT.filter(function(t){ return !t.hecha && t.salud && t.salud.length; }).map(function(t){ return { n:t.n, salud:t.salud }; }) : null;
  return lineasConTarea(e.lineas, tareas);
}
/* Las líneas de un producto (sin las de los clientes, que van aparte), con los errores de pantalla de
   MomoCheck como «para mirar». */
function lineasDe(e, pid, lc){
  var l = (lc || lineasSalud(e)).filter(function(x){ return x.producto === pid && x.fuente !== 'clientes'; });
  if (pid === 'momocheck' && e.momocheck && e.momocheck.errores.some(function(x){ return x.n > 0; })) l = l.concat([{ estado:'ambar', texto:'Errores en las pantallas esta semana', producto:'momocheck' }]);
  return l;
}
var SEM_TXT = { rojo:'🔴 Algo no va bien', ambar:'🟡 Hay que mirar algo', ello:'⚪ En ello', ok:'🟢 Todo bien' };
/* La salud de un producto (antes, la sección «Salud», 2-dic): su semáforo, lo que va mal arriba y lo que va bien
   plegado; los errores de pantalla de MomoCheck y cómo usan la app sus clientes. Lo que no se pudo mirar, en MomoIA. */
function saludProdHTML(pid, ps){
  var e = SAL.estado;
  if (!e) return '<section class="grupo salud-prod" id="su-salud"><div class="grupo-cab"><h2>Su salud</h2><span class="cnt mono">—</span></div><p class="hoja-aviso">— No sé cómo está: ' + esc(SAL.error || 'aún leo lo que dejó el Mac') + '.</p></section>';
  var viejo = minutosDesde(e.leido) > 90;
  var lc = lineasSalud(e); SAL.lc = lc;
  var mc = e.momocheck, errHTML = '';
  if (mc){
    errHTML = '<div class="salud-err"><b>Errores en las pantallas de MomoCheck (7 días):</b> ' + (mc.errores.length ? '' : 'ninguno.') + '</div>' +
      (mc.errores.length ? '<div class="filas">' + mc.errores.map(function(x){ return '<div class="fila salud-ambar"><span class="f-t"><b>' + esc(x.empresa) + '</b>' + (x.n ? ' · ' + x.n + (x.n === 1 ? ' vez' : ' veces') : '') + (x.ultimo ? ', la última ' + esc(haceTxt(x.ultimo)) : '') + '</span></div>'; }).join('') + '</div>' +
        '<p class="th-nota">Para verlos enteros y vaciarlos: en MomoCheck, entra como superadmin y abre la pestaña «Salud».</p>' : '');
  }
  /* Una línea: lo que tiene tarea, en gris con «En ello», su enlace y su «👉 Tú»; un rojo sin tarea, con
     «Abrir tarea» al lado (la crea con la marca, y pasa a «En ello»). */
  var fila = function(x){
    var t = x.tarea ? T(x.tarea) : null;
    if (x.tarea && (x.estado === 'rojo' || x.estado === 'ambar')) return '<div class="fila salud-ello"><span class="salud-punto" aria-hidden="true"></span><span class="f-t">' + esc(x.texto) +
      '<span class="sl-ello">En ello · <button type="button" data-tarea="' + x.tarea + '">ver la tarea ' + x.tarea + '</button></span>' + (t ? lineaTu(t, true) : '') + '</span></div>';
    return '<div class="fila salud-' + x.estado + '"><span class="salud-punto" aria-hidden="true"></span><span class="f-t">' + esc(x.texto) + '</span>' +
      /* «Abrir tarea» solo si se sabe que no la tiene: con las tareas sin leer, o con la clave repetida, no. */
      (x.estado === 'rojo' && !x.tarea && x.fuente !== 'clientes' && x.clave && SAL.saber && !x.repetida ? '<span class="f-der"><button class="btn btn-chico" type="button" data-salud-tarea="' + esc(x.clave) + '">Abrir tarea</button></span>' : '') + '</div>';
  };
  /* Los del Cuidador vienen como «Empresa · 20 € · fichan 3 de 4» y justo debajo «Empresa: lo que pasa»:
     se juntan en una ficha por cliente EN SU ORDEN (si no, el detalle de un cliente podía caer en la ficha
     de otro con el mismo nombre tapado). Son información, no fallos (3-dic): sin colores de alarma. */
  var fichasClientes = function(l){
    var grupos = [], cab = null;
    l.forEach(function(x){
      var m = x.texto.match(/^([^:·]{2,80}?) · (.+)$/), d = cab && x.texto.indexOf(cab.nombre + ': ') === 0;
      if (m){ cab = { nombre:m[1], meta:m[2], items:[] }; grupos.push(cab); }
      else if (d) cab.items.push(x.texto.slice(cab.nombre.length + 2));
      else { cab = null; grupos.push(x); }
    });
    return grupos.map(function(c){ return c.items ? '<div class="fila salud-cli salud-info"><span class="f-t"><span class="sc-cab"><b>' + esc(c.nombre) + '</b><span class="sc-meta">' + esc(c.meta) + '</span></span>' + (c.items.length ? '<ul>' + c.items.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') + '</span></div>' : '<div class="fila salud-info"><span class="salud-punto" aria-hidden="true"></span><span class="f-t">' + esc(c.texto) + '</span></div>'; }).join('');
  };
  var orden = function(a, b){ return ORDEN_EST[a.tarea ? 'ello' : a.estado] - ORDEN_EST[b.tarea ? 'ello' : b.estado]; };
  var l = [];
  ps.forEach(function(x){ l = l.concat(lineasDe(e, x, lc)); });
  var sm = semaforo(l);
  var malos = l.filter(function(x){ return x.estado === 'rojo' || x.estado === 'ambar'; }).sort(orden), resto = l.filter(function(x){ return x.estado === 'ok' || x.estado === 'info'; }).sort(orden);
  var cli = lc.filter(function(x){ return x.fuente === 'clientes' && ps.indexOf(x.producto) >= 0; });
  var fallos = pid === 'negocio' ? e.fallos : [];
  var pedido = SAL.pedido && Date.parse(e.leido) < SAL.pedido;
  var mirar = '<div class="salud-mirar"><button class="btn btn-chico' + (pedido ? '' : ' btn-lima') + '" type="button" data-salud-mirar' + (pedido ? ' disabled' : '') + '>' + (pedido ? 'Pedido: tu Mac lo mira…' : 'Mirar ahora') + '</button><span>' +
    (pedido ? 'Lo pediste a las ' + esc(horaTxt(SAL.pedido)) + '. Tu Mac lo recoge en unos 5 minutos si está encendido, y esto se pone al día solo.' : 'Leído ' + esc(haceTxt(e.leido)) + '. El Mac lo mira cada media hora, de 7 a 22.') + '</span></div>';
  return '<section class="grupo salud-prod" id="su-salud" style="--c:' + colorP(pid) + '"><div class="grupo-cab"><h2>Su salud</h2><span class="chip salud-chip-' + sm + '">' + (SEM_TXT[sm] || '— Sin nada mirado') + '</span></div>' +
    (viejo ? '<p class="hoja-aviso"><b>Esto es de ' + esc(haceTxt(e.leido)) + '.</b> El Mac lo mira cada media hora, de 7 a 22; si está apagado, no lo actualiza.</p>' : '') +
    (fallos.length ? '<div class="filas">' + fallos.map(function(f){ return '<div class="fila salud-rojo"><span class="salud-punto"></span><span class="f-t"><b>No se pudo mirar:</b> ' + esc(f) + '</span></div>'; }).join('') + '</div>' : '') +
    (malos.length ? '<div class="filas">' + malos.map(fila).join('') + '</div>' : '') +
    (ps.indexOf('momocheck') >= 0 ? errHTML : '') +
    (resto.length ? '<details class="plegado"><summary><b>Lo que va bien</b><span class="cnt mono">' + resto.length + '</span></summary><div class="filas">' + resto.map(fila).join('') + '</div></details>' : '') +
    (cli.length ? '<details class="plegado"><summary><b>Sus clientes</b><span class="nota">Cómo usan la app. Es información, no un fallo</span><span class="cnt mono">' + cli.length + '</span></summary><div class="filas">' + fichasClientes(cli) + '</div></details>' : '') +
    mirar + '</section>';
}
async function mirarSaludAhora(btn){
  if (SAL.pidiendo) return;
  SAL.pidiendo = true; ocupando(btn, true);
  try { await TAB.comentar(TAREA_SALUD, conMarca(textoMirarSalud())); }
  catch (e){ avisoError(e, 'No se ha pedido'); return; }
  finally { SAL.pidiendo = false; ocupando(btn, false); }
  SAL.pedido = Date.now();
  tostada('<b>Pedido a tu Mac.</b> Lo mira en unos minutos si está encendido; aquí se pone al día solo.', { gesto:'contenta' });
  refrescarSeccion(); pintarPila();
  clearInterval(SAL.reloj);
  SAL.reloj = setInterval(function(){
    var listo = SAL.estado && Date.parse(SAL.estado.leido) >= SAL.pedido;
    if (listo || Date.now() - SAL.pedido > 20 * 60000){
      clearInterval(SAL.reloj);
      if (listo) tostada('<b>Salud al día.</b> Tu Mac acaba de mirarla.', { gesto:'hecho' });
      else tostada('<b>Tu Mac no ha contestado</b> en 20 minutos: puede que esté apagado o dormido.', { gesto:'falta' });
      SAL.pedido = null; if (esProducto(ruta.sec)) refrescarSeccion();
      return;
    }
    leerSaludPanel(true);
  }, 60000);
}
/* «Abrir tarea» junto a un rojo que nadie mira: una tarea al buzón, con la marca de su aviso. */
async function abrirTareaSalud(clave, btn){
  var x = (SAL.lc || []).filter(function(l){ return l.clave === clave; })[0];
  if (!x || x.tarea || x.repetida || !SAL.saber || SAL.abriendo) return;
  SAL.abriendo = true; ocupando(btn, true);
  var nueva;
  try { nueva = await TAB.apuntar('Salud: ' + (x.texto.length > 110 ? x.texto.slice(0, 108) + '…' : x.texto), conMarca(textoTareaSalud(x)), x.producto); }
  catch (e){ avisoError(e, 'No se ha abierto'); return; }
  finally { SAL.abriendo = false; ocupando(btn, false); }
  ISSUES.set(nueva.number, recortar(nueva));
  tostada('<b>Tarea abierta</b> (' + nueva.number + '). Va al buzón; la primera sesión la ordena. Mientras, sale «En ello».', { gesto:'hecho', deshacer:function(){ deshacerApunte(nueva.number); } });
  refrescar();
}



/* ================= Informes: las tareas programadas y lo que proponen (Jota, 4-dic) =================
   Sustituye a «Documentos» (Jota: «esta es más útil y ya pierde sentido»). Cada tarea programada con su
   próxima hora, si corrió a la suya y el resumen de su último informe; al abrir el informe, sus
   propuestas con sus botones. El contrato con las rutinas: `claude-global/rutinas/INFORMES.md` del centro.
   - El rastro de cada pasada se lee de la tarea cerrada TAREA_INFORMES (#779), los últimos 75 días.
   - De cada último informe se lee su texto; los comentarios, solo si trae propuestas (para saber cuáles
     contestó Jota). Lo que no se pudo leer se dice; nunca se da por «al día». */
/* `cuando`: el último intento (para el freno); `leido`: la última lectura buena (para el «de cuándo es» y para no
   pintar en rojo lo que pasó después); `ver`: sube con cada respuesta de aquí (una lectura que empezó antes no la pisa). */
var INF = { rastros:null, error:null, leyendo:false, cuando:0, leido:0, ver:0, gen:0, inf:new Map(), prev:null, dentro:false };
var CLAVE_VISTO_INF = 'panel-informes-visto';
function vistoInformes(){
  try { var v = localStorage.getItem(CLAVE_VISTO_INF); if (v) return v; localStorage.setItem(CLAVE_VISTO_INF, new Date().toISOString()); } catch (_) {} // callado: sin almacenamiento, nada sale como «nuevo»
  return new Date().toISOString();
}
async function leerInformesPanel(forzar){
  /* Con freno también al fallar: si no, pintar → leer → fallar → pintar sería un bucle. */
  if (!TAB || INF.leyendo || (!forzar && Date.now() - INF.cuando < (INF.error ? 60000 : 600000))) return;
  INF.leyendo = true;
  var gen = INF.gen, ver = INF.ver, rastros = null, err = null, inf = new Map(), empezo = Date.now();
  try {
    var coms = await TAB.rastros(new Date(Date.now() - 75 * DIA).toISOString());
    rastros = coms.map(leerRastro).filter(Boolean);
    var est = estadoRutinas(rastros, Date.now()), nums = [];
    est.forEach(function(r){ if (r.informe && nums.indexOf(r.informe.tarea) < 0) nums.push(r.informe.tarea); });
    await Promise.all(nums.map(async function(nn){
      try {
        var i = await TAB.tarea(nn);
        if (!i || i.pull_request){ inf.set(nn, { error:'no es una tarea' }); return; }
        var prop = leerPropuestas(i.body), c = prop ? await TAB.comentarios(nn) : null;
        inf.set(nn, { issue:i, prop:prop, resp:c ? leerRespuestas(c) : new Map(), coms:c });
      } catch (e){ inf.set(nn, { error:e.message || 'error' }); }
    }));
  } catch (e){ err = e.message || 'error'; }
  INF.leyendo = false;
  if (gen !== INF.gen) return; /* se desconectó mientras leía: no se guarda nada */
  if (rastros){ INF.rastros = rastros; INF.leido = empezo; INF.error = null; if (ver === INF.ver) INF.inf = inf; else setTimeout(function(){ leerInformesPanel(true); }, 0); } else INF.error = err;
  INF.cuando = Date.now();
  if ((ruta.sec === 'vamos' || ruta.sec === 'todo' || esProducto(ruta.sec)) && ruta.tarea == null) refrescarDeFondo(); /* «Te toca» cuenta sus propuestas */
  actualizarParte(); /* el parte dice cuántas te tocan, y eso cuenta las propuestas de los informes */
  /* Una ficha abierta que esperaba al diario («Mirando si es el informe…») se repinta. */
  if (ruta.tarea != null && DET.has(ruta.tarea)) pintarDetalle(ruta.tarea);
  pintarPila();
}
/* Lo que ya se sabe de un informe: lo leído al abrir la tarea (más nuevo) o lo leído para la sección. */
function datosInforme(nn){
  var d = DET.get(nn), x = INF.inf.get(nn);
  if (d && d.estado === 'ok' && d.issue){ var p = leerPropuestas(d.issue.body); return { issue:d.issue, prop:p, resp:leerRespuestas(d.coms), coms:d.coms, fresco:true }; }
  return x && !x.error ? x : null;
}
function porContestar(x){ return x && x.prop && x.prop.ok && x.issue && x.issue.state === 'open' ? x.prop.lista.filter(function(p){ return !x.resp.has(p.n); }).length : 0; }
function estadoInformes(){
  if (!INF.rastros) return null;
  var est = estadoRutinas(INF.rastros, Date.now(), null, INF.leido);
  /* Un plazo pasó después de la última lectura: se vuelve a mirar (con el freno de siempre). */
  if (est.some(function(r){ return r.ultima && r.ultima.estado === 'sin-leer'; })) setTimeout(function(){ leerInformesPanel(); }, 0);
  return est;
}
/* Las cuentas de la baldosa y la tarjeta: en rojo, propuestas por contestar (null si no se sabe) y nuevos. */
function cuentasInformes(){
  var est = estadoInformes(); if (!est) return null;
  var pend = 0, sabe = true, nuevos = 0, prev = INF.prev || vistoInformes();
  est.forEach(function(r){
    if (r.informe){ var x = INF.inf.get(r.informe.tarea); if (!x || x.error) sabe = false; else pend += porContestar(x); }
    if (r.ultimoRastro && new Date(r.ultimoRastro.cuando).toISOString() > prev) nuevos++;
  });
  return { est:est, rojos:rutinasEnRojo(est).length, pend:sabe ? pend : null, nuevos:nuevos };
}
/* «hoy a las 9:43», «mañana a las 0:07», «el lunes a las 8:31», «el 1-ene a las 9:13» (hora de este aparato). */
function cuandoInf(ms){
  var d = new Date(ms), dia = new Date(d.getFullYear(), d.getMonth(), d.getDate()), k = Math.round((dia - HOY) / DIA), h = d.getHours() + ':' + pad(d.getMinutes());
  if (k === 0) return 'hoy a las ' + h;
  if (k === 1) return 'mañana a las ' + h;
  if (k === -1) return 'ayer a las ' + h;
  if (k > 1 && k < 7) return 'el ' + SEM_L[d.getDay()] + ' a las ' + h;
  return 'el ' + fmtCorta(dia) + ' a las ' + h;
}
var LUZ_INF = { verde:'verde', amarillo:'amarillo', rojo:'rojo', falta:'rojo', 'sin-estado':'gris', ahora:'gris', antes:'gris', 'sin-leer':'gris' };
function luzDe(o){ return !o ? 'gris' : o.tarde && o.estado === 'verde' ? 'amarillo' : LUZ_INF[o.estado]; }
var DICE_INF = { verde:'bien', amarillo:'a medias o no tocaba', rojo:'algo falló', 'sin-estado':'no dice cómo fue' };
function estadoPasadaTxt(o){
  if (!o) return 'Todavía no le ha tocado.';
  if (o.estado === 'falta') return '<b>No ha corrido:</b> tocaba ' + esc(cuandoInf(o.ini)) + ' y no ha dejado rastro.';
  if (o.estado === 'ahora') return 'Le toca ahora (desde ' + esc(cuandoInf(o.ini)) + ').';
  if (o.estado === 'sin-leer') return 'Tocaba ' + esc(cuandoInf(o.ini)) + '. Aún no he podido mirar si corrió' + (INF.error ? ' (' + esc(INF.error) + ')' : '') + '.';
  if (o.estado === 'antes') return '— No se sabe: tocaba ' + esc(cuandoInf(o.ini)) + ', antes de que las rutinas apuntaran cuándo corren (desde el 4-dic).';
  return 'Corrió ' + esc(cuandoInf(o.rastro.cuando)) + ' · ' + DICE_INF[o.estado] + (o.tarde ? ' · <b>tarde</b>: tocaba ' + esc(cuandoInf(o.ini)) : '') + '.';
}
/* Las tres líneas del informe: la del rastro y, del resumen de la tarea, lo que cambia, lo hecho, lo que falta
   o lo que te toca. Sin resumen, las primeras líneas de su texto. */
function lineasInforme(r, x){
  var l = [];
  if (r.ultimoRastro && r.ultimoRastro.linea) l.push(enLinea(r.ultimoRastro.linea));
  if (x && x.issue){
    var res = leerResumen(x.issue.body);
    if (res) [['¿Qué cambia?', res.cambia], ['Hecho', res.hecho], ['Falta', res.falta], ['Tú', res.tu]].forEach(function(y){ if (y[1] && l.length < 3) l.push('<b>' + y[0] + '</b> ' + enLinea(recorta(sinFormato(sinMarcas(y[1])), 200))); });
    else String(x.issue.body || '').replace(/<!--[\s\S]*?-->/g, '').split('\n').map(function(s){ return sinFormato(s.replace(/^[#>*\-\s]+/, '')); }).filter(Boolean).slice(0, 3 - l.length).forEach(function(s){ l.push(enLinea(s.length > 200 ? s.slice(0, 199) + '…' : s)); });
  }
  return l.slice(0, 3);
}
function recorta(s, n){ return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function hallazgoHTML(h, nn, x){
  var boton = '';
  if (h.tarea) boton = '<button class="btn btn-chico" type="button" data-inf-abrir="' + h.tarea + '">Abrir ' + ico('flecha') + '</button>';
  else if (h.propuesta){
    var p = x.prop && x.prop.ok ? x.prop.lista.filter(function(q){ return q.n === h.propuesta; })[0] : null, rr = p && x.resp ? x.resp.get(p.n) : null;
    if (!p) boton = '<span class="inf-hall-nota">No encuentro su propuesta: ábrela en el informe.</span>';
    else if (rr) boton = '<span class="chip ' + (rr.accion === 'no' ? '' : 'ok') + '">' + QUE_ACCION[rr.accion] + '</span>' + (rr.tarea ? ' <button class="btn btn-chico" type="button" data-inf-abrir="' + rr.tarea + '">Ver la tarea ' + rr.tarea + '</button>' : '');
    else if (x.issue.state !== 'open') boton = '<span class="inf-hall-nota">El informe está cerrado: esta propuesta ya no se contesta.</span>';
    else if (x.coms) boton = '<span class="inf-hall-nota">Propuesta ' + p.n + ': «' + esc(p.titulo) + '»</span><span class="prop-botones">' + ['foco', 'urgente', 'cajon', 'no'].filter(function(a){ return a !== 'urgente' || puedeUrgente(p); }).map(function(a){
      return '<button class="btn btn-chico' + (a === p.sugiero ? ' btn-lima' : '') + '" type="button" data-prop="' + nn + ':' + p.n + ':' + a + '" data-prop-t="' + esc(p.titulo) + '">' + QUE_ACCION[a] + '</button>'; }).join('') + '</span>';
  }
  return '<li class="inf-hall"><b>' + esc(h.titulo) + '</b>' + (h.detalle ? '<span class="inf-hall-det">' + esc(h.detalle) + '</span>' : '') + (boton ? '<div class="inf-hall-acc">' + boton + '</div>' : '') + '</li>';
}
function fichaInforme(r, prev){
  var u = r.ultima && (r.ultima.estado === 'ahora' || r.ultima.estado === 'sin-leer') && r.historia[1] ? r.historia[1] : r.ultima;
  var ahora = r.ultima && r.ultima.estado === 'ahora', sinLeer = r.ultima && r.ultima.estado === 'sin-leer';
  var nn = r.informe ? r.informe.tarea : null, x = nn ? INF.inf.get(nn) : null, pend = porContestar(x);
  var nuevo = r.ultimoRastro && new Date(r.ultimoRastro.cuando).toISOString() > prev;
  var luz = luzDe(u), cerrar = x && !x.error && x.issue && x.issue.state === 'open' && x.prop && todasContestadas(x.prop, x.resp);
  var chips = (nuevo ? '<span class="chip ia">Nuevo</span>' : '') + (pend ? '<span class="chip tuya">' + pend + (pend === 1 ? ' propuesta' : ' propuestas') + ' por contestar</span>' : '') +
    (x && x.prop && !x.prop.ok ? '<span class="chip tarde">Propuestas que no se leen</span>' : '') + (cerrar ? '<span class="chip tarde">Contestado, sin cerrar</span>' : '');
  /* Si la última pasada no abrió informe, el que hay es de antes: no se mezclan sus líneas con las de esta. */
  var por = x && !x.error && x.issue && r.informeEsUltimo ? leerPortada(x.issue.body) : null, suya = por && por.ok && por.rutina === r.clave;
  /* La portada de otra rutina (noche y fin de semana comparten la #474): su texto no es de esta, no se enseña. */
  var lin = lineasInforme(r, x && !x.error && r.informeEsUltimo && !(por && por.ok && !suya) ? x : null);
 if (por && por.ok && !suya) chips += '<span class="chip">Su informe ahora es de otra rutina</span>';
  if (por && !por.ok) chips += '<span class="chip tarde" title="' + esc(por.motivo) + '">Portada que no se lee</span>';
  var estArriba = !suya || luz === 'rojo' || luz === 'amarillo' || (u && u.estado === 'falta');
  var estado = '<p class="inf-estado' + (luz === 'rojo' ? ' rojo' : '') + (estArriba ? '' : ' abajo') + '">' + estadoPasadaTxt(u) + (ahora && u !== r.ultima ? ' Ahora le vuelve a tocar.' : sinLeer && u !== r.ultima ? ' ' + estadoPasadaTxt(r.ultima) : '') + '</p>';
  var lista = lin.length ? '<ul class="inf-lineas">' + lin.map(function(s){ return '<li>' + s + '</li>'; }).join('') + '</ul>' : '';
  var hist = r.historia.slice().reverse().map(function(o){ return '<i class="luz-' + luzDe(o) + '" title="' + esc(cuandoInf(o.ini) + ': ' + (o.estado === 'falta' ? 'no corrió' : o.estado === 'antes' || o.estado === 'sin-leer' ? 'no se sabe' : o.estado === 'ahora' ? 'le toca ahora' : DICE_INF[o.estado] + (o.tarde ? ', tarde' : ''))) + '"></i>'; }).join('');
  var abrir = nn ? '<button class="btn btn-chico" type="button" data-inf-abrir="' + nn + '">' + (r.informeEsUltimo ? 'Ver el informe' : 'Ver el informe anterior') + (pend ? ' y contestar' : '') + ' ' + ico('flecha') + '</button>'
    : '<span class="th-nota" style="border:0;margin:0;padding:0">' + (r.ultimoRastro ? 'No dejó informe: no hubo nada que contar.' : 'Aún no ha dejado ningún informe aquí.') + '</span>';
  return '<article class="inf-ficha' + (nuevo ? ' nuevo' : '') + (pend ? ' pendiente' : '') + '" data-vt="inf-' + esc(r.clave) + '">' +
    '<div class="inf-cab"><span class="inf-luz luz-' + luz + '" aria-hidden="true"></span><h3>' + esc(r.nombre) + '</h3>' + chips + '</div>' +
    (estArriba ? estado : '') +
    (suya ? '<p class="inf-frase">' + esc(por.frase) + '</p>' + (por.hallazgos.length ? '<ol class="inf-halls">' + por.hallazgos.map(function(h){ return hallazgoHTML(h, nn, x); }).join('') + '</ol>' : '') +
      (lista ? '<details class="inf-det"><summary>Detalle</summary>' + lista + '</details>' : '') : lista) +
    (estArriba ? '' : estado) +
    (x && x.error ? '<p class="th-nota" style="border:0;margin:0;padding:0">No he podido leer su informe (' + esc(x.error) + ').</p>' : '') +
    '<div class="inf-pie"><span class="inf-prox">' + (r.siguiente ? 'Próxima: ' + esc(cuandoInf(r.siguiente)) : '') + '<small>' + esc(r.cuando) + (r.nota ? '. ' + esc(r.nota) : '') + '</small></span>' +
    '<span class="inf-hist" aria-label="Las últimas pasadas">' + hist + '</span>' + abrir + '</div>' + '</article>';
}
function seccionInformes(r){
  r.titulo = 'Informes';
  r.sub = 'Arriba, el resumen de la semana; debajo, plegadas, las demás tareas que Claude hace solo y cómo nos encuentran en Google. Lo que proponen se contesta abriendo el informe.';
  r.despues = function(){ leerInformesPanel(INF.cuando && Date.now() - INF.cuando > 60000); leerSEO(); };
  var c = cuentasInformes();
  if (!c){ r.cuerpo = (INF.error ? '<div class="vacio">' + momo('var(--lima)', 40, { vivo:false, estado:'falta' }) + '<span>No he podido leer el diario de las tareas programadas: ' + esc(INF.error) + ' <button class="btn btn-chico" type="button" data-inf-releer>Probar otra vez</button></span></div>' : '<p class="th-nota cargando">Leyendo el diario de las tareas programadas…</p>') + googleHTML(); return r; }
  var prev = INF.prev || vistoInformes();
  function peso(x){ var nn = x.informe ? x.informe.tarea : null, u = x.ultima && (x.ultima.estado === 'ahora' || x.ultima.estado === 'sin-leer') ? x.historia[1] : x.ultima; return (porContestar(nn ? INF.inf.get(nn) : null) ? 4 : 0) + (u && (u.estado === 'falta' || u.estado === 'rojo') ? 2 : 0) + (x.ultimoRastro && new Date(x.ultimoRastro.cuando).toISOString() > prev ? 1 : 0); }
  var l = c.est.slice().sort(function(a, b){ return peso(b) - peso(a); });
  /* El resumen de la semana, arriba y abierto; lo que corre prisa (algo en rojo o por contestar), también. */
  var arriba = l.filter(function(x){ return x.clave === 'resumen' || peso(x) >= 2; }), resto = l.filter(function(x){ return arriba.indexOf(x) < 0; });
  r.cuentas = cuenta(c.rojos, 'en rojo', 'in1') + cuenta(c.pend, 'propuestas por contestar', 'in2') + cuenta(c.nuevos, 'nuevos', 'in3');
  r.cuerpo = (INF.error ? '<p class="hoja-aviso">No he podido volver a leer el diario: ' + esc(INF.error) + '. Lo de abajo es de ' + esc(haceTxt(new Date(INF.leido).toISOString())) + '.</p>' : '') +
    '<div class="inf-lista">' + arriba.map(function(x){ return fichaInforme(x, prev); }).join('') + '</div>' +
    plegable('inf-resto', 'Las demás tareas programadas', 'Al día: nada en rojo ni por contestar', resto.length, '<div class="inf-lista">' + resto.map(function(x){ return fichaInforme(x, prev); }).join('') + '</div>') +
    '<p class="th-nota">Cada tarea programada apunta en el tablero cuándo corre. Si a las dos horas de su hora no lo ha apuntado, sale en rojo. Las bolitas son sus últimas pasadas (la más nueva, a la derecha).</p>' +
    '<details class="plegado"><summary><b>Google: cómo nos encuentra la gente</b></summary>' + googleHTML() + '</details>';

  return r;
}

/* ---------- las propuestas de un informe, dentro de su tarea ---------- */
var PROP_OCUPADO = {};
var QUE_ACCION = { foco:'Al foco', urgente:'Urgente', cajon:'Al cajón', no:'No' };
function propuestasHTML(nn){
  var x = datosInforme(nn), i = x ? x.issue : ISSUES.get(nn) || (VISTAS.get(nn) || null);
  var prop = x ? x.prop : i ? leerPropuestas(i.body) : null;
  if (!prop) return '';
  var ei = esInforme(nn), mirando = '<div class="th-bloque inf-props"><h3>Lo que propone</h3><p class="th-nota cargando">Mirando si es el informe de una tarea programada…</p></div>';
  /* No nombrada en el diario: puede ser un informe recién llegado (el diario se lee cada 10 minutos). Se relee,
     como mucho una vez por minuto; si sigue sin nombrarla, no es un informe y no lleva botones. */
  if (ei === false){ if (Date.now() - INF.cuando > 60000 && !INF.leyendo){ leerInformesPanel(true); return mirando; } return INF.leyendo ? mirando : ''; }
  if (ei === null){
    if (INF.error && !INF.leyendo) return '<div class="th-bloque inf-props"><h3>Lo que propone</h3><p class="hoja-aviso"><b>No he podido leer el diario de las tareas programadas</b> (' + esc(INF.error) + '), así que no sé si esta tarea es un informe y no pongo botones. <button class="btn btn-chico" type="button" data-inf-releer>Probar otra vez</button></p></div>';
    leerInformesPanel(); return mirando;
  }
  if (!prop.ok) return '<div class="th-bloque inf-props"><h3>Lo que propone</h3><p class="hoja-aviso"><b>No puedo leer las propuestas de este informe</b> (' + esc(prop.motivo) + '). No pongo botones, para no hacer algo distinto de lo que dice. Díselo a una sesión y que lo arregle.</p></div>';
  var sabe = !!(x && x.fresco), resp = x ? x.resp : new Map(), abierta = (x ? x.issue.state : (T(nn) && !T(nn).hecha ? 'open' : 'closed')) === 'open';
  var pend = prop.lista.filter(function(p){ return !resp.has(p.n); }).length;
  return '<div class="th-bloque inf-props"><h3>Lo que propone <span class="mono">' + prop.lista.length + '</span></h3>' +
    (sabe && abierta && !pend ? '<p class="hoja-aviso"><b>Están todas contestadas, pero el informe sigue abierto.</b> <button class="btn btn-chico" type="button" data-inf-cerrar="' + nn + '">Cerrarlo</button></p>' : '') +
    (!sabe ? '<p class="th-nota cargando">Mirando qué has contestado ya…</p>' : !abierta && pend ? '<p class="th-nota">El informe está cerrado: lo que queda sin contestar ya no se contesta desde aquí.</p>' : '') +
    prop.lista.map(function(p){
      var r = resp.get(p.n), sug = { foco:'al foco', cajon:'al cajón', urgente:'urgente', no:'que no' }[p.sugiero];
      var meta = '<span class="chip">' + esc({ ley:'Ley', seguridad:'Seguridad', cliente:'Cliente', arreglo:'Arreglo', mejora:'Mejora', idea:'Idea', empuje:'Empuje' }[p.tipo]) + '</span><span class="chip">' + esc({ momocheck:'MomoCheck', momotpv:'MomoTPV', momodoc:'MomoDoc', 'momoia-web':'La web', panel:'El panel', negocio:'MomoIA' }[p.producto]) + '</span><span class="chip">Talla ' + p.talla + '</span>' + (p.sinTi ? '<span class="chip ia">Claude sola</span>' : '');
      var pie;
      if (r) pie = '<div class="prop-hecha"><span class="chip ' + (r.accion === 'no' ? '' : 'ok') + '">' + QUE_ACCION[r.accion] + '</span>' + (r.tarea ? ' <button class="btn btn-chico" type="button" data-inf-abrir="' + r.tarea + '">Ver la tarea ' + r.tarea + '</button>' : '') + ' <span class="mono" style="color:var(--suave)">' + esc(haceTxt(r.cuando)) + '</span></div>';
      else if (!sabe || !abierta) pie = '';
      else pie = '<div class="prop-botones">' + ['foco', 'urgente', 'cajon', 'no'].filter(function(a){ return a !== 'urgente' || puedeUrgente(p); }).map(function(a){
        return '<button class="btn btn-chico' + (a === p.sugiero ? ' btn-lima' : '') + '" type="button" data-prop="' + nn + ':' + p.n + ':' + a + '" data-prop-t="' + esc(p.titulo) + '">' + QUE_ACCION[a] + '</button>';
      }).join('') + '<span class="prop-sug">Claude sugiere: ' + esc(sug) + '</span></div>';
      return '<article class="prop' + (r ? ' contestada' : '') + '"><div class="prop-cab"><span class="mono prop-n">' + p.n + '</span><b>' + esc(p.titulo) + '</b></div>' +
        '<div class="chips">' + meta + '</div><p class="prop-porque">' + enLinea(p.porque) + '</p>' +
        (p.meta ? '<p class="prop-meta">Empuja la meta: «' + esc(p.meta) + '»</p>' : '') +
        (p.fuente ? '<p class="prop-meta"><a href="' + esc(p.fuente) + '" target="_blank" rel="noopener noreferrer">De dónde sale ›</a></p>' : '') + pie + '</article>';
    }).join('') +
    '<p class="th-nota">«Al foco» y «Urgente» abren una tarea; «Al cajón» la deja en el cajón de ideas de su producto; «No», nada. Cuando las contestes todas, el informe se cierra solo.</p></div>';
}
async function responderPropuesta(nn, k, accion, titulo, btn){
  if (PROP_OCUPADO[nn] || ACCIONES_PROPUESTA.indexOf(accion) < 0) return; PROP_OCUPADO[nn] = 1;
  $$('[data-prop^="' + nn + ':"]').forEach(function(b){ b.disabled = true; }); ocupando(btn, true);
  var hecho = [], com = null, cierre = null, nueva = null, volver = null, aMediasProp = null;
  try {
    /* Todo fresco justo antes: otra pantalla puede haberla contestado o la sesión cambiado el informe. */
    var r = await Promise.all([TAB.tarea(nn), TAB.comentarios(nn)]), iss = r[0], coms = r[1];
    DET.set(nn, { estado:'ok', issue:iss, coms:coms, cuando:Date.now() });
    if (esInforme(nn) !== true) throw new Error('esta tarea no es el informe de una tarea programada');
    if (iss.state !== 'open') throw new Error('el informe ya está cerrado');
    var prop = leerPropuestas(iss.body);
    if (!prop || !prop.ok) throw new Error('el informe ha cambiado y ya no se leen sus propuestas');
    var p = prop.lista[k - 1];
    if (!p || p.titulo !== titulo) throw new Error('el informe ha cambiado mientras lo mirabas: vuelve a leerlo');
    if (leerRespuestas(coms).has(k)){ tostada('<b>Esa ya estaba contestada.</b>', { gesto:'contenta' }); return; }
    if (accion === 'urgente' && !puedeUrgente(p)) throw new Error('solo lo de ley, seguridad o un cliente puede ir como urgente');
    var extra = null;
    if (accion === 'foco' || accion === 'urgente'){
      nueva = await TAB.proponer(tituloPropuesta(p), conMarca(textoTareaPropuesta(p, nn, nombreRutinaDe(nn), accion === 'urgente')), p, accion === 'urgente');
      extra = nueva.number; ISSUES.set(nueva.number, recortar(nueva));
      hecho.push({ que:'la tarea ' + nueva.number + ' (ciérrala a mano)', f:function(){ ISSUES.delete(nueva.number); return TAB.cerrarSinHacer(nueva.number, conMarca('La pasé sin querer desde el informe ' + nn + ': no hay que hacerla.')); } });
    } else if (accion === 'cajon'){
      var caj = CAJON_PROPUESTA[p.producto], ci = await TAB.tarea(caj);
      if (!ci || ci.state !== 'open' || !/Ideas:/.test(ci.title || '')) throw new Error('no encuentro abierto el cajón de ideas (' + caj + ')');
      var cc = await TAB.comentar(caj, conMarca(textoCajonPropuesta(p, nn)));
      extra = caj; hecho.push({ que:'la nota en el cajón ' + caj + ' (quítala a mano)', f:function(){ return TAB.borrarComentario(cc.id); } });
    }
    var texto = conMarca(textoRespuesta(p, accion, extra));
    try { com = await TAB.comentar(nn, texto); }
    catch (e){
      /* La respuesta pudo llegar aunque se perdiera la contestación (la red se cortó a la vuelta): se mira. */
      try { var ya = (await TAB.comentarios(nn)).filter(function(c){ return c.body === texto; }).pop(); if (ya) com = ya; } catch (_) {} // callado: si no se puede mirar, se deshace lo de antes y se dice abajo
      if (!com){
        var quedan = await deshacerTodo(hecho);
        if (quedan.length) throw new Error((e.message || 'error') + ' Y no he podido deshacer lo de antes: queda ' + quedan.join(' y ') + '.');
        throw e;
      }
    }
    volver = anotarMio(nn, com);
    coms = coms.concat([com]);
    INF.ver++;
    var resp = leerRespuestas(coms);
    if (todasContestadas(prop, resp)){
      var c = await cerrarInforme(nn, prop, resp);
      if (c.error){ aMediasProp = '<b>Contestada</b>, pero no he podido cerrar el informe: ' + esc(c.error) + '. Pulsa «Cerrarlo».'; tostada(aMediasProp, { gesto:'falta' }); }
      else { cierre = c.com; iss = c.iss; }
    }
    DET.set(nn, { estado:'ok', issue:iss, coms:cierre ? coms.concat([cierre]) : coms, cuando:Date.now() });
    var x = INF.inf.get(nn); if (x && !x.error) INF.inf.set(nn, { issue:iss, prop:prop, resp:resp, coms:coms });
    tostada('<b>' + QUE_ACCION[accion] + ':</b> «' + esc(p.titulo.slice(0, 60)) + '»' + (nueva ? ' es ahora la tarea ' + nueva.number + '.' : accion === 'cajon' ? ', apuntada para su cajón.' : '.') + (cierre ? ' Contestadas todas: el informe queda cerrado.' : ''),
      { gesto:'hecho', deshacer:unaVez(function(){ deshacerRespuesta(nn, com, cierre, hecho, volver); }) });
  } catch (e){ avisoError(e, 'No se ha contestado', btn); }
  finally { var txInf = cierre && ruta.tarea === nn && $('#th-com') ? $('#th-com').value.trim() : ''; delete PROP_OCUPADO[nn]; ocupando(btn, false); refrescar(); if (ruta.tarea === nn) pintarDetalle(nn); pintarPila(); }
  /* Con una por contestar, la ficha se queda (hay más botones); con el informe cerrado, se va. Si había texto sin
     publicar, el repintado (cerrado, sin cuadro) lo quitaría: se queda escrito en el aviso. */
  if (cierre && txInf) ponerErrorFicha(textoPerdido(txInf), null, nn);
  else if (cierre) salirDeTarea(nn, 'va');
  else if (aMediasProp) ponerErrorFicha(aMediasProp, btn, nn);
}
/* Cerrar un informe con todo contestado: el comentario de lo que salió y el cierre. Si el cierre falla, se
   quita el comentario (no queda un «contestadas todas» en un informe abierto). */
async function cerrarInforme(nn, prop, resp){
  var com;
  try { com = await TAB.comentar(nn, conMarca(textoCierreInforme(prop, resp))); }
  catch (e){ return { error:e.message || 'error' }; }
  try { var iss = await TAB.cerrar(nn); ISSUES.delete(nn); VISTAS.set(nn, recortar(iss)); return { com:com, iss:iss }; }
  catch (e){ try { await TAB.borrarComentario(com.id); } catch (_) {} return { error:e.message || 'error' }; } // callado: lo que importa es el error del cierre, que se cuenta
}
async function cerrarInformeAMano(nn, btn){
  if (PROP_OCUPADO[nn]) return; PROP_OCUPADO[nn] = 1; ocupando(btn, true);
  try {
    if (esInforme(nn) !== true) throw new Error('esta tarea no es el informe de una tarea programada');
    var r = await Promise.all([TAB.tarea(nn), TAB.comentarios(nn)]), prop = leerPropuestas(r[0].body), resp = leerRespuestas(r[1]);
    if (r[0].state !== 'open') throw new Error('ya está cerrado');
    if (!todasContestadas(prop, resp)) throw new Error('aún queda alguna sin contestar');
    var c = await cerrarInforme(nn, prop, resp); if (c.error) throw new Error(c.error);
    INF.ver++; DET.set(nn, { estado:'ok', issue:c.iss, coms:r[1].concat([c.com]), cuando:Date.now() });
    tostada('<b>Informe cerrado.</b>', { gesto:'hecho' });
    var cerrado = true;
  } catch (e){ avisoError(e, 'No se ha cerrado', btn); }
  finally { var txInf = cerrado && ruta.tarea === nn && $('#th-com') ? $('#th-com').value.trim() : ''; delete PROP_OCUPADO[nn]; ocupando(btn, false); refrescar(); if (ruta.tarea === nn) pintarDetalle(nn); pintarPila(); }
  if (cerrado && txInf) ponerErrorFicha(textoPerdido(txInf), null, nn);
  else if (cerrado) salirDeTarea(nn, 'va');
}
/* Lo que no se pudo deshacer se devuelve, para decirlo (nunca «no se ha cambiado nada» si algo se quedó). */
async function deshacerTodo(l){ var quedan = []; for (var i = l.length - 1; i >= 0; i--){ try { await l[i].f(); } catch (_){ quedan.push(l[i].que); } } return quedan; }
function unaVez(f){ var ya = false; return function(){ if (ya) return; ya = true; f.apply(this, arguments); }; }
async function deshacerRespuesta(nn, com, cierre, hecho, volver){
  var quedan = [];
  try {
    if (cierre){
      await TAB.reabrir(nn);
      try { await TAB.borrarComentario(cierre.id); } catch (_){ quedan.push('la nota de cierre del informe'); }
      var v = VISTAS.get(nn); if (v){ VISTAS.delete(nn); v.state = 'open'; v.closed_at = null; ISSUES.set(nn, v); }
    }
    /* Si el informe ya se reabrió, un fallo aquí no es «no se ha cambiado nada»: se dice lo que queda. */
    try { await TAB.borrarComentario(com.id); if (volver) volver(); }
    catch (e){
      if (!cierre) throw e;
      /* La respuesta sigue: lo que abrió (la tarea, la nota del cajón) se queda, para que no apunte a algo deshecho. */
      quedan.push('tu respuesta en el informe'); hecho.forEach(function(h){ quedan.push(h.que); }); hecho = [];
    }
    quedan = quedan.concat(await deshacerTodo(hecho));
    tostada(quedan.length ? '<b>Deshecho a medias:</b> queda ' + esc(quedan.join(' y ')) + '.' : '<b>Deshecho en el tablero.</b>', { gesto:quedan.length ? 'falta' : 'contenta' });
  } catch (e){ avisoError(e, 'No se ha podido deshacer'); }
  INF.ver++; DET.delete(nn); INF.cuando = 0; leerInformesPanel(true); refrescar(); if (ruta.tarea === nn) cargarDetalle(nn, true);
}
/* Solo es informe una tarea que nombra el diario de una tarea programada (un rastro con su número). Así, un
   bloque de propuestas en otra tarea (el foco, un cajón, la hoja…) no pone botones que acaben cerrándola.
   null: el diario aún no se ha leído (no se sabe). */
function esInforme(nn){ return INF.rastros ? INF.rastros.some(function(x){ return x.tarea === nn; }) : null; }
function nombreRutinaDe(nn){ var est = estadoInformes() || [], r = est.filter(function(x){ return x.informe && x.informe.tarea === nn; })[0]; return r ? r.nombre : null; }

/* ================= el dinero (Jota, 2-dic) =================
   Lo que entra: lo que paga cada cliente, según el Cuidador (en la salud que deja el Mac). Lo que
   cuesta: no está apuntado en ningún sitio (tarea #165): «—» y el motivo, nunca una cifra inventada. */
var SERVICIOS = ['Supabase (las bases de datos)', 'Anthropic (la IA de MomoCheck y MomoDoc)', 'El plan de Claude', 'BanaHosting (las webs)', 'Hostinger (los dominios)', 'Google Workspace', 'Resend (los correos)', 'GitHub'];
function seccionDinero(r){
  r.titulo = 'El dinero';
  r.sub = 'Lo que entra cada mes frente a lo que cuesta MomoIA.';
  var e = SAL.estado, ing = e ? ingresosDe(e.lineas) : null;
  var entra = !e ? '<p class="th-nota">' + (SAL.error ? 'No sé lo que entra: ' + esc(SAL.error) : 'Leyendo lo que dejó el Mac…') + '</p>'
    : '<div class="filas">' + ing.clientes.map(function(c){ return '<div class="fila"><span class="punto-color" style="--c:' + colorP(c.producto) + '"></span><span class="f-t">' + esc(c.nombre) + '</span><span class="f-der"><b class="mono">' + String(c.euros).replace('.', ',') + ' €</b></span></div>'; }).join('') + '</div>' +
      (ing.sinImporte ? '<p class="th-nota">' + ing.sinImporte + ' cliente(s) sin importe en lo que mira el Cuidador: no se cuentan.</p>' : '') +
      '<p class="th-nota">Al mes, según el Cuidador (lo que tiene puesto cada cliente en su facturación), ' + esc(haceTxt(e.leido)) + '. MomoTPV y MomoDoc aún no tienen clientes que paguen.</p>';
  var cuesta = '<div class="filas">' + SERVICIOS.map(function(s){ return '<div class="fila"><span class="f-t">' + esc(s) + '</span><span class="f-der"><span class="chip">—</span></span></div>'; }).join('') + '</div>' +
    '<p class="hoja-aviso"><b>Lo que cuesta no está apuntado en ningún sitio.</b> Los importes solo están en tus cuentas y en el banco; la tarea <a href="' + TABLERO(165) + '" target="_blank" rel="noopener noreferrer">165</a> te pide pasarlos (media hora con el extracto). En cuanto estén, salen aquí.</p>';
  r.cuentas = cuenta(ing ? ing.total : null, '€ al mes entran', 'di1') + cuenta(null, '€ al mes cuesta', 'di2') + cuenta(null, 'margen', 'di3');
  r.cuerpo = '<section class="grupo"><div class="grupo-cab"><h2>Lo que entra</h2><span class="cnt mono">' + (ing ? String(ing.total).replace('.', ',') + ' €' : '—') + '</span></div>' + entra + '</section>' +
    '<section class="grupo"><div class="grupo-cab"><h2>Lo que cuesta</h2><span class="cnt mono">—</span></div>' + cuesta + '</section>';
  r.despues = function(){ leerSaludPanel(); };
  return r;
}

/* ================= SEO: cómo nos encuentra la gente en Google (Jota, 2-dic) =================
   Lee los informes que el programa `seo-semanal.yml` deja cada semana en la tarea #721 (Search
   Console). Lo que no hay, «—» y el motivo. */
var SEOP = { informes:null, error:null, cuando:0, leyendo:false };
async function leerSEO(forzar){
  if (!TAB || SEOP.leyendo || (!forzar && (SEOP.informes || SEOP.error) && Date.now() - SEOP.cuando < (SEOP.error ? 60000 : 600000))) return;
  SEOP.leyendo = true;
  try {
    var cs = await TAB.comentarios(TAREA_SEO);
    SEOP.informes = cs.map(function(c){ return leerInformeSEO(c.body); }).filter(Boolean).sort(function(a, b){ return a.fecha < b.fecha ? -1 : 1; });
    SEOP.retoques = leerRetoquesSEO(cs);
    SEOP.error = null; SEOP.cuando = Date.now();
  } catch (e){ SEOP.error = e.message || 'error'; SEOP.cuando = Date.now(); }
  SEOP.leyendo = false;
  if (ruta.sec === 'vamos' && ruta.tarea == null) refrescarDeFondo();
  pintarPila();
}
function q(v, suf){ return v == null ? '—' : String(v).replace('.', ',') + (suf || ''); }
function cambioTxt(a, b, menosEsMejor){
  if (a == null || b == null) return '';
  var d = Math.round((a - b) * 10) / 10; if (!d) return '<span class="seo-cambio">igual</span>';
  var bueno = menosEsMejor ? d < 0 : d > 0;
  return '<span class="seo-cambio ' + (bueno ? 'bien' : 'mal') + '">' + (d > 0 ? '▲ ' : '▼ ') + String(Math.abs(d)).replace('.', ',') + '</span>';
}
function lineaSEO(serie){
  var W = 300, H = 70, vals = serie.map(function(x){ return x.v; });
  if (serie.length < 2) return '<p class="th-nota" style="border:0;padding:0;margin:6px 0 0">Con un solo informe no hay curva: sale a partir del segundo.</p>';
  var mx = Math.max.apply(null, vals.concat([1])), paso = (W - 10) / (serie.length - 1);
  var pts = serie.map(function(x, i){ return [5 + i * paso, 6 + (H - 20) * (1 - x.v / mx)]; });
  return '<svg class="grafica seo-linea" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Impresiones por semana">' +
    '<path d="' + pts.map(function(p, i){ return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ') + '" class="g-linea"/>' +
    pts.map(function(p, i){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" class="g-punto"><title>' + serie[i].v + ' impresiones · ' + esc(serie[i].f) + '</title></circle>'; }).join('') +
    '<text x="5" y="' + (H - 2) + '" class="g-eje">' + esc(serie[0].f) + '</text><text x="' + (W - 5) + '" y="' + (H - 2) + '" class="g-eje" text-anchor="end">' + esc(serie[serie.length - 1].f) + '</text></svg>';
}
/* Las mejoras que propone Claude cada mes (Jota, 2-dic; #740). */
function retoquesHTML(){
  var x = SEOP.retoques, cab = '<section class="grupo"><div class="grupo-cab"><h2>Lo que propone Claude este mes</h2>' + (x && x.retoques.length ? '<span class="cnt mono">' + x.retoques.length + '</span>' : '') + (x && x.cuando ? '<span class="nota">Del ' + esc(fmtCorta(deIso(String(x.cuando).slice(0, 10)))) + '</span>' : '') + '</div>';
  if (!x || !x.retoques.length) return cab + '<p class="th-nota" style="border:0;padding:0;margin:0">Aún no hay propuestas: llegan a principios de mes.</p></section>';
  return cab + '<div class="filas">' + x.retoques.map(function(t){ return '<div class="fila"><span class="f-t">' + enLinea(t.texto) + '</span><span class="f-der">' + (t.hecho ? '<span class="chip" style="background:var(--ok);color:var(--momo-tinta)">✓ Publicado</span>' : '<span class="chip">Por hacer</span>') + '</span></div>'; }).join('') + '</div>' +
    '<p class="th-nota">Tres retoques al mes que salen de estos números; cada uno dice qué mirar en cuatro semanas. «Publicado» sale cuando la sesión que lo monta lo apunta en la tarea ' + TAREA_SEO + '.</p></section>';
}
/* Google, dentro de «Informes» (Jota, 9-dic, #834: «juntar Informes con Google»). */
function googleHTML(){
  var cab = '<div class="parte-sec" id="inf-google"><h2>' + ico('buscar') + 'Google</h2><p>Cómo nos encuentra la gente: qué busca, qué páginas salen y cómo cambia de una semana a otra.</p></div>';
  var l = SEOP.informes;
  if (!l){ return cab + (SEOP.error ? '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>No he podido leer los informes: ' + esc(SEOP.error) + '</span></div>' : '<p class="th-nota cargando">Leyendo los informes de Google…</p>'); }
  if (!l.length) return cab + '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>Todavía no hay ningún informe en la tarea ' + TAREA_SEO + '.</span></div>';
  var ult = l[l.length - 1], prev = l.length > 1 ? l[l.length - 2] : null, p7 = ult.periodos['7'] || { webs:[] }, pp = prev && prev.periodos['7'];
  var dias = Math.round((HOY - deIso(ult.fecha)) / DIA);
  var viejo = dias > 8 ? '<p class="hoja-aviso"><b>El último informe es del ' + esc(fmtCorta(deIso(ult.fecha))) + '.</b> El programa que lo hace corre en GitHub y no ha vuelto a correr (en noviembre se acabaron los minutos, tarea 597). Lo de después, «—».</p>' : '';
  var webs = p7.webs.map(function(w){
    var w28 = ((ult.periodos['28'] || {}).webs || []).filter(function(x){ return x.web === w.web; })[0];
    var wp = pp ? pp.webs.filter(function(x){ return x.web === w.web; })[0] : null;
    var serie = l.map(function(inf){ var x = ((inf.periodos['7'] || {}).webs || []).filter(function(y){ return y.web === w.web; })[0]; return x && x.total ? { v:x.total.impr, f:fmtCorta(deIso(inf.fecha)) } : null; }).filter(Boolean);
    var t = w.total, tp = wp && wp.total;
    var cifras = w.sinDatos ? '<p class="th-nota" style="border:0;padding:0">Google aún no tiene búsquedas de esta web en esta semana.</p>' :
      '<div class="seo-cifras">' +
        '<div><b>' + q(t && t.clics) + '</b><span>clics ' + cambioTxt(t && t.clics, tp && tp.clics) + '</span></div>' +
        '<div><b>' + q(t && t.impr) + '</b><span>veces que salió ' + cambioTxt(t && t.impr, tp && tp.impr) + '</span></div>' +
        '<div><b>' + q(t && t.pos) + '</b><span>puesto medio ' + cambioTxt(t && t.pos, tp && tp.pos, true) + '</span></div>' +
        '<div><b>' + q(t && t.ctr, ' %') + '</b><span>de cada 100 que la ven, entran</span></div></div>';
    var busq = (w28 && w28.busquedas.length ? w28.busquedas : w.busquedas).slice().sort(function(a, b){ return b.impr - a.impr; }).slice(0, 8);
    var mx = Math.max.apply(null, busq.map(function(x){ return x.impr; }).concat([1]));
    var pags = (w28 && w28.paginas.length ? w28.paginas : w.paginas).slice().sort(function(a, b){ return b.impr - a.impr; }).slice(0, 6);
    return '<section class="grupo seo-web"><div class="grupo-cab"><h2>' + esc(w.web) + '</h2><span class="nota">Última semana: del ' + esc(fmtCorta(deIso(p7.desde || ult.fecha))) + ' al ' + esc(fmtCorta(deIso(p7.hasta || ult.fecha))) + '</span></div>' + cifras +
      (w.sinDatos ? '' : lineaSEO(serie)) +
      (busq.length ? '<h3 class="seo-h">Qué busca la gente <small>(últimos 28 días)</small></h3><div class="seo-lista">' + busq.map(function(x){ return '<div class="seo-fila"><span class="seo-q">«' + esc(x.q) + '»</span><span class="seo-barra"><i style="width:' + Math.max(4, Math.round(x.impr / mx * 100)) + '%"></i></span><span class="seo-n">' + x.impr + ' · puesto ' + q(x.pos) + (x.clics ? ' · ' + x.clics + (x.clics === 1 ? ' clic' : ' clics') : '') + '</span></div>'; }).join('') + '</div>' : '') +
      (pags.length ? '<h3 class="seo-h">Qué páginas salen</h3><div class="filas">' + pags.map(function(x){ return '<div class="fila"><span class="f-t"><a href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">' + esc(x.url.replace(/^https:\/\//, '')) + '</a></span><span class="f-der"><span class="chip">' + x.impr + ' veces · puesto ' + q(x.pos) + '</span></span></div>'; }).join('') + '</div>' : '') + '</section>';
  }).join('');
  return cab + viejo + webs + retoquesHTML() + '<p class="th-nota">Lo saca cada semana el programa de Search Console (tarea <a href="' + TABLERO(TAREA_SEO) + '" target="_blank" rel="noopener noreferrer">' + TAREA_SEO + '</a>). Google va unos 3 días por detrás. Informe del ' + esc(fmtCorta(deIso(ult.fecha))) + '.</p>';
}

/* ¿Está Jota escribiendo en la sección abierta? Entonces no se repinta debajo de sus dedos. */
function escribiendoEnSeccion(){ var a = document.activeElement, h = $('#hoja'); return !!(a && h && h.contains(a) && a.matches && a.matches('textarea, input:not([type]), input[type="text"], input[type="search"]')); }
/* ================= lo nuevo desde la última vez y lo que espera tu OK (Jota, 5-dic, #794) =================
   Jota, 2-dic: «mi sensación es la de ir perdiendo el control». Las dos cosas salen del tablero, con la llave
   de siempre (nada de leer otros repositorios):
   - «Lo nuevo»: al abrir, Momo cuenta qué ha cambiado desde la última vez que Jota entró en ESTE aparato (la
     hora se guarda solo aquí, en E.vistaUltima y E.vistaDesde; la regla, en visitaDesde de modelo.js). Cada
     cifra lleva a su lista, en la sección «Lo nuevo». Lo cerrado sale de lo leído (la última semana): si hacía
     más que no entraba, se dice y se cuenta la semana. Lo publicado, de la etiqueta «✅ publicado».
   - Lo que espera su OK: los cambios listos en «Por publicar» (la #951), con las tareas que arreglan (su título o el
     comentario «✋ Listo para publicar» que lo enlaza, leerEsperaOk) y su riesgo (17-dic: ya no la etiqueta ✋ sola).
     SOLO SE VE: aquí no hay botón de aprobar. El OK lo da en la sesión principal, que es la que fusiona
     (cierre-comun.md §G del centro). */
var NV = { desde:null, pub:null, pubError:null, pubDesde:null, pubCuando:0, leyendo:false, ver:null }; /* ver: la lista de «Lo nuevo» abierta en el parte */
/* «La última vez» es la hora de la última lectura buena del tablero que se vio en este aparato (no la de
   tenerlo abierto: abrirlo sin conexión no da nada por visto; revisor, 5-dic). Se guardan solo estos dos
   campos, leyendo antes lo guardado: otra pestaña abierta no pisa los demás ajustes. */
function vistaGuardada(){ try { var g = JSON.parse(localStorage.getItem(CLAVE) || 'null') || {}; return { u:+g.vistaUltima || null, d:+g.vistaDesde || null }; } catch (_){ return { u:null, d:null }; } } // callado: sin lo guardado, es como la primera vez
function guardarVista(){ try { var g = JSON.parse(localStorage.getItem(CLAVE) || 'null') || {}; g.vistaUltima = E.vistaUltima; g.vistaDesde = E.vistaDesde; localStorage.setItem(CLAVE, JSON.stringify(g)); } catch (_) {} } // callado: si no se puede guardar, la próxima vez será como la primera
function empezarVisita(){
  var g = vistaGuardada();
  NV.desde = visitaDesde(Date.now(), g.u, g.d);
  E.vistaUltima = g.u; E.vistaDesde = NV.desde; guardarVista();
}
/* Una lectura buena con el panel a la vista: lo leído ya lo vio. */
/* Solo con el parte abierto: «Lo nuevo» sale en él, y con el parte escondido no se ha visto (6-dic). */
function vistaLeida(ts){ if (document.visibilityState === 'visible' && TAB && E.parteAbierto){ E.vistaUltima = ts; guardarVista(); } }
function nvLimite(){ return sumar(HOY, -6).getTime(); }
function loNuevo(){
  if (NV.desde == null) return null;
  /* Lo que se enseña no es más nuevo que la última visita (sin conexión, o aún leyendo): no se sabe. */
  if (!LEIDO_EMP || LEIDO_EMP <= NV.desde) return { sinDatos:true };
  var lim = nvLimite(), d = Math.max(NV.desde, lim), vistas = {}, cerradas = [], vn = {}, nuevas = [];
  function cerrada(i){ if (vistas[i.number] || !i.closed_at || Date.parse(i.closed_at) < d || i.state_reason === 'not_planned' || i.state_reason === 'duplicate' || INTERNAS().indexOf(i.number) >= 0) return; vistas[i.number] = 1; cerradas.push(i); }
  CERRADAS.forEach(cerrada); HECHAS_AQUI.forEach(cerrada);
  cerradas.sort(function(a, b){ return Date.parse(b.closed_at) - Date.parse(a.closed_at); });
  function nueva(i){ if (vn[i.number] || !i.created_at || Date.parse(i.created_at) < d || INTERNAS().indexOf(i.number) >= 0) return; vn[i.number] = 1; nuevas.push(i); }
  ISSUES.forEach(nueva); CERRADAS.forEach(nueva);
  nuevas.sort(function(a, b){ return b.number - a.number; });
  /* Lo que te toca y te empezó a tocar desde entonces: cuando se le puso «espera: jota» o «para decidir» (o, si
     no se sabe, cuando se abrió). Lo ya contestado no cuenta (esMia lo quita). */
  var esperan = TT.filter(function(t){
    if (t.hecha || t.vista || !esMia(t)) return false;
    var i = ISSUES.get(t.n), ds = i ? [i.decidirDesde, i.esperaDesde].filter(Boolean).map(Date.parse) : [], desde = ds.length ? Math.max.apply(null, ds) : (i && Date.parse(i.created_at));
    return !!desde && desde >= d;
  });
  return { d:d, capado:NV.desde < lim, cerradas:cerradas, nuevas:nuevas, esperan:esperan };
}
async function leerPublicadas(){
  if (!TAB || NV.leyendo || NV.desde == null) return;
  var d = Math.max(NV.desde, nvLimite());
  if ((NV.pub || NV.pubError) && NV.pubDesde === d && Date.now() - NV.pubCuando < 90000) return;
  NV.leyendo = true;
  var pub = null, err = null;
  try { pub = await TAB.publicadas(new Date(d)); } catch (e){ err = e.message || 'error'; }
  NV.leyendo = false;
  /* Si mientras leía cambió la visita, esto es de otra hora: se vuelve a leer. */
  if (NV.desde == null || Math.max(NV.desde, nvLimite()) !== d){ NV.pub = null; NV.pubError = null; leerPublicadas(); return; }
  NV.pub = pub; NV.pubError = err; NV.pubDesde = d; NV.pubCuando = Date.now();
  actualizarParte();
}
function cuandoVisita(ts){
  var d = new Date(ts), dia = iso(d), h = d.getHours() + ':' + pad(d.getMinutes());
  if (dia === iso(HOY)) return 'las ' + h;
  if (dia === iso(sumar(HOY, -1))) return 'ayer a las ' + h;
  return 'el ' + SEM_L[d.getDay()] + ' ' + d.getDate() + ' a las ' + h;
}
/* Si la etiqueta «publicado» se creó después de «desde», lo de antes no consta: la hora desde la que se sabe. */
function pubDesdeEtq(d){ var e = NV.pub && NV.pub.desdeEtq ? Date.parse(NV.pub.desdeEtq) : 0; return e > d ? e : null; }
function juntar(l){ return l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]; }
/* Cada cifra de «Lo nuevo» abre su lista dentro del parte (Jota, 9-dic: ya no hay sección «Lo nuevo»); la de tu OK
   lleva a «Te toca». */
function cifraNv(txt, ancla, a){
  if (a) return '<button type="button" class="pm-n" data-ir="' + a + '">' + txt + '</button>';
  return '<button type="button" class="pm-n' + (NV.ver === ancla ? ' abierta' : '') + '" data-nv-ver="' + ancla + '" aria-expanded="' + (NV.ver === ancla) + '">' + txt + '</button>';
}
/* Abre (o pliega) la lista de una cifra en su burbuja, sin rehacer el parte: así no espera a que acabe de contarse. */
function abrirNv(k){
  var antes = NV.ver;
  NV.ver = k && k !== NV.ver ? k : null;
  var b = $('#chat .burbuja.nuevo'); if (!b) return;
  var h = loNuevoHTML(); b.innerHTML = h; b.dataset.fuente = h;
  var l = $('.nv-lista', b); if (l) l.scrollIntoView({ behavior:MOV() ? 'smooth' : 'auto', block:'nearest' });
  else { var c = $('[data-nv-ver="' + antes + '"]', b) || $('.pm-n', b); if (c) c.focus({ preventScroll:true }); }
}
/* La lista de la cifra abierta, debajo del texto de la burbuja. */
function nvListaHTML(x){
  var k = NV.ver; if (!k) return '';
  var pub = NV.pub && NV.pub.existe ? NV.pub.lista : null, filas = '', tit = '';
  if (k === 'nv-esperan'){ tit = 'Te esperan'; filas = ordenar(x.esperan).map(function(t){ return fila(t); }).join(''); }
  else if (k === 'nv-cerradas'){ tit = 'Se cerraron'; filas = x.cerradas.map(function(i){ return filaRef(i.number, tareaDeIssue(i), '<span class="mono nv-cuando">' + esc(haceTxt(i.closed_at)) + '</span>'); }).join(''); }
  else if (k === 'nv-nuevas'){ tit = 'Entraron nuevas'; filas = x.nuevas.map(function(i){ var t = T(i.number); return t ? fila(t) : filaRef(i.number, tareaDeIssue(i), '<span class="chip">Ya cerrada</span>'); }).join(''); }
  else if (k === 'nv-publicadas'){
    /* Sin leer, se dice (R1-H3): nunca «Nada.». */
    if (!pub) return '<div class="nv-lista" id="' + k + '"><div class="nv-lista-cab"><b>Se publicaron</b><button type="button" class="btn btn-chico" data-nv-ver="">Plegar</button></div><p class="th-nota">' + (NV.pub && !NV.pub.existe ? '— Aún no lo sé: las sesiones todavía no lo apuntan en el tablero.' : NV.pubError ? '— No he podido leerlo: ' + esc(NV.pubError) : 'Leyendo…') + '</p></div>';
    tit = 'Se publicaron'; filas = pub.map(function(p){ var i = ISSUES.get(p.n) || CERRADAS.get(p.n); return filaRef(p.n, i ? tareaDeIssue(i) : { t:p.t, producto:null }, '<span class="mono nv-cuando">' + esc(haceTxt(p.cuando)) + '</span>'); }).join(''); }
  else return '';
  return '<div class="nv-lista" id="' + k + '"><div class="nv-lista-cab"><b>' + esc(tit) + '</b><button type="button" class="btn btn-chico" data-nv-ver="">Plegar</button></div>' + (filas ? '<div class="filas">' + filas + '</div>' : '<p class="th-nota">Nada.</p>') +
    (filas.length > 2000 ? '<div class="nv-lista-pie"><button type="button" class="btn btn-chico" data-nv-ver="">Plegar</button></div>' : '') + '</div>';
}
/* La burbuja del parte. Cada cifra es un botón que lleva a su lista. */
function loNuevoHTML(){
  if (NV.desde == null) return 'Desde ahora, cada vez que entres en este aparato te contaré aquí lo que haya cambiado desde la anterior.';
  var x = loNuevo();
  if (x.sinDatos) return 'Lo nuevo desde tu última visita (' + esc(cuandoVisita(NV.desde)) + '): —, aún no he podido leer el tablero después de esa hora.';
  var p = [], c = x.cerradas.length, nu = x.nuevas.length, es = x.esperan.length;
  p.push(c ? 'se cerraron ' + cifraNv(c + (c === 1 ? ' tarea' : ' tareas'), 'nv-cerradas') : 'no se cerró nada');
  if (NV.pub){
    var pb = NV.pub.lista.length, tarde = pubDesdeEtq(x.d);
    p.push(!NV.pub.existe ? 'lo publicado aún no lo sé (las sesiones todavía no lo apuntan en el tablero)'
      : pb ? 'se ' + (pb === 1 ? 'publicó ' : 'publicaron ') + cifraNv(String(pb), 'nv-publicadas') + (tarde ? ' (lo de antes de ' + esc(cuandoVisita(tarde)) + ' no se apuntaba)' : '')
      : tarde ? 'lo publicado antes de ' + esc(cuandoVisita(tarde)) + ' no lo sé (no se apuntaba) y desde entonces nada' : 'no se publicó nada');
  }
  else if (NV.pubError) p.push('lo publicado no lo he podido leer');
  if (nu) p.push('entraron ' + cifraNv(nu + (nu === 1 ? ' nueva' : ' nuevas'), 'nv-nuevas'));
  p.push(es ? cifraNv(String(es), 'nv-esperan') + (es === 1 ? ' nueva te espera' : ' nuevas te esperan') : 'nada nuevo te espera');
  var txt = (x.capado ? 'No entrabas en este aparato desde ' + esc(cuandoVisita(NV.desde)) + '. Cuento desde ' + esc(cuandoVisita(x.d)) + ', que es hasta donde leo lo cerrado: ' : 'Desde ' + esc(cuandoVisita(x.d)) + ', ') + juntar(p) + '.';
  var k = okListos().items.length;
  if (k) txt += ' Y ' + cifraNv(k + (k === 1 ? ' cambio espera' : ' cambios esperan') + ' tu OK', null, 'todo') + '.';
  return txt + nvListaHTML(x);
}
function filaRef(n, t, der){
  var ti = t || tareaDeIssue({ number:n, title:'#' + n, labels:[] });
  return '<div class="fila"><span class="punto-color" style="--c:' + (PROD[ti.producto] ? colorP(ti.producto) : 'var(--suave)') + '"></span><span class="f-n">' + n + '</span>' +
    '<span class="f-t"><a href="' + TABLERO(n) + '" target="_blank" rel="noopener noreferrer" data-ref="' + n + '" data-ref-marcado="1">' + esc(ti.t) + '</a></span><span class="f-der">' + (der || '') + '</span></div>';
}
function cabGrupo(titulo, k, nota, id){ return '<section class="grupo" id="' + id + '"><div class="grupo-cab"><h2>' + esc(titulo) + '</h2><span class="cnt mono">' + (k == null ? '—' : k) + '</span>' + (nota ? '<span class="nota">' + esc(nota) + '</span>' : '') + '</div>'; }
function vacioNv(txt){ return '<div class="vacio">' + momo('var(--lima)', 40, { vivo:false, estado:'contenta' }) + '<span>' + esc(txt) + '</span></div>'; }
var OKL = { cache:new Map(), falloEn:{}, error:null, leyendo:false, mas:0 };
var OK_MAX = 30;
/* Las que pueden tener un cambio listo que no lo dice en su título: las que piden tu OK y las publicadas con fallo
   (su arreglo puede estar listo sin el ✋, como #958, 17-dic). De sus comentarios sale a qué cambio apuntan. */
function okIssues(){ var l = []; ISSUES.forEach(function(i){ var e = nombresEtq(i); if ((e.indexOf(ETQ.esperaOk) >= 0 && e.indexOf(ETQ.publicado) < 0) || e.indexOf(ETQ.conFallo) >= 0) l.push(i); }); return l.sort(function(a, b){ return a.number - b.number; }); }
/* Solo lee lo que cambió desde la última vez (por la hora de cambio de cada tarea), y si falla, no lo vuelve a
   intentar hasta pasado un minuto. Solo repinta si leyó algo: repintar la sección vuelve a llamar aquí, y sin
   eso se quedaba en un bucle que congelaba el panel (revisor, 5-dic). */
async function leerOkPanel(){
  if (!TAB || OKL.leyendo) return;
  var is = okIssues().slice(0, OK_MAX), ahora = Date.now();
  var pedir = is.filter(function(i){ var c = OKL.cache.get(i.number); return !(c && c.upd === i.updated_at) && !(OKL.falloEn[i.number] > ahora - 60000); });
  OKL.mas = Math.max(0, okIssues().length - OK_MAX);
  if (!pedir.length) return;
  OKL.leyendo = true;
  var err = null;
  await Promise.all(pedir.map(function(i){
    return TAB.comentarios(i.number).then(function(cs){ OKL.cache.set(i.number, { upd:i.updated_at, ok:leerEsperaOk(cs) }); delete OKL.falloEn[i.number]; },
      function(e){ OKL.falloEn[i.number] = Date.now(); err = e && e.message || 'error'; OKL.cache.delete(i.number); });
  }));
  OKL.error = err; OKL.leyendo = false;
  actualizarParte(); pintarPila();
  if ((ruta.sec === 'todo' || esProducto(ruta.sec)) && ruta.tarea == null) refrescarDeFondo(); /* lo listo cuenta en «Te toca» y en cada producto */
}
/* ================= los fallos que vuelven (Jota, 10-dic) =================
   «Quítame los errores recurrentes en rojo de la pantalla principal y hazme una sección con esos errores.» Los que
   llevan «🔁 vuelve a fallar» (#858), sin rojo: de cada uno, el título, por qué pasa (su ficha) y lo que falta del
   arreglo de raíz (las tres primeras casillas sin marcar, en corto, y cuántas más: lo entero está en la tarea). Lo que no se sabe, con «—». */
function tarjetaVuelve(t){
  var tv = T(t.n) || t, p = PROD[t.producto], rp = tv.repetido, ps = tv.pasos;
  var porque = rp && rp.porque ? enLinea(rp.porque) : rp === undefined ? '— (no he podido leer su ficha: ábrela)' : '— (aún no se sabe: lo escribe la sesión de su producto)';
  var pasos;
  if (!Array.isArray(ps)) pasos = '<p class="vuelve-falta">— No he podido leer lo que falta: ábrela para verlo.</p>';
  else if (!ps.length) pasos = '<p class="vuelve-falta">— Su arreglo de raíz no tiene casillas que yo sepa leer: ábrela para verlo.</p>';
  else {
    var hechos = ps.filter(function(c){ return c.hecha; }).length, quedan = ps.filter(function(c){ return !c.hecha; });
    pasos = '<p class="vuelve-et"><b>Lo que falta del arreglo de raíz</b> · ' + hechos + ' de ' + ps.length + (ps.length === 1 ? ' paso hecho' : ' pasos hechos') + '</p>' +
      (quedan.length ? '<ul class="vuelve-pasos">' + quedan.slice(0, 3).map(function(c){ var k = pasoCorto(c.texto); return '<li>' + enLinea(k.texto) + (k.cortado ? '…' : '') + '</li>'; }).join('') + '</ul>' +
        (quedan.length > 3 ? '<p class="vuelve-et">Y ' + (quedan.length - 3) + ' más: están en la tarea.</p>' : '') : '<p>Todos hechos: falta cerrarla con su prueba.</p>');
  }
  return '<article class="vuelve" style="--c:' + colorP(t.producto) + ';--s:var(--s-' + t.producto + ')"><div class="vuelve-cab"><span class="fallo-prod">' + esc(t.sinProducto || !p ? 'Sin producto' : p.nombre) + '</span><h3>' + esc(t.t) + '</h3></div>' +
    '<p><b>Por qué pasa:</b> ' + porque + '</p>' + pasos +
    '<div class="vuelve-pie"><button class="btn btn-chico" type="button" data-tarea="' + t.n + '">Abrir la tarea ' + ico('flecha') + '</button><a class="vuelve-tab" href="' + TABLERO(t.n) + '" target="_blank" rel="noopener noreferrer">En el tablero</a></div></article>';
}
/* ================= por publicar, de cada producto (Jota, 17-dic) =================
   Para la tanda de las 19:00: de un vistazo, lo que entraría con su OK (arriba, de todos los productos) y, por
   producto, lo que está en marcha, lo fusionado y sin publicar y lo que espera. Lo escribe el vigía del Mac en la
   tarea cerrada TAREA_PUBLICAR (la llave del panel no lee los repos de producto, y no se amplía: claves y permisos
   son de Jota); las funciones de MomoCheck por redesplegar salen de la salud (#734). SOLO SE VE: el OK se da en la
   sesión principal. Lo que no se sabe, «—» y el motivo; nunca «nada por publicar» sin haberlo leído. */
var PUB = { estado:null, error:null, cuando:0, leyendo:false };
var VIEJO_PUB = 2700000; /* 45 minutos: el Mac escribe cada cuarto de hora; con más, se avisa */
function viejoPub(e){ return !!e && Date.now() - Date.parse(e.leido) > VIEJO_PUB; }
/* De 23:00 a 7:00 el Mac no lo escribe a propósito: entonces se dice eso, no que esté apagado (revisor de la #31). */
function avisoViejoPub(e){
  if (!viejoPub(e)) return 'Leído por el Mac ' + esc(haceTxt(e.leido)) + '.';
  var h = new Date().getHours();
  return '<b>Ojo: es de ' + esc(haceTxt(e.leido)) + '.</b> ' + (h >= 23 || h < 7 ? 'El Mac no lo mira de noche (de 23:00 a 7:00): algo puede haber cambiado desde entonces.' : 'El Mac lo escribe cada cuarto de hora: puede estar apagado o dormido, y algo puede haber cambiado.');
}
async function leerPublicarPanel(forzar){
  if (!TAB || PUB.leyendo || (!forzar && (PUB.estado || PUB.error) && Date.now() - PUB.cuando < (PUB.error ? 60000 : 300000))) return;
  PUB.leyendo = true;
  try { var i = await TAB.porPublicar(); var e = leerPublicar(i.body); if (!e) throw new Error('el Mac todavía no ha escrito lo que queda por publicar.'); PUB.estado = e; PUB.error = null; }
  catch (e){ PUB.error = e.message || 'error'; }
  PUB.cuando = Date.now();
  PUB.leyendo = false;
  if (ruta.sec === 'publicar' || ruta.sec === 'todo' || esProducto(ruta.sec)) refrescarSeccion(); /* lo listo es lo que espera tu OK */
  pintarPila();
}
var PUB_GRUPOS = [['programado', 'Con tu OK', 'Ya lo aprobaste: sale solo a las 4:00 o lo publica el centro'], ['listo', 'Espera tu OK', 'Listo, el freno en verde y sin chocar con lo publicado: nada lo para'], ['marcha', 'En marcha', 'Abiertos sin visto bueno, en borrador o con algo que los para'], ['fusionado', 'Fusionado y sin publicar', 'Ya está en el código, pero aún no lo ve nadie'], ['espera', 'Esperando', 'Lo del turno de noche sin recoger y lo parado a propósito']];
function colorPub(prod){ return PROD[prod] ? colorP(prod) : prod === 'web' ? colorP('negocio') : 'var(--suave)'; }
/* «Desde cuándo»: el día y, si pasa de uno, cuántos días lleva. */
function desdePub(ts){
  if (!ts) return 'desde —';
  var d = new Date(ts), dia = new Date(d.getFullYear(), d.getMonth(), d.getDate()), k = Math.round((HOY - dia) / DIA);
  return 'desde ' + (k <= 0 ? 'hoy' : k === 1 ? 'ayer' : 'el ' + fmtCorta(dia) + ' (' + k + ' días)');
}
/* Qué tareas completa (Jota, 19-dic): la línea «Resuelve:» de su visto bueno, con el título de cada tarea y su enlace,
   que se abre dentro del panel (el clic de a[data-ref]). Lo que no se sabe, se dice. */
function tituloRef(n){
  var i = ISSUES.get(n), c = !i && CERRADAS.get(n);
  return i ? tareaDeIssue(i).t : c ? tareaDeIssue(c).t : null;
}
function resuelvePub(p){
  var conOk = p.estado === 'programado' || p.estado === 'listo';
  if (p.resuelveSinLeer) return '<span class="pub-resuelve">— Aún no sé qué tareas completa: el Mac lo mira a la forma de antes.</span>';
  if (!p.resuelve) return conOk ? '<span class="pub-resuelve">— No sé qué tareas completa: su visto bueno no lo dice en el cambio.</span>' : '';
  if (!p.resuelve.length) return '<span class="pub-resuelve">' + (p.resuelveNada && !p.resuelveDuda ? 'No completa ninguna tarea del tablero.' : '— No sé leer qué tareas dice que completa.') + '</span>';
  return '<span class="pub-resuelve" data-pub-resuelve><b>Completa:</b> ' + p.resuelve.map(function(x){
    /* Por su título llano, sin el número (Jota, 19-dic); sin título a mano, se dice. */
    var t = tituloRef(x.n);
    return '<a href="' + TABLERO(x.n) + '" target="_blank" rel="noopener noreferrer" data-ref="' + x.n + '">' + esc(t ? tituloLlano(t) : 'una tarea que no tengo a mano') + '</a>' +
      (x.trozos.length ? ' <span class="pub-trozo">(solo «' + esc(x.trozos.join('», «')) + '»)</span>' : ' <span class="pub-trozo">(entera)</span>');
  }).join(' · ') + (p.resuelveDuda ? ' · — y algo que no sé leer' : '') + '</span>';
}
var TXT_PUB = { programado:'', listo:'', marcha:'', freno:'Tiene visto bueno, pero el freno lo para', nose:'No sé si el freno lo deja pasar', noche:'Del turno de noche', parado:'Parado a propósito', pausa:'Producto en pausa' };
function filaPub(r, p, conProd){
  /* El rojo, con la hora de ahora (avisoPub): lo que no salió a las 4:00 se dice aunque el Mac no haya vuelto a mirar. */
  var rojo = PUB.estado ? avisoPub(p, r.prod, Date.parse(PUB.estado.leido), Date.now()) : p.aviso;
  var desde = p.estado === 'programado' ? 'con tu OK ' + desdePub(p.okCuando) : p.estado === 'listo' && p.listoDesde ? 'listo ' + desdePub(p.listoDesde) : 'abierto ' + desdePub(p.creado);
  var linea = [desde];
  if (p.estado === 'listo') linea.push('el freno, en verde ' + (p.frenoCuando ? esc(haceTxt(p.frenoCuando)) : '(no sé cuándo)'));
  if (p.estado === 'programado') linea.push('<b>' + esc(p.motivo || '—') + '</b>');
  else if (TXT_PUB[p.estado]) linea.push('<b>' + esc(TXT_PUB[p.estado]) + ':</b> ' + esc(p.motivo || '—'));
  else if (p.motivo) linea.push(esc(p.motivo));
  /* Lo que hará que no salga (el OK de otro código, la marca de las 4:00 sin OK, algo programado que no salió), en rojo. */
  var aviso = rojo ? '<span class="pub-aviso" data-pub-aviso>' + esc(rojo.charAt(0).toUpperCase() + rojo.slice(1)) + '.</span>' : '';
  return '<div class="fila pub-fila pub-' + p.estado + (rojo ? ' pub-con-aviso' : '') + '" data-pub-fila="' + esc(r.prod + '#' + p.n) + '" data-pub-prod="' + esc(r.prod) + '"><span class="punto-color" style="--c:' + colorPub(r.prod) + '"></span>' +
    '<span class="f-t"><a href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(tituloLlano(p.titulo)) + '</a><span class="ped-linea">' + linea.join(' · ') + '</span>' + aviso + resuelvePub(p) + '</span>' +
    (conProd ? '<span class="f-der"><span class="chip">' + esc(r.nombre) + '</span></span>' : '') + '</div>';
}
function filaFusionado(clave, prod, titulo, url, linea){
  return '<div class="fila pub-fila pub-fusionado" data-pub-fila="' + esc(clave) + '" data-pub-prod="' + esc(prod) + '"><span class="punto-color" style="--c:' + colorPub(prod) + '"></span>' +
    '<span class="f-t">' + (url ? '<a href="' + esc(url) + '"' + (url.charAt(0) === '#' ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + esc(tituloLlano(titulo)) + '</a>' : '<b>' + esc(tituloLlano(titulo)) + '</b>') + '<span class="ped-linea">' + linea + '</span></span></div>';
}
function seccionPublicar(r){
  var e = PUB.estado, listo = !!((e || PUB.error) && (SAL.estado || SAL.error));
  r.titulo = 'Por publicar';
  r.sub = 'Lo que queda por publicar, producto por producto: lo que ya tiene tu OK y sale solo, lo que espera tu OK y lo que aún se hace. Aquí solo se ve: el OK se lo das al centro.';
  r.despues = function(){ leerPublicarPanel(); leerSaludPanel(); };
  if (!e){
    r.cuentas = cuenta(null, 'listos para la tanda', 'pb1');
    r.cuerpo = '<div id="publicar-cuerpo" data-listo="' + (PUB.error ? 1 : 0) + '">' + (PUB.error ? '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>— No sé qué queda por publicar: ' + esc(PUB.error) + '</span></div>' : '<p class="th-nota cargando">Leyendo lo que dejó el Mac…</p>') + '</div>';
    return;
  }
  var k = cuentaPublicar(e, Date.now()), avisos = k.rojos;
  var fun = SAL.estado ? funcionesMomoCheck(SAL.estado) : SAL.error ? { sabido:false, texto:'— No sé si hay funciones de MomoCheck por redesplegar: no he podido leer la salud (' + SAL.error + ').' } : null;
  var fusion = fusionadosPublicar(e, fun);
  r.cuentas = cuenta(k.programados, k.mal.length ? 'con tu OK, como poco' : 'con tu OK, por salir', 'pb5') + cuenta(k.cifra, (k.sabido ? (k.listos === 1 ? 'listo para la tanda' : 'listos para la tanda') : k.listos ? 'listos, como poco' : 'listos: no lo sé todo'), 'pb1') + cuenta(k.marcha, 'en marcha', 'pb2') + cuenta(fusion, 'sin publicar del panel y MomoCheck', 'pb3') + cuenta(k.espera, 'esperando', 'pb4');
  var cab = '<p class="th-nota' + (viejoPub(e) ? ' pub-viejo' : '') + '">' + avisoViejoPub(e) + '</p>';
  var duda = k.sabido ? '' : '<p class="hoja-aviso" data-pub-duda>— Puede haber más listos: ' + esc(k.motivo) + '.</p>';
  /* Arriba, solo lo que no se ve de un vistazo en cada producto: si algo no saldrá, y si nada espera tu OK (o no se sabe).
     Lo de cada cambio va en su producto (Jota, 19-dic: «de cada producto»). */
  var arriba = (avisos ? '<p class="hoja-aviso pub-aviso-cab" data-pub-avisos>' + (avisos === 1 ? 'Un cambio tiene algo en rojo' : avisos + ' cambios tienen algo en rojo') + ': no saldrá como esperas. Lo pone debajo de cada uno.</p>' : '') +
    (k.listos ? duda : k.sabido ? vacioNv('Nada está listo para la tanda ahora mismo.') : '<div class="vacio">' + momo('var(--lima)', 40, { vivo:false, estado:'falta' }) + '<span>— No sé si hay algo listo: ' + esc(k.motivo) + '.</span></div>');
  var porProd = e.repos.map(function(rp){
    var g = { programado:[], listo:[], marcha:[], fusionado:[], espera:[] };
    var orden = rp.prs.slice().sort(function(a, b){ return Date.parse(a.okCuando || a.listoDesde || a.creado) - Date.parse(b.okCuando || b.listoDesde || b.creado); });
    orden.forEach(function(p){ g[GRUPO_PUB[p.estado]].push(filaPub(rp, p, false)); });
    var notas = [];
    if (rp.prod === 'panel'){
      if (!e.panel || e.panel.error) notas.push('— No sé qué hay fusionado y sin publicar: ' + (e.panel ? e.panel.error : 'el Mac no lo ha escrito') + '.');
      else {
        e.panel.cambios.forEach(function(c){ g.fusionado.push(filaFusionado('panel@' + c.sha.slice(0, 7), 'panel', c.titulo, c.url, 'fusionado ' + desdePub(c.cuando))); });
        if (e.panel.mas) notas.push('Y ' + e.panel.mas + ' cambios más fusionados sin publicar: solo enseño los cien primeros.');
      }
    } else if (rp.prod === 'momocheck'){
      if (!fun) notas.push('Leyendo la salud para saber si hay funciones por redesplegar…');
      else if (fun.pendiente) g.fusionado.push(filaFusionado('momocheck@funciones', 'momocheck', 'Funciones por redesplegar', '#tarea-' + TAREA_SALUD, 'desde — (la salud dice que faltan, no desde cuándo) · ' + esc(fun.texto) + ' · lo vio ' + esc(haceTxt(fun.cuando))));
      else if (!fun.sabido) notas.push(fun.texto);
    }
    var hay = g.programado.length + g.listo.length + g.marcha.length + g.fusionado.length + g.espera.length;
    var cuerpo = rp.error ? '<p class="hoja-aviso">— No sé qué tiene por publicar: ' + esc(rp.error) + '.</p>' :
      PUB_GRUPOS.map(function(x){ return g[x[0]].length ? '<div class="pub-grupo" data-pub-grupo="' + x[0] + '"><p class="pub-et"><b>' + esc(x[1]) + '</b> · ' + g[x[0]].length + ' <span>' + esc(x[2]) + '</span></p><div class="filas">' + g[x[0]].join('') + '</div></div>' : ''; }).join('') +
      (hay ? '' : '<p class="th-nota">Nada más abierto.</p>');
    var pausa = (e.pausas || []).filter(function(pz){ return pz.prod === rp.prod; })[0];
    var quitada = pausa ? null : (e.quitadas || []).filter(function(pz){ return pz.prod === rp.prod; })[0];
    if (quitada && !quitada.como) notas.push('— La pausa cambió ' + haceTxt(quitada.cuando) + ', y no sé si se quitó o se acortó.');
    else if (quitada){ var ac = quitada.como === 'acorto', vb = ac ? 'acort' : 'quit';
      notas.push((ac ? 'La pausa se acortó ' + haceTxt(quitada.cuando) + ' y acabó el ' + fmtLarga(deIso(quitada.hasta)) : 'La pausa se quitó ' + haceTxt(quitada.cuando)) + ': ' +
        ({ sesion:'la ' + vb + 'ó una sesión', panel:'la ' + vb + 'aste tú, desde el panel', persona:'la ' + vb + 'ó una persona, en el tablero' }[quitada.quien] || 'no sé quién') + '.'); }
    return '<section class="grupo pub-prod" data-pub-prod-grupo="' + esc(rp.prod) + '" style="--c:' + colorPub(rp.prod) + '"><div class="grupo-cab"><span class="punto-color" style="--c:' + colorPub(rp.prod) + '"></span><h2>' + esc(rp.nombre) + '</h2><span class="cnt mono">' + (rp.error ? '—' : hay) + '</span>' +
      (pausa ? '<span class="nota">En pausa hasta el ' + esc(fmtLarga(deIso(pausa.hasta))) + (pausa.salvo.length ? ', salvo «' + esc(pausa.salvo.join('», «')) + '»' : '') + (pausa.motivo ? ': ' + esc(pausa.motivo) : '') + '</span>' : '') + '</div>' +
      cuerpo + notas.map(function(t){ return '<p class="hoja-aviso">' + esc(t) + '</p>'; }).join('') + '</section>';
  }).join('');
  r.cuerpo = '<div id="publicar-cuerpo" data-listo="' + (listo ? 1 : 0) + '">' + cab + arriba + porProd +
    '<p class="th-nota">Lo fusionado y sin publicar solo lo sé del panel y de las funciones de MomoCheck: de MomoTPV, MomoDoc, la web y el centro, todavía no lo sé leer. «Listo» quiere decir que el freno de la sesión principal da verde: lleva su visto bueno, su revisión, no choca con lo publicado y nada lo para. «Con tu OK» es lo que ya aprobaste para su último cambio: lo de MomoTPV sale solo a las 4:00 si lleva su marca; lo demás lo publica el centro.</p></div>';
}

/* ================= la campana (Jota, 2-dic: «las notificaciones son un caos») =================
   Solo suenan tres cosas: lo que te toca (y no has contestado), algo roto (la tarea 🩺 de la
   vigilancia) y lo que vence hoy o mañana. Lo demás va al «resumen del día», sin número rojo.
   Lo visto se apunta en la tarea cerrada TAREA_VISTOS: vale en todos los aparatos. La primera vez,
   todo lo que había se da por visto y sale UN resumen. */
var TITULO_ROJO = '🩺 Algo en rojo en la vigilancia de cada mañana';
var VIS = { estado:null, error:null, escribiendo:false, pendientes:new Set(), t:null };
function huellaRojo(body){ return (String(body || '').match(/<!--\s*vigilancia-diaria\s+huella:([0-9a-f]+)\s*-->/) || [])[1] || null; }
function itemsCampana(){
  return avisosCampana(abiertas().map(function(t){
    var i = ISSUES.get(t.n) || {};
    /* «Te toca» lleva la hora del último comentario: si una sesión vuelve a escribir, suena otra vez. */
    var marca = i.ultimo && i.ultimo.cuando ? String(i.ultimo.cuando).replace(/\D/g, '').slice(0, 12) : '';
    return { n:t.n, t:t.t, producto:t.producto, f:t.f, mia:esMia(t), marca:marca, roto:i.title === TITULO_ROJO, huella:huellaRojo(i.body), actualizada:t.actualizada };
  }), HOY);
}
/* Lo nuevo de la campana:
   - si la lista se leyó sin los últimos comentarios (camino antiguo), «te toca» no suena: no se
     sabe qué contestó ya Jota, y sonaría todo de golpe;
   - lo que vence no suena si de esa tarea ya se vio algo (aplazarla o contestarla no la hace sonar). */
function nuevosCampana(){
  if (!VIS.estado) return [];
  var vistas = new Set(); VIS.estado.claves.forEach(function(c){ vistas.add(c.split(':')[1]); });
  return itemsCampana().filter(function(x){
    if (VIS.estado.claves.has(x.clave)) return false;
    /* «toca:N» sin hora es del formato del primer día (2-dic): cuenta como visto. */
    if (x.tipo === 'toca' && VIS.estado.claves.has('toca:' + x.n)) return false;
    if (x.tipo === 'toca' && !ULT_SABIDO) return false;
    if (x.tipo === 'vence' && vistas.has(String(x.n))) return false;
    return true;
  });
}
/* Lee lo visto. La primera vez (no hay nada apuntado): todo lo de ahora se da por visto.
   Se poda a las tareas que siguen abiertas: así la lista no crece, y lo que marcó otro aparato con
   una lectura más nueva no se pierde. */
function podar(claves){ var ab = new Set(); ISSUES.forEach(function(_, n){ ab.add(String(n)); }); return new Set(Array.from(claves).filter(function(c){ return ab.has(c.split(':')[1]); })); }
async function leerVistosPanel(){
  if (!TAB) return;
  try {
    var i = await TAB.vistos(), v = leerVistos(i.body);
    if (!v){
      var items = itemsCampana(), cuenta = { toca:0, roto:0, vence:0 };
      items.forEach(function(x){ cuenta[x.tipo]++; });
      v = { desde:new Date().toISOString(), claves:new Set(items.map(function(x){ return x.clave; })), inicial:cuenta };
      await TAB.cambiarVistos(conVistos(v.claves, v.desde, cuenta));
    }
    /* Lo marcado aquí que aún no se pudo apuntar en el tablero sigue visto. */
    VIS.pendientes.forEach(function(c){ v.claves.add(c); });
    VIS.estado = v; VIS.error = null;
    if (VIS.pendientes.size) guardarVistos();
  } catch (e){
    /* Sin saber qué vio, la campana no tiene número (nunca uno viejo). */
    VIS.estado = null; VIS.error = (e.tipo ? '' : 'no se pudo apuntar la primera vez: ') + (e.message || 'error');
  }
  pintarInsignia();
  if (ruta.sec === 'avisos') refrescarSeccion();
}
/* Marca como visto (todo, un producto o una tarea). Se lee fresco y se suma a lo que haya, para no
   pisar lo que marcó otro aparato; se guarda solo lo que sigue sonando (la lista no crece). */
function marcarVisto(claves){
  if (!VIS.estado) return;
  claves.forEach(function(c){ VIS.estado.claves.add(c); VIS.pendientes.add(c); });
  pintarInsignia(); if (ruta.sec === 'avisos') refrescarSeccion();
  clearTimeout(VIS.t); VIS.t = setTimeout(guardarVistos, 800);
}
async function guardarVistos(){
  if (VIS.escribiendo || !VIS.pendientes.size || !TAB) return;
  VIS.escribiendo = true;
  var estos = Array.from(VIS.pendientes); VIS.pendientes.clear();
  try {
    var i = await TAB.vistos(), v = leerVistos(i.body) || { desde:new Date().toISOString(), claves:new Set() };
    var todas = podar(new Set(Array.from(v.claves).concat(estos)));
    /* Las del formato del primer día («toca:N» sin hora) pasan al de ahora, para la tarea tal como está. */
    itemsCampana().forEach(function(x){ if (x.tipo === 'toca' && todas.has('toca:' + x.n)){ todas.delete('toca:' + x.n); todas.add(x.clave); } });
    await TAB.cambiarVistos(conVistos(todas, v.desde, v.inicial));
    if (VIS.estado) VIS.estado.claves = new Set(Array.from(VIS.estado.claves).concat(Array.from(todas)));
    VIS.fallos = 0;
  } catch (e){
    estos.forEach(function(c){ VIS.pendientes.add(c); });
    VIS.fallos = (VIS.fallos || 0) + 1;
    /* Se dice una vez; se reintenta a los 30 s y a los 2 min, y si no, en la próxima lectura. */
    if (VIS.fallos === 1) tostada('<b>No he podido apuntar en el tablero lo que viste.</b> Lo intento otra vez; mientras tanto, en los demás aparatos sigue sonando. ' + esc(e.message || ''), { gesto:'falta' });
  } finally {
    VIS.escribiendo = false;
    if (VIS.pendientes.size && VIS.fallos && VIS.fallos < 3){ clearTimeout(VIS.t); VIS.t = setTimeout(guardarVistos, VIS.fallos === 1 ? 30000 : 120000); }
  }
}
var TIPO_AVISO = { toca:{ t:'Te toca', c:'tuya' }, roto:{ t:'Algo roto', c:'tarde' }, vence:{ t:'Vence', c:'' } };
function campanaHTML(){
  if (VIS.error) return '<section class="grupo"><div class="grupo-cab"><h2>La campana</h2></div><div class="vacio">' + momo('var(--lima)', 40, { vivo:false, estado:'falta' }) + '<span>No he podido saber qué viste ya (' + esc(String(VIS.error).replace(/\.+$/, '')) + '). Por eso la campana no tiene número.</span></div></section>';
  if (!VIS.estado) return '<section class="grupo"><div class="grupo-cab"><h2>La campana</h2></div><p class="th-nota cargando">Mirando qué viste ya…</p></section>';
  var nuevos = nuevosCampana();
  var ini = VIS.estado.inicial, recien = ini && VIS.estado.desde && Date.now() - Date.parse(VIS.estado.desde) < 2 * DIA;
  var trozos = ini ? [ini.toca ? ini.toca + ' que te tocan' : '', ini.vence ? ini.vence + ' que vencían hoy o mañana' : '', ini.roto ? 'algo en rojo' : ''].filter(Boolean) : [];
  var resumen = recien && trozos.length ? '<p class="th-nota">La primera vez di por visto lo que ya había: ' + trozos.join(', ') + '. Desde entonces, solo suena lo nuevo. <button class="btn btn-chico" type="button" data-ir="todo">Ver lo que te toca</button></p>' : '';
  if (!ULT_SABIDO) resumen += '<p class="th-nota">Esta vez el tablero se leyó sin los últimos comentarios, así que no sé qué contestaste ya: lo que te toca no suena hasta la próxima lectura.</p>';
  var porProd = {}; nuevos.forEach(function(x){ (porProd[x.producto] = porProd[x.producto] || []).push(x); });
  var cuerpo = PRODUCTOS.filter(function(p){ return porProd[p.id]; }).map(function(p){
    var l = porProd[p.id];
    return '<div class="campana-prod" style="--c:' + colorP(p.id) + '"><div class="cp-cab"><span class="punto-color" style="--c:' + colorP(p.id) + '"></span><b>' + esc(p.nombre) + '</b><span class="mono">' + l.length + '</span><span class="espacio"></span><button class="btn btn-chico" type="button" data-visto="' + esc(l.map(function(x){ return x.clave; }).join(' ')) + '">Visto</button></div>' +
      '<div class="filas">' + l.map(function(x){ var ta = TIPO_AVISO[x.tipo]; if (x.tipo === 'toca' && LIBRE) ta = { t:'Tuya', c:ta.c }; return '<div class="fila"><span class="chip ' + ta.c + '">' + (x.tipo === 'vence' ? 'Vence ' + esc(x.cuando || (x.dias === 0 ? 'hoy' : 'mañana')) : ta.t) + '</span><span class="f-n">' + x.n + '</span><span class="f-t"><button type="button" data-abrir="' + x.n + '" data-visto-al-abrir="' + esc(x.clave) + '">' + esc(x.t) + '</button></span></div>'; }).join('') + '</div></div>';
  }).join('');
  return '<section class="grupo" id="campana"><div class="grupo-cab"><h2>La campana</h2><span class="cnt mono">' + nuevos.length + '</span><span class="nota">Solo lo que te toca, lo roto y lo que vence hoy o mañana</span>' +
    (nuevos.length ? '<span class="espacio"></span><button class="btn btn-chico btn-lima" type="button" data-visto="' + esc(nuevos.map(function(x){ return x.clave; }).join(' ')) + '">Marcar todo como visto</button>' : '') + '</div>' +
    resumen + (nuevos.length ? cuerpo : '<div class="vacio">' + momo('var(--lima)', 40, { vivo:false, estado:'contenta', lottie:'contenta', vida:true }) + '<span>Nada nuevo. Lo que ya viste sigue en su sitio (Te toca, Fechas, cada producto).</span></div>') + '</section>';
}

/* ---------- foco: marcador mecánico ---------- */
var FLIP_PREV = new Map(), CARS = ' 0123456789';
function celdas(clave, objetivo){
  var prev = FLIP_PREV.get(clave);
  var inicio = prev != null && prev.length === objetivo.length ? prev : objetivo.split('').map(function(ch){ var j = CARS.indexOf(ch); return CARS[(j - 4 + CARS.length * 2) % CARS.length]; }).join('');
  if (!MOV()) inicio = objetivo;
  return '<span class="flip" data-flip="' + clave + '" data-obj="' + objetivo + '" aria-label="' + objetivo.trim() + '">' + inicio.split('').map(function(ch){
    var b = '<b>' + (ch === ' ' ? '&nbsp;' : ch) + '</b>';
    return '<span class="flip-c" data-ch="' + ch + '" aria-hidden="true"><span class="f-arr">' + b + '</span><span class="f-aba">' + b + '</span><span class="h1">' + b + '</span><span class="h2">' + b + '</span></span>';
  }).join('') + '</span>';
}
function padIzq(s, n){ s = String(s); while (s.length < n) s = ' ' + s; return s; }
function marcadorHTML(ms){
  var ht = 0, tt = 0; ms.forEach(function(x){ ht += x.hechas; tt += x.total; });
  return '<div class="marcador" role="group" aria-label="Marcador del foco del mes"><div class="marcador-cab"><span>' + esc(FOCO.nombre) + ' · ' + ms.length + ' metas</span><span>Se calcula de sus tareas</span></div>' +
    ms.map(function(x){
      var obj = x.pct == null ? '  0' : padIzq(x.pct, 3);
      return '<div class="m-fila"><span class="idx">' + pad(x.i + 1) + '</span><div><div class="meta">' + esc(x.m.t) + '</div><div class="cuando">Se cumple cuando: ' + esc(x.m.cumplida) + '</div>' + siguienteHTML(x) + '</div>' +
        '<div class="avance">' + (x.pct == null ? '<span class="fraccion">' + (x.dudas ? 'No sé cómo están ' + x.dudas + ' de sus tareas' : 'No se puede calcular: no tiene tareas') + '</span>' : celdas('m' + x.i, obj) + '<span class="pct mono" style="color:var(--lima);font-weight:800">%</span>') + '<span class="fraccion">' + x.hechas + ' DE ' + x.total + '<br>TAREAS</span></div></div>';
    }).join('') +
    '<div class="marcador-pie"><div class="bloque">' + celdas('dias', padIzq(diasQuedanMes(), 2)).replace('class="flip"', 'class="flip chico"') + '<span class="et">días de trabajo que quedan del mes</span></div>' +
    '<div class="bloque">' + celdas('ht', padIzq(ht, 2)).replace('class="flip"', 'class="flip chico"') + '<span class="et">de ' + tt + ' tareas del foco hechas</span></div></div></div>';
}
function setCelda(c, ch){ $$('b', c).forEach(function(b){ b.innerHTML = ch === ' ' ? '&nbsp;' : ch; }); c.dataset.ch = ch; }
async function voltear(c, nuevo, dur){
  var viejo = c.dataset.ch;
  var arr = $('.f-arr b', c), aba = $('.f-aba b', c), h1 = $('.h1', c), h2 = $('.h2', c);
  function put(el, ch){ el.innerHTML = ch === ' ' ? '&nbsp;' : ch; }
  put(arr, nuevo); put($('b', h1), viejo); put(aba, viejo); put($('b', h2), nuevo);
  try {
    await animar(h1, [{ transform:'rotateX(0deg)' }, { transform:'rotateX(-90deg)' }], { duration:dur, easing:'ease-in', fill:'forwards' });
    await animar(h2, [{ transform:'rotateX(90deg)' }, { transform:'rotateX(0deg)' }], { duration:dur, easing:'ease-out', fill:'forwards' });
  } catch (_) {}
  put(aba, nuevo); put($('b', h1), nuevo);
  h1.getAnimations().forEach(function(a){ a.cancel(); }); h2.getAnimations().forEach(function(a){ a.cancel(); });
  c.dataset.ch = nuevo;
}
async function rodarCelda(c, obj, retraso){
  if (!MOV() || !c.animate){ setCelda(c, obj); return; }
  await espera(retraso);
  var i = CARS.indexOf(c.dataset.ch), j = CARS.indexOf(obj), pasos = 0;
  if (i < 0) i = 0;
  while (i !== j && pasos < 12 && c.isConnected){ i = (i + 1) % CARS.length; await voltear(c, CARS[i], 62); pasos++; }
}
function rodarMarcador(){
  $$('[data-flip]').filter(function(f){ return !f.closest('.cifra'); }).forEach(function(f, fi){
    var obj = f.dataset.obj; FLIP_PREV.set(f.dataset.flip, obj);
    $$('.flip-c', f).forEach(function(c, i){ rodarCelda(c, obj[i], 120 + fi * 140 + i * 90); });
  });
}


export { productoItem, cuentasInformes, destinoSalud, saludDeProd, AP_N, CAJON_ABIERTO, DIAS_LLAVE, FILTRO_PROD, FLIP_PREV, INF, NV, PUB, SAL, viejoPub, SES, TITULO_ROJO,
  TXT_CON_FALLO, TXT_VUELVE, VIS, abrirApuntar, abrirNv, abrirTareaSalud, apuntar, cambiarMovimiento, celdas, cerrarApuntar, cerrarInformeAMano, construirSeccion, cuenta, delanteVuelve, diasLlave, dictar, empezarVisita,
  escribiendoEnSeccion, guardarVista, haceTxt, irPie, leerAvance,
  leerInformesPanel, leerOkPanel, leerPublicadas, leerPublicarPanel, leerSEO, leerSaludPanel, leerSesionesPanel, leerVistosPanel, listaToca, loNuevoHTML, marcarVisto, minutosDesde, mirarSaludAhora,
  noSeCierra, nuevosCampana, okListos, okListoDe, pintarFallos, pintarPie, prisaFecha, propuestasHTML,
  responderPropuesta, rodarCelda, tituloItem, txtNoCierra, unaVez, vistaLeida };
