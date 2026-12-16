/* La ficha de una tarea, sacada de app.js tal cual (#887): el texto y los comentarios leídos al abrirla, las
   preguntas una a una, contestar desde la tarea, el resumen para Jota y quitar una tarea. Solo declara: lo que
   se ejecuta al cargar sigue en app.js, en su sitio y en su orden, y aquí no se cambia nada que sea de app.js
   (pruebas/trozos.test.mjs lo vigila). */
import { $, CAMBIADAS, CERRADAS, COMS_TODOS, D, DET, HECHAS_AQUI, HOY, INTERNAS, ISSUES, MOV, NOMBRES, OCUPADO,
  PIDIENDO, QUITADAS, T, TAB, ULTIMO, VISTAS, atras, avisoError, calcular, colorP, deIso, diaLocal, esContestada,
  esMia, esperarLibre, fmtCorta, fresca, gesto, guardarIssue, ico, iso, leidaClaude, nombresEtq, ocupando, pad,
  parseFecha, ponerErrorFicha, proximaTxt, recortar, refrescar, resumenComentario, ruta, salirDeTarea, sello, sumar,
  tostada, vaciarSiIgual, vibrar, yaContesto, yaDe } from './app.js';
import { ETQ, MESES, TITULO_HOJA, casillas, conMarca, conPreguntas, desdeRespuesta, enLinea, esNotaQuitar, esc,
  estadoTuyo, etiquetasConFecha, etiquetasConUrgencia, fechaFicha, fichaDe, fichaViva, finHazla, huellaOpciones,
  leerNumeradas, leerPedido, leerPreguntas, leerRepetido, leerResumen, letraDecidida, letrasDe, listoNumerada,
  marcaEstadoPreguntas, md, modoContestar, motivoNoQuitar, numeradaLista, opcionesFicha, origen, partirFicha,
  partirTitulo, preguntaFicha, preguntasNumeradas, preguntasQueFaltan, primeraFrase, recomiendaFicha,
  respuestasPreguntas, resumenUltimo, tareaDeIssue, textoDecision, textoNumerada, textoQuitar,
  textoRespuestaComentario, tieneMarcaResumen, tituloCasilla, tituloConFecha, ultimaDecision } from './modelo.js';
import { noSeCierra, propuestasHTML, unaVez } from './secciones.js';
function quien(c){
  var o = origen(c);
  if (o === 'sesion') return 'Una sesión de IA';
  if (o === 'codex') return 'Codex';
  if (o === 'panel') return 'Tú, desde el panel';
  var l = c.user && c.user.login;
  return l === 'jotamoreno87' ? 'Tú' : (l || 'Alguien');
}
function cuandoTxt(ts){ var d = new Date(ts); return d.getDate() + '-' + MESES[d.getMonth()] + (d.getFullYear() !== HOY.getFullYear() ? '-' + d.getFullYear() : '') + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
/* Lo pedido a Claude en esta tarea, paso a paso (3-dic; Jota: «tiene sentido tener un panel donde ver
   el estado solo de esa tarea»). Es lo que abre el aviso del móvil. */
function pasosPedidoHTML(x){
  var p = leerPedido(Object.assign({}, x.issue, { comments:{ nodes:x.coms.map(function(c){ return { body:c.body, createdAt:c.created_at }; }) } }));
  if (!p || p.estado === 'cancelado' || p.estado === 'suelta') return '';
  var intento = x.coms.filter(function(c){ return origen(c) === 'sesion' && /<!--\s*hazla-intento:/.test(c.body || '') && (!p.pedido || c.created_at >= p.pedido); }).pop();
  var fin = p.fin || (p.estado === 'cerrada' ? { cuando:p.cerrada } : null);
  var paso = function(nom, ts, clase){ return '<li class="' + clase + '">' + esc(nom) + (ts ? ' · ' + esc(cuandoTxt(ts)) : '') + '</li>'; };
  var marcha = p.estado === 'marcha' ? 'ahora' : (intento || fin) ? 'hecho' : '';
  var nota = p.estado === 'espera' ? proximaTxt().replace(/^la/, 'La') + '.' : p.estado === 'marcha' ? 'Te aviso al móvil cuando acabe.' : '';
  return '<div class="th-bloque"><h3>Lo que le pediste a Claude</h3><ol class="ped-pasos">' +
    paso('Pedido', p.pedido, 'hecho') + paso('En marcha', intento && intento.created_at, marcha) +
    paso(p.estado === 'cerrada' ? 'Cerrada' : 'Contestó', fin && fin.cuando, fin ? 'hecho' : p.estado === 'espera' || p.estado === 'marcha' ? '' : 'hecho') + '</ol>' +
    (nota ? '<p class="ped-linea">' + esc(nota) + '</p>' : '') + '</div>';
}
function detalleHTML(nn){
  var x = DET.get(nn);
  if (!x || x.estado === 'cargando') return '<div class="th-bloque"><h3>Lo que pone la tarea</h3><p class="th-nota cargando">Leyendo la tarea en el tablero…</p></div>';
  if (x.estado === 'error') return '<div class="th-bloque"><h3>Lo que pone la tarea</h3><p class="th-nota">No se pudo leer: ' + esc(x.error) + ' <button class="btn btn-chico" type="button" data-releer="' + nn + '">Probar otra vez</button></p></div>';
  var cuerpo = String(x.issue.body || '').trim();
  var fin = finHazla(x.coms), finHTML = '';
  if (fin) finHTML = '<div class="th-bloque hazla-fin"><h3>' + (fin.texto ? 'Claude no pudo: ' + esc(fin.texto) : 'Lo que dijo Claude') + '</h3><div class="texto-md">' + md(fin.body) + '</div>' +
    (fin.texto ? '<p class="th-nota">Puedes volver a pedírselo con «Hazla ya» (con instrucciones si hace falta) o hacerla tú.</p>' : '') + '</div>';
  /* Los comentarios, plegados en una línea con su primera frase (#835, Jota 9-dic): al tocarlo se abre entero,
     y solo entonces se pinta. Los que son solo marcas para las máquinas (sin texto) no salen. */
  var lista = x.coms.filter(function(c){ return primeraFrase(c.body) != null; }), ocultos = COMS_TODOS[nn] ? 0 : Math.max(0, lista.length - 8);
  return pasosPedidoHTML(x) + finHTML + fichaHechaHTML(x) + textoTareaHTML(x, cuerpo) +
    '<div class="th-bloque"><h3>Comentarios <span class="mono" style="font-size:13px;opacity:.7">' + lista.length + '</span></h3>' +
    (ocultos ? '<button class="btn btn-chico" type="button" data-coms-todos="' + nn + '">Ver los ' + ocultos + ' más antiguos</button>' : '') +
    (lista.length ? '<div class="coms">' + lista.slice(ocultos).map(function(c){ var o = origen(c), ab = COM_ABIERTO.has(String(c.id));
      return '<details class="comentario de-' + o + '" data-com="' + esc(String(c.id)) + '" data-com-n="' + nn + '"' + (ab ? ' open' : '') + '><summary><span class="cuando">' + esc(quien(c)) + ' · ' + esc(cuandoTxt(c.created_at)) + '</span><span class="c-frase">' + enLinea(primeraFrase(c.body)) + '</span></summary>' +
        '<div class="texto-md">' + (ab ? md(c.body) : '') + '</div></details>'; }).join('') + '</div>' : '<p class="th-nota">Sin comentarios.</p>') + '</div>';
}
var COM_ABIERTO = new Set();
/* ---------- las preguntas, una a una (#835, Jota 9-dic) ----------
   Las que una sesión marcó con <!-- pregunta N --> (/decidir §3 bis del centro). Se enseñan de una en una
   («2 de 4»), con sus opciones, «No lo sé» y «Luego». Cada respuesta es un comentario de Jota que dice a qué
   pregunta contesta y cuáles quedan; con todas contestadas, la tarea pasa a «Contestadas, esperando a Claude».
   Lo contestado se sabe al leer los comentarios: hasta entonces, no se puede contestar. Sin el formato, nada. */
var PREG = {}, PREG_ELEG = {}, BORRADOR_PREG = {};
function datosPreguntas(nn){
  var x = DET.get(nn), listo = !!(x && x.estado === 'ok'), i = ISSUES.get(nn) || VISTAS.get(nn) || HECHAS_AQUI.get(nn);
  var body = listo ? x.issue.body : (i && i.body);
  var pq = leerPreguntas(body);
  if (!pq || !pq.ok) return { pq:pq, listo:listo };
  return { pq:pq, listo:listo, resp:listo ? respuestasPreguntas(x.coms, pq.lista) : null };
}
function preguntasHTML(nn){
  var t = T(nn); if (!t) return '';
  var d = datosPreguntas(nn), pq = d.pq;
  if (!pq) return contestarHTML(nn);
  if (!pq.ok) return '<p class="sin-resumen">Esta tarea trae preguntas, pero están mal escritas y no las sé leer (' + esc(pq.motivo) + '). Abajo va lo que pone, tal cual. Sigue en tu lista hasta que una sesión las arregle.</p>';
  var L = pq.lista, resp = d.resp, cerrada = !!t.hecha;
  var hechas = resp ? L.filter(function(p){ return resp.has(p.n); }).length : null;
  /* Sin lo contestado aún, la 1 de momento, sin apuntarla: al llegar, la primera sin contestar (revisor). */
  var k = PREG[nn]; if (!k || k > L.length){ k = resp ? (L.find(function(p){ return !resp.has(p.n); }) || L[0]).n : 1; if (resp) PREG[nn] = k; }
  var p = L[k - 1], r = resp ? resp.get(k) : null, clave = nn + ':' + k, elegida = PREG_ELEG[clave] || '';
  var puntos = L.length > 1 ? '<div class="pq-puntos" role="group" aria-label="Las preguntas">' + L.map(function(q){
    var ya = resp && resp.has(q.n);
    return '<button type="button" class="pq-punto' + (ya ? ' ya' : '') + (q.n === k ? ' actual' : '') + '" data-preg-ir="' + q.n + '" aria-label="Pregunta ' + q.n + (ya ? ', contestada' : '') + '"' + (q.n === k ? ' aria-current="true"' : '') + '>' + (ya ? ico('check') : q.n) + '</button>'; }).join('') + '</div>' : '';
  var dicho = r ? '<p class="pq-ya">' + ico('check') + '<span>Contestaste ' + esc(cuandoTxt(r.cuando)) + ': ' + (r.valor === 'nolose' ? '<b>No lo sé.</b>' : r.valor === 'texto' ? '' : '<b>' + esc(r.valor + ' · ' + ((p.opciones.find(function(o){ return o.letra === r.valor; }) || {}).nombre || '')) + '.</b>') +
    (r.texto && r.valor === 'texto' ? ' ' + enLinea(r.texto) : '') + (cerrada ? '' : '<br><span class="pq-nota">Si cambias de idea, contesta otra vez: vale la última.</span>') + '</span></p>' : '';
  var ops = p.opciones.length ? '<div class="pq-ops" role="group" aria-label="Las opciones">' + p.opciones.map(function(o){
    return '<button type="button" class="pq-op' + (elegida === o.letra ? ' elegida' : '') + '" data-preg-op="' + o.letra + '" aria-pressed="' + (elegida === o.letra) + '"' + (cerrada ? ' disabled' : '') + '><span class="pq-letra">' + o.letra + '</span><span class="pq-op-t"><b>' + enLinea(o.nombre) + '</b>' +
      (p.recomienda === o.letra ? ' <span class="pq-rec">La que te recomienda</span>' : '') + (o.texto ? '<span class="pq-op-d">' + enLinea(o.texto) + '</span>' : '') + '</span></button>'; }).join('') + '</div>' : '';
  var acciones = cerrada ? '' : !resp ? '<p class="th-nota cargando">Leyendo lo que ya has contestado…</p>' :
    '<label class="oculto" for="pq-extra">' + (p.opciones.length ? 'Algo más (si quieres)' : 'Tu respuesta') + '</label><textarea class="caja-texto pq-extra" id="pq-extra" data-preg-borrador="' + clave + '" maxlength="4000" placeholder="' + (p.opciones.length ? 'Si quieres, añade algo («B, pero…»)' : 'Escribe aquí tu respuesta') + '">' + esc(BORRADOR_PREG[clave] || '') + '</textarea>' +
    '<div class="th-acciones pq-botones"><button class="btn btn-lima" type="button" data-preg-ok="' + (p.opciones.length ? 'op' : 'texto') + '">' + (r ? 'Cambiar la respuesta' : 'Contestar') + '</button><button class="btn" type="button" data-preg-nolose>No lo sé</button>' +
    (L.length > 1 && hechas < L.length ? '<button class="btn btn-chico" type="button" data-preg-luego>Luego</button>' : '') + '</div>';
  /* Solo se dice que salió de «te toca» si de verdad está esperando a Claude (revisor). */
  var espera = !cerrada && t.dec && (t.dec.tipo === 'contestada' || t.dec.tipo === 'decidida');
  var fin = resp && hechas === L.length ? '<p class="pq-fin">' + (L.length > 1 ? 'Las has contestado todas.' : 'Contestada.') + (espera ? ' Ya no está en «te toca»: espera a que Claude lo lea.' : '') + '</p>' : '';
  return '<section class="preguntas" aria-labelledby="pq-tit" data-preg-n="' + nn + '"><div class="pq-cab"><h3 id="pq-tit">' + (L.length > 1 ? 'Lo que te pregunta' : 'La pregunta') + '</h3>' +
    (L.length > 1 ? '<span class="pq-cuenta mono">' + k + ' de ' + L.length + '</span>' : '') + (resp ? '<span class="pq-hechas">' + hechas + (hechas === 1 ? ' contestada' : ' contestadas') + '</span>' : '') + '</div>' + puntos +
    '<div class="pq-carta" data-preg="' + k + '"><h4 class="pq-titulo">' + enLinea(p.titulo) + '</h4>' + (p.contexto ? '<div class="texto-md pq-contexto">' + md(p.contexto) + '</div>' : '') + dicho + ops + acciones + '</div>' + fin + '</section>';
}
function pintarPreguntas(nn){
  if (ruta.tarea !== nn) return;
  var el = $('#th-preguntas'); if (!el) return;
  var h = preguntasHTML(nn); if (el.dataset.h === h) return;
  /* Mientras Jota escribe en el campo de contestar, no se rehace (el teclado del iPhone se cerraría; revisor, 9-dic):
     al acabar de enviar, contestarTarea lo deja sin foco y se pinta. */
  /* Solo si sigue siendo la misma ficha: si cambió o ya no toca contestar, se pinta lo de ahora aunque esté escribiendo
     (revisor, segunda pasada). */
  var pc = el.querySelector('.contestar'), dc = pc && datosContestar(nn);
  var ae = document.activeElement;
  if (ae && (ae.id === 'dc-extra' || ae.id === 'fq-extra') && el.contains(ae) && dc && dc.h === pc.dataset.decH && dc.hq === pc.dataset.decHq && dc.modo === pc.dataset.decModo) return;
  var foco = document.activeElement && el.contains(document.activeElement) ? (document.activeElement.id || null) : null;
  el.innerHTML = h; el.dataset.h = h;
  if (foco && $('#' + foco)) $('#' + foco).focus({ preventScroll:true });
}
/* La tarea y sus comentarios, leídos ahora: solo si trae preguntas bien escritas (si no, null). */
async function leerPreguntasFresco(nn){
  var r = await Promise.all([TAB.tarea(nn), TAB.comentarios(nn)]), pq = leerPreguntas(r[0] && r[0].body);
  return { issue:r[0], coms:r[1], pq:pq && pq.ok && pq.lista.length ? pq : null };
}
async function contestarPregunta(nn, valor, btn){
  var x = DET.get(nn); if (!x || x.estado !== 'ok') return;
  var pq = leerPreguntas(x.issue.body); if (!pq || !pq.ok) return;
  var k = PREG[nn] || 1, p = pq.lista[k - 1]; if (!p) return;
  var clave = nn + ':' + k, ta = $('#pq-extra'), extra = ta ? ta.value.trim() : '';
  if (valor === 'op'){ valor = PREG_ELEG[clave]; if (!valor){ var o = $('.pq-op', $('#th-preguntas')); if (o) o.focus(); tostada('<b>Elige una de las opciones</b> antes de contestar.', { gesto:'falta' }); return; } }
  if (valor === 'texto' && !extra){ if (ta){ ta.focus(); ta.placeholder = 'Escribe aquí tu respuesta, o pulsa «No lo sé»'; } return; }
  if (OCUPADO[nn]) return; OCUPADO[nn] = 1; ocupando(btn, true);
  var com, faltan, eraMia = T(nn) && esMia(T(nn)), cambio = false;
  try {
    /* Antes de escribir, la tarea y sus comentarios recién leídos (#835, R1-H2): otro aparato pudo contestar otra,
       o una sesión cambiar esta. Si cambió, no se apunta nada y se enseña la nueva. */
    var fr = await leerPreguntasFresco(nn), pn = fr.pq && fr.pq.lista[k - 1];
    if (!pn || pn.h !== p.h){
      /* Se enseña lo de ahora (aunque ya no traiga preguntas) y se olvida la letra elegida para la de antes (R2-H3). */
      var d0 = DET.get(nn); if (d0 && d0.estado === 'ok'){ d0.issue = fr.issue; d0.coms = fr.coms; }
      delete PREG_ELEG[clave]; cambio = true;
      throw new Error(pn ? 'Esta pregunta ha cambiado mientras la tenías abierta. Te enseño la de ahora: léela y contesta otra vez.' : 'Las preguntas de esta tarea han cambiado mientras la tenías abierta. Te enseño lo que pone ahora.');
    }
    faltan = preguntasQueFaltan(fr.pq.lista, fr.coms, k);
    com = await TAB.comentar(nn, conMarca(textoRespuestaComentario(pn, fr.pq.lista.length, valor, extra, faltan)));
    var d1 = DET.get(nn); if (d1 && d1.estado === 'ok'){ d1.issue = fr.issue; d1.coms = fr.coms; }
  }
  catch (e){
    /* Con la pregunta cambiada, primero lo de ahora y después el error, bajo el botón nuevo: así no lo borra (R3-H4). */
    if (cambio && ruta.tarea === nn){ pintarDetalle(nn); btn = $('#th-preguntas [data-preg-ok]') || btn; } /* solo en su ficha (R4-H3) */
    avisoError(e, 'No se ha apuntado la respuesta', btn); return;
  }
  finally { delete OCUPADO[nn]; ocupando(btn, false); }
  var volver = anotarMio(nn, com);
  delete BORRADOR_PREG[clave]; delete PREG_ELEG[clave];
  var d = DET.get(nn); if (d && d.estado === 'ok') d.coms = d.coms.concat([com]);
  calcular();
  var sig = faltan.filter(function(n){ return n > k; })[0] || faltan[0];
  if (sig) PREG[nn] = sig;
  var sale = eraMia && T(nn) && !esMia(T(nn));
  tostada('<b>Apuntado: pregunta ' + k + (pq.lista.length > 1 ? ' de ' + pq.lista.length : '') + '.</b> ' + (faltan.length ? (faltan.length === 1 ? 'Queda una.' : 'Quedan ' + faltan.length + '.') : sale ? 'Sale de «te toca» hasta que Claude lo lea.' : 'Claude lo leerá.'),
    { gesto:faltan.length ? 'contenta' : 'hecho', deshacer:function(){ PREG[nn] = k; deshacerComentario(nn, com.id, volver); } });
  refrescar();
  pintarDetalle(nn);
  if (!faltan.length) salirDeTarea(nn, 'marca');
}
/* «Luego»: la siguiente sin contestar. No escribe nada. */
function preguntaLuego(nn){
  var d = datosPreguntas(nn); if (!d.pq || !d.pq.ok || !d.resp) return;
  var k = PREG[nn] || 1, L = d.pq.lista, pend = L.filter(function(q){ return !d.resp.has(q.n) && q.n !== k; });
  var sig = pend.filter(function(q){ return q.n > k; })[0] || pend[0];
  if (!sig){ tostada('<b>Es la única que queda.</b> Puedes dejarla para otro rato: no se apunta nada.', { gesto:'parpadea' }); return; }
  PREG[nn] = sig.n; pintarPreguntas(nn);
  var c = $('.pq-carta'); if (c) c.scrollIntoView({ behavior:MOV() ? 'smooth' : 'auto', block:'nearest' });
}
/* ---------- contestar desde la tarea, sin preguntas marcadas (Jota, 9-dic, con la #342 abierta desde Agenda:
   «¿no te pedí la opción de poder responder a estas tareas desde aquí?»; y luego: «algo cómodo, no tener que estar
   leyendo y pulsando cada vez en el comentario y escribiendo») ----------
   Una ficha de las de antes («**A · …**») se contesta con UN toque: la letra (o «No lo sé») queda apuntada en el acto,
   con lo que haya en el campo si ya escribió algo. Debajo, siempre a la vista, el campo con «Enviar» para añadir algo
   a esa letra o contestar solo escribiendo. Lo que se escribe es lo del mazo (`textoDecision`), que /decidir aplicar
   lee igual; si toca la letra mala, «Deshacer» o tocar otra (vale la última). Una tarea que espera a Jota sin ficha
   con letras lleva «No lo sé» y el campo. Cuál toca lo decide `modoContestar` (modelo.js), con la tarea ya leída
   entera (antes, sin su texto, no se sabe: revisor, 9-dic). Las preguntas marcadas van por `preguntasHTML`. */
var DEC_ULT = {}, BORRADOR_DEC = {}, BORRADOR_FQ = {}, FQ_ABIERTA = {};
function datosContestar(nn){
  var t = T(nn), x = DET.get(nn);
  if (!t || t.hecha || !x || x.estado !== 'ok') return null;
  var modo = modoContestar(x.issue, x.issue.body); if (!modo) return null;
  var f = modo === 'ficha' ? fichaDe(x.issue.body) : null, ops = f ? opcionesFicha(f) : [], h = huellaOpciones(ops);
  /* La letra que vale ahora: la tocada aquí (si la ficha no cambió desde entonces) o, si ya contestó (en otro aparato
     o antes de recargar), la que lee `letraDecidida`, como una sesión. */
  var u = DEC_ULT[nn]; if (u && u.h !== h){ delete DEC_ULT[nn]; u = null; }
  var letra = u ? (u.v === 'nolose' ? '' : u.v) : (esContestada(t) && ops.length ? letraDecidida(x.coms, ops.map(function(o){ return o.letra; }), fechaFicha(x.issue.body, HOY)) || '' : '');
  /* La ficha entera, a la vista en la caja, con sus preguntas numeradas para tocarlas (Jota, 9-dic: «que pueda leer
     las preguntas y contestarlas haciendo clic a la pregunta»). En «varias», la ficha va en el texto, como antes. */
  var pvf = modo === 'varias' ? null : partirFicha(x.issue.body), fq = pvf ? pvf.ficha : null, num = fq ? preguntasNumeradas(fq) : { lista:[], antes:'', despues:'' };
  return { t:t, x:x, modo:modo, ops:ops, h:h, rec:f ? recomiendaFicha(f) : null, nolose:!!(u && u.v === 'nolose'), letra:letra,
    ficha:fq, num:num, hq:huellaNumeradas(num.lista), resp:leerNumeradas(x.coms, num.lista, desdeDe(nn, x.issue.body)), decidida:ultimaDecision(x.coms, desdeDe(nn, x.issue.body)), pregunta:preguntaFicha(fq, x.issue.title || t.t) };
}
/* El «desde» de la tarea, como lo usa la lista (`tareaViva`), con el texto leído ahora. */
function desdeDe(nn, body){ var i = ISSUES.get(nn) || {}, t = T(nn); return desdeRespuesta(!!(t && t.decidir), body, i.decidirDesde, i.esperaDesde, HOY); }
function huellaNumeradas(l){ return l.map(function(p){ return p.n + '·' + p.plano + '·' + huellaOpciones(p.ops); }).join('|'); }
/* Las preguntas numeradas de la ficha: tocar una abre debajo lo justo para contestarla (sus letras si las tiene,
   «No lo sé» y el campo con «Enviar»). Una abierta a la vez. Las contestadas, marcadas con lo que dijiste. */
function numeradasHTML(nn, d){
  return '<ol class="fq-lista">' + d.num.lista.map(function(p){
    var r = d.resp[p.n], ab = FQ_ABIERTA[nn] === p.n, k = nn + '-' + p.n;
    return '<li class="fq' + (r ? ' fq-hecha' : '') + (ab ? ' fq-abierta' : '') + '" data-fq="' + p.n + '">' +
      '<button type="button" class="fq-t" data-fq-abrir="' + p.n + '" aria-expanded="' + ab + '"><span class="fq-n">' + p.n + '</span><span class="fq-q">' + enLinea(p.texto) + '</span><span class="fq-ir">' + (ab ? 'Cerrar' : r ? 'Cambiar' : 'Contestar') + '</span></button>' +
      (r ? '<p class="fq-dicho">' + ico('check') + '<span>Contestaste: <b>' + esc(r.texto) + '</b></span></p>' : '') +
      (ab ? '<div class="fq-caja">' +
        (p.ops.length ? '<div class="pq-ops" role="group" aria-label="Las opciones de la pregunta ' + p.n + '">' + p.ops.map(function(o){ return '<button type="button" class="pq-op" data-fq-op="' + o.letra + '"><span class="pq-letra">' + o.letra + '</span><span class="pq-op-t"><b>' + (o.nombre ? enLinea(o.nombre) : 'Opción ' + o.letra) + '</b></span></button>'; }).join('') + '</div>' : '') +
        '<div class="th-acciones pq-botones"><button class="btn" type="button" data-fq-nolose>No lo sé</button></div>' +
        '<label class="dc-label" for="fq-extra">' + (p.ops.length ? 'O contesta escribiendo' : 'Tu respuesta') + '</label>' +
        '<textarea class="caja-texto pq-extra" id="fq-extra" data-fq-borrador="' + k + '" maxlength="4000" placeholder="Escribe aquí tu respuesta">' + esc(BORRADOR_FQ[k] || '') + '</textarea>' +
        '<div class="th-acciones pq-botones"><button class="btn btn-lima" type="button" data-fq-enviar>Enviar</button></div></div>' : '') +
      '</li>';
  }).join('') + '</ol>';
}
function contestarHTML(nn){
  var d = datosContestar(nn); if (!d) return '';
  var ops = d.ops, ya = esContestada(d.t) && (d.decidida ? resumenComentario(d.decidida.body) : d.num.lista.length ? 'las preguntas de la ficha' : d.t.dec.texto);
  return '<section class="preguntas contestar" aria-labelledby="dc-tit" data-dec-n="' + nn + '" data-dec-h="' + esc(d.h) + '" data-dec-hq="' + esc(d.hq) + '" data-dec-modo="' + d.modo + '">' +
    /* La ficha, entera y a la vista, como antes (Jota, 9-dic), con sus preguntas numeradas tocables. */
    (d.ficha ? '<div class="pq-carta dc-ficha"><h3>Lo que hay que decidir</h3>' +
      (d.num.lista.length ? '<div class="texto-md">' + md(d.num.antes) + '</div><p class="th-nota">Toca una pregunta para contestarla. Puedes contestar las que quieras, en cualquier orden.</p>' + numeradasHTML(nn, d) + '<div class="texto-md">' + md(d.num.despues) + '</div>' : '<div class="texto-md">' + md(d.ficha) + '</div>') +
      '</div>' : '') +
    '<div class="pq-cab"><h3 id="dc-tit">' + (d.modo === 'libre' ? 'Te toca contestar' : '¿Qué decides?') + '</h3></div>' +
    '<div class="pq-carta">' +
    /* Encima de las letras, qué se decide, en llano: nunca un hueco (Jota, con la #342: «¿dónde están las preguntas?»). */
    '<p class="dc-pregunta">' + (d.pregunta ? enLinea(d.pregunta) : 'No encuentro en la tarea qué se decide: míralo en «Leerlo todo».') + '</p>' +
    (d.modo === 'varias' ? '<p class="th-nota">La ficha pregunta varias cosas, cada una con sus letras: contesta con tus palabras («1: A, 2: B…»). Está entera más abajo.</p>' :
      d.modo === 'ficha' ? '<p class="th-nota">Toca una y queda apuntada. Lo que explica cada una está en la ficha, arriba.</p>' : '<p class="th-nota">Esta tarea espera algo de ti: la sesión lo lee como una instrucción tuya.</p>') +
    (ya ? '<p class="pq-ya">' + ico('check') + '<span>Ya contestaste: <b>' + esc(ya) + '</b><br><span class="pq-nota">' + (ops.length ? 'Si cambias de idea, toca otra letra: vale la última.' : 'Si cambias de idea, escribe otra vez: vale lo último.') + '</span></span></p>' : '') +
    (ops.length ? '<div class="pq-ops" role="group" aria-label="Las opciones: un toque y queda apuntada">' + ops.map(function(o){
      return '<button type="button" class="pq-op' + (d.letra === o.letra ? ' elegida' : '') + '" data-dec-op="' + o.letra + '" aria-pressed="' + (d.letra === o.letra) + '"><span class="pq-letra">' + o.letra + '</span><span class="pq-op-t"><b>' + (o.nombre ? enLinea(o.nombre) : 'Opción ' + o.letra) +
        (d.rec === o.letra ? ' <span class="pq-rec">La que te recomienda</span>' : '') + '</b></span></button>'; }).join('') + '</div>' : '') +
    '<div class="th-acciones pq-botones"><button class="btn" type="button" data-dec-nolose' + (d.nolose ? ' aria-pressed="true"' : '') + '>No lo sé</button></div>' +
    '<label class="dc-label" for="dc-extra">' + (d.letra ? '¿Quieres añadir algo a tu ' + d.letra + '?' : ops.length ? 'O contesta escribiendo' : 'Tu respuesta') + '</label>' +
    '<textarea class="caja-texto pq-extra" id="dc-extra" data-dec-borrador="' + nn + '" maxlength="4000" placeholder="' + (d.letra ? 'Si quieres, añade algo («pero desde enero»)' : 'Escribe aquí lo que quieras contestar') + '">' + esc(BORRADOR_DEC[nn] || '') + '</textarea>' +
    '<div class="th-acciones pq-botones"><button class="btn btn-lima" type="button" data-dec-enviar>Enviar</button></div>' +
    '</div></section>';
}
/* tipo: 'letra' (valor, la letra), 'nolose' o 'texto' (lo del campo; con una letra ya contestada, va con ella). */
async function contestarTarea(nn, tipo, valor, btn){
  var d = datosContestar(nn);
  /* Sin datos no se apunta, pero se dice por qué (revisor, segunda pasada): leyendo la tarea, o ya no espera nada. */
  if (!d){ var xl = DET.get(nn); tostada(xl && xl.estado === 'cargando' ? '<b>Un momento:</b> estoy leyendo la tarea. Vuelve a tocar en un segundo.' : '<b>No se ha apuntado nada:</b> esta tarea ya no espera una respuesta tuya.', { gesto:'falta' }); if (!xl || xl.estado !== 'cargando') pintarDetalle(nn); return; }
  var sec = $('#th-preguntas .contestar'), hPintada = sec ? sec.dataset.decH : d.h;
  var ta = $('#dc-extra'), extra = ta ? ta.value.trim() : '';
  var letra = tipo === 'letra' ? valor : tipo === 'texto' ? d.letra : '';
  if (tipo === 'texto' && !extra){ if (ta){ ta.focus(); ta.placeholder = 'Escribe aquí lo que quieras contestar'; } return; }
  /* La misma letra otra vez, sin nada escrito: ya está apuntada, no se repite el comentario. */
  if (tipo === 'letra' && !extra && DEC_ULT[nn] && DEC_ULT[nn].v === letra){ tostada('<b>Ya está apuntada la ' + esc(letra) + '.</b> Si quieres, añade algo abajo.', { gesto:'parpadea' }); return; }
  /* «No lo sé» es solo eso, como en el mazo: lo del campo se queda para enviarlo aparte. */
  var texto = textoDecision(letra, extra, tipo === 'nolose');
  if (OCUPADO[nn]) return; OCUPADO[nn] = 1; ocupando(btn, true);
  var com, cambio = false;
  try {
    /* Antes de escribir, la tarea leída ahora (revisor, 9-dic): si una sesión le puso preguntas o reescribió la ficha
       (otra letra, u otra cosa detrás de la misma letra), no se apunta nada y se enseña lo de ahora. */
    var iss = await TAB.tarea(nn), modo = modoContestar(iss, iss && iss.body);
    var hAhora = modo === 'ficha' ? huellaOpciones(opcionesFicha(fichaDe(iss.body))) : '';
    if (modo !== d.modo || hAhora !== hPintada){
      var d0 = DET.get(nn); if (d0 && d0.estado === 'ok') d0.issue = iss;
      delete DEC_ULT[nn]; cambio = true;
      throw new Error(!modo ? 'Esta tarea ha cambiado mientras la tenías abierta y ya no espera esta respuesta. Te enseño lo que pone ahora.' : 'La ficha ha cambiado mientras la tenías abierta. Te enseño la de ahora: léela y contesta otra vez.');
    }
    com = await TAB.comentar(nn, conMarca(texto));
  }
  catch (e){
    /* El campo suelta el foco antes de pintar lo de ahora: si no, en Safari (el toque no se lleva el foco) se quedaría
       la ficha vieja (revisor, segunda pasada). Lo escrito se guarda en el borrador. */
    if (cambio && ruta.tarea === nn){ var fe = $('#dc-extra'); if (fe && document.activeElement === fe) fe.blur(); pintarDetalle(nn); btn = $('#th-preguntas [data-dec-enviar]') || btn; }
    avisoError(e, 'No se ha apuntado nada', btn); return;
  }
  finally { delete OCUPADO[nn]; ocupando(btn, false); }
  var antes = DEC_ULT[nn];
  /* Lo escrito ya va en el comentario: se vacía solo si sigue diciendo eso (lo tecleado mientras tanto se queda). */
  if (extra && tipo !== 'nolose'){ vaciarSiIgual('#dc-extra', nn, extra); if (String(BORRADOR_DEC[nn] || '').trim() === extra) delete BORRADOR_DEC[nn]; }
  if (tipo === 'texto') delete DEC_ULT[nn]; else DEC_ULT[nn] = { v:tipo === 'nolose' ? 'nolose' : letra, h:d.h };
  var eraMia = esMia(d.t), volver = anotarMio(nn, com);
  var dd = DET.get(nn); if (dd && dd.estado === 'ok') dd.coms = dd.coms.concat([com]);
  calcular();
  var sale = eraMia && T(nn) && !esMia(T(nn));
  tostada('<b>Apuntado: «' + esc(texto) + '».</b> ' + (tipo === 'texto' ? (sale ? 'Sale de «te toca» hasta que una sesión lo lea.' : 'Una sesión lo aplica con /decidir.') : 'Si quieres, añade algo abajo y «Enviar».'),
    /* Lo de antes vuelve solo si el borrado sale bien (revisor, segunda pasada). */
    { gesto:tipo === 'nolose' ? 'falta' : 'hecho', deshacer:function(){ deshacerComentario(nn, com.id, function(){ volver(); if (antes === undefined) delete DEC_ULT[nn]; else DEC_ULT[nn] = antes; }); } });
  if (document.activeElement && document.activeElement.id === 'dc-extra' && !document.activeElement.value.trim()) document.activeElement.blur();
  refrescar();
  pintarDetalle(nn);
  /* Con la letra (o «No lo sé») la ficha se queda, con el campo abierto por si quiere añadir algo; al enviar lo
     escrito, se cierra como al comentar. */
  if (tipo === 'texto') salirDeTarea(nn, 'marca');
}
/* Abrir o cerrar una pregunta numerada. El campo suelta el foco antes (en Safari el toque no se lo lleva y el
   repintado se saltaría). Sin letras, el campo se enfoca: es lo único que hay que hacer. */
function abrirNumerada(nn, k){
  var ae = document.activeElement; if (ae && (ae.id === 'fq-extra' || ae.id === 'dc-extra')) ae.blur();
  if (FQ_ABIERTA[nn] === k) delete FQ_ABIERTA[nn]; else FQ_ABIERTA[nn] = k;
  pintarPreguntas(nn);
  var li = $('#th-preguntas .fq[data-fq="' + k + '"]'); if (!li || FQ_ABIERTA[nn] !== k) return;
  try { li.scrollIntoView({ block:'nearest', behavior:MOV() ? 'smooth' : 'auto' }); } catch (_){} // callado: sin scrollIntoView con opciones, se queda donde está
  if (!li.querySelector('[data-fq-op]')){ var c = $('#fq-extra', li); if (c) c.focus({ preventScroll:true }); }
}
/* tipo: 'letra' (valor, la letra), 'nolose' o 'texto'. Escribe «**Pregunta N** · la pregunta: la respuesta», con la
   marca que la lee y que no saca la tarea de «te toca» (falta la decisión de la ficha). */
async function contestarNumerada(nn, k, tipo, valor, btn){
  var d = datosContestar(nn), p = d && d.num.lista.filter(function(x){ return x.n === k; })[0];
  if (!p){ tostada('<b>No se ha apuntado nada:</b> ' + (d ? 'esa pregunta ya no está en la ficha.' : 'esta tarea ya no espera una respuesta tuya.'), { gesto:'falta' }); pintarDetalle(nn); return; }
  var ta = $('#fq-extra'), extra = ta ? ta.value.trim() : '', letra = tipo === 'letra' ? valor : '';
  if (tipo === 'texto' && !extra){ if (ta){ ta.focus(); ta.placeholder = 'Escribe aquí lo que quieras contestar'; } return; }
  var clave = nn + '-' + k, texto = textoDecision(letra, extra, tipo === 'nolose');
  /* La misma llave que la decisión: dos respuestas a la vez llegarían en cualquier orden (revisor, 9-dic). */
  if (OCUPADO[nn]){ tostada('<b>Un momento:</b> estoy apuntando lo anterior en esta tarea. Vuelve a tocar en un segundo.', { gesto:'falta' }); return; }
  OCUPADO[nn] = 1; ocupando(btn, true);
  var com, cambio = false;
  try {
    /* La tarea leída ahora: si la pregunta cambió (otro texto u otras letras) o ya no está, no se apunta nada. */
    var rr = await Promise.all([TAB.tarea(nn), TAB.comentarios(nn)]), iss = rr[0], modo = modoContestar(iss, iss && iss.body), pvq = modo && modo !== 'varias' ? partirFicha(iss.body) : null, fq = pvq ? pvq.ficha : null;
    var p2 = fq ? preguntasNumeradas(fq).lista.filter(function(x){ return x.n === k; })[0] : null;
    if (!p2 || p2.plano !== p.plano || huellaOpciones(p2.ops) !== huellaOpciones(p.ops)){
      var d0 = DET.get(nn); if (d0 && d0.estado === 'ok') d0.issue = iss;
      delete FQ_ABIERTA[nn]; cambio = true;
      throw new Error(!modo ? 'Esta tarea ha cambiado mientras la tenías abierta y ya no espera una respuesta tuya.' : 'La pregunta ' + k + ' ha cambiado mientras la tenías abierta. Te enseño la ficha de ahora: léela y contesta otra vez.');
    }
    var listo = listoNumerada(iss, rr[1], modo, k, desdeDe(nn, iss.body));
    com = await TAB.comentar(nn, conMarca(textoNumerada(p2, letra, extra, tipo === 'nolose', listo)));
  }
  catch (e){
    if (cambio && ruta.tarea === nn){ var fe = $('#fq-extra'); if (fe && document.activeElement === fe) fe.blur(); pintarDetalle(nn); btn = $('#th-preguntas .fq[data-fq="' + k + '"] [data-fq-enviar]') || $('#th-preguntas [data-dec-enviar]') || btn; }
    avisoError(e, 'No se ha apuntado nada', btn); return;
  }
  finally { delete OCUPADO[nn]; ocupando(btn, false); }
  if (extra){ vaciarSiIgual('#fq-extra', nn, extra); if (String(BORRADOR_FQ[clave] || '').trim() === extra) delete BORRADOR_FQ[clave]; }
  if (tipo === 'nolose' && extra) texto = 'No lo sé. ' + extra;
  var volver = anotarMio(nn, com);
  var dd = DET.get(nn); if (dd && dd.estado === 'ok') dd.coms = dd.coms.concat([com]);
  if (FQ_ABIERTA[nn] === k) delete FQ_ABIERTA[nn];
  calcular();
  tostada('<b>Pregunta ' + k + ', apuntado: «' + esc(texto) + '».</b> ' + (listo ? 'Con esto ya está todo lo que te tocaba en esta tarea.' : d.modo === 'libre' ? 'Quedan otras preguntas: la tarea sigue en «te toca».' : 'La tarea sigue en «te toca» hasta que decidas abajo.'), { gesto:tipo === 'nolose' ? 'falta' : 'hecho', deshacer:function(){ deshacerComentario(nn, com.id, volver); } });
  var ae = document.activeElement; if (ae && ae.id === 'fq-extra') ae.blur();
  refrescar();
  pintarDetalle(nn);
}
/* ---------- el resumen para Jota, lo primero al abrir una tarea (3-dic) ----------
   Jota, con la #708: «no sé exactamente qué es lo que ha hecho o no. No puedo marcarla como hecha, ni
   aplazarla, ni decidir». Las sesiones escriben arriba de la tarea «✅ Hecho», «⏳ Falta» y «👉 Tú»
   (cierre-comun.md §D del centro); aquí va lo primero, con el botón de lo que pide «Tú» al lado, y el
   avance de sus casillas. Lo técnico, plegado más abajo. Si no lo tiene, se dice: nunca uno inventado. */
/* La ficha de un fallo que vuelve, a la vista (#858). «Qué lo para ahora» sin nada: se dice que nada lo para todavía. */
function repetidoHTML(t, rp){
  if (!t.vuelve) return '';
  if (!rp) return '<section class="repetido"><h3>' + ico('otra-vez') + ' Este fallo vuelve</h3><p>' + (rp === undefined ? 'Leyendo su ficha…' : 'Aún no tiene su ficha (cuántas veces, por qué pasa y qué lo para): la escribe la sesión de su producto.') + '</p></section>';
  var linea = function(tit, v, falta){ return '<p><b>' + tit + ':</b> ' + (v ? enLinea(v) : '<span class="repetido-falta">' + falta + '</span>') + '</p>'; };
  return '<section class="repetido"><h3>' + ico('otra-vez') + ' Este fallo vuelve</h3>' +
    linea('Cuántas veces y dónde', rp.veces, '— no se sabe aún') + linea('Por qué pasa', rp.porque, '— no se sabe aún') +
    linea('Qué lo para ahora', rp.para, 'Todavía no hay nada que lo pare: puede volver a pasar.') + '</section>';
}
function resumenHTML(nn){
  var t = T(nn); if (!t) return '';
  var x = DET.get(nn), listo = !!(x && x.estado === 'ok');
  var r = listo ? leerResumen(x.issue.body) : t.resumen;
  var cas = listo ? casillas(r ? r.resto : x.issue.body) : null;
  var cuenta = cas ? (cas.length ? { hechas:cas.filter(function(c){ return c.hecha; }).length, total:cas.length } : null) : t.casillas;
  var h = estadoHTML(t, listo ? x.issue.body : null, r) + repetidoHTML(t, listo ? leerRepetido(x.issue.body) : t.repetido);
  if (r){
    h += '<section class="resumen' + (r.llano ? ' en-llano' : '') + '" aria-labelledby="res-tit"><div class="res-cab"><h3 id="res-tit">En pocas palabras</h3>' + (r.fecha ? '<span class="res-fecha">al día el ' + esc(r.fecha) + '</span>' : '') + '</div>' +
      llanoHTML(r) +
      (r.otras && r.otras.length ? '<div class="res-linea otras"><span class="res-ico" aria-hidden="true"></span><p>' + r.otras.map(function(o){ return enLinea(o); }).join('<br>') + '</p></div>' : '') +
      (r.hecho ? '<div class="res-linea hecho">' + sello('hecho') + '<p><b>Hecho:</b> ' + enLinea(r.hecho) + '</p></div>' : '') +
      (r.falta ? '<div class="res-linea falta">' + sello('falta') + '<p><b>Falta:</b> ' + enLinea(r.falta) + '</p></div>' : '') +
      (r.tu ? '<div class="res-linea tu' + (r.tuTipo === 'nada' ? ' nada' : '') + '">' + sello('tu') + '<p><b>Tú:</b> ' + enLinea(r.tu) + '</p>' + accionTu(t, r.tuTipo) + '</div>' : '') +
      '</section>';
  } else if (listo){
    h += '<p class="sin-resumen">' + (tieneMarcaResumen(x.issue.body) ? 'Esta tarea trae un resumen, pero está mal escrito y no lo sé leer. Abajo va lo que pone, tal cual.' : 'Esta tarea aún no tiene resumen. Abajo va lo que pone, tal cual lo dejó quien la escribió.') + '</p>';
  }
  if (cuenta && cuenta.total && t.tipo !== 'ideas') h += avanceHTML(cuenta, cas);
  return h;
}
/* Arriba de cada tarea, esté donde esté: qué te toca, que no te toca nada o que no se explica bien (Jota, 9-dic). */
function estadoHTML(t, body, r){
  var tt = r ? Object.assign({}, t, { resumen:r }) : t;
  var et = estadoTuyo(tt, body == null ? null : { pregunta:conPreguntas(body) }, yaDe(t));
  if (!et) return '';
  if (et.estado === 'tuyo') return '<div class="te-toca tuyo"><b>Te toca</b><p>' + enLinea(et.texto) + '</p></div>';
  if (et.estado === 'mal') return '<div class="te-toca mal"><b>Esta tarea no se explica bien</b><p>' + esc(et.texto) + ' Lo tiene que arreglar una sesión: hasta entonces no te toca nada.</p></div>';
  var q = et.motivo === 'claude' ? 'La está haciendo Claude.' : et.motivo === 'pedida' ? 'Se la pediste a Claude.' : et.motivo === 'contestada' ? 'Ya contestaste: espera a que una sesión lo lea.' : et.motivo === 'lunes' ? 'La apartaste para el lunes.' : et.motivo === 'espera' ? 'Espera a ' + esc(NOMBRES[et.quien] || et.quien) + '.' : 'Ahora mismo no espera nada de ti.';
  return '<div class="te-toca otro"><b>No te toca nada</b><p>' + q + '</p></div>';
}
/* Las cuatro líneas en llano (4-dic): por qué, qué cambia, qué supone para los clientes (con su etiqueta de
   color: rojo «Afecta hoy», amarillo «Podría afectar», gris «No les afecta») y para nosotros. Van encima de
   Hecho, Falta y Tú. Un resumen de antes, sin ellas, sale como siempre. */
var AFECTA = { hoy:'Afecta hoy', podria:'Podría afectar', no:'No les afecta' };
function llanoHTML(r){
  if (!r.llano) return '';
  function fila(k, et, html){ return html ? '<div class="ll-fila ll-' + k + '"><dt>' + et + '</dt><dd>' + html + '</dd></div>' : ''; }
  var cli = r.clientes ? (r.afecta ? '<span class="afecta af-' + r.afecta + '">' + AFECTA[r.afecta] + '</span>' + (r.clientesTexto ? ' ' + enLinea(r.clientesTexto) : '') : enLinea(r.clientes)) : '';
  return '<dl class="llano">' + fila('porque', '¿Por qué?', r.porque && enLinea(r.porque)) + fila('cambia', '¿Qué cambia?', r.cambia && enLinea(r.cambia)) +
    fila('clientes', 'Para los clientes', cli) + fila('nosotros', 'Para nosotros', r.nosotros && enLinea(r.nosotros)) + '</dl>';
}
/* El botón de lo que pide «👉 Tú», justo al lado. Lo que ya no toca (hecha, ya pedida) no sale. */
function accionTu(t, tipo){
  if (t.hecha || !tipo || tipo === 'nada') return '';
  if (yaContesto(t)) return '<div class="res-accion"><span class="chip">Ya contestaste: espera a que una sesión lo lea</span></div>';
  var b = '';
  if (tipo === 'decidir') b = t.decidir && !t.dec ? '<button class="btn btn-lima btn-chico" type="button" data-tu-decidir="' + t.n + '">Decidir ahora</button>' : '<button class="btn btn-chico" type="button" data-tu-escribir="">Escribir lo que decides</button>';
  else if (tipo === 'ok') b = '<button class="btn btn-lima btn-chico" type="button" data-tu-escribir="OK, adelante.">Dar el OK</button>';
  else if (tipo === 'hazla') b = t.tipo === 'foco' || t.tipo === 'ideas' || t.tipo === 'desbloquea' || t.agente ? '' : t.enMarcha ? '<span class="chip ia">Claude está en ello</span>' : t.hazla ? '<span class="chip ia">Ya se lo pediste</span>' : '<button class="btn btn-lima btn-chico" type="button" data-tu-hazla="' + t.n + '">🚀 Hazla ya</button>';
  else if (tipo === 'aplazar') b = '<button class="btn btn-chico" type="button" data-tu-ir="th-aplazar">Aplazar</button>';
  else if (tipo === 'hecha') b = t.tipo === 'foco' || t.tipo === 'ideas' || t.tipo === 'desbloquea' || noSeCierra(t) ? '' : '<button class="btn btn-lima btn-chico" type="button" data-tu-hecha="' + t.n + '">' + ico('check') + 'Marcar hecha</button>';
  else if (tipo === 'recado') b = '<button class="btn btn-chico" type="button" data-ir="hoja">Ver la hoja</button>';
  return b ? '<div class="res-accion">' + b + '</div>' : '';
}
/* «1 de 6 hecho»: lo hecho en verde y lo que falta en gris, con el nombre corto de cada casilla. */
var AVANCE_MAX = 10;
function avanceHTML(cuenta, cas){
  var pc = Math.round(cuenta.hechas * 100 / cuenta.total), mas = cas ? Math.max(0, cas.length - AVANCE_MAX) : 0;
  return '<section class="avance-tarea"><div class="at-cab"><b>' + cuenta.hechas + ' de ' + cuenta.total + ' hecho</b>' +
    '<span class="at-barra" role="img" aria-label="' + cuenta.hechas + ' de ' + cuenta.total + ' hecho"><i style="width:' + pc + '%"></i></span></div>' +
    (cas ? '<ul class="at-lista">' + cas.slice(0, AVANCE_MAX).map(function(c){
      return '<li class="' + (c.hecha ? 'hecha' : 'falta') + '"><span class="md-casilla' + (c.hecha ? ' marcada' : '') + '" aria-label="' + (c.hecha ? 'hecho' : 'por hacer') + '">' + (c.hecha ? '✓' : '') + '</span><span class="at-t">' + enLinea(tituloCasilla(c.texto)) + '</span></li>';
    }).join('') + '</ul>' + (mas ? '<p class="at-mas">Y ' + mas + ' más en el detalle.</p>' : '') : '') + '</section>';
}
/* El texto de la tarea. Con resumen, lo técnico va plegado (es lo que se escriben las sesiones entre
   ellas); una ficha que aún espera a Jota queda a la vista. Sin resumen, como siempre. */
var TECNICO_ABIERTO = new Set();
/* Lo corto primero (#835, Jota 9-dic: «el detalle técnico hace muy pesado leerlas»): con resumen, la ficha
   enseña el resumen y las preguntas, y el texto entero va tras «Leerlo todo», como se veía antes, con lo
   técnico. Se pinta al abrirlo. Sin resumen, o con las preguntas mal escritas, se dice y va todo a la vista. */
var TODO_ABIERTO = new Set();
function textoTareaHTML(x, cuerpo){
  if (!cuerpo) return '<div class="th-bloque"><h3>Lo que pone la tarea</h3><p class="th-nota">La tarea no tiene texto, solo el título.</p></div>';
  var r = leerResumen(cuerpo), nn = x.issue.number, pq = leerPreguntas(cuerpo);
  /* Sin resumen, la ficha que ya va en la caja de contestar tampoco se repite (revisor, 9-dic). */
  if (!r){ var dq = datosContestar(nn); return '<div class="th-bloque"><h3>Lo que pone la tarea</h3>' + cuerpoHTML(x, dq && dq.ficha ? cuerpo.replace(/<!--\s*ficha:inicio[^>]*-->[\s\S]*?<!--\s*ficha:fin[^>]*-->/, '') : cuerpo) + '</div>'; }
  if (pq && !pq.ok) return todoHTML(x, cuerpo, { plano:true });
  /* Con letras arriba para contestar (`modoContestar` 'ficha') y todas con su nombre, la ficha va dentro de «Leerlo
     todo» (Jota, 9-dic). Con alguna sin nombre, a la vista: si no, se tocaría a ciegas (revisor). */
  /* Con la caja de contestar (`modoContestar` 'ficha' o 'libre'), la ficha va entera dentro de ella, con sus preguntas
     tocables (Jota, 9-dic): aquí no se repite. */
  var dc = datosContestar(nn), enCaja = !!(dc && dc.ficha);
  var pv = partirFicha(r.resto), fuera = pv && !fichaPasada(x, r.resto) && !pq && !enCaja;
  var ab = TODO_ABIERTO.has(nn);
  return (fuera ? '<div class="th-bloque"><h3>Lo que hay que decidir</h3><div class="texto-md">' + md(pv.ficha) + '</div></div>' : '') +
    '<div class="th-bloque leer-todo-b"><details class="leer-todo" data-todo="' + nn + '" data-fuera="' + (fuera || enCaja ? 1 : 0) + '"' + (ab ? ' open' : '') + '><summary><span class="lt-abrir">Leerlo todo</span><span class="lt-cerrar">Plegar el texto entero</span> <span class="lt-nota">con lo técnico, como lo escriben las sesiones</span></summary>' +
    '<div class="lt-cuerpo">' + (ab ? todoHTML(x, cuerpo, { plano:true, sinFicha:fuera || enCaja }) : '') + '</div></details></div>';
}
/* El texto entero, como se veía antes de #835: la ficha viva a la vista, la pasada plegada y lo técnico. */
function todoHTML(x, cuerpo, o){
  o = o || {};
  var r = leerResumen(cuerpo), nn = x.issue.number;
  /* La ficha nunca va dentro de lo técnico: si espera (o puede esperar) a Jota, a la vista; si ya se
     decidió, plegada aparte, donde dice «Ya decidido» (revisor, 3-dic). */
  var pv = partirFicha(r.resto), pasada = pv ? fichaPasada(x, r.resto) : null;
  var tecnico = pv ? [pv.antes, pv.despues].filter(Boolean).join('\n\n') : r.resto;
  /* Dentro de «Leerlo todo» (o.plano) lo técnico va abierto: ya se pidió leerlo entero. */
  if (o.plano) return (pv && !pasada && !o.sinFicha ? '<div class="th-bloque"><h3>Lo que hay que decidir</h3><div class="texto-md">' + md(pv.ficha) + '</div></div>' : '') +
    (pasada ? '<div class="th-bloque"><details class="ficha-vieja" data-ficha="' + nn + '"' + (FICHA_ABIERTA.has(nn) ? ' open' : '') + '><summary>La ficha de entonces' + (pasada.letra ? ' (ya decidida)' : '') + '</summary><div class="texto-md">' + md(pv.ficha) + '</div></details></div>' : '') +
    (tecnico ? '<div class="th-bloque"><h3>El detalle técnico <span class="lt-nota">lo que se escriben las sesiones entre ellas</span></h3><div class="texto-md">' + md(tecnico) + '</div></div>' : '');
  return (pv && !pasada ? '<div class="th-bloque"><h3>Lo que hay que decidir</h3><div class="texto-md">' + md(pv.ficha) + '</div></div>' : '') +
    (pasada ? '<div class="th-bloque"><details class="ficha-vieja" data-ficha="' + nn + '"' + (FICHA_ABIERTA.has(nn) ? ' open' : '') + '><summary>La ficha de entonces' + (pasada.letra ? ' (ya decidida)' : '') + '</summary><div class="texto-md">' + md(pv.ficha) + '</div></details></div>' : '') +
    (tecnico ? '<div class="th-bloque"><details class="detalle-tecnico" data-tecnico="' + nn + '"' + (TECNICO_ABIERTO.has(nn) ? ' open' : '') + '><summary>El detalle técnico <span>lo que se escriben las sesiones entre ellas</span></summary>' +
      '<div class="texto-md">' + md(tecnico) + '</div></details></div>' : '');
}
/* Llevar a una parte de la tarea abierta y dejar el foco allí. */
function irA(id, foco){
  var el = $('#' + id); if (!el) return;
  el.scrollIntoView({ behavior:MOV() ? 'smooth' : 'auto', block:'center' });
  var f = foco ? $(foco, el) : null; if (f) f.focus({ preventScroll:true });
  if (MOV()){ el.classList.remove('resalta'); void el.offsetWidth; el.classList.add('resalta'); }
}

/* Una ficha de decisión que ya no espera a Jota (la tarea se cerró, o se le quitó «🗳️ para decidir»)
   sigue en el texto de la tarea: nadie la borra al decidir. Se dice arriba qué se decidió y la ficha
   va plegada, como lo que fue: si no, se lee «Contesta con la letra» y parece pendiente (#70, 3-dic). */
function fichaPasada(x, cuerpo){
  var p = partirFicha(cuerpo != null ? cuerpo : x.issue && x.issue.body); if (!p || fichaViva(x.issue)) return null;
  var letra = letraDecidida(x.coms, letrasDe(p.ficha), fechaFicha(x.issue.body, HOY));
  /* Abierta y sin las etiquetas pero sin letra a la vista: puede ser una sesión que se cortó entre
     escribir la ficha y etiquetarla. Ahí no se pliega nada: mejor una ficha de más que una pregunta escondida. */
  if (x.issue.state !== 'closed' && !letra) return null;
  return Object.assign({ letra:letra }, p);
}
function fichaHechaHTML(x){
  var p = fichaPasada(x); if (!p) return '';
  var cerrada = x.issue.state === 'closed';
  var cuando = cerrada && x.issue.closed_at ? 'Cerrada el ' + fmtCorta(deIso(diaLocal(x.issue.closed_at))) : cerrada ? 'Cerrada' : '';
  return '<div class="th-bloque ficha-pasada"><h3>' + (p.letra ? 'Ya decidido' : 'Ya no espera tu respuesta') + '</h3><p>' +
    (p.letra ? '<b>Decidido: ' + p.letra + '</b>' + (cuando ? ' · ' + esc(cuando) : '') + '. ' : '<b>' + esc(cuando) + '</b>. ') +
    'No tienes que contestar nada: la ficha de abajo es de cuando se preguntó' + (p.letra ? '' : ', y lo que pasó después está en los comentarios') + '.</p></div>';
}
var FICHA_ABIERTA = new Set(); /* la ficha plegada que Jota abrió sigue abierta cuando se vuelve a pintar */
function cuerpoHTML(x, cuerpo){
  var p = fichaPasada(x, cuerpo), nn = x.issue.number;
  if (!p) return '<div class="texto-md">' + md(cuerpo) + '</div>';
  return (p.antes ? '<div class="texto-md">' + md(p.antes) + '</div>' : '') +
    '<details class="ficha-vieja" data-ficha="' + nn + '"' + (FICHA_ABIERTA.has(nn) ? ' open' : '') + '><summary>La ficha de entonces' + (p.letra ? ' (ya decidida)' : '') + '</summary><div class="texto-md">' + md(p.ficha) + '</div></details>' +
    (p.despues ? '<div class="texto-md">' + md(p.despues) + '</div>' : '');
}
async function cargarDetalle(nn, forzar){
  var x = DET.get(nn);
  if (x && !forzar && (x.estado === 'cargando' || (x.estado === 'ok' && Date.now() - x.cuando < 60000))) return;
  DET.set(nn, { estado:'cargando' });
  try {
    var r = await Promise.all([TAB.tarea(nn), TAB.comentarios(nn)]);
    DET.set(nn, { estado:'ok', issue:r[0], coms:r[1], cuando:Date.now() });
    leidaClaude(nn, r[1]);
  } catch (e){ DET.set(nn, { estado:'error', error:e.message || 'error' }); }
  pintarDetalle(nn);
}
function pintarDetalle(nn){
  if (ruta.tarea !== nn) return;
  var el = $('#th-detalle'); if (el) el.innerHTML = detalleHTML(nn);
  var r = $('#th-resumen'); if (r){ var h = resumenHTML(nn); if (r.dataset.h !== h){ r.innerHTML = h; r.dataset.h = h; } }
  var pr = $('#th-propuestas'); if (pr){ var hp = propuestasHTML(nn); if (pr.dataset.h !== hp){ pr.innerHTML = hp; pr.dataset.h = hp; } }
  pintarPreguntas(nn);
}
function prepararArrastre(asa, panel){
  if (!asa || !panel) return;
  var y0 = null, dy = 0, id = null;
  asa.addEventListener('pointerdown', function(e){ if (e.target.closest('button,a,input')) return; y0 = e.clientY; dy = 0; id = e.pointerId; try { asa.setPointerCapture(id); } catch (_) {} panel.style.transition = 'none'; });
  asa.addEventListener('pointermove', function(e){ if (y0 == null) return; dy = Math.max(0, e.clientY - y0); panel.style.transform = dy ? 'translateY(' + dy + 'px)' : ''; });
  function fin(){
    if (y0 == null) return; y0 = null;
    if (dy > 110){ panel.style.transition = 'transform .22s ease-in'; panel.style.transform = 'translateY(110vh)'; setTimeout(function(){ atras({ sinTransicion:true }); }, 200); }
    else { panel.style.transition = 'transform .2s cubic-bezier(.2,.8,.2,1)'; panel.style.transform = ''; }
  }
  asa.addEventListener('pointerup', fin); asa.addEventListener('pointercancel', fin);
}
function noQuitar(t){ return motivoNoQuitar(t, INTERNAS()); }
function botonQuitar(t){ return noQuitar(t) ? '' : '<button class="btn th-quitar" type="button" data-quitar="' + t.n + '" title="Se cierra como «no se hace». Se puede deshacer.">Quitar: no se hace</button>'; }
function notaNoQuitar(t){
  if (t.hecha || t.tipo === 'foco' || t.tipo === 'ideas' || t.tipo === 'desbloquea') return '';
  var m = noQuitar(t); return m ? '<p class="th-nota">No se puede quitar. ' + esc(m) + '</p>' : '';
}
async function quitarDelTablero(nn, btn){
  var t = T(nn), mot = noQuitar(t);
  if (mot){ tostada('<b>No se puede quitar.</b> ' + esc(mot), { gesto:'falta' }); return; }
  if (OCUPADO[nn] || PIDIENDO[nn] || QUITADAS.has(nn)){ tostada('<b>Un momento:</b> esa tarea aún se está cambiando.', { gesto:'falta' }); return; }
  OCUPADO[nn] = 1; ocupando(btn, true);
  vibrar(); /* con la pulsación larga quizá no vibre: salta por un temporizador, no por el toque */
  /* Lo escrito en «Escribir en la tarea» va en la nota, como al marcarla hecha. La ficha se queda
     abierta hasta que el tablero diga que sí: si dice que no, el texto sigue ahí. */
  var enFicha = ruta.tarea === nn, nota = '';
  var antes = ISSUES.get(nn), q = { i:antes, cuando:Date.now(), enCurso:true, cerrada:null };
  QUITADAS.set(nn, q); ISSUES.delete(nn); DET.delete(nn);
  refrescar();
  var com = null, faltaNota = false, fr = null, paso = 'leer';
  try {
    /* Fresca justo antes: si una sesión la cerró o Claude se puso con ella, no se toca. */
    fr = await TAB.tarea(nn);
    if (fr.state !== 'open') throw Object.assign(new Error('Ya estaba cerrada en el tablero.'), { tipo:'datos' });
    var m2 = motivoNoQuitar(Object.assign(tareaDeIssue(fr), { hecha:false }), INTERNAS());
    if (m2) throw Object.assign(new Error(m2), { tipo:'datos' });
    paso = 'cerrar';
    q.cerrada = recortar(await TAB.cerrarNoHacer(nn));
  } catch (e){
    QUITADAS.delete(nn);
    if (fr && fr.state !== 'open') CERRADAS.set(nn, recortar(fr)); /* ya estaba cerrada: no vuelve como abierta */
    else if (!ISSUES.has(nn)){
      /* Vuelve con lo último que se sabe (la lectura fresca, si la hubo: «Claude está en ello»). */
      var r = fr ? recortar(fr) : antes;
      if (fr && antes){ r.ultimo = antes.ultimo; r.esperaDesde = antes.esperaDesde; r.decidirDesde = antes.decidirDesde; }
      if (r) ISSUES.set(nn, r);
    }
    delete OCUPADO[nn]; ocupando(btn, false); refrescar();
    if (paso === 'cerrar' && dudoso(e)) tostada('<b>No sé si se ha quitado.</b> Se cortó la conexión justo al cerrarla en el tablero. Cuando vuelva, lee el tablero otra vez para verlo.', { gesto:'falta' });
    else avisoError(e, 'No se ha quitado', btn);
    return;
  }
  q.enCurso = false; q.cuando = Date.now(); CERRADAS.set(nn, q.cerrada);
  if (enFicha && ruta.tarea === nn && $('#th-com')) nota = $('#th-com').value.trim();
  try { com = await TAB.comentar(nn, conMarca(textoQuitar(nota))); } catch (_){ faltaNota = true; }
  /* Ya va en la nota: se vacía el cuadro (si no, la ficha creería que queda texto sin publicar y no se iría). */
  if (nota && com) vaciarSiIgual('#th-com', nn, nota);
  delete OCUPADO[nn];
  if (enFicha && faltaNota && nota) ponerErrorFicha('<b>Quitada</b>, pero no se pudo dejar tu nota en el tablero. Tu texto, para que no se pierda: «' + esc(nota) + '»', null, nn);
  else if (enFicha) salirDeTarea(nn, 'va');
  tostada('<b>Quitada.</b> Cerrada como «no se hace».' + (faltaNota ? ' No se pudo dejar la nota en la tarea' + (nota ? ' (tu texto no se guardó)' : '') + '.' : '') + ' Si te equivocas, en la campana → «Cerradas sin hacer».',
    { gesto:'contenta', deshacer:unaVez(function(){ deshacerQuitar(nn, com && com.id); }) });
  refrescar();
}
async function deshacerQuitar(nn, comId){
  if (!(await esperarLibre(nn))){ tostada('<b>Esa tarea sigue cambiándose.</b> Prueba a deshacer otra vez en un momento.', { gesto:'falta' }); return; }
  OCUPADO[nn] = 1;
  try {
    var notaQueda = false, q = QUITADAS.get(nn), i;
    try { i = await TAB.reabrir(nn); } catch (e){ throw sinSaber(e); }
    if (comId){ try { await TAB.borrarComentario(comId); } catch (e){ if (!e || e.estado !== 404) notaQueda = true; } }
    volverAbierta(nn, i, q && q.i);
    tostada('<b>Deshecho.</b> Vuelve a estar abierta en el tablero.' + (notaQueda ? ' Pero no se pudo borrar la nota «Quitada»: bórrala en el tablero o escribe que sigue en pie.' : ''), { gesto:notaQueda ? 'falta' : 'contenta' });
    refrescar();
  } catch (e){ avisoError(e, 'No se ha podido deshacer'); }
  delete OCUPADO[nn];
}
function volverAbierta(nn, i, v){
  var r = recortar(i);
  if (v){ r.ultimo = v.ultimo; r.esperaDesde = v.esperaDesde; r.decidirDesde = v.decidirDesde; }
  QUITADAS.delete(nn); CERRADAS.delete(nn); VISTAS.delete(nn); DET.delete(nn);
  if (r.state === 'open'){ ISSUES.set(nn, r); CAMBIADAS.set(nn, { i:r, cuando:Date.now() }); }
}
/* Volver a abrir una cerrada sin hacer, pasada la tostada (desde Avisos o desde su ficha). Si la quitó
   Jota desde el panel, se borra también su nota «Quitada». */
async function reabrirSinHacer(nn, btn){
  if (OCUPADO[nn]){ tostada('<b>Un momento:</b> esa tarea aún se está cambiando.', { gesto:'falta' }); return; }
  OCUPADO[nn] = 1; ocupando(btn, true);
  try {
    /* Solo las que quitó Jota desde el panel (lo último que se dijo en ellas es su nota «Quitada»). Las
       demás las cerró sin hacer otro (un agente cancelado, una hoja vieja, una sesión): volver a abrirlas
       desde aquí podría relanzar lo que se canceló. */
    var cs = await TAB.comentarios(nn), nota = cs[cs.length - 1], notaQueda = false, i;
    if (!esNotaQuitar(nota)) throw Object.assign(new Error('Esta no la quitaste desde el panel: la cerró sin hacer otro (una sesión, un agente cancelado, una hoja vieja). Si hay que reabrirla, mejor en el tablero, leyendo antes por qué se cerró.'), { tipo:'datos' });
    try { i = await TAB.reabrir(nn); } catch (e){ throw sinSaber(e); }
    try { await TAB.borrarComentario(nota.id); } catch (e){ if (!e || e.estado !== 404) notaQueda = true; }
    volverAbierta(nn, i, null);
    var txR = '<b>Vuelve a estar abierta</b> en el tablero.' + (notaQueda ? ' Pero no se pudo borrar la nota «Quitada»: bórrala en el tablero o escribe que sigue en pie.' : '');
    tostada(txR, { gesto:notaQueda ? 'falta' : 'contenta' });
    var sale = !notaQueda, aMedias = notaQueda ? txR : null;
  } catch (e){ avisoError(e, 'No se ha vuelto a abrir', btn); }
  delete OCUPADO[nn]; ocupando(btn, false); refrescar();
  if (sale) salirDeTarea(nn, 'marca');
  else if (aMedias) ponerErrorFicha(aMedias, btn, nn);
}
/* Un error que no deja saber si el cambio llegó (la red se cortó o GitHub falló después de recibirlo). */
function dudoso(e){ return !!e && (e.tipo === 'red' || e.estado >= 500); }
function sinSaber(e){ return dudoso(e) ? Object.assign(new Error('No sé si llegó a abrirse: se cortó justo entonces. Lee el tablero otra vez para verlo.'), { tipo:'datos' }) : e; }
/* Las cerradas sin hacer de la última semana, para poder volver atrás. «Volver a abrirla» solo vale
   para las que quitó Jota (lo mira al pulsarlo); los agentes y las hojas no salen. */
function sinHacerSemana(){
  var desde = iso(sumar(HOY, -6));
  return Array.from(CERRADAS.values()).filter(function(i){ var l = i.labels || []; return i.state_reason === 'not_planned' && INTERNAS().indexOf(i.number) < 0 && diaLocal(i.closed_at) >= desde && l.indexOf(ETQ.agente) < 0 && l.indexOf(ETQ.hazla) < 0 && partirTitulo(i.title).resto.indexOf(TITULO_HOJA) !== 0; })
    .sort(function(a, b){ return a.closed_at < b.closed_at ? 1 : -1; });
}
function sinHacerHTML(l){
  if (!l.length) return '<p class="th-nota">Nada cerrado sin hacer en la última semana.</p>';
  return '<div class="filas">' + l.map(function(i){ var t = tareaDeIssue(i); return '<div class="fila"><span class="punto-color" style="--c:' + colorP(t.producto) + '"></span><span class="f-n">' + i.number + '</span><span class="f-t" style="color:var(--suave)">' + esc(t.t) + '</span><span class="f-der"><span class="chip">' + esc(fmtCorta(deIso(diaLocal(i.closed_at)))) + '</span><button class="btn btn-chico" type="button" data-reabrir="' + i.number + '">Volver a abrirla</button></span></div>'; }).join('') + '</div>';
}
/* Mantener el dedo sobre una tarjeta de tarea (en el móvil): a los 0,6 s se quita. Moverse, desplazar
   la página o soltar antes lo cancela, y el toque que sigue no abre la tarea. Tampoco arranca si la
   página se estaba desplazando hace un momento (el dedo que frena la lista no quita nada), ni sobre
   un botón o enlace de la tarjeta. Con el ratón, nada: en el Mac está el botón de la ficha. */
var MANTENER = { ms:600, trasDesplazar:600 };
/* Cambiar título o etiquetas: se lee la tarea fresca justo antes, para no pisar lo que otra
   sesión acabe de cambiar. Lo mismo al deshacer: solo se devuelve lo que se cambió (la fecha
   o la urgencia), sobre la tarea tal como esté en ese momento. */
async function cambiarTarea(nn, calcularCambio, btn){
  if (OCUPADO[nn]){ tostada('<b>Un momento:</b> esa tarea aún se está cambiando.', { gesto:'falta' }); return null; }
  OCUPADO[nn] = 1; ocupando(btn, true);
  try {
    var i = await fresca(nn), antes = { title:i.title, labels:nombresEtq(i) };
    var cambio = calcularCambio(i);
    var nueva = await TAB.cambiar(nn, cambio);
    guardarIssue(nueva); DET.delete(nn);
    return antes;
  } finally { delete OCUPADO[nn]; ocupando(btn, false); }
}
async function devolver(nn, calcularCambio, que){
  if (!(await esperarLibre(nn))){ tostada('<b>Esa tarea sigue cambiándose.</b> Prueba a deshacer otra vez en un momento.', { gesto:'falta' }); return; }
  try { var a = await cambiarTarea(nn, calcularCambio, null); if (!a) return; tostada('<b>Deshecho.</b> ' + esc(que), { gesto:'contenta' }); refrescar(); }
  catch (e){ avisoError(e, 'No se ha podido deshacer'); }
}
function fechaValida(d){ return d && !isNaN(d) && d >= HOY && d.getFullYear() <= HOY.getFullYear() + 3; }
async function aplazar(nn, isoF, btn){
  var d = /^\d{4}-\d{2}-\d{2}$/.test(isoF || '') ? deIso(isoF) : null;
  if (!fechaValida(d)){ tostada('<b>Esa fecha no vale.</b> Elige un día de hoy en adelante.', { gesto:'falta' }); return; }
  var antes;
  try { antes = await cambiarTarea(nn, function(i){ return { title:tituloConFecha(i.title, d, HOY, i.created_at), labels:etiquetasConFecha(nombresEtq(i)) }; }, btn); }
  catch (e){ avisoError(e, 'No se ha aplazado', btn); return; }
  if (!antes) return;
  var fechaAntes = partirTitulo(antes.title).fecha, teniaFecha = fechaAntes && parseFecha(fechaAntes), teniaEtq = antes.labels.indexOf(ETQ.fecha) >= 0;
  gesto($('#momo-tarea'), 'contenta');
  tostada('<b>Aplazada al ' + esc(fmtCorta(d)) + '.</b> Cambiada en el tablero.', { gesto:'contenta', deshacer:function(){
    devolver(nn, function(i){
      var resto = partirTitulo(i.title);
      var titulo = teniaFecha ? '[' + fechaAntes + '] ' + (parseFecha(resto.fecha) ? resto.resto : i.title.trim()) : (parseFecha(resto.fecha) ? resto.resto : i.title.trim());
      var l = nombresEtq(i); if (!teniaEtq) l = l.filter(function(x){ return x !== ETQ.fecha; });
      return { title:titulo, labels:l };
    }, 'Vuelve a su fecha de antes.');
  } });
  refrescar();
  salirDeTarea(nn, 'marca');
}
async function cambiarUrgencia(nn, u, btn){
  var antes;
  try { antes = await cambiarTarea(nn, function(i){ return { labels:etiquetasConUrgencia(nombresEtq(i), u) }; }, btn); }
  catch (e){ avisoError(e, 'No se ha cambiado la urgencia', btn); return; }
  if (!antes) return;
  var uAntes = tareaDeIssue({ labels:antes.labels, title:'' }).urgencia;
  tostada('<b>Urgencia: ' + { urgente:'urgente', pronto:'pronto', 'algun-dia':'algún día' }[u] + '.</b> Cambiada en el tablero.', { gesto:u === 'urgente' ? 'falta' : 'contenta', deshacer:function(){
    devolver(nn, function(i){
      var l = nombresEtq(i);
      return { labels:uAntes ? etiquetasConUrgencia(l, uAntes) : l.filter(function(x){ return x !== ETQ.urgente && x !== ETQ.pronto && x !== ETQ['algun-dia']; }) };
    }, 'Vuelve a su urgencia de antes.');
  } });
  refrescar();
  salirDeTarea(nn, 'marca');
}
async function deshacerComentario(nn, id, despues){
  try {
    /* Si después hay una respuesta a una pregunta de la ficha que cuenta con esta («listo»), borrarla dejaría la tarea
       como contestada sin decisión (segunda mirada del revisor, 9-dic): no se borra, y se dice. */
    var cs = await TAB.comentarios(nn), i = cs.findIndex(function(c){ return c.id === id; });
    if (i >= 0 && !numeradaLista(cs[i].body) && cs.slice(i + 1).some(function(c){ return numeradaLista(c.body); })) throw new Error('No lo deshago: después contestaste una pregunta de la ficha que cuenta con esto. Si cambias de idea, toca otra letra: vale la última.');
    await TAB.borrarComentario(id); if (despues) despues(); DET.delete(nn); tostada('<b>Borrado del tablero.</b>', { gesto:'contenta' }); refrescar({ cartaNueva:true }); if (ruta.tarea === nn) cargarDetalle(nn, true); }
  catch (e){ avisoError(e, 'No se ha podido borrar'); }
}
async function comentar(nn, btn){
  var a = $('#th-com'); if (!a) return;
  var txt = a.value.trim(); if (!txt){ a.focus(); return; }
  if (OCUPADO[nn]) return; OCUPADO[nn] = 1; ocupando(btn, true);
  var com;
  try {
    /* Con preguntas, el comentario dice cuáles faltan, con la tarea leída fresca (#835, R1-H1 y R1-H2): así uno
       suelto no la saca de «te toca» si queda alguna, ni la devuelve si ya estaban todas. */
    var marca = '', fr = await leerPreguntasFresco(nn);
    if (fr.pq) marca = '\n' + marcaEstadoPreguntas(preguntasQueFaltan(fr.pq.lista, fr.coms));
    com = await TAB.comentar(nn, conMarca(txt + marca));
  }
  catch (e){ avisoError(e, 'No se ha publicado', btn); return; }
  finally { delete OCUPADO[nn]; ocupando(btn, false); }
  vaciarSiIgual('#th-com', nn, txt);
  var eraMia = T(nn) && esMia(T(nn)), volver = anotarMio(nn, com);
  calcular();
  var sale = eraMia && T(nn) && !esMia(T(nn));
  tostada('<b>Comentario enviado.</b> ' + (sale ? 'Sale de «te toca» hasta que una sesión lo lea.' : 'Las sesiones lo leen como una instrucción tuya.'), { gesto:'contenta', deshacer:function(){
    deshacerComentario(nn, com.id, volver);
  } });
  cargarDetalle(nn, true);
  refrescar();
  salirDeTarea(nn, 'marca');
}
/* Lo que se cambió aquí del último comentario de una tarea: una lectura que empezó antes no lo pisa. */
var RECIENTES = new Map();
function ponerUltimo(nn, u){ RECIENTES.set(nn, { u:u, cuando:Date.now() }); var i = ISSUES.get(nn); if (i && i.ultimo !== undefined) i.ultimo = u; ULTIMO[nn] = u; }
/* Lo que Jota acaba de escribir desde el panel pasa a ser el último comentario de la tarea, en
   todos los sitios a la vez (mazo, «te toca», Lo primero, el parte, la campana), sin esperar a la
   próxima lectura. Devuelve cómo dejarlo como estaba (para «Deshacer»). Jota, 3-dic: «contesto y
   me sigue saliendo la misma». */
function anotarMio(nn, com){
  var iss = ISSUES.get(nn), antesU = iss ? iss.ultimo : undefined, antesD = ULTIMO.hasOwnProperty(nn) ? ULTIMO[nn] : undefined;
  ponerUltimo(nn, resumenUltimo(com));
  return function(){
    RECIENTES.set(nn, { u:antesU !== undefined ? antesU : antesD, cuando:Date.now() });
    var i = ISSUES.get(nn); if (i && i.ultimo !== undefined) i.ultimo = antesU === undefined ? null : antesU;
    if (antesD === undefined) delete ULTIMO[nn]; else ULTIMO[nn] = antesD;
  };
}
var MENU = null, PEDIDAS = {};
function cerrarMenu(){ if (MENU){ MENU.remove(); MENU = null; } }
function menuFoco(boton, clave){
  cerrarMenu();
  if (!D.foco || !D.foco.metas.length){ tostada('<b>No hay foco abierto</b> al que pasarla.', { gesto:'falta' }); return; }
  var m = document.createElement('div'); m.className = 'menu-foco'; m.setAttribute('role', 'menu');
  m.innerHTML = '<div class="mt">¿A qué meta la pasas?</div>' + D.foco.metas.map(function(x, i){ return '<button type="button" role="menuitem" data-meta="' + i + '" data-idea="' + esc(clave) + '"><span class="mono" style="font-weight:800">' + pad(i + 1) + '</span> ' + esc(x.t) + '</button>'; }).join('');
  document.body.appendChild(m); MENU = m;
  var r = boton.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
  var x = Math.min(innerWidth - w - 12, Math.max(12, r.right - w)), y = r.bottom + 8 + h > innerHeight ? r.top - h - 8 : r.bottom + 8;
  m.style.left = x + 'px'; m.style.top = Math.max(12, y) + 'px';
  m.querySelector('button').focus();
}
/* Pasar una idea al foco: se pide en un comentario (en la tarea o en su cajón) y una sesión la
   saca del cajón. El panel no reescribe la tarea del foco: la mantienen las sesiones. */
async function pasarAlFoco(clave, i){
  cerrarMenu();
  var meta = D.foco.metas[i], nn, texto;
  if (/^\d+:\d+$/.test(clave)){
    var p = clave.split(':'), caj = +p[0], linea = +p[1], item = null;
    Object.keys(D.cajones).forEach(function(k){ D.cajones[k].forEach(function(c){ if (c.n === caj) c.items.forEach(function(x){ if (x.linea === linea) item = x; }); }); });
    if (!item) return;
    nn = caj; texto = '🎯 Pasa al foco de ' + (D.foco.mes || 'este mes').toLowerCase() + ', a la meta «' + meta.t + '» (#' + D.foco.n + '), la idea de la línea ' + (linea + 1) + ' de este cajón: «' + (item.texto.length > 140 ? item.texto.slice(0, 138) + '…' : item.texto) + '».';
  } else { nn = +clave; texto = '🎯 Pásala al foco de ' + (D.foco.mes || 'este mes').toLowerCase() + ', a la meta «' + meta.t + '» (#' + D.foco.n + ').'; }
  var com;
  try { com = await TAB.comentar(nn, conMarca(texto)); }
  catch (e){ avisoError(e, 'No se ha pedido'); return; }
  var volver = anotarMio(nn, com);
  PEDIDAS[clave] = 1;
  tostada('<b>Pedida al foco:</b> «' + esc(meta.t) + '». Queda escrito en el tablero y una sesión la mete en el foco.', { gesto:'contenta', deshacer:function(){ deshacerComentario(nn, com.id, function(){ delete PEDIDAS[clave]; volver(); }); } });
  refrescar();
}

export { AFECTA, BORRADOR_DEC, BORRADOR_FQ, BORRADOR_PREG, COM_ABIERTO, FICHA_ABIERTA, MANTENER, MENU, PEDIDAS, PREG,
  PREG_ELEG, RECIENTES, TECNICO_ABIERTO, TODO_ABIERTO, abrirNumerada, anotarMio, aplazar, botonQuitar, cambiarTarea,
  cambiarUrgencia, cargarDetalle, cerrarMenu, comentar, contestarNumerada, contestarPregunta, contestarTarea,
  datosContestar, deshacerComentario, detalleHTML, irA, menuFoco, notaNoQuitar, pasarAlFoco, pintarDetalle,
  pintarPreguntas, preguntaLuego, preguntasHTML, prepararArrastre, quitarDelTablero, reabrirSinHacer, resumenHTML,
  sinHacerHTML, sinHacerSemana, todoHTML };
