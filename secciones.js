/* Las hojas de sección del panel, sacadas de app.js tal cual (#887): «Te toca» y la «Hoja», las hojas de
   sección, informes, salud, Google y la hoja de la semana, lo nuevo, los fallos que vuelven, la campana, el foco,
   el mazo y el calendario. Solo declara: lo que se ejecuta al cargar sigue en app.js, en su sitio y en su orden,
   y aquí no se cambia nada que sea de app.js (pruebas/trozos.test.mjs lo vigila). */
import { $, $$, AGN, BANDEJA, CAL, CERRADAS, CLAVE, CLD, D, DEC_SABIDO, DESDE_CACHE, DET, DIA, E, FOCO_EST,
  GRUPOS_MOVIL, HECHAS_AQUI, HECHAS_DATOS, HOY, INF_PREG, INTERNAS, ISSUES, LEIDO_EMP, LIBRE, MAS_MOVIL, MOV, MQ_MOV,
  NOMBRES, PLEGADO_ABIERTO, PROD, REFS, SECC, SEM, SEM_L, T, TAB, TABLERO, TE_TOCA, TT, ULT_SABIDO, VISTAS, abiertas,
  actualizarParte, animar, aplicarRuta, avisoError, avisosMovilHTML, avisosQuietos, cajonDe, cajonSesiones,
  cerradasConocidas, chipsDe, cifrasAlVolver, colorP, cuentas, deIso, decisionesPendientes, densidad, dias, diasCal,
  diasQuedanMes, enMovil, entreSesiones, esContestada, esMal, esMia, esTarde, espera, estadoFecha, fEf, fiestasDesb,
  fiestasFoco, fila, finDeMes, fmtCorta, fmtLarga, gesto, grupo, guardar, horaLeida, ico, ideasDe, infoSec, ir, iso,
  leerAparatos2, leerRacha, leidaClaude, lineaTu, metas, momo, momoDeNoche, n, nombreCita, nombresEtq, norm,
  ocupando, ordenar, pad, pasaron, pedidosVista, pintarInsignia, pintarPila, plegable, ponerErrorFicha, ponerQuieto,
  porFecha, proximoLunes, quienSabe, rachaHTML, recortar, refrescar, refrescarDeFondo, refrescarSeccion, ruta,
  salirDeTarea, seccionClaude, siguienteHTML, sinMarcas, sumar, textoLeido, textoLibre, textoPerdido, ticket,
  tituloT, tostada, vibrar, vistasClaude, vistoClaude, yaDe, yaVistaClaude } from './app.js';
import { ACCIONES_PROPUESTA, CAJON_PROPUESTA, ETQ, FESTIVOS, MESES_L, NOMBRE_TOCA, PRODUCTOS, QUIEN_DESB,
  RUTINA_HAZLA, TAREA_SALUD, TAREA_SEO, TIPOS_TOCA, TITULO_HOJA, activoPedido, avisosCampana, comentarioRecado,
  conMarca, conVistos, cuandoPedido, cuentaDesbloquea, dependeDe, desbloqueos, enLinea, esc, estadoDeRef, estadoHoja,
  estadoRutinas, estadoTuyo, fallosQueVuelven, faltaLoContestado, festivosSabidos, fichaDe, fichaVarias, finHazla,
  grupoToca, ingresosDe, leerDesbloquea, leerEsperaOk, leerEstadoSesiones, leerHoja, leerInformeSEO, leerPortada,
  leerPreguntas, leerPropuestas, leerRastro, leerRespuestas, leerResumen, leerRetoquesSEO, leerSalud, leerVistos,
  letrasDe, lineasConTarea, md, noCuadra, ordenDesbloqueo, ordenarToca, origen, partirTitulo, pasoCorto,
  publicadosConFallo, puedeUrgente, queTeToca, rutinasEnRojo, semanasAtras, serieSemanas, sinFormato, tareaDeIssue,
  textoCajonPropuesta, textoCierreInforme, textoCompartir, textoMirarSalud, textoRespuesta, textoTareaPropuesta,
  textoTareaSalud, tituloDeApunte, tituloPropuesta, todasContestadas, visitaDesde } from './modelo.js';
import { AFECTA, PEDIDAS, anotarMio, cargarDetalle, pintarDetalle, sinHacerHTML, sinHacerSemana } from './ficha.js';
import { AGENTES, AGENTE_PREGUNTA, PUEDE } from './agentes.js';
import { movimientoLottie } from './lottie.js';

/* ================= «Te toca» y la barra de abajo (Jota, 6-dic: «hazlo todo») =================
   - «Lo siguiente que te toca», la tarjeta de arriba de la portada, se quitó el 9-dic (#834, «Sí, las cinco»): lo
     mismo estaba en «Te toca». Arriba solo queda la alerta roja, cuando la hay. Si no se pudo leer, lo dice el parte.
   - «Decisiones» y «Espera tu OK» son una sola bandeja con «Todo», «Te toca»: las secciones de siempre con sus
     pestañas arriba (`pestanasTT`). La ruta `#tetoca` abre «Todo».
   - En el móvil, la barra de abajo (Hoy · Te toca · Productos · Negocio), como en las apps del iPhone. No sale
     con una ficha, «¿Qué apunto?», el buscador o la llave encima (lo dice el CSS). */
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
/* «Te toca»: siempre por «Todo». Lo que Claude te contestó sale en «Todo»; lo pedido, en «Claude» (9-dic, #834). */
function mejorTT(){ return 'todo'; } /* «Te toca» es LA lista (Jota, 9-dic, #828 D4): siempre se abre por ella */
/* Una respuesta de Claude que aún no has visto: no está en marcha, es posterior a lo último visto, no la abriste desde
   «Todo» y no la contestaste ya tú. La única pieza para «Todo», «Lo siguiente» y la baldosa (revisor R5). */
function respuestaNueva(x, vis, vc){ var tx = T(x.n); return !activoPedido(x) && cuandoPedido(x) > vis && !yaVistaClaude(x, vc) && !(tx && esContestada(tx)); }
function claudeNuevas(){
  var ok = {}; okLista().forEach(function(x){ ok[x.n] = 1; });
  var vis = vistoClaude(), vc = vistasClaude();
  return pedidosVista().filter(function(x){ var tx = T(x.n); return x.estado === 'fin' && respuestaNueva(x, vis, vc) && !ok[x.n] && !(tx && tx.decidir && !tx.hecha); }); /* lo cerrado sin respuesta no es una respuesta; lo que ya es una decisión cuenta allí */
}
function cuentasTT(){ var lt = listaToca(); return { todo:lt.completa ? lt.items.length : null, decisiones:decisionesPendientes().length, ok:okLista().length + (OKL.mas || 0) }; }
/* El número de la barra: solo si se sabe todo (lo de Claude y los OK de «Hazla ya» se leen aparte). */
function numTT(){
  if (!TT.length) return null;
  /* Lo de la lista entera, y solo si se sabe todo (lo de Claude, los informes y los OK se leen aparte). */
  var lt = listaToca(); return lt.completa ? lt.items.length : null;
}
/* ================= una sola lista de lo que te toca (Jota, 9-dic, #828 D4: «aprobado») =================
   Lo de Jota le llegaba por siete sitios. Ahora la pestaña «Todo» de «Te toca» es LA lista, calculada de las
   etiquetas del tablero (`queTeToca` en modelo.js): tu OK, decidir, los recados («espera: jota») y lo que necesita
   un aparato («espera: cacharro»); y, de sus propias lecturas, las propuestas de un informe por contestar y lo que
   Claude te contestó. Lo que no se pudo leer se dice: la lista no sale «completa» y el número de la barra no sale.
   La «Hoja» sale de esta misma lista, lista para imprimir. Y abajo, plegado y pequeño, lo que no
   cuadra entre etiquetas y resumen (`noCuadra`), para que una sesión lo ordene: si no cuadra, la lista se equivoca. */
function listaToca(){
  var items = [], esperando = 0, esperan = [], lunes = 0, faltan = [];
  var ya = {}, cont = {};
  okLista().forEach(function(x, i){ ya[x.n] = 1; var t = T(x.n); items.push({ tipo:'ok', n:x.n, t:t, x:x, orden:i, fecha:null }); }); /* en el orden de okLista: lo que más lleva esperando, arriba */
  if (OKL.mas) faltan.push(OKL.mas + ' más que esperan tu OK (solo leo las ' + OK_MAX + ' primeras)');
  var est = estadoInformes();
  if (!est) faltan.push(INF.error ? 'los informes (no he podido leerlos: ' + INF.error + ')' : 'los informes (aún los leo)');
  else est.forEach(function(r){
    if (!r.informe || ya[r.informe.tarea]) return;
    var x = INF.inf.get(r.informe.tarea);
    if (!x || x.error){ faltan.push('el informe «' + r.nombre + '»' + (x && x.error ? ' (' + x.error + ')' : '')); return; }
    var p = porContestar(x); if (!p) return;
    ya[r.informe.tarea] = 1; /* un informe sale una vez, como informe, aunque su tarea lleve «espera: jota» */
    items.push({ tipo:'informe', n:r.informe.tarea, nombre:r.nombre, cuantas:p, fecha:null });
  });
  TT.forEach(function(t){
    var k = queTeToca(t);
    if (!k || k === 'ok' || ya[t.n]) return;
    if (esContestada(t) || ((t.hazla || t.enMarcha) && RUTINA_HAZLA) || (k === 'decidir' && t.dec && t.dec.tipo !== 'lunes')){ if (!cont[t.n]){ cont[t.n] = 1; esperando++; esperan.push(t.n); } return; } /* ya contestaste, o Claude está con ella */
    if (t.dec && t.dec.tipo === 'lunes'){ lunes++; return; } /* apartada para el lunes: no se le vuelve a poner delante */
    /* Lo que no dice qué tienes que hacer no es tuyo todavía: va a «no se explican bien» (Jota, 9-dic). */
    var et = estadoTuyo(t); if (et && et.estado === 'mal') return;
    ya[t.n] = 1;
    items.push({ tipo:k, grupo:grupoToca(k, et && et.texto), n:t.n, t:t, fecha:fEf(t) });
  });
  if (!CLD.lista || CLD.error) faltan.push(CLD.error ? 'lo pedido a Claude (no he podido leerlo)' : 'lo pedido a Claude (aún lo leo)');
  else claudeNuevas().forEach(function(x){ /* sin lo ya abierto desde aquí (claudeNuevas) */
    if (ya[x.n]) return; /* lo que ya contestaste no llega aquí: lo quita claudeNuevas (y se cuenta arriba como «espera a Claude») */
    var tc = T(x.n);
    ya[x.n] = 1; items.push({ tipo:'claude', n:x.n, t:tc, x:x, cuando:cuandoPedido(x), fecha:null });
  });
  var fc = faltaLoContestado(DEC_SABIDO, ULT_SABIDO, items.map(function(x){ return x.tipo; })); if (fc) faltan.unshift(fc);
  return { items:ordenarToca(items), esperando:esperando, esperan:esperan, lunes:lunes, faltan:faltan, completa:!faltan.length };
}
/* Qué hay que hacer con cada cosa, en una línea (lo de las tareas, de su resumen; nada inventado). */
function queHacer(it){
  var r = it.t && it.t.resumen, tu = r && r.tu && r.tuTipo !== 'nada' ? sinMarcas(r.tu) : '';
  if (it.tipo === 'ok') return 'Dar el OK en la sesión principal' + (it.x && it.x.ok && it.x.ok.riesgo ? ' · riesgo ' + it.x.ok.riesgo : '');
  if (it.tipo === 'decidir') return tu;
  if (it.tipo === 'informe') return it.cuantas + (it.cuantas === 1 ? ' propuesta por contestar' : ' propuestas por contestar');
  if (it.tipo === 'claude') return it.x && it.x.fin && it.x.fin.linea ? 'Leer lo que te contestó: ' + it.x.fin.linea : 'Leer lo que te contestó';
  if (it.tipo === 'aparato') return tu || 'Necesita un aparato (su resumen no dice cuál)';
  return tu || '— (no dice qué hace falta: una sesión tiene que ponerlo)';
}
function tituloItem(it){ return it.tipo === 'informe' ? 'Informe: ' + it.nombre : it.t ? it.t.t : it.x && it.x.i ? partirTitulo(it.x.i.title).resto : it.x && it.x.t ? it.x.t : 'La tarea ' + it.n; }
/* Cómo se abre cada cosa: lo que no está entre las abiertas (un informe, lo de Claude en una tarea ya cerrada) se lee aparte. */
function abrirItem(it){ return (it.t ? 'data-tarea' : 'data-inf-abrir') + '="' + it.n + '"' + (it.tipo === 'claude' && it.cuando ? ' data-cl-visto="' + esc(it.cuando) + '"' : ''); }
function productoItem(it){ var p = it.t && PROD[it.t.producto]; return p && !it.t.sinProducto ? p : null; }
function filaToca(it){
  var p = productoItem(it), f = it.t && it.fecha ? estadoFecha(it.t) : null;
  var abrir = abrirItem(it);
  return '<div class="fila toca-fila"' + (it.t ? ' data-vt="t-' + it.n + '"' : '') + '><span class="punto-color" style="--c:' + (p ? colorP(p.id) : 'var(--suave)') + '"></span><span class="f-n">' + it.n + '</span>' +
    '<span class="f-t"><button type="button" ' + abrir + '>' + (it.t ? tituloT(it.t) : esc(tituloItem(it))) + '</button>' +
    '<span class="ped-linea"><b>Te toca:</b> ' + esc(queHacer(it)) + '</span></span>' +
    '<span class="f-der">' + (f ? '<span class="chip' + (f.tarde ? ' tarde' : '') + '">' + esc(f.txt) + '</span>' : '') + '</span></div>';
}
function noCuadranTodas(){
  var l = []; TT.forEach(function(t){ if (INTERNAS().indexOf(t.n) >= 0 || t.hoja) return; var m = noCuadra(t), et = estadoTuyo(t); if (et && et.estado === 'mal' && queTeToca(t) && !m.length) m = [et.texto]; if (m.length) l.push({ t:t, m:m }); });
  return l.sort(function(a, b){ return b.t.n - a.t.n; });
}
function seccionTodo(r){
  var lt = listaToca(), l = lt.items;
  r.sub = 'Todo lo que espera algo de ti, en una sola lista, por lo que tienes que hacer. Toca una para ver su contexto.';
  r.cuentas = cuenta(lt.completa ? l.length : null, 'te tocan', 'td1'); /* una cifra: los grupos ya dicen cuántas de cada (Jota, 9-dic) */
  var cuerpo = '<p class="toca-hoja"><button class="btn btn-chico" type="button" data-ir="hoja">' + ico('lista') + 'Verla como hoja, para imprimir</button></p>';
  if (!lt.completa) cuerpo += '<p class="hoja-aviso">Puede faltar algo: no sé aún ' + lt.faltan.map(esc).join(', ') + '.</p>';
  TIPOS_TOCA.forEach(function(k){
    var g = l.filter(function(x){ return (x.grupo || x.tipo) === k; }); if (!g.length) return;
    cuerpo += cabGrupo(NOMBRE_TOCA[k], g.length, '', 'td-' + k) + '<div class="filas">' + g.map(filaToca).join('') + '</div></section>';
  });
  if (!l.length) cuerpo += vacioNv(lt.completa ? 'Nada te toca ahora mismo.' : 'De lo que he podido leer, nada te toca.');
  /* Lo que ya contestaste o tiene Claude entre manos, plegado (9-dic, #834: antes, «Contestadas» de la sección Hoy). */
  var espT = esperanClaude(lt);
  cuerpo += plegable('esperan-claude', 'Contestadas, esperando a Claude', 'Ya dijiste lo tuyo, o la está haciendo: vuelven arriba cuando una sesión conteste', espT.length,
    grupo('Contestadas, esperando a Claude', espT, { filas:true, der:function(t){ return '<span class="chip">' + (esContestada(t) || t.dec ? (t.decidir ? 'Decidida' : 'Contestada') : 'Claude está en ello') + '</span>'; } }));
  if (lt.lunes) cuerpo += '<p class="th-nota">' + (lt.lunes === 1 ? 'Una decisión apartada' : lt.lunes + ' decisiones apartadas') + ' para el lunes: vuelven solas ese día.</p>';
  var nc = noCuadranTodas();
  if (nc.length) cuerpo += '<details class="plegado no-cuadra"><summary><b>No se explican bien: las arregla una sesión</b><span class="cnt mono">' + nc.length + '</span></summary>' +
    '<p class="th-nota" style="border:0;margin:0 0 8px;padding:0">No dicen bien qué te toca, así que no cuentan como tuyas. Lo arregla una sesión; tú no tienes que hacer nada.</p>' +
    '<div class="filas">' + nc.map(function(x){ return '<div class="fila"><span class="punto-color" style="--c:' + colorP(x.t.producto) + '"></span><span class="f-n">' + x.t.n + '</span><span class="f-t"><button type="button" data-tarea="' + x.t.n + '">' + esc(x.t.t) + '</button>' + x.m.map(function(m){ return '<span class="ped-linea">' + esc(m) + '</span>'; }).join('') + '</span></div>'; }).join('') + '</div></details>';
  r.cuerpo = cuerpo;
  r.despues = function(){ leerOkPanel(); leerInformesPanel(); };
}
/* «Hoja» (Jota, 9-dic, #834: juntar «La hoja» y «Tu hoja»): una sola hoja con su botón de imprimir. Arriba, lo que
   te toca, que sale de LA lista (`listaToca`, guarda 18): sus casillas son para el papel y no escriben nada, porque lo
   de verdad es la tarea y, cuando se hace, sale de la lista sola. Debajo, si la sesión del lunes dejó recados
   (scripts/hoja.mjs), los recados con sus casillas y notas, que sí son comentarios tuyos en esa tarea (`recadosHTML`).
   Se imprime entera (estilo.css, @media print), sin los cuadros de escribir. */
/* Las que esperan a Claude: las que la lista cuenta así y las abiertas que ya contestaste, sin lo que ya sale arriba
   (una tarea en «Tu OK» no sale también aquí). Una sola cuenta para «Todo» y la «Hoja» (revisor, 9-dic, R2-H7). */
function esperanClaude(lt){
  var ya = {}, esp = {};
  lt.items.forEach(function(x){ ya[x.n] = 1; });
  lt.esperan.forEach(function(nn){ esp[nn] = 1; });
  cuentas().ab.filter(esContestada).forEach(function(t){ esp[t.n] = 1; });
  return ordenar(Object.keys(esp).map(Number).filter(function(nn){ return !ya[nn]; }).map(T).filter(Boolean));
}
function seccionHoja(r){
  var lt = listaToca(), l = lt.items;
  var i = tareaHoja(), h = i ? leerHoja(i.body) : null, todos = [];
  if (h) h.bloques.forEach(function(b){ b.items.forEach(function(x){ todos.push(x); }); });
  var est = h && HJ.n === i.number ? HJ.estado : null, hechos = est ? todos.filter(function(x){ return est[x.id] && est[x.id].hecho; }).length : null;
  r.titulo = 'Hoja';
  r.sub = 'Lo que te toca, en una hoja para imprimir: sale sola de tu lista.' + (h ? ' Debajo, los recados de la semana: marca cada uno y escribe lo que veas, que lo leen las sesiones.' : '');
  r.cuentas = cuenta(lt.completa ? l.length : null, l.length === 1 ? 'cosa' : 'cosas', 'th1') + (h ? cuenta(hechos == null ? null : todos.length - hechos, todos.length - hechos === 1 ? 'recado queda' : 'recados quedan', 'hj1') : '');
  var c = '<div class="hoja-papel"><header class="hp-cab"><h2>Lo que te toca</h2><p class="mono">' + esc(fmtLarga(HOY)) + ' · leído del tablero ' + esc(horaLeida()) + '</p>' +
    '<button class="btn btn-chico hp-imprimir" type="button" data-imprimir>' + ico('hoja') + 'Imprimir</button></header>';
  if (!lt.completa) c += '<p class="hp-aviso">Puede faltar algo: no sé aún ' + lt.faltan.map(esc).join(', ') + '.</p>';
  TIPOS_TOCA.forEach(function(k){
    var g = l.filter(function(x){ return (x.grupo || x.tipo) === k; }); if (!g.length) return;
    c += '<section class="hp-grupo"><h3>' + esc(NOMBRE_TOCA[k]) + ' <span class="mono">' + g.length + '</span></h3><ul>' + g.map(function(it){
      var p = productoItem(it), f = it.t && it.fecha ? estadoFecha(it.t) : null;
      return '<li><span class="hp-casilla" aria-hidden="true"></span><button type="button" class="hp-item" ' + abrirItem(it) + '>' +
        '<span class="hp-tit">' + (p ? '<b>' + esc(p.nombre) + '</b> · ' : '') + esc(tituloItem(it)) + ' <span class="hp-n mono">' + it.n + '</span></span>' +
        '<span class="hp-que">' + esc(queHacer(it)) + (f ? ' · ' + esc(f.txt) : '') + '</span></button></li>';
    }).join('') + '</ul></section>';
  });
  if (!l.length) c += '<p class="hp-vacio">' + (lt.completa ? 'Nada te toca ahora mismo.' : 'De lo que he podido leer, nada te toca.') + '</p>';
  var nEsp = esperanClaude(lt).length;
  if (nEsp) c += '<p class="hp-pie">Y ' + nEsp + (nEsp === 1 ? ' espera' : ' esperan') + ' a Claude (ya contestaste, o la está haciendo).</p>';
  if (lt.lunes) c += '<p class="hp-pie">' + (lt.lunes === 1 ? 'Una decisión apartada' : lt.lunes + ' decisiones apartadas') + ' para el lunes.</p>';
  /* Los recados van debajo de la lista (así se imprimen); arriba, un botón que baja a ellos (revisor, 9-dic). */
  var salto = i ? '<p class="hp-saltar"><button class="btn btn-chico" type="button" data-saltar="hp-recados">' + (h ? 'Ir a los recados de la semana' + (hechos == null ? '' : ' (' + (todos.length - hechos) + (todos.length - hechos === 1 ? ' queda)' : ' quedan)')) : 'Ir a la hoja de recados') + '</button></p>' : '';
  r.cuerpo = salto + rachaHTML() + c + recadosHTML(i, h, todos, est, hechos) + '</div>';
  r.despues = function(){ leerOkPanel(); leerInformesPanel(); leerHojaPanel(); leerRacha(); };
}
var NOM_TT = { todo:'Todo', decisiones:'Decidir', ok:'Tu OK' };
function pestanasTT(id){
  var n = cuentasTT();
  return '<nav class="tt-pest" aria-label="Te toca">' + TE_TOCA.map(function(k){
    return '<button type="button" class="tt-p' + (k === id ? ' act" aria-current="page' : '') + '" data-tt="' + k + '">' + NOM_TT[k] + (n[k] != null ? '<em>' + n[k] + '</em>' : '') + '</button>';
  }).join('') + '</nav>';
}
var PIE_TABS = [['hoy', 'Hoy', 'sol'], ['tetoca', 'Te toca', 'bandeja'], ['productos', 'Productos', 'caja'], ['negocio', 'Negocio', 'diana']];
function pieActivo(){
  var s = ruta.sec;
  if (TE_TOCA.indexOf(s) >= 0) return 'tetoca';
  if (s){
    if (GRUPOS_MOVIL[1].ids.indexOf(s) >= 0) return 'productos';
    if (GRUPOS_MOVIL[2].ids.indexOf(s) >= 0 || MAS_MOVIL.indexOf(s) >= 0) return 'negocio';
    return 'hoy';
  }
  var lim = innerHeight * .45, n = $('#rj-negocio'), p = $('#rj-productos');
  if (n && n.getBoundingClientRect().top < lim) return 'negocio';
  if (p && p.getBoundingClientRect().top < lim) return 'productos';
  return 'hoy';
}
function marcarPie(){
  var nav = $('#pie-tabs'); if (!nav || !nav.firstChild || !enMovil()) return;
  var act = pieActivo();
  $$('.pie-tab', nav).forEach(function(b){ var si = b.dataset.pie === act; b.classList.toggle('act', si); if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
}
function pintarPie(){
  var nav = $('#pie-tabs'); if (!nav) return;
  if (!nav.firstChild) nav.innerHTML = PIE_TABS.map(function(x){
    return '<button type="button" class="pie-tab" data-pie="' + x[0] + '"><span class="pie-ico">' + ico(x[2]) + (x[0] === 'tetoca' ? '<span class="pie-num mono" hidden></span>' : '') + '</span><span class="pie-nom">' + x[1] + '</span></button>';
  }).join('');
  requestAnimationFrame(marcarPie); /* medir después de que se escriba todo, no a medio pintar */
  var k = numTT(), num = $('.pie-num', nav), txt = k > 99 ? '99+' : String(k || '');
  num.hidden = !(k > 0); if (num.textContent !== txt) num.textContent = txt;
  $('[data-pie="tetoca"]', nav).setAttribute('aria-label', 'Te toca' + (k != null ? ': ' + k : ''));
}
function irPie(k){
  if (k === 'tetoca'){ ir('tetoca'); return; }
  var destino = k === 'hoy' ? null : $('#rj-' + k);
  function bajar(){
    var barra = $('.barra'), alto = barra ? barra.getBoundingClientRect().bottom : 0;
    var y = destino ? destino.getBoundingClientRect().top + scrollY - alto - 10 : 0;
    window.scrollTo({ top:Math.max(0, y), behavior:MOV() ? 'smooth' : 'auto' });
  }
  if (ruta.sec && ruta.tarea == null){
    var st = history.state, d = st && st.agenda ? (st.d || 1) : 0;
    if (d > 0) history.go(-d);
    else { try { history.replaceState(null, '', '#inicio'); } catch (_){} aplicarRuta({ sec:null, tarea:null }); } // callado: sin historial, se vuelve igual
    setTimeout(function(){
      /* Abierto desde un aviso, la primera entrada no es la portada: si al volver sigue una sección, se remata. */
      var sigue = !!ruta.sec;
      if (sigue){ try { history.replaceState(null, '', '#inicio'); } catch (_){} aplicarRuta({ sec:null, tarea:null }); } // callado: sin historial, se vuelve igual
      setTimeout(function(){ bajar(); marcarPie(); }, sigue ? 320 : 0);
    }, 340);
  } else bajar();
}

/* ================= hojas de sección ================= */
function cuenta(v, et, clave){ return '<div class="cuenta"><b data-odo="' + clave + '" data-v="' + (v == null ? '' : v) + '"></b><span>' + esc(et) + '</span></div>'; }
var SEC_DESPUES = null;
function construirSeccion(id){
  var c = cuentas(), info = infoSec(id), ab = c.ab, r = { titulo:esc(info.nombre), sub:'', cuentas:'', cuerpo:'', momo:'', despues:null };
  r.momo = info.p ? momo(colorP(info.p.id), 118, { id:'momo-portada', toca:true }) : momo('var(--lima)', 118, { id:'momo-portada', toca:true });
  if (id === 'foco'){
    var ms = metas();
    r.titulo = SECC.foco.nombre;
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
    r.cuerpo = fiestasFoco(ms) + marcadorHTML(ms) + '<div style="height:30px"></div>' + ms.map(function(x){
      var ts = x.ns.map(T).filter(Boolean);
      var cerradas = x.ns.filter(function(nn){ return !T(nn) && (HECHAS_DATOS.has(nn) || FOCO_EST.get(nn) === 'cerrada'); });
      var dudas = x.ns.filter(function(nn){ return !T(nn) && !HECHAS_DATOS.has(nn) && FOCO_EST.get(nn) !== 'cerrada' && FOCO_EST.get(nn) !== 'abierta'; });
      return '<section class="grupo"><div class="grupo-cab"><span class="mono" style="font-weight:800">' + pad(x.i + 1) + '</span><h2>' + esc(x.m.t) + '</h2><span class="cnt mono">' + x.hechas + '/' + x.total + '</span></div>' +
        (x.m.cumplida ? '<p style="margin:-6px 0 14px;color:var(--suave)">Se cumple cuando: ' + esc(x.m.cumplida) + '</p>' : '') +
        '<div class="lista-tickets">' + ts.map(function(t){ return ticket(t); }).join('') + '</div>' +
        (cerradas.length ? '<p class="mono" style="font-size:12px;color:var(--suave)">Ya cerradas en el tablero: ' + cerradas.map(function(nn){ return '<a href="' + TABLERO(nn) + '" target="_blank" rel="noopener noreferrer">' + nn + '</a>'; }).join(', ') + '</p>' : '') +
        (dudas.length ? '<p class="mono" style="font-size:12px;color:var(--tarde-texto)">No sé cómo están: ' + dudas.join(', ') + ' (no se pudieron leer).</p>' : '') + '</section>';
    }).join('');
    r.despues = function(){ rodarMarcador(); };
  } else if (id === 'decisiones'){
    var dp = decisionesPendientes();
    r.titulo = 'Decisiones';
    r.sub = 'Una carta por decisión. Decides ahora, la dejas para el lunes o dices que no lo sabes: las tres valen.';
    r.cuentas = cuenta(dp.length, 'en el mazo', 'd1') + cuenta(DEC_SABIDO ? TT.filter(function(t){ return t.dec && t.dec.tipo === 'decidida'; }).length : null, 'contestadas', 'd2');
    r.momo = momo('var(--lima)', 118, { id:'momo-portada', toca:true, estado:dp.length ? '' : 'hecho' });
    r.cuerpo = desbloqueaHTML() + (DEC_SABIDO ? '' : '<div class="vacio" style="margin-bottom:20px">' + momo('var(--lima)', 40, { vivo:false, estado:'falta' }) + '<span>No he podido saber cuáles ya contestaste: salen todas en el mazo.</span></div>') + mazoHTML(dp);
  } else if (id === 'fechas'){
    r.titulo = 'Fechas';
    r.sub = 'Lo que vence, ordenado en el tiempo. Toca un día para ver lo suyo.';
    var conF = ab.filter(function(t){ return t.f; });
    r.cuentas = cuenta(c.tarde.length, LIBRE ? (c.tarde.length === 1 ? 'ya pasó' : 'ya pasaron') : 'con retraso', 'c1') + cuenta(conF.filter(function(t){ var d = diasCal(t); return !t.f.sinDia && d >= 0 && d < 7; }).length, 'esta semana', 'c2') + cuenta(conF.length, 'con fecha', 'c3');
    r.cuerpo = fechasHTML(conF);
  } else if (id === 'ideas'){
    r.titulo = 'Ideas';
    r.sub = 'El cajón de cada producto. Una idea sale de aquí cuando entra en el foco.';
    var tot = 0;
    r.cuerpo = '<div class="cajones">' + D.productos.map(function(p){
      var l = ideasDe(p.id), cj = cajonDe(p.id), cajs = D.cajones[p.id] || [];
      tot += l.length + cj.length;
      if (!l.length && !cajs.length) return '';
      var abierto = CAJON_ABIERTO[p.id], todo = cj.length + l.length;
      var visC = abierto ? cj : cj.slice(0, 6), visT = abierto ? l : l.slice(0, Math.max(0, 6 - visC.length));
      return '<section class="cajon" style="--c:' + colorP(p.id) + ';--s:var(--s-' + p.id + ')"><div class="cajon-cab">' + momo(colorP(p.id), 34, { vivo:false }) + '<h3>' + esc(p.nombre) + '</h3><span class="mono" style="font-weight:800">' + todo + '</span></div>' +
        '<div class="filas">' + cajs.map(function(caj){ return '<div class="fila"><span class="f-n">' + caj.n + '</span><span class="f-t">' + esc(caj.t) + '</span><span class="f-der"><a class="btn btn-chico" href="' + TABLERO(caj.n) + '" target="_blank" rel="noopener noreferrer">Abrir en el tablero ' + ico('flecha') + '</a></span></div>'; }).join('') +
        visC.map(function(x){ var k = x.caj + ':' + x.idx; return '<div class="fila"><span class="punto-color" style="--c:' + colorP(p.id) + '"></span><span class="f-t">' + esc(x.texto) + '</span><span class="f-der">' + (PEDIDAS[k] ? '<span class="chip">Pedida al foco</span>' : '<button class="btn btn-chico" type="button" data-foco-cajon="' + k + '">Pasar al foco</button>') + '</span></div>'; }).join('') +
        visT.map(function(t){ return fila(t, PEDIDAS[t.n] ? '<span class="chip">Pedida al foco</span>' : '<button class="btn btn-chico" type="button" data-foco-idea="' + t.n + '">Pasar al foco</button>'); }).join('') +
        (todo > 6 ? '<button class="btn btn-chico" type="button" data-cajon="' + p.id + '" style="justify-self:start">' + (abierto ? 'Recoger' : 'Ver las ' + todo) + '</button>' : '') + '</div></section>';
    }).join('') + '</div>';
    r.cuentas = cuenta(tot, 'ideas guardadas', 'i1');
  } else if (id === 'informes'){
    seccionInformes(r);
  } else if (id === 'dinero'){
    seccionDinero(r);
  } else if (id === 'salud'){
    seccionSalud(r);
  } else if (id === 'vuelven'){
    seccionVuelven(r);
  } else if (id === 'avance'){
    seccionAvance(r);
  } else if (id === 'hoja'){
    seccionHoja(r);
  } else if (id === 'claude'){
    seccionClaude(r);
  } else if (id === 'ok'){
    seccionOk(r);
  } else if (id === 'todo'){
    seccionTodo(r);
  } else if (id === 'avisos'){
    r.titulo = 'La campana';
    r.sub = 'Arriba, lo nuevo que te toca, lo roto y lo que vence. Debajo, el resumen del día, este aparato y sus avisos.';
    var semana = ab.filter(function(t){ var d = diasCal(t); return t.f && !t.f.sinDia && d >= 0 && d < 7; });
    var comp = ordenar(ab.filter(function(t){ return t.compartido; }));
    var nv = VIS.estado ? nuevosCampana().length : null;
    r.cuentas = cuenta(nv, 'nuevos', 'a0') + cuenta(c.tarde.length, LIBRE ? pasaron(c.tarde.length) : 'con retraso', 'a1') + cuenta(semana.length, 'vencen en 7 días', 'a2');
    /* El resumen del día: recogido, sin número rojo. */
    var sinHacer = sinHacerSemana();
    function plegado(titulo, n, html){ return '<details class="plegado"><summary><b>' + esc(titulo) + '</b><span class="cnt mono">' + n + '</span></summary>' + html + '</details>'; }
    r.cuerpo = campanaHTML() +
      '<section class="grupo"><div class="grupo-cab"><h2>El resumen del día</h2><span class="nota">Sin número rojo: lo miras cuando quieras</span></div>' +
      plegado(LIBRE ? 'Ya pasó su fecha' : 'Con retraso', c.tarde.length, grupo(LIBRE ? 'Ya pasó su fecha' : 'Con retraso', porFecha(c.tarde), { filas:true, der:function(t){ var f = estadoFecha(t); return '<span class="chip' + (f.tarde ? ' tarde' : '') + '">' + esc(f.txt) + '</span>'; } })) +
      plegado('Vence en los próximos siete días', semana.length, grupo('Vence en los próximos siete días', porFecha(semana), { filas:true, der:function(t){ return '<span class="chip">' + esc(estadoFecha(t).txt) + '</span>'; } })) +
      plegado('Avisos entre productos', comp.length, grupo('Avisos compartidos entre productos', comp, { filas:true, nota:'Cambios que deben saber las demás sesiones' })) +
      plegado('Hecho en los últimos siete días', D.hechas.length, hechoSemanaHTML()) +
      plegado('Cerradas sin hacer (siete días)', sinHacer.length, sinHacerHTML(sinHacer)) + '</section>' +
      avisosMovilHTML() + festivosHTML() + aparatoHTML();
    r.despues = function(){ leerAparatos2(); };
  } else if (info.p){
    /* Las tareas del producto, ordenadas por lo que más desbloquean y por urgencia, con de quién depende cada una
       y filtros (Jota, 9-dic, #851: «no me gusta que me diga lo que tengo que hacer, porque es posible que no
       dependa de mí»). El panel informa, no manda. Lo de las sesiones entre ellas, plegado al final, como antes. */
    var p = info.p, mias = ab.filter(function(t){ return t.producto === p.id; });
    var gS = mias.filter(entreSesiones), vis = mias.filter(function(t){ return !entreSesiones(t); });
    var ds = desbloqueos(ab), orden = delanteVuelve(ordenDesbloqueo(vis, ds.mapa, prisaFecha)), sinLeerP = vis.filter(function(t){ return !t.refs; }).length;
    var urg = mias.filter(function(t){ return t.urgencia === 'urgente'; }).length;
    r.momo = momo(colorP(p.id), 118, { id:'momo-portada', toca:true, estado:urg ? 'falta' : '' });
    r.titulo = esc(p.nombre);
    var frena = orden[0] && (ds.mapa.get(orden[0].n) || []).length ? orden[0] : null;
    r.sub = esc(p.que) + (p.web ? ' · <a href="https://' + esc(p.web) + '" target="_blank" rel="noopener noreferrer">' + esc(p.web) + '</a>' : '') +
      '<br>' + (frena ? 'Lo que más frena (lo que dicen las tareas con «espera a» o «desbloquea»): <b>' + esc(frena.t) + '</b>.' : !orden.length ? '' : sinLeerP === orden.length ? 'Aún no he leído sus textos: van por urgencia y fecha.' : 'Ninguna tarea dice «espera a #…» ni «desbloquea #…»: van por urgencia y fecha.');
    r.cuentas = '';
    var FILTROS = [['todas', 'Todas'], ['urg', 'Urgentes'], ['decidir', 'Decidir'], ['ok', 'Tu OK'], ['tuya', 'Tuyas'], ['otros', 'De otros'], ['claude', 'Las hace Claude']];
    var info2 = orden.map(function(t){ return { t:t, d:dependeDe(t, NOMBRES, yaProd(t)), des:ds.mapa.get(t.n) || [] }; });
    var cuantas = function(k){ return k === 'todas' ? info2.length : info2.filter(function(x){ return x.d.filtros.indexOf(k) >= 0; }).length; };
    var fil = FILTRO_PROD[p.id] || 'todas'; if (!cuantas(fil)) fil = FILTRO_PROD[p.id] = 'todas'; /* un filtro que se quedó en 0 no deja la lista vacía */
    r.cuerpo = (mias.length ? '' : '<div class="vacio" style="margin-bottom:26px">' + momo(colorP(p.id), 44, { vivo:false }) + '<span>En el tablero no hay tareas abiertas con la etiqueta de ' + esc(p.nombre) + '.' + (p.id === 'momofactu' ? ' Las de facturas suelen ir con MomoTPV.' : '') + (p.id === 'negocio' ? ' Aquí también salen las que no llevan etiqueta de producto.' : '') + '</span></div>') +
      (info2.length ? '<div class="filtros-prod" role="group" aria-label="Filtrar">' + FILTROS.map(function(f){ var n = cuantas(f[0]); return '<button type="button" class="chip-filtro" data-filtro-prod="' + p.id + ':' + f[0] + '" aria-pressed="' + (fil === f[0]) + '"' + (n || f[0] === 'todas' ? '' : ' disabled') + '>' + f[1] + ' <em>' + n + '</em></button>'; }).join('') + '</div>' +
        '<section class="grupo prod-orden" data-filtro="' + fil + '"><div class="lista-tickets">' + info2.map(tarjetaProd).join('') + '</div></section>' +
        (sinLeerP ? '<p class="th-nota">De ' + sinLeerP + (sinLeerP === 1 ? ' tarea' : ' tareas') + ' no he leído aún el texto: lo que desbloquean puede faltar en el orden.</p>' : '') : '');
    r.cuerpo += cajonSesiones(p.id, gS);
  }
  if (TE_TOCA.indexOf(id) >= 0){ r.titulo = 'Te toca'; r.cuerpo = pestanasTT(id) + r.cuerpo; }
  return r;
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
function filtrar(inp, items){
  var i = $(inp); if (!i) return;
  i.addEventListener('input', function(){ var q = norm(i.value).split(/\s+/).filter(Boolean); $$(items).forEach(function(el){ var t = el.dataset.texto; el.hidden = !q.every(function(w){ return t.indexOf(w) >= 0; }); }); });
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
  if (ruta.sec === 'avance') refrescarSeccion();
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
  r.sub = 'Lo que entra y lo que sale del tablero cada semana, y cómo va el foco del mes.';
  var f = AVN.filas;
  if (!f){
    r.cuerpo = AVN.error ? '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>No he podido contar las semanas: ' + esc(AVN.error) + ' <button class="btn btn-chico" type="button" data-avance-releer>Probar otra vez</button></span></div>' : '<p class="th-nota cargando">Contando las semanas…</p>';
    r.despues = function(){ leerAvance(); }; return r;
  }
  var ant = f[f.length - 2] || {};
  r.cuentas = cuenta(ant.entran, 'entraron', 'v1') + cuenta(ant.cerradas, 'salieron', 'v2') + cuenta(f[f.length - 1].abiertas, 'abiertas', 'v3');
  var ms = metas();
  var foco = !D.foco ? '<p class="th-nota">No hay tarea de foco abierta.</p>' : ms.length ? '<div class="foco-barras">' + ms.map(function(x){
    return '<div class="fb"><div class="fb-t"><b>' + esc(x.m.t) + '</b><span class="mono">' + (x.pct == null ? '—' : x.pct + ' %') + '</span></div><div class="fb-barra"><i style="width:' + (x.pct || 0) + '%"></i></div><span class="fb-n">' + (x.pct == null ? (x.dudas ? 'No sé cómo están ' + x.dudas + ' de sus tareas' : 'Sin tareas') : x.hechas + ' de ' + x.total + ' tareas hechas') + '</span></div>';
  }).join('') + '</div>' : '<p class="th-nota">No sé leer las metas de la tarea del foco.</p>';
  var tabla = '<details class="plegado"><summary><b>Las cifras de cada semana</b></summary><div class="md-tabla"><table><thead><tr><th>Semana</th><th>Entran</th><th>Hechas</th><th>Cerradas</th><th>Abiertas al final</th></tr></thead><tbody>' +
    f.slice().reverse().map(function(x){ var q = function(v){ return v == null ? '—' : v; }; return '<tr><td>' + esc(x.actual ? 'Esta (hasta hoy)' : 'Del ' + fechaSem(x.desde) + ' al ' + fechaSem(x.hasta)) + '</td><td>' + q(x.entran) + '</td><td>' + q(x.hechas) + '</td><td>' + q(x.cerradas) + '</td><td>' + q(x.abiertas) + '</td></tr>'; }).join('') + '</tbody></table></div></details>';
  r.cuerpo = '<div class="parte-mini">' + momo('var(--lima)', 46, { vivo:false, estado:(ant.entran > ant.cerradas ? 'falta' : 'contenta') }) + '<div class="burbuja">' + veredictoAvance(f) + '</div></div>' +
    '<section class="grupo"><div class="grupo-cab"><h2>Entran y salen, cada semana</h2><span class="leyenda"><i class="l-entran"></i>entran <i class="l-salen"></i>salen hechas</span></div>' + graficaBarras(f) + '</section>' +
    '<section class="grupo"><div class="grupo-cab"><h2>Abiertas al acabar cada semana</h2><span class="nota">Si baja, avanzamos</span></div>' + graficaLinea(f) + '</section>' +
    '<section class="grupo"><div class="grupo-cab"><h2>' + esc(SECC.foco.nombre) + '</h2><span class="nota">Quedan ' + diasQuedanMes() + ' días de trabajo</span></div>' + foco + '</section>' + tabla +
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
  if (ruta.sec === 'salud' || ruta.sec === 'dinero') refrescarSeccion();
  pintarPila();
}
var ORDEN_EST = { rojo:0, ambar:1, ello:2, info:3, ok:4 };
/* Sin nada mirado, no hay semáforo («—»), nunca un verde. Lo que tiene su tarea abierta no es rojo ni
   amarillo: «En ello» (Jota, 3-dic: «si yo veo esos errores, me da la impresión de que no están solucionados»). */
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
function rojoDeVerdad(x){ return x.estado === 'rojo' && x.fuente !== 'clientes' && !x.tarea; }
/* Las líneas de un producto (sin las de los clientes, que van aparte), con los errores de pantalla de
   MomoCheck como «para mirar». */
function lineasDe(e, pid, lc){
  var l = (lc || lineasSalud(e)).filter(function(x){ return x.producto === pid && x.fuente !== 'clientes'; });
  if (pid === 'momocheck' && e.momocheck && e.momocheck.errores.some(function(x){ return x.n > 0; })) l = l.concat([{ estado:'ambar', texto:'Errores en las pantallas esta semana', producto:'momocheck' }]);
  return l;
}
var SEM_TXT = { rojo:'🔴 Algo no va bien', ambar:'🟡 Hay que mirar algo', ello:'⚪ En ello', ok:'🟢 Todo bien' };
function seccionSalud(r){
  r.titulo = 'Salud';
  r.sub = 'Si las webs funcionan, si las tareas automáticas corren y si hay errores. Lo que ya tiene su tarea sale «En ello»; los clientes, aparte.';
  var e = SAL.estado;
  if (!e){ r.cuerpo = SAL.error ? '<div class="vacio">' + momo('var(--lima)', 44, { vivo:false, estado:'falta' }) + '<span>No sé cómo están: ' + esc(SAL.error) + '</span></div>' : '<p class="th-nota cargando">Leyendo lo que dejó el Mac…</p>'; r.despues = function(){ leerSaludPanel(); }; return r; }
  var viejo = minutosDesde(e.leido) > 90;
  var lc = lineasSalud(e); SAL.lc = lc;
  var rojos = lc.filter(rojoDeVerdad).length + e.fallos.length;
  r.cuentas = cuenta(rojos, 'en rojo', 'sa1') + cuenta(lc.filter(function(x){ return x.estado === 'ambar' && x.fuente !== 'clientes' && !x.tarea; }).length, 'para mirar', 'sa2') +
    cuenta(lc.filter(function(x){ return x.tarea && (x.estado === 'rojo' || x.estado === 'ambar'); }).length, 'en ello', 'sa3');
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
  var cuerpo = PRODUCTOS.filter(function(p){ return p.id !== 'personal'; }).map(function(p){
    var l = lineasDe(e, p.id, lc), s = semaforo(l);
    var malos = l.filter(function(x){ return x.estado === 'rojo' || x.estado === 'ambar'; }).sort(orden), resto = l.filter(function(x){ return x.estado === 'ok' || x.estado === 'info'; }).sort(orden);
    return '<section class="grupo salud-prod" style="--c:' + colorP(p.id) + '"><div class="grupo-cab"><span class="punto-color" style="--c:' + colorP(p.id) + '"></span><h2>' + esc(p.nombre) + '</h2><span class="chip salud-chip-' + s + '">' + (SEM_TXT[s] || '— Sin nada mirado') + '</span></div>' +
      (malos.length ? '<div class="filas">' + malos.map(fila).join('') + '</div>' : '') +
      (p.id === 'momocheck' ? errHTML : '') +
      (resto.length ? '<details class="plegado"><summary><b>Lo que va bien</b><span class="cnt mono">' + resto.length + '</span></summary><div class="filas">' + resto.map(fila).join('') + '</div></details>' : '') + '</section>';
  }).join('');
  var cli = lc.filter(function(x){ return x.fuente === 'clientes'; });
  var clientes = cli.length ? '<section class="grupo salud-clientes"><div class="grupo-cab"><h2>Clientes</h2><span class="cnt mono">' + cli.length + '</span><span class="nota">Cómo usan la app. Es información, no un fallo: no cuenta para el rojo.</span></div>' +
    PRODUCTOS.filter(function(p){ return cli.some(function(x){ return x.producto === p.id; }); }).map(function(p){
      return '<details class="plegado"><summary><span class="punto-color" style="--c:' + colorP(p.id) + '"></span><b>' + esc(p.nombre) + '</b><span class="cnt mono">' + cli.filter(function(x){ return x.producto === p.id; }).length + '</span></summary><div class="filas">' + fichasClientes(cli.filter(function(x){ return x.producto === p.id; })) + '</div></details>';
    }).join('') + '</section>' : '';
  var pedido = SAL.pedido && Date.parse(e.leido) < SAL.pedido;
  var mirar = '<div class="salud-mirar"><button class="btn btn-chico' + (pedido ? '' : ' btn-lima') + '" type="button" data-salud-mirar' + (pedido ? ' disabled' : '') + '>' + (pedido ? 'Pedido: tu Mac lo mira…' : 'Mirar ahora') + '</button><span>' +
    (pedido ? 'Lo pediste a las ' + esc(horaTxt(SAL.pedido)) + '. Tu Mac lo recoge en unos 5 minutos si está encendido, y esto se pone al día solo.' : 'Leído ' + esc(haceTxt(e.leido)) + '. El Mac lo mira cada media hora, de 7 a 22.') + '</span></div>';
  r.cuerpo = mirar + (viejo ? '<p class="hoja-aviso"><b>Esto es de ' + esc(haceTxt(e.leido)) + '.</b> El Mac lo mira cada media hora, de 7 a 22; si está apagado, no lo actualiza.</p>' : '') +
    (e.fallos.length ? '<div class="filas">' + e.fallos.map(function(f){ return '<div class="fila salud-rojo"><span class="salud-punto"></span><span class="f-t"><b>No se pudo mirar:</b> ' + esc(f) + '</span></div>'; }).join('') + '</div>' : '') + cuerpo + clientes +
    (e.quitadas || e.recortadas ? '<p class="th-nota">Faltan ' + (e.quitadas + e.recortadas) + ' líneas en verde que no cabían; lo rojo y lo amarillo está entero.</p>' : '') +
    '<p class="th-nota">Lo miran el Comprobador y el Cuidador del centro, desde tu Mac' + (e.centro ? ' (su versión ' + esc(e.centro) + ')' : '') + '. Solo empresas y cifras: los clientes sin nombre de empresa salen tapados. Leído ' + esc(haceTxt(e.leido)) + '.</p>';
  r.despues = function(){ leerSaludPanel(SAL.cuando && Date.now() - SAL.cuando > 60000); };
  return r;
}
/* «Mirar ahora»: una nota en la #734 que el Mac recoge en su pasada de 5 minutos (y borra). No avisa al
   móvil. Mientras tanto se relee cada minuto, hasta que llegue lo nuevo o pasen 20 minutos. */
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
      SAL.pedido = null; if (ruta.sec === 'salud') refrescarSeccion();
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
function entrarInformes(){ INF.prev = vistoInformes(); try { localStorage.setItem(CLAVE_VISTO_INF, new Date().toISOString()); } catch (_) {} } // callado: ver arriba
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
  if ((ruta.sec === 'informes' || ruta.sec === 'todo' || ruta.sec === 'hoja') && ruta.tarea == null) refrescarDeFondo();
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
function preguntaHTML(nn, clave){
  if (INF_PREG.clave !== clave) return '<button class="btn btn-chico" type="button" data-inf-preg="' + esc(clave) + '">Preguntar a Claude</button>';
  return '<div class="agente-form inf-preg"><label for="inf-preg-' + esc(clave) + '">' + esc(AGENTE_PREGUNTA.pide) + '</label><input id="inf-preg-' + esc(clave) + '" class="inf-preg-dicho" type="text" maxlength="500" autocomplete="off" value="' + esc(INF_PREG.dicho) + '">' +
    '<div class="agente-botones"><button class="btn btn-lima" type="button" data-inf-preg-ok="' + nn + '" data-inf-preg-clave="' + esc(clave) + '"' + (AGN.lanzando ? ' disabled aria-busy="true">Preguntando…' : '>Preguntar') + '</button><button class="btn" type="button" data-inf-preg="">Cancelar</button></div></div>';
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
    '<span class="inf-hist" aria-label="Las últimas pasadas">' + hist + '</span>' + abrir + '</div>' + (nn ? '<div class="inf-pregunta">' + preguntaHTML(nn, r.clave) + '</div>' : '') + '</article>';
}
function seccionInformes(r){
  r.titulo = 'Informes';
  r.sub = 'Las tareas que Claude hace solo, cada semana o cada mes: cuándo vuelven, si corrieron a su hora y lo que dicen. Lo que proponen se contesta con un toque. Debajo, cómo nos encuentran en Google.';
  r.despues = function(){ leerInformesPanel(INF.cuando && Date.now() - INF.cuando > 60000); leerSEO(); };
  var c = cuentasInformes();
  if (!c){ r.cuerpo = (INF.error ? '<div class="vacio">' + momo('var(--lima)', 40, { vivo:false, estado:'falta' }) + '<span>No he podido leer el diario de las tareas programadas: ' + esc(INF.error) + ' <button class="btn btn-chico" type="button" data-inf-releer>Probar otra vez</button></span></div>' : '<p class="th-nota cargando">Leyendo el diario de las tareas programadas…</p>') + googleHTML(); return r; }
  var prev = INF.prev || vistoInformes();
  function peso(x){ var nn = x.informe ? x.informe.tarea : null, u = x.ultima && (x.ultima.estado === 'ahora' || x.ultima.estado === 'sin-leer') ? x.historia[1] : x.ultima; return (porContestar(nn ? INF.inf.get(nn) : null) ? 4 : 0) + (u && (u.estado === 'falta' || u.estado === 'rojo') ? 2 : 0) + (x.ultimoRastro && new Date(x.ultimoRastro.cuando).toISOString() > prev ? 1 : 0); }
  var l = c.est.slice().sort(function(a, b){ return peso(b) - peso(a); });
  r.cuentas = cuenta(c.rojos, 'en rojo', 'in1') + cuenta(c.pend, 'propuestas por contestar', 'in2') + cuenta(c.nuevos, 'nuevos', 'in3');
  r.cuerpo = (INF.error ? '<p class="hoja-aviso">No he podido volver a leer el diario: ' + esc(INF.error) + '. Lo de abajo es de ' + esc(haceTxt(new Date(INF.leido).toISOString())) + '.</p>' : '') +
    '<div class="inf-lista">' + l.map(function(x){ return fichaInforme(x, prev); }).join('') + '</div>' +
    '<p class="th-nota">Cada tarea programada apunta en el tablero cuándo corre. Si a las dos horas de su hora no lo ha apuntado, sale en rojo. Las bolitas son sus últimas pasadas (la más nueva, a la derecha). «Hazla ya» no sale aquí: está en «Claude».</p>' + googleHTML();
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
  if (ruta.sec === 'informes' && ruta.tarea == null) refrescarDeFondo();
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

/* ================= la hoja de la semana (Jota, 2-dic: «dentro del panel, con sus casillas») =================
   La hoja vive en una tarea del tablero (scripts/hoja.mjs). Cada casilla o nota que Jota guarda es un
   comentario suyo en esa tarea; el último de cada recado manda. Así vale en todos sus aparatos y las
   sesiones lo leen. */
var HJ = { n:null, estado:null, error:null, cuando:0, guardando:{}, notas:{}, recien:{}, pendiente:false };
function tareaHoja(){
  var l = []; ISSUES.forEach(function(i){ if (String(i.title || '').indexOf(TITULO_HOJA) === 0) l.push(i); });
  return l.sort(function(a, b){ return b.number - a.number; })[0] || null;
}
async function leerHojaPanel(forzar){
  var i = tareaHoja(); if (!i || !TAB) return;
  if (!forzar && HJ.n === i.number && HJ.estado && Date.now() - HJ.cuando < 60000) return;
  var empezo = Date.now();
  try {
    var cs = await TAB.comentarios(i.number), nuevo = estadoHoja(cs);
    /* Lo guardado aquí mientras se leía manda sobre esta lectura (que salió antes). */
    Object.keys(HJ.recien).forEach(function(id){ if (HJ.recien[id].cuando > empezo) nuevo[id] = HJ.recien[id].e; else delete HJ.recien[id]; });
    HJ.n = i.number; HJ.estado = nuevo; HJ.error = null; HJ.cuando = Date.now();
  } catch (e){ HJ.error = e.message || 'error'; }
  pintarHoja(); pintarPila();
}
/* Si Jota está escribiendo una nota, no se repinta (se cerraría el teclado): se hace al salir. */
function pintarHoja(){ if (ruta.sec === 'hoja') refrescarDeFondo(); }
function escribiendoEnSeccion(){ var a = document.activeElement, h = $('#hoja'); return !!(a && h && h.contains(a) && a.matches && a.matches('textarea, input:not([type]), input[type="text"], input[type="search"]')); }
/* Los recados de la hoja del lunes, dentro de «Hoja». Sin hoja de recados abierta, nada: la lista ya es la hoja. */
function recadosHTML(i, h, todos, est, hechos){
  if (!i) return '';
  var cab = '<section class="hp-recados" id="hp-recados" aria-label="Recados de la semana"><h3>' + (h ? esc(h.titulo) : 'Los recados de la semana') + (h ? ' <span class="mono">' + todos.length + '</span>' : '') + '</h3>';
  if (!h) return cab + '<p class="hp-aviso">La hoja de recados del tablero (' + i.number + ') no tiene la forma que sé leer. <a href="' + TABLERO(i.number) + '" target="_blank" rel="noopener noreferrer">Ábrela en el tablero</a>.</p></section>';
  cab += '<p class="hp-lead">' + enLinea(h.lead || 'Lo que te toca a ti, en el orden en que se hace. Marca cada recado y escribe lo que veas: lo leen las sesiones.') + '</p>';
  if (!est && !HJ.error) return cab + '<p class="th-nota cargando">Leyendo lo que ya marcaste…</p></section>';
  var aviso = '<p class="hoja-aviso"><b>Nunca escribas aquí una contraseña, una llave ni el nombre de un trabajador.</b> ' + (h.aviso ? enLinea(h.aviso) : 'En las notas, solo lo que viste («tope sí», «hecho en los tres»).') + '</p>';
  var err = HJ.error ? '<p class="th-nota">No he podido leer lo que marcaste (' + esc(HJ.error) + '): las casillas pueden no estar al día. <button class="btn btn-chico" type="button" data-hoja-releer>Probar otra vez</button></p>' : '';
  var pct = hechos == null ? 0 : Math.round(hechos / todos.length * 100);
  var barra = '<div class="hoja-barra" role="progressbar" aria-valuemin="0" aria-valuemax="' + todos.length + '" aria-valuenow="' + (hechos || 0) + '" aria-label="Recados hechos"><i style="width:' + pct + '%"></i></div>';
  var cuerpo = h.bloques.map(function(b){
    return '<section class="grupo hoja-bloque"><div class="grupo-cab"><h2>' + esc(b.titulo) + '</h2>' + (b.tiempo ? '<span class="nota">' + esc(b.tiempo) + '</span>' : '') + '</div>' + (b.desc ? '<p class="th-nota hb-desc" style="border:0;padding:0;margin:-6px 0 12px">' + enLinea(b.desc) + '</p>' : '') +
      b.items.map(function(x){
        var e = (est && est[x.id]) || {}, hecho = !!e.hecho, nota = HJ.notas[x.id] != null ? HJ.notas[x.id] : (e.nota || ''), g = HJ.guardando[x.id];
        return '<article class="recado' + (hecho ? ' hecho' : '') + '" id="recado-' + esc(x.id) + '">' +
          '<div class="rc-top"><button class="rc-casilla" type="button" data-hoja-casilla="' + esc(x.id) + '" aria-pressed="' + hecho + '" aria-label="' + (hecho ? 'Hecho: ' : 'Marcar hecho: ') + esc(x.titulo) + '"' + (g ? ' disabled' : '') + '>' + (hecho ? ico('check') : '') + '</button>' +
          '<div><div class="rc-t">' + esc(x.titulo) + '</div><div class="rc-meta">' + esc(x.tiempo) + (x.tareas.length ? ' · ' + x.tareas.map(function(n){ return '<a href="' + TABLERO(n) + '" target="_blank" rel="noopener noreferrer" data-ref="' + n + '">#' + n + '</a>'; }).join(' ') : '') + '</div></div></div>' +
          (x.cambia ? '<p class="rc-cambia"><b>Qué cambia:</b> ' + enLinea(x.cambia) + '</p>' : '') +
          (x.pasos.length ? '<details' + (x.msg || hecho ? '' : ' open') + '><summary>Cómo</summary><ol>' + x.pasos.map(function(p){ return '<li>' + enLinea(p) + '</li>'; }).join('') + '</ol></details>' : '') +
          (x.msg ? '<pre class="rc-msg">' + esc(x.msg) + '</pre><button class="btn btn-chico" type="button" data-hoja-copiar="' + esc(x.id) + '">Copiar el texto</button>' : '') +
          '<label class="rc-pregunta" for="nota-' + esc(x.id) + '">' + esc(x.pregunta || '¿Qué viste?') + '</label>' +
          '<textarea class="caja-texto" id="nota-' + esc(x.id) + '" data-hoja-nota="' + esc(x.id) + '" rows="2" maxlength="2000" placeholder="Lo que viste (nunca una contraseña, una llave ni un nombre de trabajador)">' + esc(nota) + '</textarea>' +
          '<div class="rc-pie"><button class="btn btn-chico" type="button" data-hoja-guardar="' + esc(x.id) + '"' + (g ? ' disabled' : '') + '>' + (g ? 'Guardando…' : 'Guardar la nota') + '</button>' + (e.cuando ? '<span class="rc-cuando">Guardado ' + esc(haceTxt(e.cuando)) + '</span>' : '') + '</div></article>';
      }).join('') + '</section>';
  }).join('');
  return cab + aviso + err + barra + cuerpo + (h.fuera ? '<p class="th-nota"><b>Lo que no está, a propósito:</b> ' + enLinea(h.fuera) + '</p>' : '') +
    '<p class="th-nota">Cada casilla o nota que guardas queda como un comentario tuyo en la hoja del tablero (<a href="' + TABLERO(i.number) + '" target="_blank" rel="noopener noreferrer">' + i.number + '</a>): lo leen las sesiones.</p></section>';
}
function itemHoja(id){ var i = tareaHoja(), h = i ? leerHoja(i.body) : null, x = null; if (h) h.bloques.forEach(function(b){ b.items.forEach(function(it){ if (it.id === id) x = it; }); }); return { i:i, x:x }; }
async function guardarRecado(id, cambiarHecho){
  var r = itemHoja(id); if (!r.x || !TAB || HJ.guardando[id]) return;
  if (!HJ.estado){
    /* Sin saber lo que ya está marcado, guardar podría borrar lo de otro aparato: se dice. */
    tostada('<b>Todavía no puedo guardar:</b> no he podido leer lo que ya marcaste' + (HJ.error ? ' (' + esc(HJ.error) + ')' : '') + '. Lo que has escrito sigue aquí; prueba otra vez en un momento.', { gesto:'falta' });
    leerHojaPanel(true); return;
  }
  var e = HJ.estado[id] || {}, hecho = cambiarHecho ? !e.hecho : !!e.hecho;
  /* La nota: lo que Jota haya escrito aquí; si no ha tocado el cuadro, la que hay en el tablero. */
  var nota = (HJ.notas[id] != null ? HJ.notas[id] : (e.nota || '')).trim();
  if (!cambiarHecho && nota === (e.nota || '')){ tostada('<b>Sin cambios</b> en la nota.', { gesto:'contenta' }); return; }
  if (/github_pat_|ghp_|gho_|sk-ant-|sbp_|eyJ[A-Za-z0-9_-]{20,}/.test(nota)){ tostada('<b>Eso parece una llave:</b> no lo guardo. Díselo a Claude en el chat.', { gesto:'falta' }); return; }
  if (/contrase[ñn]a|password|passwd|\bclave\b|\bpin\b|token/i.test(nota) && !confirm('La nota habla de una contraseña o una clave. Se publica en el tablero: ¿seguro que no lleva ninguna? (Si la lleva, díselo a Claude en el chat.)')) return;
  if (cambiarHecho) vibrar();
  HJ.guardando[id] = 1; refrescarSeccion();
  try {
    var c = await TAB.comentar(r.i.number, conMarca(comentarioRecado(r.x, hecho, nota)));
    HJ.estado[id] = { hecho:hecho, nota:nota, cuando:c.created_at || new Date().toISOString() };
    HJ.recien[id] = { e:HJ.estado[id], cuando:Date.now() };
    delete HJ.notas[id];
    if (cambiarHecho && hecho){ var cs = $('#recado-' + id + ' .rc-casilla'); if (cs) gesto($('#momo-portada'), 'hecho'); }
    tostada(cambiarHecho ? (hecho ? '<b>Hecho.</b> Apuntado en la hoja.' : '<b>Desmarcado.</b>') : '<b>Nota guardada</b> en la hoja.', { gesto:hecho ? 'hecho' : 'contenta' });
  } catch (err){ avisoError(err, 'No se ha guardado'); }
  finally { delete HJ.guardando[id]; pintarHoja(); pintarPila(); }
}
/* ================= lo nuevo desde la última vez y lo que espera tu OK (Jota, 5-dic, #794) =================
   Jota, 2-dic: «mi sensación es la de ir perdiendo el control». Las dos cosas salen del tablero, con la llave
   de siempre (nada de leer otros repositorios):
   - «Lo nuevo»: al abrir, Momo cuenta qué ha cambiado desde la última vez que Jota entró en ESTE aparato (la
     hora se guarda solo aquí, en E.vistaUltima y E.vistaDesde; la regla, en visitaDesde de modelo.js). Cada
     cifra lleva a su lista, en la sección «Lo nuevo». Lo cerrado sale de lo leído (la última semana): si hacía
     más que no entraba, se dice y se cuenta la semana. Lo publicado, de la etiqueta «✅ publicado».
   - «Espera tu OK»: lo que las sesiones dejaron listo y solo espera su OK (la etiqueta «✋ espera tu OK» y su
     comentario, leerEsperaOk), con qué es y su riesgo; y lo que «Hazla ya» acabó diciendo que necesita su OK.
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
   lleva a «Espera tu OK». */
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
  var k = okLista().length;
  if (k) txt += ' Y ' + cifraNv(k + (k === 1 ? ' cosa espera' : ' cosas esperan') + ' tu OK', null, 'ok') + '.';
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
function okIssues(){ var l = []; ISSUES.forEach(function(i){ var e = nombresEtq(i); if (e.indexOf(ETQ.esperaOk) >= 0 && e.indexOf(ETQ.publicado) < 0) l.push(i); }); return l.sort(function(a, b){ return a.number - b.number; }); }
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
  if ((TE_TOCA.indexOf(ruta.sec) >= 0 || ruta.sec === 'hoja') && ruta.tarea == null) refrescarDeFondo(); /* también las cifras de las pestañas */
}
/* Lo que espera el OK: lo marcado con la etiqueta y lo que «Hazla ya» acabó con riesgo (y no a medias). */
function okLista(){
  var ya = {}, l = okIssues().slice(0, OK_MAX).map(function(i){ ya[i.number] = 1; var c = OKL.cache.get(i.number); return { n:i.number, i:i, ok:c && c.upd === i.updated_at ? c.ok : undefined }; });
  pedidosVista().forEach(function(x){ if (!ya[x.n] && ISSUES.has(x.n) && nombresEtq(ISSUES.get(x.n)).indexOf(ETQ.publicado) < 0 && x.estado === 'fin' && x.fin && x.fin.riesgo && !x.fin.medias){ ya[x.n] = 1; l.push({ n:x.n, i:ISSUES.get(x.n), hazla:x }); } });
  /* Lo que lleva más esperando, arriba (por cuándo lo dejó listo la sesión); lo que no se sabe, al final. */
  function cuando(x){ var c = x.hazla ? x.hazla.fin.cuando : x.ok && x.ok.cuando; return c ? Date.parse(c) : Infinity; }
  return l.sort(function(a, b){ return cuando(a) - cuando(b) || a.n - b.n; });
}
var RIESGO_CLASE = { alto:'af-hoy', medio:'af-podria', bajo:'af-no' };
function filaOk(x){
  var t = T(x.n), r = t && t.resumen, o = x.ok, que = null, riesgo = '', extra = [];
  var titulo = t ? '<button type="button" data-tarea="' + x.n + '">' + esc(t.t) + '</button>' : esc(x.i.title);
  if (x.hazla){
    que = x.hazla.fin.linea ? esc(x.hazla.fin.linea) : null;
    extra.push('Lo hizo Claude desde «Hazla ya» ' + esc(haceTxt(x.hazla.fin.cuando)) + ' y dijo que necesita tu OK');
  } else if (o === undefined){
    extra.push(OKL.falloEn[x.n] ? 'No he podido leer lo que dejó la sesión: ' + esc(OKL.error || 'error') : 'Leyendo lo que dejó la sesión…');
  } else if (o){
    que = o.que ? esc(o.que) : null;
    if (o.riesgo) riesgo = '<span class="afecta ' + RIESGO_CLASE[o.riesgo] + '">Riesgo ' + o.riesgo + '</span>' + (o.porque ? ' ' + esc(o.porque) : '');
    if (o.reviso) extra.push('Lo revisó: ' + esc(o.reviso));
    if (o.cuando) extra.push('Listo ' + esc(haceTxt(o.cuando)));
  }
  if (!que && r && r.cambia) que = esc(sinMarcas(r.cambia)) + ' <span class="nota">(de su resumen)</span>';
  if (!riesgo) riesgo = 'Riesgo: — (no lo dejó escrito)' + (r && r.afecta ? ' · para los clientes, <span class="afecta af-' + r.afecta + '">' + AFECTA[r.afecta] + '</span>' : '');
  return '<div class="fila ok-fila"' + (t ? ' data-vt="t-' + x.n + '"' : '') + '><span class="punto-color" style="--c:' + (t ? colorP(t.producto) : 'var(--suave)') + '"></span><span class="f-n">' + x.n + '</span>' +
    '<span class="f-t"><b>' + titulo + '</b>' +
    '<span class="ped-linea"><b>Qué es:</b> ' + (que || '—') + '</span>' +
    '<span class="ped-linea ok-riesgo">' + riesgo + '</span>' +
    (extra.length ? '<span class="ped-linea">' + extra.join(' · ') + '</span>' : '') + '</span>' +
    '</div>';
}
/* ================= los fallos que vuelven (Jota, 10-dic) =================
   «Quítame los errores recurrentes en rojo de la pantalla principal y hazme una sección con esos errores.» Los que
   llevan «🔁 vuelve a fallar» (#858), sin rojo: de cada uno, el título, por qué pasa (su ficha) y lo que falta del
   arreglo de raíz (las tres primeras casillas sin marcar, en corto, y cuántas más: lo entero está en la tarea). Lo que no se sabe, con «—». */
function seccionVuelven(r){
  var v = fallosQueVuelven(Array.from(ISSUES.values()));
  var sab = v.every(function(t){ var tv = T(t.n) || t; return Array.isArray(tv.pasos); });
  var faltan = sab ? v.reduce(function(a, t){ var tv = T(t.n) || t; return a + tv.pasos.filter(function(c){ return !c.hecha; }).length; }, 0) : null;
  r.titulo = 'Fallos que vuelven';
  r.sub = 'Fallos que ya salieron más de una vez. Cada uno se para en la raíz, con una prueba que avise si vuelve. Lo hacen las sesiones de cada producto: aquí solo se ve cómo van.';
  r.cuentas = cuenta(v.length, v.length === 1 ? 'abierto' : 'abiertos', 'vv1') + cuenta(faltan, faltan === 1 ? 'paso por hacer' : 'pasos por hacer', 'vv2');
  r.cuerpo = (v.length ? '<div class="vuelven">' + v.map(tarjetaVuelve).join('') + '</div>' : vacioNv('Ningún fallo que vuelva está abierto ahora mismo.')) +
    (DESDE_CACHE ? '<p class="th-nota">Es lo leído ' + esc(textoLeido()) + ': puede haber cambiado.</p>' : '');
}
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
function seccionOk(r){
  var l = okLista(), sabidos = l.every(function(x){ return x.ok && x.ok.riesgo; });
  r.titulo = 'Espera tu OK';
  r.sub = 'Lo que está listo para publicarse y solo espera tu OK. Aquí solo se ve: el OK se lo das a la sesión principal, en la app de Claude.';
  r.cuentas = cuenta(l.length, l.length === 1 ? 'espera' : 'esperan', 'ok1') + cuenta(sabidos ? l.filter(function(x){ return x.ok && x.ok.riesgo === 'alto'; }).length : null, 'de riesgo alto', 'ok2');
  r.cuerpo = (l.length ? '<div class="filas ok-lista">' + l.map(filaOk).join('') + '</div>' : vacioNv('Nada espera tu OK ahora mismo.')) +
    (OKL.mas ? '<p class="hoja-aviso">Hay ' + OKL.mas + ' más esperando tu OK: solo leo las ' + OK_MAX + ' primeras.</p>' : '') +
    '<p class="th-nota">Sale aquí lo que una sesión marca como «espera tu OK» en el tablero al pedírtelo, y lo que Claude acabó desde «Hazla ya» diciendo que necesita tu OK (esto último, de los últimos siete días). Cuando se publica o se descarta, sale de aquí.</p>';
  r.despues = function(){ leerOkPanel(); };
}
/* Los agentes, para lanzar, dentro de «Claude». Lo que hacen sale arriba, con lo demás que le pides. */
function agentesHTML(){
  var tarjetas = '<div class="agentes">' + AGENTES.map(function(a){
    var abierto = AGN.abierto === a.id;
    return '<article class="agente' + (abierto ? ' abierto' : '') + '"><h3>' + esc(a.nombre) + '</h3><p>' + esc(a.que) + '</p><span class="chip">' + esc(PUEDE[a.puede] || '') + '</span>' +
      (abierto ? '<div class="agente-form">' + (a.pide ? '<label for="agente-dicho">' + esc(a.pide) + '</label>' : '<label for="agente-dicho">¿Algo que añadir? (si no, vacío)</label>') +
        '<input id="agente-dicho" type="text" maxlength="500" autocomplete="off" value="' + esc(AGN.dicho || '') + '"><div class="agente-botones"><button class="btn btn-lima" type="button" data-agente-ok="' + a.id + '"' + (AGN.lanzando ? ' disabled aria-busy="true">Lanzando…' : '>Lanzarlo') + '</button><button class="btn" type="button" data-agente="">Cancelar</button></div></div>'
        : '<button class="btn btn-chico" type="button" data-agente="' + a.id + '">Lanzar</button>') + '</article>';
  }).join('') + '</div>';
  return '<section class="grupo" id="agentes"><div class="grupo-cab"><h2>Agentes</h2><span class="cnt mono">' + AGENTES.length + '</span><span class="nota">Encargos que lanzas cuando quieras: lo que hacen sale arriba</span></div>' +
    (RUTINA_HAZLA ? '' : '<p class="hoja-aviso">Todavía no hay quien los recoja: falta tu OK para poner la rutina. Lo que lances espera en el tablero.</p>') + tarjetas + '</section>';
}
async function cancelarAgente(nn){
  try { await TAB.cerrarSinHacer(nn, conMarca('Lo cancelo: no hace falta.')); ISSUES.delete(nn); tostada('<b>Cancelado.</b>', { gesto:'contenta' }); refrescar(); }
  catch (e){ avisoError(e, 'No se ha podido cancelar'); }
}
async function verResultado(nn){
  AGN.res.set(nn, { estado:'cargando' }); refrescarSeccion();
  try {
    var cs = await TAB.comentarios(nn), ult = cs.filter(function(c){ return origen(c) === 'sesion'; }).pop(), fin = finHazla(cs);
    AGN.res.set(nn, { estado:'ok', html:ult ? (fin && fin.texto ? '<p><b>Claude no pudo: ' + esc(fin.texto) + '.</b></p>' : '') + md(ult.body) : '' });
    leidaClaude(nn, cs);
  } catch (e){ AGN.res.set(nn, { estado:'error', error:e.message || 'error' }); }
  if (ruta.sec === 'claude' && ruta.tarea == null) refrescarSeccion();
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
  var resumen = recien && trozos.length ? '<p class="th-nota">La primera vez di por visto lo que ya había: ' + trozos.join(', ') + '. Desde entonces, solo suena lo nuevo. <button class="btn btn-chico" type="button" data-ir="tetoca">Ver lo que te toca</button></p>' : '';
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
  return '<div class="marcador" role="group" aria-label="Marcador del foco del mes"><div class="marcador-cab"><span>' + esc(SECC.foco.nombre) + ' · ' + ms.length + ' metas</span><span>Se calcula de sus tareas</span></div>' +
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

/* ---------- decisiones: el mazo ----------
   Cada carta enseña la ficha de la tarea (lo que hay que decidir, las opciones y la
   recomendación). Contestar escribe un comentario en la tarea, como hasta ahora desde el móvil:
   después `/decidir aplicar` lo lleva al tablero. «El lunes» no escribe nada: lo de Jota ya sale
   en la cita de los lunes; solo se aparta en este aparato hasta ese día. */
/* ---------- «Lo que más desbloquea», arriba de Decisiones (Jota, 6-dic) ----------
   Lo que desatasca más tareas paradas de una vez, ordenado por cuántas libera. El panel no agrupa: lee la
   lista que deja una sesión en la tarea fija «🔓 desbloquea» (leerDesbloquea, en modelo.js). Una tarea
   cerrada no cuenta en la cifra y sale tachada: así la cifra baja sola cuando se avanza. Las que no están
   en lo leído se preguntan una a una (marcarRefs) y, al saberse, se vuelve a contar (desbSupo). */
var DESB_VISTOS = 5, DESB_NUMS = new Set(), DESB_GRUPOS = [], desbPend = null;
function tareaDesb(){ var l = []; ISSUES.forEach(function(i){ if (nombresEtq(i).indexOf(ETQ.desbloquea) >= 0) l.push(i); }); return l.sort(function(a, b){ return b.number - a.number; })[0] || null; }
function estadoDesb(n){ return estadoDeRef(n, DESDE_CACHE ? null : ISSUES, cerradasConocidas(), REFS); }
/* Solo si se supo de verdad (no si falló la pregunta): si no, cada reintento repintaba el mazo entero. */
function desbSupo(n){
  var r = REFS.get(n);
  if (!DESB_NUMS.has(n) || desbPend || !r || r === '?' || r.fallo) return;
  desbPend = setTimeout(function(){ desbPend = null; if (ruta.sec === 'decisiones' && ruta.tarea == null) refrescarSeccion(); }, 250);
}
function refDesb(n){
  var e = estadoDesb(n), i = ISSUES.get(n) || CERRADAS.get(n), tit = i ? i.title : null;
  /* Lo que no se sabe se deja sin marcar: marcarRefs pregunta y lo tacha si está cerrada. */
  return '<a class="desb-ref' + (e === 'cerrada' ? ' ref-cerrada' : '') + '" href="' + TABLERO(n) + '" target="_blank" rel="noopener noreferrer" data-ref="' + n + '"' + (e ? ' data-ref-marcado="1"' : '') + (tit ? ' title="' + esc(tit) + '"' : '') + '>' + n + '</a>' + (e === 'cerrada' ? '<span class="ref-nota"> (ya cerrada)</span>' : '');
}
/* Un trozo de texto que cabe en una línea o dos, cortado por una palabra. */
function cortoDesb(s, max){ if (s.length <= max) return s; var c = s.slice(0, max - 1), b = c.lastIndexOf(' '); return (b > max * 0.6 ? c.slice(0, b) : c).replace(/[\s,;:.¿¡(«]+$/, '') + '…'; }
function grupoDesb(g, k){
  var palabra = g.accion === 'compartir' ? ['pregunta', 'preguntas'] : ['paso', 'pasos'], quedan = g.pasos.filter(function(p){ return !p.hecho; });
  var libera = g.hecho ? 'ya no queda ninguna parada por esto' : 'libera ' + (g.abiertas === 1 ? '1 tarea' : g.abiertas + ' tareas') + (g.nose ? ' y ' + g.nose + ' que aún no sé cómo están' : '');
  var meta = [QUIEN_DESB[g.quien], g.esfuerzo, libera].filter(Boolean).map(esc).join(' · ') + (g.cerradas ? ' <span class="nota">(ya se cerraron ' + g.cerradas + ')</span>' : '');
  var ej = quedan.length ? (quedan.length === 1 ? '' : quedan.length + ' ' + palabra[1] + '. Por ejemplo: ') + '«' + esc(cortoDesb(quedan[0].texto, 90)) + '»' : '';
  var ver = g.pasos.length ? 'Ver ' + (g.pasos.length === 1 ? 'el ' + palabra[0] : (palabra[0] === 'pregunta' ? 'las ' : 'los ') + g.pasos.length + ' ' + palabra[1]) : 'Ver las tareas';
  var mandar = g.accion === 'compartir' && quedan.length ? '<div class="desb-acc"><button class="btn btn-lima btn-chico" type="button" data-desb-compartir="' + esc(g.id) + '">Mandar ' + (palabra[0] === 'pregunta' ? 'las ' : 'los ') + palabra[1] + '</button><span class="nota">' + (navigator.share ? 'Se abre para mandarlo por WhatsApp o donde quieras' : 'Se copia el texto') + ', sin números de tarea. Léelo antes de mandarlo.</span></div><pre class="desb-texto" hidden>' + esc(textoCompartir(g)) + '</pre>' : '';
  return '<li class="desb-g' + (g.hecho ? ' hecho' : '') + '"><details class="desb-d" data-plegado="desb-g-' + esc(g.id) + '"' + (PLEGADO_ABIERTO.has('desb-g-' + g.id) ? ' open' : '') + '>' +
    '<summary><span class="desb-num mono">' + (k + 1) + '</span><span class="desb-tx"><b>' + esc(g.titulo) + '</b><span class="desb-meta">' + meta + '</span>' + (ej ? '<span class="desb-ej">' + ej + '</span>' : '') + '</span><span class="btn btn-chico desb-ver" aria-hidden="true"><span class="desb-ver-a">' + esc(ver) + '</span><span class="desb-ver-b">Recoger</span></span></summary>' +
    '<div class="desb-dentro">' + mandar +
    (g.pasos.length ? '<ol class="desb-pasos">' + g.pasos.map(function(p){ return '<li' + (p.hecho ? ' class="hecho"' : '') + '><span>' + esc(p.texto) + '</span>' + (p.tareas.length ? '<span class="desb-refs">' + p.tareas.map(refDesb).join(' ') + '</span>' : '') + '</li>'; }).join('') + '</ol>' : '') +
    '<p class="desb-libera"><b>Libera:</b> ' + g.libera.map(refDesb).join(' ') + '</p></div></details></li>';
}
function desbloqueaHTML(){
  var i = tareaDesb(), cab = function(nota){ return '<section class="grupo desb" id="desb"><div class="grupo-cab"><h2>Lo que más desbloquea</h2>' + (nota ? '<span class="nota">' + nota + '</span>' : '') + '</div>'; };
  DESB_NUMS = new Set(); DESB_GRUPOS = [];
  if (!i) return cab('se pone al día cada lunes') + '<p class="hoja-aviso">—: todavía no hay en el tablero una lista de lo que más desbloquea.</p></section>';
  var x = leerDesbloquea(i.body, iso(HOY)), ver = ' <button class="btn btn-chico" type="button" data-tarea="' + i.number + '">Ver la tarea</button>';
  /* Lo guardado de antes de esto traía la tarea sin texto: no es que no tenga la lista, es que aún no la leí. */
  if (!x.ok && DESDE_CACHE && !String(i.body || '').trim()) return cab('se pone al día cada lunes') + '<p class="hoja-aviso">—: aún no la he leído; lo que enseño es de la última vez.</p></section>';
  if (!x.ok) return cab('se pone al día cada lunes') + '<p class="hoja-aviso">—: ' + esc(x.motivo) + '.' + ver + '</p></section>';
  x.grupos.forEach(function(g){ g.libera.forEach(function(n){ DESB_NUMS.add(n); }); g.pasos.forEach(function(p){ p.tareas.forEach(function(n){ DESB_NUMS.add(n); }); }); });
  var gs = DESB_GRUPOS = cuentaDesbloquea(x.grupos, estadoDesb);
  var nota = 'se pone al día cada lunes · ' + (x.edad === 0 ? 'al día hoy' : 'al día el ' + esc(fmtCorta(deIso(x.alDia))));
  if (!gs.length) return cab(nota) + '<p class="th-nota">Nada parado que se desbloquee de una vez.</p></section>';
  var vis = gs.slice(0, DESB_VISTOS), resto = gs.slice(DESB_VISTOS);
  return cab(nota) + fiestasDesb(gs, i.number) + '<ol class="desb-lista">' + vis.map(grupoDesb).join('') + '</ol>' +
    (resto.length ? plegable('desb-mas', 'Ver ' + (resto.length === 1 ? 'otra' : 'otras ' + resto.length), 'Liberan menos', resto.length, '<ol class="desb-lista" start="' + (DESB_VISTOS + 1) + '">' + resto.map(function(g, k){ return grupoDesb(g, k + DESB_VISTOS); }).join('') + '</ol>') : '') +
    '</section>';
}
async function compartirDesb(id, btn){
  var g = DESB_GRUPOS.filter(function(x){ return x.id === id; })[0]; if (!g) return;
  var txt = textoCompartir(g), dentro = btn.closest('.desb-dentro'), pre = dentro && $('.desb-texto', dentro);
  if (navigator.share){
    try { await navigator.share({ text:txt }); return; }
    catch (e){ if (e && e.name === 'AbortError') return; } // callado: lo cancelaste tú; si falla por otra cosa, se copia
  }
  try { await navigator.clipboard.writeText(txt); btn.textContent = 'Copiado: pégalo en WhatsApp'; setTimeout(function(){ btn.textContent = 'Mandar ' + (g.accion === 'compartir' ? 'las preguntas' : 'los pasos'); }, 2500); }
  catch (_){ // callado: sin portapapeles se enseña el texto seleccionado, para copiarlo a mano
    if (pre){ pre.hidden = false; var rg = document.createRange(); rg.selectNodeContents(pre); var sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); }
    btn.textContent = 'Seleccionado: cópialo';
  }
}
function fichaHTML(t){
  var i = ISSUES.get(t.n), f = i ? fichaDe(i.body) : null;
  if (!i) return '';
  if (!f) return '<p class="c-texto">Esta tarea no tiene ficha de decisión. Ábrela para ver lo que pone.</p>';
  return '<div class="c-ficha texto-md">' + md(f) + '</div>';
}
function mazoHTML(dp){
  var top = dp[0], tras = dp.slice(1, 3).reverse();
  var carta = '';
  if (top){
    var p = PROD[top.producto], f = estadoFecha(top), sinTocar = Math.round((HOY - deIso(top.actualizada)) / DIA);
    var fTop = fichaDe((ISSUES.get(top.n) || {}).body), varias = fichaVarias(fTop), letras = varias ? [] : letrasDe(fTop), pqTop = leerPreguntas((ISSUES.get(top.n) || {}).body), conPq = !!(pqTop && pqTop.ok && pqTop.lista.length), pqMal = !!(pqTop && !pqTop.ok);
    var lun = proximoLunes();
    carta = tras.map(function(t, i){ return '<div class="carta ' + (tras.length === 2 ? (i === 0 ? 'atras2' : 'atras1') : 'atras1') + '" aria-hidden="true"><div class="cara"><div class="c-arriba"><span class="punto-color" style="--c:' + colorP(t.producto) + '"></span>' + esc(PROD[t.producto].nombre) + '<span class="num">' + t.n + '</span></div><h3>' + esc(t.t) + '</h3></div></div>'; }).join('') +
      '<article class="carta" id="carta-top" data-n="' + top.n + '" data-vt="t-' + top.n + '" aria-label="Decisión ' + top.n + '">' +
      '<div class="cara"><div class="c-arriba"><span class="punto-color" style="--c:' + colorP(p.id) + '"></span>' + esc(p.nombre) + '<span class="num">' + top.n + ' · 1 de ' + dp.length + '</span></div>' +
      '<h3>' + tituloT(top) + '</h3><div class="chips">' + chipsDe(top) + '</div>' +
      '<p class="c-texto">' + (sinTocar > 0 ? 'Lleva ' + sinTocar + (sinTocar === 1 ? ' día' : ' días') + ' sin moverse.' : 'Se movió hoy.') + (f && f.tarde ? ' Su fecha ya pasó.' : '') + '</p>' +
      fichaHTML(top) +
      '<div class="c-enlaces"><button class="btn btn-chico" type="button" data-tarea="' + top.n + '">Ver la tarea entera</button><a class="btn btn-chico" href="' + TABLERO(top.n) + '" target="_blank" rel="noopener noreferrer">Abrir en el tablero ' + ico('flecha') + '</a></div>' +
      /* Con preguntas marcadas (#835, R1-H1), se contestan de una en una en su ficha: aquí no hay letras sueltas. */
      /* Con preguntas mal escritas, ninguna letra: apuntaría algo que no dice a qué pregunta, y la tarea no saldría del
         mazo (R5-H2). Se dice y se manda a la tarea. */
      (pqMal ? '<p class="hoja-aviso">Las preguntas de esta tarea están mal escritas (' + esc(pqTop.motivo) + '). No te pongo letras, para no apuntar algo distinto de lo que pregunta: díselo a una sesión y que lo arregle.</p><div class="c-botones"><button class="btn btn-lima" type="button" data-tarea="' + top.n + '" id="mazo-preguntas">Ver la tarea <kbd>1</kbd></button><button class="btn" type="button" data-dec="lunes">El lunes <kbd>2</kbd></button></div></div>' :
      conPq ? '<div class="c-botones"><button class="btn btn-lima" type="button" data-tarea="' + top.n + '" id="mazo-preguntas">' + (pqTop.lista.length === 1 ? 'Contestar la pregunta' : 'Contestar las ' + pqTop.lista.length + ' preguntas') + ' <kbd>1</kbd></button><button class="btn" type="button" data-dec="lunes">El lunes <kbd>2</kbd></button></div></div>' :
      '<div class="decidir-panel" id="decidir-panel"><span class="mono" style="font-size:12px;font-weight:700;letter-spacing:.08em">¿QUÉ DECIDES?</span><div class="letras">' +
      letras.map(function(x){ return '<button class="btn" type="button" data-letra="' + x + '">' + x + '</button>'; }).join('') + (letras.length ? '' : '<span class="mono" style="font-size:12px">' + (varias ? 'La ficha pregunta varias cosas, cada una con sus letras: escríbelo con tus palabras («1: A, 2: B…»).' : 'La ficha no trae opciones con letra: escríbelo con tus palabras.') + '</span>') + '</div>' +
      '<label class="oculto" for="decidir-texto">Tu decisión con tus palabras</label><input type="text" id="decidir-texto" maxlength="2000" placeholder="Y si quieres, añade algo («A, pero…»)" aria-label="Tu decisión"><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-lima" type="button" id="decidir-ok">Apuntarlo en la tarea</button><button class="btn" type="button" id="decidir-no">Cancelar</button></div></div>' +
      '<div class="c-botones"><button class="btn btn-lima" type="button" data-dec="ahora">Decido ahora <kbd>1</kbd></button><button class="btn" type="button" data-dec="lunes">El lunes <kbd>2</kbd></button><button class="btn" type="button" data-dec="nolose">No lo sé</button></div></div>') +
      '<div class="cara dorso">' + momo('var(--lima)', 76, { estado:'falta', vivo:false }) + '<h3>Vale, no pasa nada.</h3><p style="margin:0;font-size:17px;max-width:420px">Queda escrito en la tarea. Una sesión se lo pregunta a <b>' + esc(quienSabe(top)) + '</b>, o propone la prueba más pequeña para salir de dudas.</p></div>' +
      '<div class="sello" aria-hidden="true">EL ' + esc((SEM_L[lun.getDay()] + ' ' + fmtCorta(lun)).toUpperCase()) + '</div></article>';
  } else {
    carta = '<div class="vacio" style="min-height:300px;justify-content:center;flex-direction:column;text-align:center">' + momo('var(--lima)', 96, { estado:'hecho', lottie:'hecho', vida:true }) + '<b style="font:800 26px/1.1 var(--f-titulo);color:var(--texto)">Mazo vacío</b><span>No te queda ninguna decisión por contestar.</span></div>';
  }
  var dec = TT.filter(function(t){ return t.dec && t.dec.tipo === 'decidida'; }), lun2 = TT.filter(function(t){ return t.dec && t.dec.tipo === 'lunes'; });
  function bandeja(id, l, tit, sub, devolver){
    return '<div><button class="bandeja" type="button" data-bandeja="' + id + '" aria-expanded="' + (BANDEJA === id) + '"><b>' + l.length + '</b><span>' + esc(tit) + ' · ' + esc(sub) + '</span></button>' +
      (BANDEJA === id ? '<div class="bandeja-lista">' + (l.length ? l.map(function(t){ return '<div class="bandeja-item"><span class="bi-t"><span class="mono">' + t.n + '</span> ' + esc(t.t) + (t.dec.texto ? ' — <b>' + esc(t.dec.texto) + '</b>' : '') + '</span>' +
        (devolver ? '<button class="btn btn-chico" type="button" data-devolver="' + t.n + '">Devolver</button>' : '<button class="btn btn-chico" type="button" data-tarea="' + t.n + '">Ver</button>') + '</div>'; }).join('') : '<span class="mono" style="font-size:12px;color:var(--suave)">Vacía.</span>') + '</div>' : '') + '</div>';
  }
  return '<div class="mazo-zona"><div><div class="mazo" id="mazo">' + carta + '</div><p class="mazo-ayuda">Teclas: 1 decido ahora · 2 el lunes</p></div>' +
    '<aside class="bandejas" aria-label="Montones">' +
    bandeja('decidida', dec, 'Contestadas', 'esperan a que una sesión lo aplique', false) +
    bandeja('lunes', lun2, 'Para el lunes', 'cita ' + nombreCita(), true) + '</aside></div>';
}
function fechasHTML(conF){
  var porDia = {}; conF.forEach(function(t){ if (t.f.sinDia) return; var k = iso(t.f.d); (porDia[k] = porDia[k] || []).push(t); });
  var first = new Date(CAL.y, CAL.m, 1), off = (first.getDay() + 6) % 7, ini = sumar(first, -off), celdasC = '';
  for (var i = 0; i < 42; i++){
    var d = sumar(ini, i), k = iso(d), l = porDia[k] || [];
    if (i >= 35 && d.getMonth() !== CAL.m) break;
    celdasC += '<button class="cal-dia' + (d.getMonth() !== CAL.m ? ' fuera-mes' : '') + (d < HOY ? ' pasado' : '') + (k === iso(HOY) ? ' hoy' : '') + (CAL.dia === k ? ' elegido' : '') + '" type="button" data-cal-dia="' + k + '" aria-label="' + fmtLarga(d) + ': ' + l.length + ' tareas"' + (CAL.dia === k ? ' aria-pressed="true"' : '') + '><span class="cn">' + d.getDate() + '</span>' + (l.length ? densidad(l) : '') + '</button>';
  }
  var cal = '<div class="cal"><div class="cal-cab"><h3>' + MESES_L[CAL.m] + ' ' + CAL.y + '</h3><button class="btn btn-chico" type="button" data-cal-mes="-1" aria-label="Mes anterior">' + ico('atras') + '</button><button class="btn btn-chico btn-lima" type="button" data-cal-mes="0">Hoy</button><button class="btn btn-chico" type="button" data-cal-mes="1" aria-label="Mes siguiente"><svg class="ico" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button></div>' +
    '<div class="cal-sem">' + ['L','M','X','J','V','S','D'].map(function(x){ return '<span>' + x + '</span>'; }).join('') + '</div><div class="cal-rej">' + celdasC + '</div></div>';
  var l = '';
  if (CAL.dia){ var ld = ordenar(porDia[CAL.dia] || []); l += grupo('El ' + fmtLarga(deIso(CAL.dia)), ld, { filas:true, siempre:true, vacio:'Nada con fecha ese día.', id:'fechas-dia' }); }
  var tarde = porFecha(conF.filter(esTarde)), sem = porFecha(conF.filter(function(t){ var d = diasCal(t); return !t.f.sinDia && d >= 0 && d < 7; })),
    mes = porFecha(conF.filter(function(t){ var d = diasCal(t); return !t.f.sinDia && d >= 7 && fEf(t) <= finDeMes(); })),
    lejos = porFecha(conF.filter(function(t){ return t.f.sinDia || fEf(t) > finDeMes(); }));
  function der(t){ var f = estadoFecha(t); return '<span class="chip ' + (f.tarde ? 'tarde' : '') + '">' + esc(f.txt) + '</span>'; }
  l += grupo(LIBRE ? 'Ya pasó su fecha' : 'Con retraso', tarde, { filas:true, der:der, nota:LIBRE ? 'Hoy nada corre prisa' : '' }) + grupo('Esta semana', sem, { filas:true, der:der }) + grupo('El resto de ' + MESES_L[HOY.getMonth()], mes, { filas:true, der:der }) + grupo('Más adelante', lejos, { filas:true, der:der });
  return '<div class="fechas-zona"><div>' + cal + '</div><div>' + l + '</div></div>';
}

export { AP_N, AVN, CAJON_ABIERTO, DIAS_LLAVE, FILTRO_PROD, FLIP_PREV, HJ, INF, NV, OKL, SAL, SEOP, SES, TITULO_ROJO,
  TXT_CON_FALLO, TXT_VUELVE, VIS, abrirApuntar, abrirNv, abrirTareaSalud, agentesHTML, apuntar, cambiarMovimiento,
  cancelarAgente, celdas, cerrarApuntar, cerrarInformeAMano, claudeNuevas, compartirDesb, construirSeccion,
  cuandoInf, cuenta, cuentasInformes, delanteVuelve, desbSupo, diasLlave, dictar, empezarVisita, entrarInformes,
  escribiendoEnSeccion, guardarRecado, guardarVista, haceTxt, irPie, itemHoja, leerAvance, leerHojaPanel,
  leerInformesPanel, leerOkPanel, leerPublicadas, leerSEO, leerSaludPanel, leerSesionesPanel, leerVistosPanel,
  lineasDe, lineasSalud, listaToca, loNuevoHTML, marcarPie, marcarVisto, mejorTT, minutosDesde, mirarSaludAhora,
  noSeCierra, nuevosCampana, okLista, pintarFallos, pintarHoja, pintarPie, prisaFecha, propuestasHTML,
  responderPropuesta, respuestaNueva, rodarCelda, rojoDeVerdad, semaforo, tareaHoja, tituloItem, txtNoCierra, unaVez,
  verResultado, vistaLeida, vistoInformes };
