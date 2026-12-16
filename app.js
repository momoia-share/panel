/* El panel de Jota: «La Agenda de Momo» con el tablero en directo.
   Parte del código de la maqueta elegida (diseno/maqueta-agenda.html). Lo que cambia:
   los datos llegan del tablero con la llave de Jota y lo que marca, aplaza, comenta o decide
   se escribe en el tablero de verdad (tablero.js). */
import { PRODUCTOS, URL_TABLERO, MESES, MESES_L, ETQ, tareaDeIssue, parseFecha as leerFecha, fmtCorta as escribirFecha,
  tituloConFecha, leerDesbloquea, cuentaDesbloquea, textoCompartir, QUIEN_DESB, etiquetasConUrgencia, etiquetasConFecha, leerFoco, leerCajon, fichaDe, letrasDe, origen, contestada,
  conMarca, md, esc, enLinea, finHazla, semanasAtras, serieSemanas, TAREA_SEO, leerInformeSEO, leerRetoquesSEO, TAREA_INFORMES, leerRastro, estadoRutinas, rutinasEnRojo, leerPropuestas, leerPortada, sinFormato, leerRespuestas, leerRepetido, fallosQueVuelven, pasoCorto, todasContestadas, puedeUrgente, ACCIONES_PROPUESTA, CAJON_PROPUESTA, tituloPropuesta, textoTareaPropuesta, textoCajonPropuesta, textoRespuesta, textoCierreInforme, leerSalud, TAREA_SALUD, ingresosDe, partirTitulo, fechaFicha, partirFicha, fichaViva, letraDecidida, estadoDeRef, resumenUltimo, tituloDeApunte, TITULO_HOJA, leerHoja, estadoHoja, comentarioRecado, RUTINA_HAZLA, TAREA_SESIONES, leerEstadoSesiones, etiquetasConHazla, etiquetasSinHazla, textoHazla, textoAgente, agenteDe, leerVistos, conVistos, avisosCampana, TAREA_APARATOS, TAREA_VISTOS, LLAVE_AVISOS, leerAparatos, conAparato, sinAparato, leerResumen, tieneMarcaResumen, resumenCorto, casillas, cuentaCasillas, tituloCasilla, clavesSalud, lineasConTarea, textoTareaSalud, textoMirarSalud, partirEmojis, RE_EMOJI, motivoNoQuitar, textoQuitar, esNotaQuitar } from './modelo.js';
import { crearTablero, llaveValida } from './tablero.js';
import { AGENTES, PUEDE, AGENTE_PREGUNTA } from './agentes.js';
import { listaPedidos, activoPedido, cuandoPedido, siguientePasada, pasadasDesde, leerPedido, leerEsperaOk, visitaDesde } from './modelo.js';
import { productoMayor, rachaLunes, hojasDeBusqueda } from './modelo.js';
import { opcionesFicha, recomiendaFicha, textoDecision, modoContestar, fichaVarias, huellaOpciones, preguntaFicha, preguntasNumeradas, textoNumerada, leerNumeradas, listoNumerada, ultimaDecision, desdeRespuesta, numeradaLista } from './modelo.js';
import { publicadosConFallo, queTeToca, noCuadra, ordenarToca, faltaLoContestado, TIPOS_TOCA, NOMBRE_TOCA, estadoTuyo, grupoToca, conPreguntas, refsDesbloqueo, desbloqueos, ordenDesbloqueo, dependeDe } from './modelo.js';
import { leerPreguntas, respuestasPreguntas, textoRespuestaComentario, primeraFrase, marcaEstadoPreguntas, preguntasQueFaltan } from './modelo.js';
import { diaLibre, sigLaborable, laborables, primerLaborableSemana, festivosSabidos, FESTIVOS } from './modelo.js';
/* Motion (motion.dev), la versión pequeña: solo para que las filas que cambian de sitio se vean ir a su
   sitio nuevo (moverFilas) y el cambio de pantalla en los navegadores sin transiciones de vista. Lo hace
   scripts/rehacer-motion.mjs; la guarda 12 vigila su huella. */
import { animate as motion } from './vendor/motion-mini.js';
/* El Momo de Lottie (#768): el mismo de las webs, en los estados vacíos, las tostadas y al marcar hecha.
   Lo trae lottie.js después de pintar y solo con movimiento; si no llega, el Momo de SVG de siempre. */
import { iniciarLottie, prepararLottie, momoLottieYa, movimientoLottie, gestoLottie, fijarLottie } from './lottie.js';
import { AP_N, AVN, CAJON_ABIERTO, DIAS_LLAVE, FILTRO_PROD, FLIP_PREV, HJ, INF, NV, OKL, SAL, SEOP, SES, TITULO_ROJO,
  TXT_CON_FALLO, TXT_VUELVE, VIS, abrirApuntar, abrirNv, abrirTareaSalud, agentesHTML, apuntar, cambiarMovimiento,
  cancelarAgente, celdas, cerrarApuntar, cerrarInformeAMano, claudeNuevas, compartirDesb, construirSeccion,
  cuandoInf, cuenta, cuentasInformes, delanteVuelve, desbSupo, diasLlave, dictar, empezarVisita, entrarInformes,
  escribiendoEnSeccion, guardarRecado, guardarVista, haceTxt, irPie, itemHoja, leerAvance, leerHojaPanel,
  leerInformesPanel, leerOkPanel, leerPublicadas, leerSEO, leerSaludPanel, leerSesionesPanel, leerVistosPanel,
  lineasDe, lineasSalud, listaToca, loNuevoHTML, marcarPie, marcarVisto, mejorTT, minutosDesde, mirarSaludAhora,
  noSeCierra, nuevosCampana, okLista, pintarFallos, pintarHoja, pintarPie, prisaFecha, propuestasHTML,
  responderPropuesta, respuestaNueva, rodarCelda, rojoDeVerdad, semaforo, tareaHoja, tituloItem, txtNoCierra,
  verResultado, vistaLeida, vistoInformes } from './secciones.js';
import { BORRADOR_DEC, BORRADOR_FQ, BORRADOR_PREG, COM_ABIERTO, FICHA_ABIERTA, MANTENER, MENU, PREG, PREG_ELEG,
  RECIENTES, TECNICO_ABIERTO, TODO_ABIERTO, abrirNumerada, anotarMio, aplazar, botonQuitar, cambiarTarea,
  cambiarUrgencia, cargarDetalle, cerrarMenu, comentar, contestarNumerada, contestarPregunta, contestarTarea,
  datosContestar, deshacerComentario, detalleHTML, irA, menuFoco, notaNoQuitar, pasarAlFoco, pintarDetalle,
  pintarPreguntas, preguntaLuego, preguntasHTML, prepararArrastre, quitarDelTablero, reabrirSinHacer, resumenHTML,
  todoHTML } from './ficha.js';

/* Dentro de otra página no se abre: nadie puede enmarcar el panel y hacer que Jota pulse sin ver. */
if (window.top !== window.self){ document.body.textContent = 'El panel no se abre dentro de otra página.'; throw new Error('enmarcado'); }

function $(s, el){ return (el||document).querySelector(s); }
function $$(s, el){ return Array.prototype.slice.call((el||document).querySelectorAll(s)); }
var MQ_MOV = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
/* Con movimiento, salvo que el aparato tenga «Reducir movimiento» o Jota haya puesto el panel quieto
   (la campana → Este aparato → Movimiento; se recuerda en este aparato). `E` aún no existe al cargar. */
function MOV(){ return !(MQ_MOV && MQ_MOV.matches) && !(E && E.quieto); }
function hoyDia(){ var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
var HOY = hoyDia();
/* Hoy no se trabaja (Jota, 6-dic: «solo se trabaja de lunes a viernes… y los festivos nacionales»): { tipo, nombre }
   o null. Un sábado, un domingo o una fiesta (de toda España o de la Región de Murcia) nada sale como obligatorio ni con prisa. */
var LIBRE = diaLibre(HOY);
var DIA = 864e5;
var SEM = ['dom','lun','mar','mié','jue','vie','sáb'];
var SEM_L = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
function TABLERO(n){ return URL_TABLERO + (+n); }
var RE_ACENTOS = new RegExp('[\\u0300-\\u036f]', 'g');
function norm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(RE_ACENTOS, ''); }
function pad(n){ return (n < 10 ? '0' : '') + n; }
function iso(d){ return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function deIso(s){ var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function sumar(d, n){ return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function espera(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
var PROD = {}; PRODUCTOS.forEach(function(p){ PROD[p.id] = p; });
var NOMBRES = { molina:'Molina', javi:'Javi', asesor:'el asesor', cacharro:'un aparato', jota:'ti' };

function parseFecha(s){ return leerFecha(s, HOY); }
function fmtCorta(d){ return escribirFecha(d, HOY); }
function fmtLarga(d){ return SEM_L[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES_L[d.getMonth()]; }
function finDeMes(){ return new Date(HOY.getFullYear(), HOY.getMonth() + 1, 0); }
/* El último día de trabajo del mes. null si no queda ninguno después de hoy: entonces no hay botón «Fin de mes»
   (aplazar a hoy o a un sábado no aplaza nada; revisor, 6-dic). */
function pasaron(n){ return n === 1 ? 'pasó su fecha' : 'pasaron su fecha'; }
function ultimoLaborableMes(){ var d = finDeMes(); for (var i = 0; i < 10 && diaLibre(d); i++) d = sumar(d, -1); return d > HOY && !diaLibre(d) ? d : null; }
/* Los días de trabajo que quedan del mes después de hoy. */
function diasQuedanMes(){ return Math.max(0, laborables(HOY, finDeMes())); }
/* La cita de la semana que viene: su lunes o, si es fiesta, el primer día de trabajo de esa semana. */
function proximoLunes(){ var c = primerLaborableSemana(HOY); return c > HOY ? c : primerLaborableSemana(sumar(HOY, (8 - HOY.getDay()) % 7 || 7)); }
function nombreCita(){ var d = proximoLunes(); return 'el ' + SEM_L[d.getDay()] + ' ' + fmtCorta(d); }
/* «Hoy es sábado» / «Hoy es festivo (Navidad)». */
function textoLibre(){ return !LIBRE ? '' : LIBRE.tipo === 'finde' ? 'Hoy es ' + LIBRE.nombre : 'Hoy es festivo (' + LIBRE.nombre + ')'; }
function nombresEtq(i){ return (i.labels || []).map(function(l){ return typeof l === 'string' ? l : l.name; }); }
function diaLocal(ts){ return ts ? iso(new Date(ts)) : null; }

/* ================= lo que se sabe del tablero =================
   El panel no guarda nada suyo: todo sale del tablero. Lo único de este aparato son comodidades
   (claro/oscuro, las decisiones que Jota deja para el lunes) y la última lectura, para abrir
   rápido y sin conexión (se dice siempre cuándo se leyó). */
var D = { productos:PRODUCTOS, hechas:[], foco:null, cajones:{} };
var ULT_SABIDO = false;
var ISSUES = new Map();      /* abiertas, por número */
var CERRADAS = new Map();    /* cerradas en los últimos 7 días */
var HECHAS_AQUI = new Map(); /* cerradas desde el panel en esta visita (siguen a la vista, tachadas) */
var VISTAS = new Map();      /* cerradas abiertas solo para mirarlas (un aviso, un enlace «#N»): no las cerró Jota aquí y no cuentan como hechas */
var FOCO_EST = new Map();    /* tareas del foco que no están abiertas: 'cerrada' | 'abierta' | '?' */
var ULTIMO = {}, DEC_SABIDO = false; /* el último comentario de cada decisión */
var LEIDO = null, LEIDO_EMP = null, DESDE_CACHE = false, TAB = null;
var HECHAS_DATOS = new Map();

var CLAVE = 'panel-jota-v1', CLAVE_LLAVE = 'panel-jota-llave', CLAVE_CACHE = 'panel-jota-cache';
var E = { tema:null, quieto:false, parteAbierto:false, lunes:{}, conectada:null, aparato:null, llaveFin:null, llaveDias:null, vistaUltima:null, vistaDesde:null };
try {
  var guardado = JSON.parse(localStorage.getItem(CLAVE) || 'null');
  if (guardado && typeof guardado === 'object'){ for (var k in E){ if (guardado[k] != null) E[k] = guardado[k]; } }
} catch (_) {}
function guardar(){ try { localStorage.setItem(CLAVE, JSON.stringify(E)); } catch (_) {} }
/* «Quieto» hace en el CSS lo mismo que «Reducir movimiento» del sistema (html.quieto; guarda 11). */
function ponerQuieto(){ document.documentElement.classList.toggle('quieto', !!E.quieto); }
ponerQuieto();
iniciarLottie(MOV);
var HECHO_VISTO = null; /* la tarea hecha cuyo «✓» ya se vio con su ficha abierta */
prepararLottie(); /* el Momo de Lottie: se trae en el primer rato libre, mientras se lee el tablero */

/* ================= tareas efectivas ================= */
var TT = [], TTN = new Map();
function tareaViva(i, hecha){
  var b = tareaDeIssue(i), dec = null;
  if (b.decidir && !hecha){
    var ud = i.ultimo !== undefined ? i.ultimo : ULTIMO[b.n];
    if (E.lunes[b.n] && E.lunes[b.n] > iso(HOY)) dec = { tipo:'lunes', cuando:E.lunes[b.n] };
    else {
      /* Desde cuándo vale una respuesta: lo más tarde entre el día de la ficha y la hora en que pasó a «para decidir» (#725). */
      var desde = desdeRespuesta(true, i.body, i.decidirDesde, null, HOY);
      if (contestada(ud, desde, i.body)) dec = { tipo:'decidida', texto:resumenComentario(ud.body || ud.texto) };
    }
  } else if (b.espera === 'jota' && !hecha && contestada(i.ultimo !== undefined ? i.ultimo : ULTIMO[b.n], desdeRespuesta(false, i.body, null, i.esperaDesde, HOY), i.body)){
    /* Jota ya escribió lo suyo: espera a que una sesión lo lea. Vuelve a «te toca» cuando escriba
       Claude (entonces el último comentario ya no es suyo). Sale de leer el tablero: igual en todos
       los aparatos. */
    var ue = i.ultimo !== undefined ? i.ultimo : ULTIMO[b.n]; dec = { tipo:'contestada', texto:resumenComentario(ue.texto || ue.body) };
  }
  b.actualizada = diaLocal(i.updated_at) || b.actualizada;
  b.hoja = String(i.title || '').indexOf(TITULO_HOJA) === 0;
  return Object.assign(b, { f:leerFecha(b.fecha, HOY, i.created_at), hecha:!!hecha, dec:dec, resumen:i.resumen, conPreguntas:i.conPreguntas, refs:i.refs, casillas:i.casillas, salud:i.salud, repetido:i.repetido, pasos:i.pasos });
}
function resumenComentario(body){ var s = String(body || '').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim(); return s.length > 90 ? s.slice(0, 88) + '…' : s; }
function calcular(){
  TT = [];
  ISSUES.forEach(function(i){ TT.push(tareaViva(i, false)); });
  HECHAS_AQUI.forEach(function(i){ TT.push(tareaViva(i, true)); });
  VISTAS.forEach(function(i, nn){ if (!ISSUES.has(nn) && !HECHAS_AQUI.has(nn)) TT.push(Object.assign(tareaViva(i, true), { vista:true })); });
  TTN = new Map(TT.map(function(t){ return [t.n, t]; }));
  EN_META = new Map();
  if (D.foco) D.foco.metas.forEach(function(m, i){ m.tareas.forEach(function(nn){ if (!EN_META.has(nn)) EN_META.set(nn, i); }); });
  /* Hechas: las cerradas como hechas; lo cerrado como «no hacer» o repetido no cuenta. */
  D.hechas = Array.from(CERRADAS.values()).filter(function(i){ return i.state_reason !== 'not_planned' && i.state_reason !== 'duplicate'; }).map(function(i){ var t = tareaDeIssue(i); return { n:i.number, t:t.t, producto:t.producto, cerrada:diaLocal(i.closed_at) }; })
    .sort(function(a, b){ return b.cerrada < a.cerrada ? -1 : b.cerrada > a.cerrada ? 1 : b.n - a.n; });
  HECHAS_DATOS = new Map(D.hechas.map(function(h){ return [h.n, h]; }));
}
function T(n){ return TTN.get(+n) || null; }
/* ¿En qué meta del foco va? (la lista de la ficha y «Las tareas de cada meta» de la tarea del foco, 4-dic) */
var EN_META = new Map();
function enMeta(t){ return EN_META.has(t.n); }
/* Lo que se escriben las sesiones entre ellas (Jota, 4-dic: que no le ocupe la vista): los avisos
   compartidos, «Comprobar:», «Aviso:» y lo que dice «👉 Tú: nada». Va a un cajón plegado. Nunca lo que le
   toca, lo urgente, lo que afecta hoy a un cliente, lo que espera a otra persona (Molina, el asesor, un
   aparato) ni lo que empuja una meta del mes: eso se queda a la vista. Una tarea sin resumen no se aparta por «Tú» (no se sabe qué pide). */
function entreSesiones(t){
  if (t.hecha || t.tipo === 'foco' || t.tipo === 'ideas' || t.hoja || t.agente || t.conFallo || t.vuelve) return false; /* lo que falla nunca se pliega (revisor, #858) */
  if (esMia(t) || t.decidir || t.espera || t.urgencia === 'urgente' || enMeta(t)) return false;
  var r = t.resumen;
  if (r && r.afecta === 'hoy') return false;
  /* Lo guardado por la versión anterior no sabe si afecta a clientes: por «Tú» no se aparta hasta releer. */
  return !!(t.compartido || t.tipo === 'comprobar' || /^Aviso\b/i.test(t.t) || (r && r.tuTipo === 'nada' && r.afecta !== undefined));
}
/* En días de trabajo (Jota, 6-dic). Una fecha en sábado, domingo o fiesta cuenta el siguiente día de trabajo («a
   efectos del panel»: el título de la tarea no se toca). Un día libre se cuenta desde el siguiente de trabajo.
   - `dias`: días de trabajo hasta esa fecha (negativo si ya pasó). Una fecha sin día, en días naturales.
   - `diasCal`: días naturales, para agrupar («esta semana», «en 7 días»). */
function fEf(t){ return t.f && !t.f.sinDia ? sigLaborable(t.f.d) : null; }
function dias(t){ if (!t.f) return null; if (t.f.sinDia) return Math.round((t.f.d - HOY) / DIA); return laborables(LIBRE ? sigLaborable(HOY) : HOY, fEf(t)); }
function diasCal(t){ var e = fEf(t); return e ? Math.round((e - HOY) / DIA) : (t.f ? Math.round((t.f.d - HOY) / DIA) : null); }
function esTarde(t){ return !!(t.f && !t.f.sinDia && +fEf(t) < +HOY); }
/* Si su fecha cae en un día libre: lo que se dice en la fila («era sábado») y en la ficha (la frase entera). */
function movida(t){
  if (!t.f || t.f.sinDia) return null;
  var l = diaLibre(t.f.d), e = fEf(t); if (!l) return null;
  return { corto:l.tipo === 'finde' ? 'era ' + l.nombre : 'era festivo',
    largo:'El ' + fmtCorta(t.f.d) + ' es ' + (l.tipo === 'finde' ? l.nombre : 'festivo (' + l.nombre + ')') + ': aquí cuenta el ' + SEM_L[e.getDay()] + ' ' + fmtCorta(e) + '. En el tablero sigue con su fecha.' };
}
/* Si no se saben las fiestas del año de esa fecha (su BOE sale en octubre): se dice, nunca se dan por supuestas. */
function sinFestivos(d){ return d && !festivosSabidos(d.getFullYear()) ? 'No tengo los festivos de ' + d.getFullYear() + ': solo cuento los fines de semana.' : ''; }
/* Le toca a Jota: espera a él o es una decisión, y no la ha contestado ya ni se la ha pedido a Claude. */
function esMia(t){ return (t.espera === 'jota' || t.decidir) && !(t.dec && t.dec.tipo !== 'lunes') && !((t.hazla || t.enMarcha) && RUTINA_HAZLA) && !esMal(t); }
/* Lo que el panel sabe de los comentarios, para `estadoTuyo` (una sola cuenta en la lista, la ficha y el mazo). */
function yaDe(t){ return { contestada:!!(t.dec && t.dec.tipo !== 'lunes'), lunes:!!(t.dec && t.dec.tipo === 'lunes'), claude:!!((t.hazla || t.enMarcha) && RUTINA_HAZLA) }; }
/* Dice que te toca y no dice qué: no es tuya hasta que una sesión la arregle (Jota, 9-dic). */
function esMal(t){ var e = estadoTuyo(t); return !!(e && e.estado === 'mal'); }
/* Los encargos a agentes no son tareas de Jota: salen solo en «Claude». La hoja, solo en la hoja. */
function abiertas(){ return TT.filter(function(t){ return !t.hecha && t.tipo !== 'foco' && t.tipo !== 'desbloquea' && !(t.agente && t.espera !== 'jota') && !t.hoja; }); }
function estadoFecha(t){
  if (!t.f) return null;
  if (t.f.sinDia) return { txt:'En ' + MESES_L[t.f.mes] + ', sin día', tarde:false };
  var d = dias(t), e = fEf(t), cal = diasCal(t), pre = t.f.aplazada ? '↷ ' : '', mv = movida(t), suf = mv ? ' (' + mv.corto + ')' : '';
  var cuando = cal === 1 ? 'Mañana' : cal < 7 ? 'El ' + SEM_L[e.getDay()] + ' ' + e.getDate() : fmtCorta(e);
  /* Un día libre, nada con prisa: ni «tarde» ni «vence hoy», solo cuándo era o cuándo es. */
  if (LIBRE) return { txt:pre + (cal < 0 ? 'Era para el ' + fmtCorta(e) : cuando) + suf, tarde:false, mv:mv };
  if (d < 0) return { txt:pre + (-d) + (d === -1 ? ' día tarde' : ' días tarde') + suf, tarde:true, mv:mv };
  if (d === 0) return { txt:pre + 'Vence hoy' + suf, tarde:false, pronto:true, mv:mv };
  if (d === 1) return { txt:pre + cuando + suf, tarde:false, pronto:true, mv:mv };
  return { txt:pre + cuando + suf, tarde:false, mv:mv };
}
function puntos(t){
  var p = 0;
  if (esMia(t)) p += 100;
  if (t.urgencia === 'urgente') p += 60;
  if (t.f && !t.f.sinDia){ var d = dias(t); if (d < 0) p += 30 + Math.min(-d, 30); else if (d <= 1) p += 45; }
  if (t.urgencia === 'pronto') p += 5;
  return p;
}
function esContestada(t){ return !!(t.dec && (t.dec.tipo === 'contestada' || t.dec.tipo === 'decidida')); }
function porque(t){
  var r = [];
  if (esMia(t)) r.push(LIBRE ? (t.decidir ? 'tuya, para decidir' : 'tuya') : t.decidir ? 'te toca decidir' : 'te toca a ti');
  if (t.urgencia === 'urgente') r.push('urgente');
  var f = estadoFecha(t); if (f) r.push(f.txt.toLowerCase());
  return r.join(' · ');
}
function quienSabe(t){
  if (t.espera && t.espera !== 'jota' && NOMBRES[t.espera]) return NOMBRES[t.espera];
  if (/asesor/i.test(t.t)) return 'el asesor';
  if (/molina/i.test(t.t)) return 'Molina';
  return 'Molina o el asesor';
}
var MAZO_PRIMERA = null; /* «Decidir ahora» desde el resumen de una tarea: esa va arriba del mazo */
function decisionesPendientes(){ return TT.filter(function(t){ return t.decidir && !t.hecha && !t.dec && !esMal(t) && !((t.hazla || t.enMarcha) && RUTINA_HAZLA); }).sort(function(a, b){ return (b.n === MAZO_PRIMERA) - (a.n === MAZO_PRIMERA) || puntos(b) - puntos(a) || a.n - b.n; }); }
/* Ideas de un producto: lo que está en su cajón (casillas de `💡 Ideas`) y sus tareas de «algún día». */
function ideasDe(pid){
  return abiertas().filter(function(t){ return t.producto === pid && t.urgencia === 'algun-dia' && t.tipo !== 'ideas' && !esMia(t); });
}
function cajonDe(pid){ var l = []; (D.cajones[pid] || []).forEach(function(c){ c.items.forEach(function(x){ l.push({ caj:c.n, idx:x.linea, texto:x.texto }); }); }); return l; }
/* El avance de cada meta se calcula de sus tareas. Si de alguna no se pudo saber cómo está, no se
   da un porcentaje (regla: nada de datos inventados). */
function metas(){
  if (!D.foco) return [];
  return D.foco.metas.map(function(m, i){
    var ns = m.tareas.slice(), hechas = 0, total = 0, dudas = 0;
    ns.forEach(function(n){
      var t = T(n);
      if (t){ total++; if (t.hecha) hechas++; }
      else if (HECHAS_DATOS.has(n) || FOCO_EST.get(n) === 'cerrada'){ total++; hechas++; }
      else if (FOCO_EST.get(n) === 'abierta'){ total++; }
      else dudas++;
    });
    return { m:m, i:i, ns:ns, hechas:hechas, total:total, dudas:dudas, pct: total && !dudas ? Math.round(hechas / total * 100) : null };
  });
}
function cuentas(){
  var ab = abiertas();
  var mias = ab.filter(esMia), tarde = ab.filter(esTarde);
  var porProd = {}; tarde.forEach(function(t){ porProd[t.producto] = (porProd[t.producto] || 0) + 1; });
  var peor = Object.keys(porProd).sort(function(a, b){ return porProd[b] - porProd[a]; })[0];
  var hoyIso = iso(HOY);
  var hechasHoy = D.hechas.filter(function(h){ return h.cerrada === hoyIso; }).length;
  var ms = metas(), ht = 0, tt = 0, dudas = 0; ms.forEach(function(x){ ht += x.hechas; tt += x.total; dudas += x.dudas; });
  return { ab:ab, mias:mias, tarde:tarde, peor:peor, peorN:peor ? porProd[peor] : 0, semana:D.hechas.length, hoy:hechasHoy,
    dec:decisionesPendientes().length, focoPct: tt && !dudas ? Math.round(ht / tt * 100) : null, focoH:ht, focoT:tt, focoDudas:dudas };
}

function animar(el, kf, op){
  try { var a = el.animate(kf, op); return Promise.race([a.finished.catch(function(){}), espera((op.duration || 0) + (op.delay || 0) + 150)]); }
  catch (_) { return Promise.resolve(); }
}
/* ================= Momo ================= */
var CUERPO = 'M12 5H32L50 23L68 5H88Q95 5 95 12V88Q95 95 88 95H12Q5 95 5 88V12Q5 5 12 5Z';
function momo(color, tam, o){
  o = o || {};
  /* «vivo» no depende del movimiento: lo que se mueve ya lo para el CSS (html.quieto y «Reducir movimiento»)
     y vidaMomos/mirarA miran MOV(). Así, al volver a «Poner movimiento», el Momo del parte revive sin recargar. */
  var vivo = o.vivo !== false;
  /* Todos los Momos van en Lottie (regla de la 768, Jota, 4-dic). o.lottie: el gesto con que aparece; si no, la
     pose de su estado. Los vivos y o.vida hacen de vez en cuando otro gesto (lo que antes era parpadear). */
  var est = o.estado || '', pose = o.lottie || (/hecho/.test(est) ? 'hecho' : /falta/.test(est) ? 'falta' : /contenta/.test(est) ? 'contenta' : 'reposo');
  var lot = ' data-lottie="' + esc(pose) + '"' + (o.vida || vivo ? ' data-lottie-vida' : '') + (o.clave ? ' data-lottie-k="' + esc(o.clave) + '"' : '') + (o.propio ? ' data-lottie-propio="' + esc(o.propio) + '"' : '');
  return '<span class="momo ' + (vivo ? 'vivo ' : '') + (o.toca ? 'toca ' : '') + (o.estado || '') + '"' + (/falta/.test(o.estado || '') ? ' data-falta="1"' : '') + (o.id ? ' id="' + o.id + '"' : '') + lot + ' style="width:' + tam + 'px;height:' + tam + 'px" aria-hidden="true">' +
  '<svg viewBox="-8 -16 126 126" focusable="false"><g class="m-todo">' +
  '<path d="' + CUERPO + '" transform="translate(8 8)" fill="var(--momo-sombra)" stroke="var(--momo-sombra)" stroke-width="8" stroke-linejoin="round"/>' +
  '<path d="' + CUERPO + '" fill="' + color + '" stroke="var(--momo-tinta)" stroke-width="8" stroke-linejoin="round"/>' +
  '<g class="m-ojos"><g class="m-ojos2"><rect class="m-ojo" x="29" y="42" width="13" height="21" rx="6.5" fill="var(--momo-tinta)"/><rect class="m-ojo" x="58" y="42" width="13" height="21" rx="6.5" fill="var(--momo-tinta)"/></g></g>' +
  '<g class="m-arcos" fill="none" stroke="var(--momo-tinta)" stroke-width="7" stroke-linecap="round"><path d="M28 59Q35.5 41 43 59"/><path d="M57 59Q64.5 41 72 59"/></g>' +
  '<g class="m-mano"><path d="M93 66Q104 60 108 47" fill="none" stroke="var(--momo-tinta)" stroke-width="7" stroke-linecap="round"/><circle cx="109" cy="41" r="8" fill="' + color + '" stroke="var(--momo-tinta)" stroke-width="6"/></g>' +
  '</g><g class="m-zz" fill="var(--texto)" font-family="JetBrains Mono, ui-monospace, monospace" font-weight="800"><text x="86" y="14" font-size="16">z</text><text x="96" y="2" font-size="20">z</text><text x="106" y="-10" font-size="24">z</text></g>' +
  '<g class="m-polvo" fill="var(--momo-tinta)"><circle cx="4" cy="102" r="4" style="--px:-10px"/><circle cx="16" cy="105" r="3" style="--px:-5px"/><circle cx="94" cy="105" r="3" style="--px:5px"/><circle cx="106" cy="102" r="4" style="--px:10px"/></g>' +
  '<g class="m-peg m-ok"><circle cx="94" cy="4" r="16" fill="var(--ok)" stroke="var(--momo-tinta)" stroke-width="6"/><path d="M86.5 4.5l5 5 9.5-10" fill="none" stroke="var(--momo-tinta)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>' +
  '<g class="m-peg m-falta"><circle cx="94" cy="4" r="16" fill="var(--falta)" stroke="var(--momo-tinta)" stroke-width="6"/><path d="M94 -4.5v9" stroke="var(--momo-tinta)" stroke-width="6" stroke-linecap="round"/><circle cx="94" cy="12" r="3.4" fill="var(--momo-tinta)"/></g>' +
  '</svg></span>';
}
function gesto(el, g){
  if (!el) return;
  var m = el.classList && el.classList.contains('momo') ? el : el.querySelector && el.querySelector('.momo');
  if (!m) return;
  var fijaFalta = m.dataset.falta === '1';
  if (m.classList.contains('dormido')){ m.classList.remove('dormido'); fijarLottie(m, 'reposo'); clearTimeout(m._td); m._td = setTimeout(momoDeNoche, 4000); }
  gestoLottie(m, g); /* el de Lottie hace el suyo; las clases de abajo son para el de SVG (si aún no llegó Lottie) */
  function saltar(){ if (!MOV()) return; m.classList.remove('salta'); void m.getBoundingClientRect(); m.classList.add('salta'); clearTimeout(m._ts); m._ts = setTimeout(function(){ m.classList.remove('salta'); }, 900); }
  clearTimeout(m._tg);
  if (g === 'hecho'){
    m.classList.remove('falta', 'contenta'); m.classList.add('hecho'); saltar();
    m._tg = setTimeout(function(){ m.classList.remove('hecho'); if (fijaFalta) m.classList.add('falta'); }, 2600);
  } else if (g === 'contenta'){
    m.classList.remove('falta'); m.classList.add('contenta'); saltar();
    m._tg = setTimeout(function(){ m.classList.remove('contenta'); if (fijaFalta) m.classList.add('falta'); }, 2000);
  } else if (g === 'falta'){
    m.classList.remove('contenta', 'hecho'); m.classList.add('falta');
    if (!fijaFalta) m._tg = setTimeout(function(){ m.classList.remove('falta'); }, 2800);
  } else if (g === 'parpadea'){
    if (!MOV()) return;
    $$('.m-ojos2', m).forEach(function(o){ o.animate([{ transform:'scaleY(1)' }, { transform:'scaleY(.1)' }, { transform:'scaleY(1)' }], { duration:260 }); });
  }
}
function colorP(id){ return 'var(--p-' + id + ')'; }

/* ================= iconos ================= */
var ICO = {
  sol:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  diana:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  cartas:'<rect x="3" y="6.5" width="12" height="14.5" rx="2"/><path d="M8.5 3.5H19a2 2 0 0 1 2 2V17"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bombilla:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
  campana:'<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  libro:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5v-15Z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20"/>',
  carpeta:'<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  flecha:'<path d="M7 17 17 7M8 7h9v9"/>',
  atras:'<path d="m15 6-6 6 6 6"/>',
  buscar:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  sube:'<path d="M12 19V5M6 11l6-6 6 6"/>',
  /* el resumen para Jota: en vez de ✅ ⏳ 👉 del sistema (Jota, 3-dic: «quedan fatal») */
  hecho:'<path d="m6.5 12.5 3.6 3.6L17.5 8.5"/>',
  falta:'<circle cx="12" cy="12" r="7.5"/><path d="M12 8v4.2l2.8 1.8"/>',
  tu:'<path d="M5.5 12h12M13 7l5 5-5 5"/>',
  /* los de los emoticones (modelo.js, EMOJIS): mismo trazo, para que todo el panel hable igual */
  aviso:'<path d="M12 4.5 20.5 19H3.5Z"/><path d="M12 10v4M12 16.6v.1"/>',
  cruz:'<path d="m7.5 7.5 9 9M16.5 7.5l-9 9"/>',
  pregunta:'<path d="M9.2 9.2a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.8v.6M12 17.4v.1"/>',
  info:'<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8v.1"/>',
  brujula:'<circle cx="12" cy="12" r="8"/><path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5Z"/>',
  ia:'<path d="M11 4c.5 3.8 2.2 5.5 6 6-3.8.5-5.5 2.2-6 6-.5-3.8-2.2-5.5-6-6 3.8-.5 5.5-2.2 6-6Z"/><path d="M18 15.5v4.5M15.75 17.75h4.5"/>',
  luna:'<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z"/>',
  rayo:'<path d="M13 3.5 5.5 13.5h6l-1 7 7.5-10h-6Z"/>',
  estrella:'<path d="m12 4 2.4 5 5.4.7-4 3.7 1 5.4L12 16.2l-4.8 2.6 1-5.4-4-3.7 5.4-.7Z"/>',
  lista:'<rect x="5.5" y="5" width="13" height="15.5" rx="2"/><path d="M9.5 3.5h5v3h-5zM9 11h6M9 14.5h4"/>',
  herramienta:'<path d="M14.5 6.5a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l2.9-2.9a5 5 0 0 1-6.7 6.7l-6 6a2 2 0 0 1-2.9-2.9l6-6a5 5 0 0 1 6.7-6.7Z"/>',
  ajustes:'<path d="M4 7.5h9M17 7.5h3M4 16.5h3M11 16.5h9"/><circle cx="15" cy="7.5" r="2"/><circle cx="9" cy="16.5" r="2"/>',
  bandeja:'<path d="M4 13.5 6.3 5.5h11.4l2.3 8v5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5Z"/><path d="M4 13.5h4l1.5 2.5h5l1.5-2.5h4"/>',
  correo:'<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  pausa:'<path d="M9 6.5v11M15 6.5v11"/>',
  charla:'<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4 3.5v-3.5a2 2 0 0 1-1.5-2Z"/>',
  pulso:'<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
  grafica:'<path d="M4 20h16M7.5 16.5v-4M12 16.5V7M16.5 16.5v-7"/>',
  etiqueta:'<path d="M4 12V5a1 1 0 0 1 1-1h7l8 8a1.4 1.4 0 0 1 0 2l-6 6a1.4 1.4 0 0 1-2 0Z"/><circle cx="8.5" cy="8.5" r="1.2"/>',
  caja:'<path d="M4 7.5 12 4l8 3.5v9L12 20l-8-3.5Z"/><path d="M4 7.5 12 11l8-3.5M12 11v9"/>',
  pantalla:'<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M9 20h6M12 16v4"/>',
  llave:'<circle cx="8" cy="15.5" r="3.8"/><path d="m10.8 12.7 8.2-8.2M16 7.5l2.5 2.5M13.5 10l2 2"/>',
  candado:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
  hoja:'<path d="M6.5 3.5h8l4 4v12.5a.5.5 0 0 1-.5.5H6.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5Z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h4"/>',
  lapiz:'<path d="m4.5 19.5 1-4.3L16 4.7l3.3 3.3L8.8 18.5Z"/><path d="m13.5 7.2 3.3 3.3"/>',
  ojo:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  movil:'<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>',
  'otra-vez':'<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L19.5 9M19.5 4.5V9H15M19.5 12a7.5 7.5 0 0 1-13 5.1L4.5 15M4.5 19.5V15H9"/>',
  micro:'<rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5"/>',
  enlace:'<path d="M10 14a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-.9.9"/><path d="M14 10a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l.9-.9"/>',
  chincheta:'<path d="M9 3.5h6M10 3.5v5.5L6.5 12.5h11L14 9V3.5M12 12.5v8"/>',
  dinero:'<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.4"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
  persona:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  casa:'<path d="M4.5 11 12 4.5l7.5 6.5v8.5a1 1 0 0 1-1 1h-4v-5.5h-5v5.5h-4a1 1 0 0 1-1-1Z"/>'
};
/* La pastilla de cada línea del resumen (Hecho, Falta, Tú): el icono propio en su color. */
function sello(k, chico){ return '<span class="marca-res mr-' + k + (chico ? ' chico' : '') + '" aria-hidden="true">' + ico(k) + '</span>'; }

/* Los emoticones, en iconos propios en TODO el panel (Jota, 3-dic). Se cambian al pintarse, vengan de
   donde vengan (el propio panel o el texto de una tarea), mirando solo el texto: nunca lo que se escribe
   (cajas de texto), ni las listas de opciones, que no admiten iconos. El mapa, en modelo.js (EMOJIS). */
var NOMBRE_PUNTO = { rojo:'rojo', naranja:'naranja', amarillo:'amarillo', verde:'verde', azul:'azul', lila:'lila', blanco:'blanco', negro:'negro' };
function emoHTML(t){
  if (t.tono.indexOf('punto-') === 0){ var c = t.tono.slice(6); return '<span class="emo-punto ep-' + c + '" role="img" aria-label="' + NOMBRE_PUNTO[c] + '"></span>'; }
  return '<span class="emo et-' + t.tono + '" aria-hidden="true">' + ico(t.icono) + '</span>';
}
var SIN_EMO = { TEXTAREA:1, INPUT:1, SELECT:1, OPTION:1, SCRIPT:1, STYLE:1, TITLE:1, NOSCRIPT:1 };
function cambiarEmojis(raiz){
  if (!raiz) return;
  if (raiz.nodeType === 3){ cambiarTexto(raiz); return; }
  if (raiz.nodeType !== 1 || SIN_EMO[raiz.nodeName] || raiz.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
  var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n, lista = [];
  while ((n = w.nextNode())){ RE_EMOJI.lastIndex = 0; if (RE_EMOJI.test(n.nodeValue)) lista.push(n); }
  lista.forEach(cambiarTexto);
}
function cambiarTexto(n){
  var p = n.parentNode; if (!p || p.nodeType !== 1 || SIN_EMO[p.nodeName] || p.namespaceURI !== 'http://www.w3.org/1999/xhtml' || p.closest('[contenteditable],svg')) return;
  var trozos = partirEmojis(n.nodeValue); if (!trozos.some(function(t){ return t.emoji; })) return;
  var f = document.createDocumentFragment();
  trozos.forEach(function(t){
    if (t.texto != null) f.appendChild(document.createTextNode(t.texto));
    else { var tmp = document.createElement('span'); tmp.innerHTML = emoHTML(t); f.appendChild(tmp.firstChild); }
  });
  p.replaceChild(f, n);
}
if (typeof MutationObserver !== 'undefined' && document.body){
  cambiarEmojis(document.body);
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if (m.type === 'characterData') cambiarEmojis(m.target);
      else m.addedNodes.forEach(cambiarEmojis);
    });
  }).observe(document.body, { childList:true, subtree:true, characterData:true });
}
function ico(k){ return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICO[k] + '</svg>'; }

/* ================= odómetro ================= */
var ODO_PREV = new Map();
function odo(el, v, clave){
  if (!el) return;
  clave = clave || el.id || '';
  if (v == null){ el.innerHTML = '—'; el.title = 'No se sabe'; ODO_PREV.delete(clave); return; }
  var s = String(v), prev = ODO_PREV.get(clave);
  ODO_PREV.set(clave, s);
  if (!MOV()){ el.textContent = s; return; }
  /* En un grupo de la rejilla que aún no se ha visto, se monta quieto: rodará al aparecer (revelarGrupo). */
  var quieto = !!(el.closest && el.closest('.rj-grupo.entra:not(.ya)'));
  var pd = String(prev == null ? '' : prev); while (pd.length < s.length) pd = '0' + pd;
  if (quieto) pd = s;
  pd = pd.slice(-s.length);
  var html = '<span class="odo" aria-hidden="true">' + s.split('').map(function(ch, i){
    if (!/\d/.test(ch)) return '<span class="odo-d">' + esc(ch) + '</span>';
    var desde = /\d/.test(pd[i]) ? +pd[i] : 0;
    return '<span class="odo-d"><span class="odo-col" data-a="' + ch + '" style="transition:none;transform:translateY(' + (-desde * 1.1) + 'em)">' + '0123456789'.split('').map(function(x){ return '<span>' + x + '</span>'; }).join('') + '</span></span>';
  }).join('') + '</span><span class="oculto">' + esc(s) + '</span>';
  el.innerHTML = html;
  if (quieto) return;
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    $$('.odo-col', el).forEach(function(c, i){ c.style.transition = ''; c.style.transitionDelay = (i * 70) + 'ms'; c.style.transform = 'translateY(' + (-c.dataset.a * 1.1) + 'em)'; });
  }); });
}
function odos(raiz){ $$('[data-odo]', raiz).forEach(function(el){ var v = el.dataset.v; odo(el, v === '' || v == null ? null : v, el.dataset.odo); }); }

/* ================= tachón de rotulador ================= */
var NS = 'http://www.w3.org/2000/svg';
function tachar(span, animado){
  if (!span) return;
  var cont = span.closest('.t-titulo,.th-titulo,.carta h3,.f-t,.fr-t') || span.parentElement;
  $$('.tachon', cont).forEach(function(x){ x.remove(); });
  var base = cont.getBoundingClientRect();
  var rects = span.getClientRects();
  for (var i = 0; i < rects.length; i++){
    var r = rects[i]; if (r.width < 2) continue;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'tachon'); svg.setAttribute('viewBox', '0 0 100 10'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
    svg.style.left = (r.left - base.left - 3) + 'px'; svg.style.top = (r.top - base.top + r.height * .3) + 'px';
    svg.style.width = (r.width + 6) + 'px'; svg.style.height = (r.height * .45) + 'px';
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('d', i % 2 ? 'M1 4.5C18 7 38 3 58 5.5S86 7 99 4' : 'M1 6C20 3 36 8 55 5S84 3 99 5.5');
    p.setAttribute('vector-effect', 'non-scaling-stroke'); p.setAttribute('pathLength', '1');
    p.style.strokeDasharray = '1';
    svg.appendChild(p); cont.appendChild(svg);
    if (animado && MOV() && p.animate){ p.animate([{ strokeDashoffset:1 }, { strokeDashoffset:0 }], { duration:420, delay:i * 170, fill:'both', easing:'cubic-bezier(.45,0,.2,1)' }); }
    else p.style.strokeDashoffset = '0';
  }
}
function tacharHechas(raiz){ $$('.tachable[data-tachada="1"]', raiz).forEach(function(s){ tachar(s, false); }); reencoger(raiz); }

/* ================= avisos breves ================= */
function tostada(html, o){
  o = o || {};
  var caja = $('#tostadas');
  while (caja.children.length > 2) caja.firstChild.remove();
  var el = document.createElement('div'); el.className = 'tostada'; el.setAttribute('role', 'status');
  el.innerHTML = momo('var(--lima)', 40, { vivo:false, lottie:o.gesto || 'hecho' }) + '<div class="tx">' + html + '</div>' + (o.deshacer ? '<button class="btn btn-chico" type="button">Deshacer</button>' : '');
  caja.appendChild(el);
  momoLottieYa(el.querySelector('.momo')); /* con Lottie ya traído, su gesto sale en el acto */
  setTimeout(function(){ gesto(el, o.gesto || 'hecho'); }, 40);
  if (o.deshacer){ el.querySelector('button').addEventListener('click', function(){ o.deshacer(); quitar(); }); }
  var t = setTimeout(quitar, o.dura || (o.deshacer ? 6000 : 4200)); /* con un enlace dentro, más rato (o.dura) */
  function quitar(){ clearTimeout(t); if (!el.isConnected) return; if (!MOV()){ el.remove(); return; } el.classList.add('sale'); setTimeout(function(){ el.remove(); }, 300); }
}

/* ================= piezas comunes ================= */
function chipsDe(t){
  var c = [];
  if (esMia(t)) c.push('<span class="chip tuya">' + (t.decidir ? 'Para decidir' : LIBRE ? 'Tuya' : 'Te toca') + '</span>');
  if (t.dec && t.dec.tipo === 'lunes') c.push('<span class="chip">El lunes</span>');
  if (t.dec && (t.dec.tipo === 'contestada' || t.dec.tipo === 'decidida')) c.push('<span class="chip" title="Ya escribiste lo tuyo: espera a que una sesión lo lea">Contestada</span>');
  if (t.urgencia === 'urgente') c.push('<span class="chip urgente">Urgente</span>');
  if (t.resumen && t.resumen.afecta === 'hoy' && !t.hecha) c.push('<span class="chip af-hoy">Afecta hoy a clientes</span>');
  var f = estadoFecha(t); if (f) c.push('<span class="chip ' + (f.tarde ? 'tarde' : '') + '">' + esc(f.txt) + '</span>');
  if (t.espera && t.espera !== 'jota') c.push('<span class="chip">Espera a ' + esc(NOMBRES[t.espera] || t.espera) + '</span>');
  if (t.sinTi) c.push('<span class="chip ia">La IA sola</span>');
  if (t.enMarcha) c.push('<span class="chip ia">Claude está en ello</span>');
  else if (t.hazla) c.push('<span class="chip ia">' + (RUTINA_HAZLA ? 'Claude la hará' : 'Pedida a Claude') + '</span>');
  if (t.agente && t.espera === 'jota') c.push('<span class="chip tuya">Un agente te pregunta</span>');
  if (t.tipo === 'comprobar') c.push('<span class="chip">Comprobar</span>');
  if (t.talla) c.push('<span class="chip">Talla ' + esc(t.talla) + '</span>');
  if (t.compartido) c.push('<span class="chip">Compartida</span>');
  return c.join('');
}
/* «👉 Tú» del resumen de la tarea, para verlo sin abrirla (3-dic). Solo si la tarea lo trae. */
function sinMarcas(s){ return String(s || '').replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim(); }
function yaContesto(t){ return !!(t.dec && (t.dec.tipo === 'contestada' || t.dec.tipo === 'decidida')); }
function lineaTu(t, fila){
  var r = t.resumen; if (!r || !r.tu || t.hecha) return '';
  /* Si Jota ya contestó, «Tú» se queda viejo hasta que una sesión lo reescriba: se dice eso (revisor, 3-dic). */
  if (yaContesto(t)) return '<span class="' + (fila ? 'f-tu' : 't-tu') + ' nada" data-tarea="' + t.n + '">' + sello('tu', true) + ' <b>Tú:</b> ya contestaste; espera a que una sesión lo lea.</span>';
  return '<span class="' + (fila ? 'f-tu' : 't-tu') + (r.tuTipo === 'nada' ? ' nada' : '') + '" data-tarea="' + t.n + '">' + sello('tu', true) + ' <b>Tú:</b> ' + esc(sinMarcas(r.tu)) + '</span>';
}
function tituloT(t){ return '<span class="tachable" data-n="' + t.n + '" data-tachada="' + (t.hecha ? 1 : 0) + '">' + esc(t.t) + '</span>'; }
function ticket(t, o){
  o = o || {};
  var p = PROD[t.producto];
  return '<article class="ticket ' + (o.grande ? 'grande' : 'compacta') + (t.hecha ? ' hecha' : '') + '"' + (o.f != null ? ' data-f="' + esc(o.f) + '"' : '') + ' data-vt="t-' + t.n + '" style="--c:' + colorP(p.id) + ';--s:var(--s-' + p.id + ')">' +
    '<div class="t-franja"><span>' + esc(p.nombre) + '</span><span class="num">' + t.n + '</span></div>' +
    '<div class="t-cuerpo"><p class="t-titulo"><button class="t-abrir" type="button" data-tarea="' + t.n + '">' + tituloT(t) + '</button></p>' +
    lineaTu(t) + '<div class="chips">' + (o.de ? '<span class="chip">De: ' + esc(o.de) + '</span>' : '') + chipsDe(t) + '</div>' + (o.porque ? '<div class="t-por">' + esc(o.porque) + '</div>' : '') + '</div>' +
    (o.grande || t.tipo === 'foco' || t.tipo === 'ideas' || noSeCierra(t) ? '' : (t.hecha ? '' : '<button class="t-check" type="button" data-hecha="' + t.n + '" aria-label="Marcar hecha: ' + esc(t.t.slice(0, 60)) + '" title="Marcar hecha">' + ico('check') + '</button>')) +
    '</article>';
}
function fila(t, der){
  return '<div class="fila" data-vt="t-' + t.n + '"><span class="punto-color" style="--c:' + colorP(t.producto) + '"></span><span class="f-n">' + t.n + '</span>' +
    '<span class="f-t"><button type="button" data-tarea="' + t.n + '">' + tituloT(t) + '</button>' + lineaTu(t, true) + '</span><span class="f-der">' + (der || '') + '</span></div>';
}
function grupo(titulo, lista, o){
  o = o || {};
  if (!lista.length && !o.siempre) return '';
  var cuerpo = lista.length ? (o.filas ? '<div class="filas">' + lista.map(function(t){ return fila(t, o.der ? o.der(t) : ''); }).join('') + '</div>'
    : '<div class="lista-tickets">' + lista.map(function(t){ return ticket(t); }).join('') + '</div>')
    : '<div class="vacio">' + momo('var(--lima)', 40, { vivo:false, estado:'contenta', lottie:'contenta', vida:true }) + '<span>' + esc(o.vacio || 'Nada por aquí.') + '</span></div>';
  return '<section class="grupo"' + (o.id ? ' id="' + o.id + '"' : '') + '><div class="grupo-cab"><h2>' + esc(titulo) + '</h2><span class="cnt mono">' + lista.length + '</span>' + (o.nota ? '<span class="nota">' + esc(o.nota) + '</span>' : '') + '</div>' + cuerpo + '</section>';
}
/* Un apartado plegado que se acuerda de si Jota lo abrió (al releer el tablero la sección se repinta). */
var PLEGADO_ABIERTO = new Set();
function plegable(clave, titulo, nota, cuantos, html){
  if (!cuantos) return '';
  return '<details class="plegado' + (clave.indexOf('ses-') === 0 ? ' de-sesiones' : '') + '" data-plegado="' + esc(clave) + '"' + (PLEGADO_ABIERTO.has(clave) ? ' open' : '') + '><summary><b>' + esc(titulo) + '</b>' + (nota ? '<span class="nota">' + esc(nota) + '</span>' : '') + '<span class="cnt mono">' + cuantos + '</span></summary>' + html + '</details>';
}
document.addEventListener('toggle', function(e){ var d = e.target; if (d && d.matches && d.matches('details[data-plegado]')){ if (d.open) PLEGADO_ABIERTO.add(d.dataset.plegado); else PLEGADO_ABIERTO.delete(d.dataset.plegado); } }, true);
/* El cajón de lo que llevan las sesiones, al final de una sección. */
function cajonSesiones(clave, lista, nota){
  return plegable('ses-' + clave, 'Lo llevan las sesiones', nota || 'Avisos entre ellas, comprobaciones y lo que no te pide nada', lista.length, grupo('Lo llevan las sesiones', ordenar(lista), { filas:true, der:function(t){ return t.compartido ? '<span class="chip">Aviso</span>' : t.tipo === 'comprobar' ? '<span class="chip">Comprobar</span>' : ''; } }));
}
/* Las tareas de una lista agrupadas por las metas del mes, en el orden de las metas. */
function porMetas(lista, clave){
  if (!D.foco) return '';
  return D.foco.metas.map(function(m, i){
    var ts = ordenar(lista.filter(function(t){ return EN_META.get(t.n) === i; }));
    return ts.length ? grupo('Meta ' + (i + 1) + ' · ' + m.t, ts, { nota:'Del foco del mes', id:clave ? clave + '-meta-' + (i + 1) : null }) : '';
  }).join('');
}
function ordenar(l){ return l.slice().sort(function(a, b){ return puntos(b) - puntos(a) || b.n - a.n; }); }
function porFecha(l){ return l.slice().sort(function(a, b){ return a.f.d - b.f.d || a.n - b.n; }); }

/* ================= secciones ================= */
var SECC = {
  foco:{ nombre:'Foco de diciembre', c:'var(--lima)', s:'var(--sobre-lima)', ico:'diana' },
  decisiones:{ nombre:'Decisiones', c:'var(--papel)', s:'var(--texto)', ico:'cartas' },
  fechas:{ nombre:'Fechas', c:'var(--hueco)', s:'var(--texto)', ico:'cal' },
  ideas:{ nombre:'Ideas', c:'var(--papel)', s:'var(--texto)', ico:'bombilla' },
  claude:{ nombre:'Claude', c:'var(--papel)', s:'var(--texto)', ico:'ia' },
  ok:{ nombre:'Espera tu OK', c:'var(--papel)', s:'var(--texto)', ico:'tu' },
  todo:{ nombre:'Todo lo tuyo', c:'var(--papel)', s:'var(--texto)', ico:'bandeja' },
  informes:{ nombre:'Informes', c:'var(--papel)', s:'var(--texto)', ico:'libro' },
  dinero:{ nombre:'El dinero', c:'var(--papel)', s:'var(--texto)', ico:'carpeta' },
  salud:{ nombre:'Salud', c:'var(--papel)', s:'var(--texto)', ico:'campana' },
  vuelven:{ nombre:'Fallos que vuelven', c:'var(--papel)', s:'var(--texto)', ico:'otra-vez' },
  avance:{ nombre:'¿Avanzamos?', c:'var(--papel)', s:'var(--texto)', ico:'sube' },
  hoja:{ nombre:'Hoja', c:'var(--lima)', s:'var(--sobre-lima)', ico:'check' },
  avisos:{ nombre:'La campana', c:'var(--hueco)', s:'var(--texto)', ico:'campana' }
};
/* Las secciones, en tres grupos (Jota eligió la C con varios mazos, 2-dic; #741): en el Mac, tres
   pilas con su título; en el móvil, una rejilla de baldosas (Jota, 3-dic: «La A, rejilla»).
   Quitado por Jota el 9-dic (#834, «Sí, las cinco»): la sección «Hoy» (lo mismo que «Te toca»), «Tu hoja» (va en
   «Hoja»), «Google» (va en «Informes») y «Agentes» (van en «Claude», con lo pedido). Sus rutas viejas, en ALIAS_SEC.
   Y en la segunda tanda (Jota, 9-dic: «haz la segunda tanda como recomiendas»): la baldosa «Avisos», que es lo mismo
   que la campana de arriba (la sección sigue, con ese nombre y solo desde la campana), y la sección «Lo nuevo», que
   ahora se abre dentro del parte. */
var GRUPOS_PILA = [
  { id:'hoy', nombre:'Hoy', ids:['todo','hoja','decisiones','ok','claude','fechas'] },
  { id:'productos', nombre:'Productos', ids:['producto-momocheck','producto-momotpv','producto-momofactu','producto-momodoc','producto-negocio','producto-personal'] },
  { id:'negocio', nombre:'Negocio', ids:['foco','avance','salud','vuelven','dinero','informes','ideas'] }
];
/* En el móvil (Jota, 6-dic: «hazlo todo»): «Espera tu OK» y «Decisiones» van juntas en la bandeja «Te toca» (la
   barra de abajo), que en la rejilla es la baldosa ancha «Todo lo tuyo»; Informes, Claude y Salud bajan plegadas a
   «Más». En el Mac, las tres pilas de siempre (GRUPOS_PILA). */
var GRUPOS_MOVIL = [
  { id:'hoy', nombre:'Hoy', ids:['todo','hoja','fechas','ideas'] },
  { id:'productos', nombre:'Productos', ids:['producto-momocheck','producto-momotpv','producto-momofactu','producto-momodoc'] },
  { id:'negocio', nombre:'Negocio', ids:['foco','dinero','avance','vuelven','producto-negocio','producto-personal'] }
];
var MAS_MOVIL = ['informes','claude','salud'];
var TE_TOCA = ['todo','decisiones','ok'];
/* Las rutas de lo que se quitó o se juntó (9-dic, #834): un aviso viejo o un enlace guardado llega a su sitio nuevo. */
var ALIAS_SEC = { hoy:'tetoca', tuhoja:'hoja', seo:'informes', agentes:'claude', nuevo:'inicio' };
/* Y las que eran una sección entera bajan a su sitio dentro de la nueva (revisor, 9-dic): Google y los agentes van al final. */
var ALIAS_ANCLA = { seo:'inf-google', agentes:'agentes' }, SALTAR = null;
function saltarA(id){ var d = id && document.getElementById(id); if (d) d.scrollIntoView({ behavior:MOV() ? 'smooth' : 'auto', block:'start' }); return !!d; }
var ORDEN_PILA = GRUPOS_PILA.reduce(function(a, g){ return a.concat(g.ids); }, []);
function infoSec(id){
  if (id.indexOf('producto-') === 0){ var p = PROD[id.slice(9)]; return { nombre:p.nombre, c:colorP(p.id), s:'var(--s-' + p.id + ')', p:p }; }
  return SECC[id];
}

/* ---------- inicio: parte del día ---------- */
var narrador;
/* Lo que te toca, con el mismo número que «Te toca» (revisor, 9-dic, #834): el parte y el buscador llevan allí. */
function cuantasTeTocan(){
  var lt = listaToca(), k = lt.items.length;
  if (!lt.completa) return 'Aún no sé todo lo que te toca: no sé ' + esc(lt.faltan[0]) + '.';
  return k ? 'Te ' + (k === 1 ? 'toca ' : 'tocan ') + n(k) + (k === 1 ? ' cosa' : ' cosas') + ', todas en «Te toca».' : 'Ahora mismo no te toca nada.';
}
function saludo(){ var h = new Date().getHours(); return h < 14 ? 'Buenos días' : (h < 21 ? 'Buenas tardes' : 'Buenas noches'); }
function n(v){ return '<b class="n">' + esc(v) + '</b>'; }
/* El parte cuenta solo lo que no sale en otro sitio (Jota, 9-dic, segunda tanda): lo nuevo desde la última visita,
   lo que se movió hoy y la llave. Lo que te toca, lo que va con retraso y lo hecho en siete días ya están en
   «Te toca» y en las cifras de abajo: aquí no se repiten (guarda 18). */
function lineasParte(){
  var l = [{ html:esc(saludo()) + ', Jota.', clase:'primera', gesto:'parpadea' }];
  l.push({ html:loNuevoHTML(), clase:'nuevo' });
  if (LIBRE) l.push({ html:esc(textoLibre()) + ': no te toca nada. Si te apetece adelantar, en «Te toca» está lo que hay.', gesto:'contenta' });
  var mv = movidasHoy(); if (mv) l.push({ html:mv, clase:'movidas' });
  var cad = diasLlave();
  if (cad != null && cad <= 14) l.push({ html:'Ojo: si la llave del tablero es la del botón, caduca ' + (cad <= 0 ? 'ya' : 'en unos ' + n(cad) + (cad === 1 ? ' día' : ' días')) + '. Habrá que crear una nueva.', gesto:'falta' });
  return l;
}
/* «Qué ha cambiado hoy» (Jota, 4-dic): las tareas cuyo resumen se puso al día hoy («al día el 4-dic»),
   con su «✅ Hecho» o, si aún no hay nada hecho, su «¿Qué cambia?». Tres como mucho: primero las de las
   metas del mes, luego lo tuyo, lo urgente y lo que afecta hoy a clientes. Lo que llevan las sesiones entre
   ellas no se cuenta. Las cerradas hoy, también (salen como «hecha»). Si ninguna, no hay burbuja. */
function fechaRes(f){ var m = String(f || '').match(/^0?(\d{1,2})-([a-z]{3})/); return m ? m[1] + '-' + m[2] : null; }
function movidasHoy(){
  var hoyTxt = HOY.getDate() + '-' + MESES[HOY.getMonth()], hoyIso = iso(HOY), vistas = {};
  function de(t){ var r = t.resumen; return r && fechaRes(r.fecha) === hoyTxt; }
  /* Las hechas aquí se miran como abiertas: con «hecha», entreSesiones diría siempre que no. */
  var l = TT.filter(function(t){ return !t.vista && de(t) && t.tipo !== 'foco' && t.tipo !== 'desbloquea' && t.tipo !== 'ideas' && !t.hoja && !t.agente && !entreSesiones(t.hecha ? Object.assign({}, t, { hecha:false }) : t); });
  l.forEach(function(t){ vistas[t.n] = 1; });
  CERRADAS.forEach(function(i, nn){
    if (vistas[nn] || i.state_reason === 'not_planned' || i.state_reason === 'duplicate' || diaLocal(i.closed_at) !== hoyIso || !i.resumen || fechaRes(i.resumen.fecha) !== hoyTxt) return;
    var t = tareaDeIssue(i); t.resumen = i.resumen; t.conPreguntas = i.conPreguntas; t.refs = i.refs; t.repetido = i.repetido; t.pasos = i.pasos; t.f = null;
    if (entreSesiones(t)) return; /* se mira como abierta: «hecha» la sacaría siempre */
    l.push(Object.assign(t, { hecha:true, cerradaFuera:true }));
  });
  if (!l.length) return null;
  function peso(t){ return (enMeta(t) ? 8 : 0) + (!t.hecha && esMia(t) ? 4 : 0) + (t.urgencia === 'urgente' ? 2 : 0) + (t.resumen.afecta === 'hoy' ? 2 : 0) + (t.hecha ? 1 : 0); }
  l.sort(function(a, b){ return peso(b) - peso(a) || b.n - a.n; });
  function corta(x, k){ x = sinMarcas(x); return x.length > k ? x.slice(0, k - 1).replace(/\s+\S*$/, '') + '…' : x; }
  var top = l.slice(0, 3).map(function(t){
    var r = t.resumen, hecho = r.hecho && !/^nada\b/i.test(sinMarcas(r.hecho)) ? r.hecho : null, que = hecho || r.cambia || r.falta;
    /* Una cerrada que no está en lo leído se abre como un enlace «#N» (la lee y la enseña tachada). */
    var tit = esc(corta(t.t, 60));
    return '<li>' + (t.cerradaFuera ? '<a class="pm-t" href="' + TABLERO(t.n) + '" target="_blank" rel="noopener noreferrer" data-ref="' + t.n + '" data-ref-marcado="1">' + tit + '</a>' : '<button type="button" class="pm-t" data-tarea="' + t.n + '">' + tit + '</button>') + (t.hecha ? ' <span class="pm-hecha">hecha</span>' : '') +
      (que ? '<span class="pm-q">' + (hecho ? 'Hecho: ' : r.cambia && que === r.cambia ? 'Cambia: ' : 'Falta: ') + esc(corta(que, 85)) + '</span>' : '') + '</li>';
  }).join('');
  return 'Hoy se han puesto al día ' + n(l.length) + (l.length === 1 ? ' tarea' : ' tareas') + (l.length > 3 ? '. Lo que más te importa:' : ':') + '<ul class="parte-movidas">' + top + '</ul>';
}
function burbuja(html, clase){
  var chat = $('#chat');
  var b = document.createElement('div'); b.className = 'burbuja ' + (clase || ''); b.innerHTML = html;
  chat.appendChild(b);
  while (chat.children.length > 7) chat.firstChild.remove();
  return b;
}
function escribiendo(){ var e = document.createElement('div'); e.className = 'escribiendo'; e.setAttribute('aria-label', 'Momo está escribiendo'); e.innerHTML = '<i></i><i></i><i></i>'; $('#chat').appendChild(e); return e; }
/* ---------- los Momos de los productos y el botón del parte (Jota, 6-dic) ----------
   «el parte del día… se puede esconder y mostrar con un botón y que por defecto esté escondido; además sale el
   momo de momoia, quiero que también pongas los demás momos que representan a los productos y con sus
   animaciones especiales de producto y justo debajo un botón estético y grande que esconda y muestre el parte».
   Todos en Lottie (regla de la 768), con el gesto de su producto (el mismo dibujo que las webs: lottie.js).
   Abierto o cerrado se recuerda en este aparato (E.parteAbierto). Mientras se lee el tablero, se ve la lectura. */
/* ================= los detalles de juego (Jota, 6-dic: «sí, hazlo así») =================
   Premian avanzar, no hacer mucho: nada de puntos, niveles ni medallas. Tres cosas, en sitios que ya existían:
   - La fiesta: cuando un grupo de «Lo que más desbloquea» queda hecho, o una meta del foco llega a todas
     cerradas, sale arriba de su sección con el Momo del producto haciendo su gesto. Una vez por cosa y aparato:
     se da por vista cuando se ve de verdad (vigilarFiestas), no al pintarla; durante esa visita se queda, y la
     próxima ya no sale. Si deja de valer en la misma visita («Deshacer»), se olvida y saldrá cuando vuelva a valer.
   - El «Siguiente» de cada meta del foco: la primera tarea abierta de su lista.
   - La racha de los lunes: semanas seguidas con la hoja hecha (rachaLunes, en modelo.js), arriba de «La hoja»
     y en «La semana en números». */
var CLAVE_FIESTAS = 'panel-fiestas', FIESTA_VISITA = new Set(), FIESTA_SEC = null, FIESTA_ARRIBA = true, OBS_FIESTA = null;
function fiestasHechas(){ try { var l = JSON.parse(localStorage.getItem(CLAVE_FIESTAS) || '[]'); return Array.isArray(l) ? l : []; } catch (_){ return []; } } // callado: sin lo guardado, la fiesta sale otra vez (no se pierde nada)
function guardarFiestas(l){ try { localStorage.setItem(CLAVE_FIESTAS, JSON.stringify(l.slice(-300))); } catch (_) {} } // callado: si no se puede guardar, saldrá otra vez la próxima visita
/* Las que tocan: las que ya salieron en esta visita (al releer el tablero la sección se pinta de nuevo y la
   fiesta no se va de golpe) y, como mucho hasta tres, las que aún no se han visto en este aparato. Una nueva
   solo entra si Jota está arriba de la sección (FIESTA_ARRIBA): meterla encima de lo que lee lo empujaría.
   Solo con lo leído ahora: con lo guardado de la última vez (sin conexión) no se celebra nada. */
function fiestasPendientes(l, pref){
  if (DESDE_CACHE) return [];
  var ya = fiestasHechas(), claves = l.map(function(f){ return f.k; });
  /* Lo que se celebró en esta visita y ya no vale («Deshacer»): se olvida, para que salga cuando vuelva a valer. */
  var olvidar = Array.from(FIESTA_VISITA).filter(function(k){ return k.indexOf(pref) === 0 && claves.indexOf(k) < 0; });
  if (olvidar.length){ olvidar.forEach(function(k){ FIESTA_VISITA.delete(k); }); guardarFiestas(ya.filter(function(k){ return olvidar.indexOf(k) < 0; })); }
  var out = l.filter(function(f){ return FIESTA_VISITA.has(f.k); });
  l.forEach(function(f){ if (out.length < 3 && FIESTA_ARRIBA && !FIESTA_VISITA.has(f.k) && ya.indexOf(f.k) < 0){ FIESTA_VISITA.add(f.k); out.push(f); } });
  return out;
}
/* Se da por vista cuando se ve al menos media fiesta y no la tapa una ficha; entonces, si hay movimiento, entra
   con su animación (antes, fuera de la pantalla, la animación corría sin que nadie la viera). */
function vigilarFiestas(){
  var fs = $$('.fiesta[data-fk]:not(.vista)'); if (!fs.length) return;
  function ver(el){
    if (!$('#capa-tarea').hidden) return false;
    var l = fiestasHechas(); if (l.indexOf(el.dataset.fk) < 0) guardarFiestas(l.concat([el.dataset.fk]));
    el.classList.add('vista'); if (MOV()) el.classList.add('nueva');
    return true;
  }
  if (typeof IntersectionObserver !== 'function'){ fs.forEach(ver); return; }
  if (OBS_FIESTA) OBS_FIESTA.disconnect();
  OBS_FIESTA = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting && ver(x.target)) OBS_FIESTA.unobserve(x.target); }); }, { threshold:.5 });
  fs.forEach(function(f){ OBS_FIESTA.observe(f); });
}
function momoDeProducto(p){
  var x = MOMOS_PROD.filter(function(y){ return y.id === p; })[0];
  return x ? { c:colorP(x.id), gesto:x.propio } : { c:'var(--lima)', gesto:'bombilla' };
}
function prodDeNum(n){ var t = T(n); if (t) return t.producto; var i = ISSUES.get(+n) || CERRADAS.get(+n) || VISTAS.get(+n); return i ? tareaDeIssue(i).producto : null; }
/* Una fiesta: f = { k, titulo, linea, prod }. El Momo aparece haciendo el gesto de su producto (con Lottie);
   sin movimiento, quieto y contento. El confeti es solo de adorno y solo la primera vez que se pinta. */
function fiestaHTML(f){
  var mp = momoDeProducto(f.prod), visto = fiestasHechas().indexOf(f.k) >= 0;
  /* El Momo de MomoIA es lima: sobre el lima de la fiesta solo se le veía el borde (revisor, 6-dic). */
  return '<div class="fiesta' + (visto ? ' vista' : '') + (mp.gesto === 'bombilla' ? ' de-momoia' : '') + '" role="status" data-fk="' + esc(f.k) + '"><span class="conf" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
    momo(mp.c, 64, { estado:'contenta', lottie:mp.gesto, propio:mp.gesto, vida:true, clave:'fiesta-' + f.k }) +
    '<div><b>' + esc(f.titulo) + '</b><p>' + f.linea + '</p></div></div>';
}
function fiestasHTML(l, pref){ var p = fiestasPendientes(l, pref); return p.length ? '<div class="fiestas">' + p.map(fiestaHTML).join('') + '</div>' : ''; }
/* El «Siguiente» de una meta: la primera tarea abierta de su lista (la de «Las tareas de cada meta»; si no la
   hay, las que nombra la ficha). Si alguna de antes no se sabe cómo está, no se adivina: null y se dice. */
function siguienteMeta(x){
  /* Primero la lista de la meta, en su orden; después, las que solo nombra la ficha. */
  var l = (x.m.lista || []).concat(x.m.tareas.filter(function(nn){ return (x.m.lista || []).indexOf(nn) < 0; }));
  for (var k = 0; k < l.length; k++){
    var nn = l[k], t = T(nn);
    if (t && !t.hecha) return { t:t };
    /* Abierta, pero no está en lo leído (se abrió después de leer): solo se sabe su número. */
    if (!t && FOCO_EST.get(nn) === 'abierta') return { n:nn };
    if (!t && !HECHAS_DATOS.has(nn) && FOCO_EST.get(nn) !== 'cerrada') return { nose:true };
  }
  return null;
}
function siguienteHTML(x){
  if (x.total && !x.dudas && x.hechas === x.total) return '';
  var s = siguienteMeta(x);
  if (!s) return '';
  if (s.nose) return '<div class="m-sig">Siguiente: — <span>(no sé cómo están algunas de sus tareas)</span></div>';
  if (s.n) return '<div class="m-sig">Siguiente: <a class="enlace" href="' + TABLERO(s.n) + '" target="_blank" rel="noopener noreferrer">la tarea ' + s.n + '</a></div>';
  return '<div class="m-sig">Siguiente: <button class="enlace" type="button" data-tarea="' + s.t.n + '">' + esc(s.t.t) + '</button></div>';
}
function fiestasFoco(ms){
  return fiestasHTML(ms.filter(function(x){ return x.total > 0 && !x.dudas && x.hechas === x.total; }).map(function(x){
    /* «Cerradas», no «hechas»: una cerrada como «no se hace» también cuenta en el marcador (revisor, 6-dic). */
    return { k:'meta:' + D.foco.n + ':' + x.m.t.toLowerCase(), titulo:'¡Meta cumplida! «' + x.m.t + '»', linea:(x.total === 1 ? 'Cerrada su única tarea.' : 'Cerradas las ' + x.total + ' tareas de la meta.'), prod:productoMayor(x.ns, prodDeNum) };
  }), 'meta:');
}
function fiestasDesb(gs, idTarea){
  return fiestasHTML(gs.filter(function(g){ return g.hecho; }).map(function(g){
    var nums = g.libera.slice(); g.pasos.forEach(function(p){ p.tareas.forEach(function(n){ if (nums.indexOf(n) < 0) nums.push(n); }); });
    return { k:'desb:' + idTarea + ':' + g.id, titulo:'¡Hecho! «' + g.titulo + '»', linea:(g.cerradas === 1 ? 'Queda libre <b>1 tarea</b>.' : 'Quedan libres <b>' + g.cerradas + ' tareas</b>.'), prod:productoMayor(nums, prodDeNum) };
  }), 'desb:');
}

/* ---------- la racha de los lunes ---------- */
var RCH = { hojas:null, error:null, cuando:0, leyendo:null };
async function leerRacha(forzar){
  /* «leyendo» es la generación: una lectura de antes de desconectar no frena la de después (revisor, 6-dic). */
  if (!TAB || RCH.leyendo === GEN || (!forzar && (RCH.hojas || RCH.error) && Date.now() - RCH.cuando < (RCH.error ? 60000 : 600000))) return;
  var gen = RCH.leyendo = GEN, tab = TAB;
  try {
    var l = hojasDeBusqueda(await tab.hojas());
    /* Una hoja con más de 100 comentarios no vino entera: sus comentarios, aparte. */
    await Promise.all(l.filter(function(h){ return h.ids && h.hechos == null; }).map(function(h){
      return tab.comentarios(h.n).then(function(cs){ var e = estadoHoja(cs); h.hechos = h.ids.filter(function(id){ return e[id] && e[id].hecho; }).length; });
    }));
    if (gen !== GEN) return;
    RCH.hojas = l; RCH.error = null;
  }
  catch (e){ if (gen !== GEN) return; RCH.error = e.message || 'error'; }
  finally { if (RCH.leyendo === gen) RCH.leyendo = null; }
  RCH.cuando = Date.now();
  pintarCifras();
  /* Mientras «Leyendo lo que ya marcaste», no: repintar volvería a pedir los comentarios de la hoja. */
  if (ruta.sec === 'hoja' && ruta.tarea == null && (HJ.estado || HJ.error || !tareaHoja())) pintarHoja();
}
/* La hoja abierta, con lo marcado que ya se leyó aquí (es más fresco que el buscador, que tarda en ver lo
   recién guardado). */
function racha(){
  if (!RCH.hojas) return null;
  var l = RCH.hojas.map(function(h){
    if (HJ.n === h.n && HJ.estado && h.ids) return Object.assign({}, h, { hechos:h.ids.filter(function(id){ return HJ.estado[id] && HJ.estado[id].hecho; }).length });
    return h;
  });
  return rachaLunes(l, Date.now());
}
function fechaLunes(k){ var p = k.split('-'); return +p[2] + '/' + +p[1]; }
function rachaHTML(){
  var cab = '<section class="grupo racha-bloque" id="racha"><div class="grupo-cab"><h2>La racha de los lunes</h2><span class="nota">Semanas seguidas con la hoja hecha</span></div>';
  if (!RCH.hojas) return cab + '<p class="hoja-aviso">' + (RCH.error ? '—: no he podido leer las hojas de otras semanas (' + esc(RCH.error) + '). <button class="btn btn-chico" type="button" data-racha-releer>Probar otra vez</button>' : 'Leyendo las hojas de otras semanas…') + '</p></section>';
  var r = racha();
  if (!r.ok) return cab + '<p class="hoja-aviso">—: ' + esc(r.motivo) + '.</p></section>';
  var vis = r.semanas.slice(-8), ETQ_R = { hecha:'hecha', curso:'esta semana', comodin:'comodín', fallo:'sin hacer' };
  return cab + '<div class="racha-fila"><span class="racha-num mono">' + r.racha + '</span><span>' + (r.racha === 1 ? 'lunes seguido' : 'lunes seguidos') + ' · tu mejor racha: ' + r.mejor + '</span></div>' +
    '<ol class="racha-sem">' + vis.map(function(s){
      var tit = 'Semana del ' + fechaLunes(s.lunes) + ': ' + (s.hoja ? (s.estado === 'hecha' ? 'hoja hecha' : s.hechos + ' de ' + s.total + ' recados') : 'sin hoja') + (s.estado === 'comodin' ? ' (gastó el comodín del mes)' : '');
      return '<li class="' + s.estado + '" title="' + esc(tit) + '"><span class="rs-caja" aria-hidden="true">' + (s.estado === 'hecha' ? ico('check') : s.estado === 'comodin' ? '★' : '') + '</span><span class="rs-dia mono">' + fechaLunes(s.lunes) + '</span><span class="oculto">' + esc(tit) + ', ' + ETQ_R[s.estado] + '</span></li>';
    }).join('') + '</ol>' +
    '<p class="th-nota racha-nota">Cuenta si marcas todos los recados de la hoja de esa semana. Si una semana no se puede, no se pierde la racha: tienes un comodín al mes' + (r.comodinLibre ? ' (el de ' : ' (el de ') + MESES_L[r.mesComodin] + (r.comodinLibre ? ', sin gastar)' : ' ya se gastó)') + '. Se cuenta desde el ' + esc(fechaLunes(r.inicio)) + ', la semana de la primera hoja del tablero: antes no había.' +
    (r.noLeidas.length ? ' No cuento ' + (r.noLeidas.length === 1 ? 'la tarea ' + r.noLeidas[0] : 'las tareas ' + r.noLeidas.join(', ')) + ': se llama' + (r.noLeidas.length === 1 ? '' : 'n') + ' «La hoja» pero no trae' + (r.noLeidas.length === 1 ? '' : 'n') + ' una hoja que yo sepa leer.' : '') + '</p></section>';
}

/* ================= el pulido (Jota, 6-dic) =================
   Siete detalles pequeños. Todo se apaga con «Reducir movimiento» o el panel quieto (MOV()), salvo lo que
   no es movimiento: el número del icono y el color de la barra de arriba. */

/* 1 · La vibración al marcar o tachar algo. Safari del iPhone no tiene navigator.vibrate; desde iOS 18 vibra
   al cambiar un interruptor (<input type="checkbox" switch>), y pulsar su <label> lo cambia. Solo vale DENTRO
   del toque de la persona (lo dice la librería web-haptics): por eso se llama al principio de lo que hace el
   botón, antes de esperar a nada. Al llegar al final de una lista no funcionó (5-dic, #784): allí no hay toque.
   Sin interruptor (Mac, iOS viejo), no pasa nada. */
var VIBRA = null;
function vibrar(){
  if (!MOV()) return;
  try {
    if (!VIBRA){
      var lab = document.createElement('label'), inp = document.createElement('input');
      inp.type = 'checkbox'; inp.setAttribute('switch', ''); inp.id = 'panel-vibra'; inp.tabIndex = -1; inp.hidden = true;
      lab.htmlFor = 'panel-vibra'; lab.hidden = true; lab.setAttribute('aria-hidden', 'true'); lab.appendChild(inp);
      /* Que el clic no llegue a nadie más (cerraría el menú del foco, por ejemplo). */
      [lab, inp].forEach(function(x){ x.addEventListener('click', function(e){ e.stopPropagation(); }); });
      document.body.appendChild(lab); VIBRA = lab;
    }
    VIBRA.click();
  } catch (_){} // callado: sin interruptor no vibra, y no hay nada más que hacer
}

/* 3 · Al marcar hecha desde una lista: el tachón se dibuja (tachar) y luego la fila se encoge y se va. La
   lista se cierra sobre el hueco al releer (moverFilas). Una clase y no una animación suelta: si la lista
   se repinta antes (otra marcada justo antes), la fila nueva sale ya encogida, sin volver a verse. Cada
   tarea va por su lado: marcar varias seguidas no espera a nada. */
var ENCOGE = new Set();
function filasDe(nn, raiz){ return $$('[data-vt="t-' + nn + '"]', raiz).filter(function(f){ return !f.closest('#capa-tarea'); }); }
function encoger(nn){
  if (!MOV() || !$('#capa-tarea').hidden) return; /* desde la ficha, la fila de detrás no se toca */
  ENCOGE.add(nn);
  setTimeout(function(){ if (ENCOGE.has(nn)) filasDe(nn).forEach(function(f){ f.classList.add('encoge'); }); }, 430);
}
function desencoger(nn){ ENCOGE.delete(nn); filasDe(nn).forEach(function(f){ f.classList.remove('encoge', 'sin-trans'); }); }
function reencoger(raiz){ ENCOGE.forEach(function(nn){ filasDe(nn, raiz).forEach(function(f){ f.classList.add('encoge', 'sin-trans'); }); }); }

/* 4 · «La semana en números», como un panel de aeropuerto: cuando una cifra cambia, sus casillas pasan una
   a una hasta la nueva (las piezas del marcador del foco). Si no cambia, no se toca. */
function ponerCifra(el, v, clave){
  if (!el) return;
  /* Con una sección o una ficha encima no se ve: gira al volver a la portada (cifrasAlVolver). */
  if (el.dataset.v && document.documentElement.classList.contains('con-capa')) return;
  if (v == null){ if (el.dataset.v !== '—'){ el.textContent = '—'; el.title = 'No se sabe'; el.dataset.v = '—'; FLIP_PREV.delete(clave); } return; }
  var s = String(v); if (el.dataset.v === s) return;
  el.dataset.v = s; el.title = '';
  el.innerHTML = celdas(clave, s) + '<span class="oculto">' + esc(s) + '</span>';
  FLIP_PREV.set(clave, s);
  $$('.flip-c', el).forEach(function(c, k){ rodarCelda(c, s[k], 60 + k * 90); });
}

/* 5 · El color de la barra de arriba del iPhone (theme-color): el de la cabecera de lo que tienes delante (la
   ficha, la sección o el fondo de la portada), leído de la pantalla, así sale bien en claro y en oscuro y
   sigue al botón del tema (antes solo seguía al del sistema). */
function rgbDe(s){ var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(s || ''); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; }
function colorBarra(){
  var capa = !$('#capa-tarea').hidden ? $('#capa-tarea') : !$('#capa-seccion').hidden ? $('#capa-seccion') : null;
  var el = capa && $('.hoja-cab', capa), raiz = getComputedStyle(document.documentElement);
  var c = el ? getComputedStyle(el).backgroundColor : raiz.getPropertyValue('--fondo').trim();
  /* Si la cabecera de la ficha no llega arriba (la ficha corta del móvil), lo que hay bajo la barra es el
     velo sobre la portada: ese color. Las secciones, siempre el suyo (lo pidió Jota). */
  var velo = capa && capa.id === 'capa-tarea' && $('.velo', capa);
  if (el && velo && el.getBoundingClientRect().top > 16){
    var f = document.createElement('i'); f.style.color = raiz.getPropertyValue('--fondo').trim(); document.body.appendChild(f);
    var a = rgbDe(getComputedStyle(f).color), v = rgbDe(getComputedStyle(velo).backgroundColor); f.remove();
    if (a && v) c = 'rgb(' + [0, 1, 2].map(function(k){ return Math.round(v[k] * v[3] + a[k] * (1 - v[3])); }).join(', ') + ')';
  }
  if (!c) return;
  $$('meta[name="theme-color"]').forEach(function(m){ if (m.content !== c) m.content = c; });
}

/* 6 · El número en el icono de la app: cuántas cosas esperan tu OK. Solo si se sabe de verdad (lo leído ahora,
   no lo guardado de la última vez, y con lo de «Hazla ya» leído); si no, se quita: nunca un número viejo.
   En el iPhone solo sale con el permiso de avisos, que se pide solo con el botón «Recibir avisos aquí». */
var INSIGNIA_APP;
function insigniaApp(){
  if (typeof navigator.setAppBadge !== 'function') return;
  var n = TAB && PINTADO && !DESDE_CACHE && CLD.lista && !CLD.error ? okLista().length + OKL.mas : null;
  if (n === INSIGNIA_APP) return; INSIGNIA_APP = n;
  var p; try { p = n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (_){ p = null; } // callado: sin permiso no sale, y se dice en la campana
  if (p && p.catch) p.catch(function(){ INSIGNIA_APP = undefined; }); // callado: sin permiso de avisos iOS no lo pone; se prueba en la próxima lectura
}

/* 7 · Tirar hacia abajo en la portada para leer otra vez el tablero: Momo baja estirándose como un chicle y,
   al soltar pasado el punto, salta y se lee. Todo pasivo: no se quita el rebote del iPhone (guarda 15), Momo
   sale en el hueco que deja. Solo en la portada (en una sección, tirar de la cabecera la cierra) y solo si
   se empieza arriba del todo. Con el movimiento quitado, Momo baja sin estirarse. */
var TIRA = null, TIRA_LISTO = 64;
function tiraEl(){
  var t = $('#tirar');
  if (!t){
    t = document.createElement('div'); t.id = 'tirar'; t.className = 'tirar'; t.hidden = true; t.setAttribute('aria-hidden', 'true');
    t.innerHTML = '<span class="tirar-momo">' + momo('var(--lima)', 46, { lottie:'reposo', clave:'tirar' }) + '</span><span class="tirar-txt"></span>';
    document.body.appendChild(t);
  }
  return t;
}
function pintarTira(p){
  var t = tiraEl(), m = $('.tirar-momo', t), k = MOV() ? Math.min(.45, p / 260) : 0;
  t.style.transform = 'translateY(' + Math.round(p - 58) + 'px)';
  t.style.opacity = Math.min(1, p / 40);
  m.style.transform = k ? 'scale(' + (1 - k * .35).toFixed(3) + ',' + (1 + k).toFixed(3) + ')' : '';
  var listo = p >= TIRA_LISTO;
  if (t.classList.contains('listo') !== listo){ t.classList.toggle('listo', listo); $('.tirar-txt', t).textContent = listo ? 'Suelta y leo' : ''; }
}
function esconderTira(){
  var t = $('#tirar'); if (!t) return;
  var fin = function(){ t.hidden = true; t.classList.remove('listo', 'leyendo'); t.style.transform = ''; t.style.opacity = ''; $('.tirar-momo', t).style.transform = ''; };
  if (!MOV() || !t.animate){ fin(); return; }
  var a = t.animate([{ opacity:getComputedStyle(t).opacity }, { opacity:0, transform:'translateY(-58px)' }], { duration:200, easing:'ease-in' });
  a.onfinish = fin; a.oncancel = fin;
}
function soltarTira(){
  var x = TIRA; TIRA = null;
  if (!x || !x.activo) return;
  var t = tiraEl(), m = $('.tirar-momo', t);
  if (x.p < TIRA_LISTO || !TAB || CARGANDO !== false){ esconderTira(); return; }
  t.classList.add('leyendo'); $('.tirar-txt', t).textContent = 'Leyendo…';
  t.style.transform = 'translateY(' + (TIRA_LISTO - 58) + 'px)'; m.style.transform = '';
  if (MOV() && m.animate){
    /* El salto: sube y baja, dos tramos cortos sin rebote (guarda 13). */
    m.animate([{ transform:'translateY(0)' }, { transform:'translateY(-16px)' }], { duration:160, easing:'ease-out' }).onfinish = function(){
      m.animate([{ transform:'translateY(-16px)' }, { transform:'translateY(0)' }], { duration:160, easing:'ease-in' });
    };
    gesto($('.momo', m), 'salta');
  }
  vibrar();
  var desde = Date.now();
  cargar();
  /* CARGANDO vale el número de la lectura (0 la primera vez): «false» es que no lee. */
  (function mirar(){ if (CARGANDO !== false && Date.now() - desde < 30000) setTimeout(mirar, 150); else setTimeout(esconderTira, Math.max(0, 700 - (Date.now() - desde))); })();
}
/* Se suelta sin leer (otro dedo, el sistema se queda el toque): Momo se va, nunca se queda colgado. */
function cortarTira(){ var x = TIRA; TIRA = null; if (x && x.activo) esconderTira(); }
document.addEventListener('touchstart', function(e){
  cortarTira();
  if (e.touches.length !== 1 || !TAB || !PINTADO || CARGANDO !== false || window.scrollY > 0 || ruta.sec || ruta.tarea != null) return;
  if (document.documentElement.classList.contains('con-capa') || ($('#tirar') && !$('#tirar').hidden)) return;
  /* Solo sobre la portada misma: no con el buscador, el menú del foco o la pantalla de la llave encima. */
  if (!e.target.closest || !e.target.closest('#inicio') || e.target.closest('input,textarea,select,[contenteditable]')) return;
  if ($('#buscador') && !$('#buscador').hidden || $('.menu-foco') || $('#llave') && !$('#llave').hidden) return;
  TIRA = { y0:e.touches[0].clientY, x0:e.touches[0].clientX, p:0, activo:false };
}, { passive:true });
document.addEventListener('touchmove', function(e){
  if (!TIRA) return;
  if (e.touches.length !== 1){ cortarTira(); return; }
  var dy = e.touches[0].clientY - TIRA.y0, dx = e.touches[0].clientX - TIRA.x0;
  if (!TIRA.activo){
    if (dy < 12){ if (dy < -4 || Math.abs(dx) > 12) TIRA = null; return; }
    if (Math.abs(dx) > dy * .7 || window.scrollY > 0){ TIRA = null; return; }
    TIRA.activo = true; TIRA.y0 = e.touches[0].clientY; dy = 0;
    tiraEl().hidden = false; /* su Lottie ya se creó en un rato libre (prepararTira) */
    /* Quieto en su pose: ni su primer gesto ni el salto de la vez anterior, que quedó a medias al esconderse. */
    var cl = $('#tirar .momo')._lottie; if (cl && cl.listo) cl.parar();
  }
  /* Cuesta más cuanto más se tira, como el rebote del iPhone. */
  TIRA.p = Math.min(130, dy * .55 - Math.max(0, dy - 120) * .2);
  pintarTira(Math.max(0, TIRA.p));
}, { passive:true });
document.addEventListener('touchend', soltarTira, { passive:true });
document.addEventListener('touchcancel', cortarTira, { passive:true });
/* El Momo de tirar se crea (con su Lottie) en un rato libre tras pintar, no al empezar a tirar: crear uno
   cuesta 15-90 ms y caería justo al principio del gesto. Se monta sin verse un momento para que Lottie lo
   haga; si Lottie aún no está, se vuelve a probar. Al cambiar de tema Lottie los rehace todos: otra vez. */
var TIRA_PREP = 0;
function prepararTira(){
  if (!MOV() || !('ontouchstart' in window) || TIRA_PREP > 8) return;
  var hecho = false;
  var ir2 = function(){
    var t = tiraEl(), m = $('.momo', t);
    if (m._lottie || !t.hidden){ hecho = true; return; }
    t.classList.add('prep'); t.hidden = false;
    hecho = momoLottieYa(m);
    /* Dado por visto: al tirar sale quieto en su pose, sin dibujar su primer gesto mientras se mueve el dedo. */
    if (hecho && m._lottie){ m._lottie.visto = true; if (m._lottie.listo) m._lottie.parar(); } /* si ya se dibujó, lo para en su pose */
    t.hidden = true; t.classList.remove('prep');
    if (!hecho && ++TIRA_PREP <= 8) setTimeout(prepararTira, 3000);
  };
  if (window.requestIdleCallback) requestIdleCallback(ir2, { timeout:4000 }); else setTimeout(ir2, 1500);
}

var MOMOS_PROD = [{ id:'momocheck', corto:'Check', propio:'reloj' }, { id:'momotpv', corto:'TPV', propio:'monedas' },
  { id:'momofactu', corto:'Factu', propio:'sello' }, { id:'momodoc', corto:'Doc', propio:'archivo' }];
function pintarMomosProd(){
  $('#momos-prod').innerHTML = MOMOS_PROD.map(function(x){
    return '<div class="momo-prod" style="--c:' + colorP(x.id) + '">' + momo(colorP(x.id), 64, { toca:true, propio:x.propio, clave:'prod-' + x.id }) + '<span class="mono">' + esc(x.corto) + '</span></div>';
  }).join('');
}
function ponerParte(animar){
  var abierto = !!E.parteAbierto, p = $('#parte'), b = $('#btn-parte');
  p.classList.toggle('abierto', abierto);
  b.setAttribute('aria-expanded', abierto);
  $('.bp-txt', b).textContent = abierto ? 'Esconder el parte' : 'Ver el parte del día';
  /* Al abrir, las burbujas salen otra vez una tras otra (su animación de siempre, que vuelve a empezar al
     verse), con poco retraso entre ellas; con el movimiento quitado, nada. */
  if (abierto){
    /* Volver a verse relanzaría la entrada de cada burbuja (0,28 s con rebote): se apaga y el bloque entra entero. */
    $$('#chat .burbuja').forEach(function(x){ x.style.animation = 'none'; });
    if (animar && MOV()) $('#parte-cuerpo').animate([{ opacity:0, transform:'translateY(-6px)' }, { opacity:1, transform:'none' }], { duration:200, easing:'cubic-bezier(.2,.7,.3,1)' });
    /* «Lo nuevo» vive en el parte: se da por visto al verlo, no al abrir el panel (revisor, 6-dic). */
    if (PINTADO && !DESDE_CACHE && LEIDO_EMP) vistaLeida(LEIDO_EMP);
  }
}
$('#btn-parte').addEventListener('click', function(){
  E.parteAbierto = !E.parteAbierto; guardar(); ponerParte(true);
  /* Al abrirlo, el Momo de MomoIA enciende su bombilla (como en la web), si no duerme. */
  var n = $('#narrador'); if (E.parteAbierto && n && !n.classList.contains('dormido')) reaccion(n, 'bombilla');
});
var narrando = false;
async function narrar(){
  narrando = true;
  var l = lineasParte();
  $('#chat').innerHTML = '';
  for (var i = 0; i < l.length; i++){
    if (MOV() && i > 0){ var e = escribiendo(); await espera(300); e.remove(); }
    var bb = burbuja(l[i].html, l[i].clase); bb.dataset.parte = i; bb.dataset.fuente = l[i].html;
    if (i === 0) PARTE_PENDIENTE = false;
    if (l[i].gesto) gesto(narrador, l[i].gesto);
    if (MOV()) await espera(i === 0 ? 220 : 150);
  }
  narrando = false;
  if (PARTE_PENDIENTE){ PARTE_PENDIENTE = false; actualizarParte(); }
}
/* Al leer otra vez el tablero, el parte no se vuelve a escribir entero: solo cambia, con un fundido,
   la burbuja cuyo texto cambió. Si Jota ya está hablando con Momo (hay respuestas suyas), no se toca. */
var PARTE_PENDIENTE = false;
function actualizarParte(){
  if (narrando){ PARTE_PENDIENTE = true; return; }
  var chat = $('#chat'), l = lineasParte(), bs = $$('.burbuja', chat);
  if ($$('.burbuja.yo', chat).length || $('.lectura', chat)) return;
  if (bs.length !== l.length || bs.some(function(b){ return b.dataset.parte == null; })){
    /* Cambió cuántas cosas hay que contar: se cambia el parte de una vez, sin volver a escribirlo. */
    chat.innerHTML = '';
    l.forEach(function(x, i){ var bb = burbuja(x.html, x.clase); bb.dataset.parte = i; bb.dataset.fuente = x.html; bb.style.animation = 'none'; });
    if (MOV()) animar(chat, [{ opacity:.35 }, { opacity:1 }], { duration:260 });
    return;
  }
  bs.forEach(function(b, i){
    if (b.dataset.fuente === l[i].html) return;
    b.dataset.fuente = l[i].html;
    if (!MOV()){ b.innerHTML = l[i].html; return; }
    animar(b, [{ opacity:1 }, { opacity:0, transform:'translateY(-3px)' }], { duration:160, easing:'ease-in', fill:'forwards' }).then(function(){
      b.innerHTML = b.dataset.fuente; b.getAnimations().forEach(function(a){ a.cancel(); }); /* lo último: abrirNv pudo cambiarlo durante el fundido */
      animar(b, [{ opacity:0, transform:'translateY(3px)' }, { opacity:1, transform:'none' }], { duration:220, easing:'cubic-bezier(.2,1.2,.4,1)' });
    });
  });
}

/* ================= leyendo el tablero, sin «doble carga» (Jota, 2-dic) =================
   Al abrir, Momo lee el tablero con su animación y la pantalla aparece UNA vez, ya con lo nuevo.
   Lo guardado de la última vez solo se enseña si no hay conexión o si la lectura tarda demasiado,
   y entonces dice a qué hora se leyó. Las lecturas siguientes solo cambian lo que cambió. */
var LECTURA = null, RESERVA = null, FUENTE = new WeakMap();
function pintarEsqueleto(){
  if (!PINTADO){ pintarFallos({ esconder:true }); pintarPie(); }
  var pn = $('#pie-tabs .pie-num'); if (pn) pn.hidden = true; /* el número de antes no vale mientras se lee */
  $('#cifras').innerHTML = '<div class="esq esq-cifra"></div><div class="esq esq-cifra"></div><div class="esq esq-cifra"></div>';
  $('#pila').innerHTML = ORDEN_PILA.slice(0, 7).map(function(){ return '<div class="esq esq-tarjeta"></div>'; }).join('');
  if ($('#rejilla') && !$('#rj-g-hoy')) $('#rejilla').innerHTML = '<div class="rj-baldosas">' + ORDEN_PILA.slice(0, 9).map(function(id){ return '<div class="esq esq-baldosa' + (RJ.anchas[id] ? ' ancha' : '') + '"></div>'; }).join('') + '</div>';
}
function empezarLectura(total){
  if (LECTURA) return;
  $('#inicio').classList.add('leyendo');
  pintarEsqueleto();
  var chat = $('#chat'); chat.innerHTML = '';
  var el = document.createElement('div'); el.className = 'lectura';
  /* Pulido (6-dic): en vez de «Leyendo el tablero…», Momo mirando el reloj (el de arriba, en Lottie). */
  el.innerHTML = '<div class="lect-txt"><b>' + esc(saludo()) + ', Jota.</b><span class="oculto">Leyendo el tablero…</span><span class="lect-cuenta" aria-hidden="true"></span></div>' +
    '<div class="lect-barra" aria-hidden="true"><i class="' + (total ? '' : 'indef') + '"></i></div>';
  chat.appendChild(el);
  if (narrador){ narrador.classList.add('leyendo'); narrador.classList.remove('dormido'); fijarLottie(narrador, 'reloj'); }
  LECTURA = { el:el, total:total || 0 };
  /* Mientras dure, vuelve a mirar el reloj cada poco (cada gesto dura 2 s y la lectura suele durar 1-3 s). */
  var vueltas = 0;
  LECTURA.t = setInterval(function(){ if (LECTURA && narrador && MOV() && vueltas++ < 2) gestoLottie(narrador, 'reloj'); }, 2100);
}
function avanceLectura(n){
  if (!LECTURA) return;
  $('.lect-cuenta', LECTURA.el).textContent = n + (n === 1 ? ' tarea leída' : ' tareas leídas');
  var b = $('.lect-barra i', LECTURA.el);
  if (LECTURA.total) b.style.transform = 'scaleX(' + Math.max(.08, Math.min(.92, n / LECTURA.total)) + ')';
}
/* El número de la campana: mientras no se sabe, ninguno (nunca un 0 inventado). */
function pintarInsignia(){
  var b = $('#insignia-avisos'), n = VIS.estado ? nuevosCampana().length : 0;
  /* Solo lo nuevo de la campana. Sin nada nuevo (o sin saberlo), sin número. */
  b.textContent = n; b.hidden = !n;
  $('#btn-avisos').setAttribute('aria-label', n ? 'La campana: ' + n + (n === 1 ? ' nuevo' : ' nuevos') : 'La campana');
}
function acabarLectura(){
  if (!LECTURA) return;
  $('#parte').classList.toggle('con-error', false);
  clearInterval(LECTURA.t);
  if (narrador){ narrador.classList.remove('leyendo'); fijarLottie(narrador, 'reposo', true); }
  momoDeNoche();
  $('#inicio').classList.remove('leyendo');
  LECTURA = null;
}
/* Cambia solo los hijos de `cont` que son distintos (se compara con el HTML con que se pintó cada
   uno). Devuelve los que cambiaron, para animar o tachar solo esos. */
function ponerHijos(cont, html){
  var t = document.createElement('div'); t.innerHTML = html;
  var nuevos = Array.prototype.slice.call(t.children), viejos = Array.prototype.slice.call(cont.children), cambiados = [];
  var habia = viejos.length && !viejos[0].classList.contains('esq');
  nuevos.forEach(function(n, i){
    var src = n.outerHTML, v = viejos[i];
    if (v && FUENTE.get(v) === src) return;
    FUENTE.set(n, src);
    if (v) cont.replaceChild(n, v); else cont.appendChild(n);
    if (habia && v && MOV()) n.classList.add('cambia');
    cambiados.push(n);
  });
  for (var k = viejos.length - 1; k >= nuevos.length; k--) cont.removeChild(viejos[k]);
  return cambiados;
}
var RESPUESTAS = [
  { txt:'Enséñamelas', momo:function(){ return 'Ahí van, empezando por lo tuyo.'; }, hacer:function(){ ir('tetoca'); } },
  { txt:'¿Qué decido hoy?', momo:function(){ var k = decisionesPendientes().length; return k ? 'Tienes ' + n(k) + ' en el mazo. Una a una, sin prisa.' : 'El mazo está vacío. Nada que decidir hoy.'; }, hacer:function(){ ir('decisiones'); } },
  { txt:'¿Cómo va el foco?', momo:function(){ var c = cuentas(); return c.focoPct == null ? (D.foco ? 'No puedo calcularlo: ' + (c.focoDudas ? 'no sé cómo están ' + c.focoDudas + ' de sus tareas.' : 'el foco no tiene tareas.') : 'No hay tarea de foco abierta en el tablero.') : 'Va al ' + n(c.focoPct + ' %') + ': ' + c.focoH + ' de ' + c.focoT + ' tareas hechas. Te enseño el marcador.'; }, hacer:function(){ ir('foco'); } },
  { txt:'¿Qué viene?', momo:function(){ var p = porFecha(abiertas().filter(function(t){ return t.f && !t.f.sinDia && dias(t) >= 0; }))[0]; return p ? 'Lo próximo: ' + n(fmtCorta(p.f.d)) + ', «' + esc(p.t.slice(0, 70)) + (p.t.length > 70 ? '…' : '') + '».' : 'No hay nada con fecha por delante.'; }, hacer:function(){ irARio(); } }
];
function pintarRespuestas(){
  $('#respuestas').innerHTML = RESPUESTAS.map(function(r, i){ return '<button class="chip-resp" type="button" id="resp-' + i + '" data-resp="' + i + '">' + esc(r.txt) + '</button>'; }).join('');
}
async function responder(i){
  var r = RESPUESTAS[i];
  burbuja(esc(r.txt), 'yo');
  if (MOV()){ var e = escribiendo(); await espera(260); e.remove(); }
  burbuja(r.momo());
  gesto(narrador, 'contenta');
  await espera(MOV() ? 220 : 0);
  r.hacer();
}

/* ---------- inicio: cifras ----------
   «Lo primero de hoy» (las tres tarjetas de arriba) se quitó el 3-dic. Jota: «si quiero verlas solo tengo
   que entrar en HOY, así que me parece que engorran un poco». Y el 9-dic (#834), «te tocan a ti» y «decisiones en
   el mazo»: ya están en «Te toca». Quedan lo que va con retraso, lo hecho en 7 días y la racha. */
function pintarCifras(){
  var c = cuentas();
  var cf = [
    { v:c.tarde.length, que:LIBRE ? pasaron(c.tarde.length) : 'van con retraso', ir:'fechas' },
    { v:c.semana, que:'hechas en 7 días', ir:'avisos' }
  ];
  /* La racha de los lunes (6-dic): si no se sabe, «—» (odo) y el motivo al entrar en la hoja. */
  var rr = racha(); cf.push({ v:rr && rr.ok ? rr.racha : null, que:rr && rr.ok ? (rr.racha === 1 ? 'lunes seguido con la hoja hecha' : 'lunes seguidos con la hoja hecha') : 'lunes seguidos (aún no lo sé)', ir:'hoja', clase:'racha' });
  if ($$('#cifras .cifra').length !== cf.length){
    $('#cifras').innerHTML = cf.map(function(x, i){ return '<button class="cifra' + (x.clase ? ' ' + x.clase : '') + '" type="button" data-ir="' + x.ir + '" id="cifra-' + i + '"><span class="valor"></span><span class="que">' + esc(x.que) + '</span></button>'; }).join('');
  }
  cf.forEach(function(x, i){ var q = $('#cifra-' + i + ' .que'); if (q && q.textContent !== x.que) q.textContent = x.que; });
  cf.forEach(function(x, i){ ponerCifra($('#cifra-' + i + ' .valor'), x.v, 'cf' + i); });
}

/* ---------- inicio: la pila tipo cartera ---------- */
function datosTarjeta(id){
  var c = cuentas(), info = infoSec(id), ab = c.ab;
  var r = { id:id, nombre:info.nombre, c:info.c, s:info.s, num:null, unidad:'', mas:'', pi:'', pd:'', icono:'' };
  if (info.p){
    var p = info.p, mias = ab.filter(function(t){ return t.producto === p.id; });
    var urg = mias.filter(function(t){ return t.urgencia === 'urgente'; }).length;
    var tuyas = mias.filter(esMia).length;
    r.icono = momo(colorP(p.id), 34, { estado:urg ? 'falta' : '' });
    r.falta = urg > 0; r.urg = urg; r.tuyas = mias.filter(function(t){ return esMia(t) && !esContestada(t); }).length;
    r.num = mias.length;
    var h7 = D.hechas.filter(function(h){ return h.producto === p.id; }).length;
    var visB = mias.filter(function(t){ return !entreSesiones(t); }), prim = delanteVuelve(ordenDesbloqueo(visB, desbloqueos(ab).mapa, prisaFecha))[0];
    r.mas = prim ? 'Lo primero: ' + esc(prim.t) : mias.length ? 'Solo lo de las sesiones' : 'Sin tareas con su etiqueta en el tablero'; /* #851: la que más desbloquea, no las cifras */
    r.pi = p.web || 'sin web';
    r.pd = h7 + (h7 === 1 ? ' hecha' : ' hechas') + ' en 7 días';
    return r;
  }
  r.icono = ico(info.ico);
  if (id === 'foco'){
    if (!D.foco){ r.num = null; r.mas = 'No hay tarea de foco abierta en el tablero.'; r.pi = '—'; r.pd = ''; }
    else { r.num = c.focoPct; r.unidad = c.focoPct == null ? '' : '%'; var msT = metas(); r.mas = msT.length ? msT.map(function(x){ return esc(x.m.t) + ' <b class="mono">' + (x.dudas ? '— (no sé cómo están ' + x.dudas + ')' : !x.total ? 'sin tareas' : x.hechas + '/' + x.total) + '</b>'; }).join(' · ') : 'La tarea del foco no tiene metas que yo sepa leer.'; r.pi = D.foco.metas.length + (D.foco.metas.length === 1 ? ' meta' : ' metas'); r.pd = 'Quedan ' + diasQuedanMes() + ' días de trabajo'; }
  }
  if (id === 'todo'){ var lt = listaToca(); r.num = lt.completa ? lt.items.length : null; r.mas = lt.items[0] ? 'Arriba: ' + esc(tituloItem(lt.items[0])) : lt.completa ? 'Nada te toca ahora mismo.' : 'Aún leo una parte'; r.pi = 'Una sola lista'; r.pd = 'Y en papel, en «Hoja»'; }
  if (id === 'decisiones'){ var dp = decisionesPendientes(); r.num = dp.length; r.mas = dp[0] ? 'Arriba del mazo: ' + esc(dp[0].t) : 'Mazo vacío.'; r.pi = 'Una a una'; r.pd = 'Teclas 1 · 2'; }
  /* La cifra grande, lo que vence esta semana (Jota, 9-dic, segunda tanda): el total con fecha no dice nada. */
  if (id === 'fechas'){ var fut = porFecha(ab.filter(function(t){ return t.f && !t.f.sinDia && dias(t) >= 0; })); r.num = fut.filter(function(t){ return diasCal(t) < 7; }).length; r.unidad = 'esta semana'; r.unidadMas = 'Vencen esta semana.'; r.mas = fut[0] ? 'Lo próximo, ' + fmtCorta(fut[0].f.d) + ': ' + esc(fut[0].t) : 'Nada con fecha por delante'; r.pi = 'Calendario'; r.pd = ab.filter(function(t){ return t.f; }).length + ' con fecha en total'; r.tarde = c.tarde.filter(function(t){ return !entreSesiones(t); }).length; }
  if (id === 'ideas'){ var ni = 0, nc = 0; D.productos.forEach(function(p){ ni += ideasDe(p.id).length + cajonDe(p.id).length; if (D.cajones[p.id]) nc += D.cajones[p.id].length; }); r.num = ni; r.mas = 'El cajón de cada producto. Lo que no empuja el foco espera aquí.'; r.pi = nc + (nc === 1 ? ' cajón' : ' cajones'); r.pd = 'Pasar al foco'; }
  if (id === 'informes'){
    var ci = cuentasInformes(), pr = ci && ci.est.filter(function(x){ return x.siguiente; }).sort(function(a, b){ return a.siguiente - b.siguiente; })[0];
    r.num = ci ? ci.pend : null; r.rojos = ci ? ci.rojos : null; r.falta = !!(ci && ci.rojos > 0);
    r.mas = ci ? (ci.rojos ? ci.rojos + (ci.rojos === 1 ? ' tarea programada no ha corrido bien' : ' tareas programadas no han corrido bien') : 'Todas al día') + (pr ? ' · lo próximo: ' + esc(pr.nombre) + ', ' + esc(cuandoInf(pr.siguiente)) : '')
      : (INF.error ? 'No he podido leer el diario: ' + esc(INF.error) : 'Leyendo el diario de las tareas programadas…');
    var sl = SEOP.informes, su = sl && sl.length ? sl[sl.length - 1] : null, sw = su && su.periodos['7'] ? su.periodos['7'].webs.filter(function(w){ return w.total; }) : null;
    var swTodas = su && su.periodos['7'] ? su.periodos['7'].webs : [];
    if (sw && sw.length && swTodas.every(function(w){ return w.sinDatos || (w.total && w.total.impr != null); })) r.mas += ' · Google, ' + (Math.round((deIso(su.fecha) - HOY) / DIA) < -8 ? 'informe viejo, del ' : 'informe del ') + esc(fmtCorta(deIso(su.fecha))) + ': ' + sw.reduce(function(a, w){ return a + w.total.impr; }, 0) + ' veces que salimos';
    r.pi = 'Por contestar'; r.pd = ci ? (ci.nuevos ? ci.nuevos + (ci.nuevos === 1 ? ' nuevo' : ' nuevos') : 'Nada nuevo') : '';
  }
  if (id === 'dinero'){
    var ig = SAL.estado ? ingresosDe(SAL.estado.lineas) : null;
    r.num = ig ? ig.total : null; r.unidad = ig ? '€' : '';
    r.mas = ig ? ig.clientes.length + ' clientes pagan · lo que cuesta, sin apuntar (#165)' : (SAL.error ? 'No sé lo que entra' : 'Leyendo…');
    r.pi = 'Entra al mes'; r.pd = 'Cuesta: —';
  }
  if (id === 'salud'){
    var se2 = SAL.estado, lc2 = se2 ? lineasSalud(se2) : null, rj = se2 ? lc2.filter(rojoDeVerdad).length + se2.fallos.length : null;
    r.num = rj; r.falta = rj > 0;
    var viejaS = se2 && minutosDesde(se2.leido) > 180;
    r.mas = se2 ? (viejaS ? '⚠️ Es de ' + esc(haceTxt(se2.leido)) + ' · ' : '') + PRODUCTOS.filter(function(p){ return p.id !== 'personal'; }).map(function(p){ var s = semaforo(lineasDe(se2, p.id, lc2)); return (s === 'rojo' ? '🔴' : s === 'ambar' ? '🟡' : s === 'ello' ? '⚪' : s === 'ok' ? '🟢' : '—') + ' ' + esc(p.nombre); }).join(' · ') : (SAL.error ? 'No sé cómo están: ' + esc(SAL.error) : 'Leyendo lo que dejó el Mac…');
    r.pi = 'En rojo'; r.pd = se2 ? 'Mac: ' + haceTxt(se2.leido) : '';
  }
  if (id === 'vuelven'){
    /* Sin rojo ni franja (Jota, 10-dic): solo cuántos hay. No le toca a él: los paran las sesiones de cada producto. */
    var vv = fallosQueVuelven(Array.from(ISSUES.values()));
    r.num = vv.length; r.mas = vv[0] ? 'El primero: ' + esc(vv[0].t) : 'Ninguno abierto ahora mismo.'; r.pi = 'Los paran las sesiones'; r.pd = 'Solo para verlo';
  }
  if (id === 'avance'){
    var fa = AVN.filas, an = fa ? fa[fa.length - 2] : null;
    r.num = fa ? fa[fa.length - 1].abiertas : null; r.unidad = '';
    r.mas = an && an.entran != null && an.cerradas != null ? 'La semana pasada: ' + an.entran + ' entraron, ' + an.cerradas + ' salieron' : (AVN.error ? 'No he podido contar las semanas' : 'Lo que entra y sale cada semana');
    r.pi = 'Abiertas ahora'; r.pd = an && an.entran != null && an.cerradas != null ? (an.entran > an.cerradas ? 'crece' : an.entran < an.cerradas ? 'baja' : 'igual') : '';
  }
  if (id === 'hoja'){
    /* Una sola hoja (9-dic, #834): lo que te toca, para imprimir, y los recados del lunes. El número son los recados
       que quedan: lo de la lista ya lo cuenta «Te toca». */
    var hi = tareaHoja(), hh = hi ? leerHoja(hi.body) : null, tot = 0; if (hh) hh.bloques.forEach(function(b){ tot += b.items.length; });
    var hechosH = hh && HJ.n === hi.number && HJ.estado ? hh.bloques.reduce(function(a, b){ return a + b.items.filter(function(x){ return HJ.estado[x.id] && HJ.estado[x.id].hecho; }).length; }, 0) : null;
    var ltH = listaToca(); r.num = hh ? (hechosH == null ? null : tot - hechosH) : (ltH.completa ? ltH.items.length : null); r.unidad = '';
    r.mas = 'Lo que te toca, para imprimir' + (hh ? ' · ' + esc(hh.titulo) + (hechosH == null ? '' : ': ' + hechosH + ' de ' + tot + ' recados hechos') : hi ? ' · hay una hoja de recados que no sé leer' : '');
    if (hi && !hh) r.num = null;
    r.pi = 'Para imprimir'; r.pd = hh ? 'recados que quedan' : 'cosas en la hoja'; /* sin recados, lo que sale en el papel */
  }
  if (id === 'claude'){
    var pv = pedidosVista(), pAct = pv.filter(activoPedido), pVis = vistoClaude(), pvc = vistasClaude(), pNu = pv.filter(function(x){ return respuestaNueva(x, pVis, pvc); });
    r.num = pAct.length + pNu.length; r.unidad = '';
    r.mas = (pAct.length ? pAct.length + ' en cola o en marcha' : 'Nada en cola') + (pNu.length ? ' · ' + pNu.length + (pNu.length === 1 ? ' respuesta nueva' : ' respuestas nuevas') : '') + ' · ' + AGENTES.length + ' agentes para lanzar';
    r.pi = 'Lo que le pides y sus agentes'; r.pd = pNu.length ? 'sin leer' : '';
  }
  if (id === 'ok'){ var ol = okLista(), t0 = ol[0] && T(ol[0].n); r.num = ol.length; r.mas = ol.length ? 'Arriba: ' + esc(t0 ? t0.t : '#' + ol[0].n) : 'Nada espera tu OK ahora mismo.'; r.pi = 'Solo para verlo'; r.pd = 'El OK, en la sesión principal'; }
  if (id === 'avisos'){ var nv2 = VIS.estado ? nuevosCampana().length : null; r.num = nv2; r.mas = (nv2 == null ? (VIS.error ? 'No sé qué viste ya' : 'Mirando qué viste ya') : nv2 ? nv2 + ' nuevos en la campana' : 'Nada nuevo en la campana') + ' · ' + c.tarde.length + ' ' + (LIBRE ? pasaron(c.tarde.length) : 'con retraso'); r.pi = 'La campana'; r.pd = 'Y el resumen del día'; }
  return r;
}
function pintarPila(){
  insigniaApp(); pintarFallos(); pintarPie();
  var pila = $('#pila');
  if (!$('#pila-g-hoy', pila)) pila.innerHTML = GRUPOS_PILA.map(function(g){ return '<div class="pila-grupo"><p class="pila-tit">' + esc(g.nombre) + '</p><div class="pila-mazo" id="pila-g-' + g.id + '"></div></div>'; }).join('');
  GRUPOS_PILA.forEach(function(g){
    var cambiados = ponerHijos($('#pila-g-' + g.id), g.ids.map(function(id){
      var r = datosTarjeta(id);
      return '<button class="tarjeta" type="button" data-ir="' + id + '" data-vt="sec-' + id + '" style="--c:' + r.c + ';--s:' + r.s + '" aria-label="' + esc(r.nombre) + (r.num != null ? ': ' + r.num + (r.unidad && r.unidad.length > 2 ? ' ' : '') + esc(r.unidad) : '') + '">' +
        '<span class="t-cab"><span class="t-icono">' + r.icono + '</span><span class="t-nombre">' + esc(r.nombre) + '</span><span class="t-num"><span data-odo="pila-' + id + '" data-v="' + (r.num == null ? '' : r.num) + '"></span>' + (r.unidad ? '<small>' + esc(r.unidad) + '</small>' : '') + '</span></span>' +
        '<span class="t-mas">' + r.mas + '</span><span class="t-pie"><span>' + esc(r.pi) + '</span><span>' + esc(r.pd) + '</span></span></button>';
    }).join(''));
    cambiados.forEach(function(el){ $$('.momo.falta', el).forEach(function(m){ m.dataset.falta = '1'; }); odos(el); });
  });
  pintarRejilla();
}
var TT_SIN_CASCADA = false;
/* Cambiar de pestaña no es ir a otro sitio: sin animación de hoja (ni la propia ni la de Motion) y sin otro
   paso en el historial (atrás vuelve a la portada). */
function cambiarTT(k){
  if (k === ruta.sec || TE_TOCA.indexOf(k) < 0) return;
  saltarVT = true; VT_UA = true; TT_SIN_CASCADA = true;
  try { history.replaceState(history.state, '', '#' + k); } catch (_){} // callado: sin historial, la pestaña cambia igual
  aplicarRuta({ sec:k, tarea:null });
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-tt],[data-pie]'); if (!b) return;
  e.preventDefault();
  if (b.dataset.tt) cambiarTT(b.dataset.tt); else irPie(b.dataset.pie);
});
/* Al desplazar la portada, la pestaña que se ve (después de parar un momento: nada se mide mientras el dedo mueve). */
var PIE_T = 0;
window.addEventListener('scroll', function(){ if (ruta.sec || !enMovil()) return; clearTimeout(PIE_T); PIE_T = setTimeout(marcarPie, 140); }, { passive:true });

/* ================= Momo, más vivo (Jota, 2-dic: «añade algún Momo más y anímalo de varias formas»; #743) =================
   - Te sigue con los ojos: hacia el ratón en el Mac y hacia donde tocas en el móvil.
   - Si lo tocas, reacciona, cada vez de una forma: salta, da una vuelta, guiña, se ríe o se sorprende.
   - De 22 a 7, el Momo del parte duerme (ojos cerrados y unas «z»); al tocarlo, se despierta un momento.
   - Al final de cada sección asoma uno pequeño, del color de la sección, y saluda con la mano.
   Todo con transform y solo si no está «Reducir movimiento» (MOV). */
var MIRADA = { x:0, y:0, pend:false, t:0 };
function mirarA(x, y){
  MIRADA.x = x; MIRADA.y = y;
  if (MIRADA.pend || !MOV()) return;
  MIRADA.pend = true;
  requestAnimationFrame(function(){
    MIRADA.pend = false;
    /* Solo los de la capa que se ve (la tarea, la sección o la portada), y primero se mide todo y
       después se escribe: así no se recalcula la página por cada Momo. */
    var capa = $('#tarea-hoja') || $('#hoja') || $('#inicio'), ms = capa ? $$('.momo.vivo', capa).filter(function(m){ return !m.classList.contains('dormido'); }) : [];
    var medidas = ms.map(function(m){ return m.getBoundingClientRect(); });
    ms.forEach(function(m, i){
      var r = medidas[i]; if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      var dx = MIRADA.x - (r.left + r.width / 2), dy = MIRADA.y - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      if (m.classList.contains('momo-con-lottie')){
        /* La cara del dibujo de Lottie (300 unidades en el 132 % del Momo): lo mismo que los 5 y 4 px de abajo. */
        var u = 300 / (r.width * 1.32275);
        m.style.setProperty('--lx', (dx / d * 5 * k * u).toFixed(2) + 'px'); m.style.setProperty('--ly', (dy / d * 4 * k * u).toFixed(2) + 'px');
        return;
      }
      var o = m.querySelector('.m-ojos2'); if (!o) return;
      o.style.setProperty('--ox', (dx / d * 5 * k).toFixed(2) + 'px'); o.style.setProperty('--oy', (dy / d * 4 * k).toFixed(2) + 'px');
    });
  });
}
function ojosAlFrente(){ $$('.momo .m-ojos2[style]').forEach(function(o){ o.style.removeProperty('--ox'); o.style.removeProperty('--oy'); }); $$('.momo.momo-con-lottie[style*="--lx"]').forEach(function(m){ m.style.removeProperty('--lx'); m.style.removeProperty('--ly'); }); }
document.addEventListener('pointermove', function(e){ if (e.pointerType === 'mouse') mirarA(e.clientX, e.clientY); }, { passive:true });
/* Con el ratón, al pulsar; con el dedo, solo si fue un toque: medir los Momos justo cuando empieza a
   desplazarse la página daba un tironcito al principio de cada pasada (3-dic). */
var TOQUE_OJOS = null;
function mirarYVolver(x, y){ mirarA(x, y); clearTimeout(MIRADA.t); MIRADA.t = setTimeout(ojosAlFrente, 1600); }
document.addEventListener('pointerdown', function(e){ if (e.pointerType === 'mouse') mirarYVolver(e.clientX, e.clientY); else TOQUE_OJOS = { x:e.clientX, y:e.clientY, t:Date.now() }; }, { passive:true });
document.addEventListener('pointerup', function(e){ var t = TOQUE_OJOS; TOQUE_OJOS = null; if (t && e.pointerType !== 'mouse' && Date.now() - t.t < 500 && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 10) mirarYVolver(e.clientX, e.clientY); }, { passive:true });
document.addEventListener('pointercancel', function(){ TOQUE_OJOS = null; }, { passive:true });
document.addEventListener('mouseleave', ojosAlFrente);
var REACCIONES = ['salta', 'gira', 'guina', 'risa', 'sorpresa'];
function reaccion(m, g){
  if (!m || !MOV()) return;
  if (!g){ m._r = ((m._r == null ? -1 : m._r) + 1 + Math.floor(Math.random() * 2)) % REACCIONES.length; g = REACCIONES[m._r]; }
  REACCIONES.concat(['saluda']).forEach(function(c){ m.classList.remove(c); });
  gestoLottie(m, g);
  /* Solo las reacciones que tienen su CSS ponen clase: los gestos de producto son solo de Lottie, y «sello» es
     además el sello de la hoja del lunes (se le pegaba su estilo al Momo de MomoFactu; revisor, 6-dic). */
  if (REACCIONES.indexOf(g) < 0 && g !== 'saluda') return;
  void m.getBoundingClientRect();
  m.classList.add(g);
  clearTimeout(m._tr); m._tr = setTimeout(function(){ m.classList.remove(g); }, g === 'saluda' ? 1400 : 900);
}
document.addEventListener('click', function(e){
  var m = e.target.closest && e.target.closest('.momo.toca'); if (!m) return;
  /* Un Momo de producto, al tocarlo, hace lo suyo: mira el reloj, cuenta monedas, sella, archiva o enciende la bombilla. */
  if (m.closest('#momos-prod') && m.classList.contains('momo-con-lottie') && !m.classList.contains('dormido')){ reaccion(m, m.dataset.lottiePropio); return; }
  if (m.classList.contains('dormido')){ m.classList.remove('dormido'); fijarLottie(m, 'reposo'); reaccion(m, 'sorpresa'); clearTimeout(m._td); m._td = setTimeout(momoDeNoche, 4000); return; }
  reaccion(m);
});
/* Parpadear y mirar de reojo, a ratos y solo los Momos que se ven (3-dic, suavidad): cada uno a su
   ritmo, entre 3 y 7 segundos. Primero se mide y después se escribe, para no recalcular la página. */
function vidaMomos(){
  if (!MOV() || document.visibilityState !== 'visible') return;
  var capa = $('#tarea-hoja') || $('#hoja') || $('#inicio'); if (!capa) return;
  var ahora = Date.now(), toca = $$('.momo.vivo', capa).filter(function(m){
    if (m.classList.contains('dormido') || m.classList.contains('leyendo') || m.classList.contains('momo-con-lottie')) return false;
    if (!m._pp){ m._pp = ahora + 600 + Math.random() * 4000; return false; }
    if (ahora < m._pp) return false;
    m._pp = ahora + 3000 + Math.random() * 4000; return true;
  });
  var ven = toca.filter(function(m){ var r = m.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
  ven.forEach(function(m){
    var g = Math.random() < .12 ? 'ojeada' : 'parpadeo';
    m.classList.add(g); setTimeout(function(){ m.classList.remove(g); }, g === 'ojeada' ? 2100 : 320);
  });
}
setInterval(vidaMomos, 700);
/* El Momo del parte duerme de 22 a 7 (lo mira cada minuto). */
function momoDeNoche(){
  var h = new Date().getHours(), noche = h >= 22 || h < 7;
  /* Los de los productos duermen con él (6-dic). */
  [$('#narrador')].concat($$('#momos-prod .momo')).forEach(function(m, i){
    if (!m) return;
    var duerme = noche && MOV() && !m.classList.contains('leyendo');
    /* Solo el de MomoIA hace el gesto de dormirse o despertar: los otros cuatro pasan a la pose quietos. */
    m.classList.toggle('dormido', duerme); fijarLottie(m, duerme ? 'duerme' : 'reposo', i > 0);
  });
}
setInterval(momoDeNoche, 60000);
/* El del final de cada sección: asoma cuando se llega abajo, con una frase que cambia. */
var FRASES_FIN = ['Eso es todo por aquí.', 'Hasta aquí. ¡Buen trabajo!', 'Nada más por ahora.', 'Fin. Me quedo vigilando.', 'Ya lo has visto todo.'];
function momoFin(info){
  var c = /papel|hueco|fondo|tinta/.test(String(info.c)) ? 'var(--lima)' : info.c;
  return '<div class="momo-fin" id="momo-fin">' + momo(c, 46, { toca:true }) + '<span>' + esc(FRASES_FIN[Math.floor(Math.random() * FRASES_FIN.length)]) + '</span></div>';
}
var OBS_FIN = null;
function vigilarMomoFin(){
  var f = $('#momo-fin'); if (!f) return;
  if (!MOV() || typeof IntersectionObserver !== 'function'){ f.classList.add('asoma'); return; }
  if (OBS_FIN) OBS_FIN.disconnect();
  OBS_FIN = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting && !x.target.classList.contains('asoma')){ x.target.classList.add('asoma'); setTimeout(function(){ reaccion(x.target.querySelector('.momo'), 'saluda'); }, 380); } }); }, { threshold:.6 });
  OBS_FIN.observe(f);
}

/* ================= la rejilla del móvil (3-dic) =================
   Jota eligió «La A, rejilla» en lugar de los tres mazos (#741): las secciones a la vista, en sus tres
   grupos, como los iconos del iPhone. Cada baldosa con su número y, si algo te espera ahí, una
   franja abajo que dice cuántos y qué (avisoBaldosa). Hoy y el foco van anchas, con su línea. Al entrar por primera vez caen en cascada con
   un rebote y un brillo (solo la primera vez, no en cada lectura); al pulsar se hunden y, si mantienes
   el dedo, se inclinan hacia él. Un toque abre la sección con la transición de siempre. */
var MQ_MOVIL = window.matchMedia ? matchMedia('(max-width:760px)') : null;
function enMovil(){ return !!(MQ_MOVIL && MQ_MOVIL.matches); }
var RJ = { anchas:{ todo:1, foco:1, fechas:1 }, corto:{ foco:'Foco', dinero:'Dinero', ok:'Tu OK', vuelven:'Recurrentes' }, entro:false, avisos:{}, mirando:{}, veo:{} };
/* Dónde algo espera a Jota: productos con urgentes y Salud en rojo (r.falta), recados de la hoja,
   decisiones y avisos nuevos. Nunca por suponer: si no se sabe el número, no hay aviso. */
function esperaAlgo(id, r){ return !!r.falta || ((id === 'hoja' || id === 'decisiones' || id === 'avisos' || id === 'informes' || id === 'ok') && r.num != null && r.num > 0); }
/* El aviso de la baldosa dice cuántos y qué son, con palabras (Jota, 4-dic: «que se vean más claro»):
   en rojo lo que corre prisa (urgentes, algo en rojo) y en amarillo lo que te toca. Antes era una
   esquina amarilla con un punto, que no decía qué era y en las baldosas amarillas ni se veía. */
function avisoBaldosa(id, r){
  /* Y en el móvil (6-dic), para que solo destaque lo que tiene algo: lo que te toca y lo tuyo de cada producto, y lo
     que va tarde en Fechas. */
  if (id === 'todo') return r.num > 0 ? { k:r.num, txt:r.num + ' te tocan', prisa:false } : null;
  /* Un día libre (Jota, 6-dic) nada va «tarde» ni en rojo: lo urgente, en amarillo. Lo roto (salud, informes) sí. */
  if (id === 'fechas') return r.tarde > 0 && !LIBRE ? { k:r.tarde, txt:r.tarde + ' tarde', prisa:true } : null;
  if (!esperaAlgo(id, r)){
    if (id.indexOf('producto-') === 0 && r.tuyas > 0) return { k:r.tuyas, txt:r.tuyas + ' por hacer', prisa:false };
    return null;
  }
  /* Informes: en rojo, las tareas programadas que no corrieron bien; si no, en amarillo, lo que hay que contestar. */
  if (id === 'informes') return r.rojos > 0 ? { k:r.rojos, txt:r.rojos + ' en rojo', prisa:true } : r.num > 0 ? { k:r.num, txt:r.num + ' por contestar', prisa:false } : null;
  var k = id === 'salud' || id === 'hoja' || id === 'decisiones' || id === 'avisos' || id === 'ok' ? r.num : r.urg;
  if (k == null || !(k > 0)) return null;
  var uno = k === 1, t =
    id === 'salud' ? 'en rojo' :
    id === 'hoja' ? 'por hacer' :
    id === 'decisiones' ? 'por decidir' :
    id === 'avisos' ? (uno ? 'nuevo' : 'nuevos') :
    id === 'ok' ? (uno ? 'espera OK' : 'esperan OK') :
    (uno ? 'urgente' : 'urgentes');
  return { k:k, txt:k + ' ' + t, prisa:id !== 'hoja' && id !== 'decisiones' && id !== 'avisos' && id !== 'ok' && !(LIBRE && id !== 'salud') };
}
function htmlBaldosa(id){
  var r = datosTarjeta(id), ancha = !!RJ.anchas[id], aviso = avisoBaldosa(id, r);
  /* Sin nada pendiente, en gris y sin número (6-dic): así destaca lo que tiene algo. El foco no: es el marcador del mes. */
  /* Lo que no se sabe (sin número) no es «nada pendiente»: sale con su «—», como siempre. */
  /* Fechas solo se queda en gris sin nada esta semana ni con retraso: su aviso se apaga sin retrasos y en los días
     libres, y su cifra (lo de esta semana) tiene que verse igual (revisor de la segunda tanda, R1-H2). */
  var quieta = !aviso && id !== 'foco' && !(id === 'vuelven' && r.num > 0) && r.num != null && !(id === 'fechas' && (r.num > 0 || r.tarde > 0));
  /* Una unidad de palabras («esta semana») va en letra pequeña, sin contar para el tamaño de la cifra. Fechas es
     ancha en el móvil: en una baldosa pequeña tapaba el nombre (R1-H1). */
  var uLarga = !!(r.unidad && r.unidad.length > 2);
  /* En la ancha, una unidad de palabras va a la línea de debajo, que tiene sitio: al lado de la cifra se cortaba a 320
     px («esta sema», R2-H1, 🔁 de R1-H1). La cifra va sola. */
  var uAbajo = ancha && !quieta && uLarga && r.unidadMas && r.num != null; /* en gris no hay cifra: sin ella no se dice (R5-H3) */
  var largo = String(r.num == null ? '—' : r.num).length + (r.unidad && !uLarga ? r.unidad.length : 0) > (ancha ? 6 : 4);
  var num = '<span class="b-num' + (largo ? ' largo' : '') + '"><span data-odo="rj-' + id + '" data-v="' + (r.num == null ? '' : r.num) + '"></span>' + (r.unidad && r.num != null && !uAbajo ? '<small' + (uLarga ? ' class="u-larga"' : '') + '>' + esc(r.unidad) + '</small>' : '') + '</span>';
  var nombre = '<span class="b-nombre">' + esc(ancha ? r.nombre : (RJ.corto[id] || r.nombre)) + '</span>';
  /* en la ancha, el número arriba a la derecha y su línea debajo; en la pequeña, el número encima del nombre (cabe entero) */
  return '<button class="baldosa' + (ancha ? ' ancha' : '') + (aviso ? ' con-aviso' : '') + (quieta ? ' quieta' : '') + '" type="button" data-ir="' + id + '" data-vt="sec-' + id + '" style="--c:' + r.c + ';--s:' + r.s + '" aria-label="' + esc(r.nombre) + (r.num != null ? ': ' + r.num + (r.unidad && r.unidad.length > 2 ? ' ' : '') + esc(r.unidad) : '') + (aviso ? ', ' + esc(aviso.txt) : '') + '">' +
    '<span class="b-arriba"><span class="b-ico' + (r.icono.indexOf('momo') >= 0 ? ' con-momo' : '') + '">' + r.icono + '</span>' + (ancha && !quieta ? num : '') + '</span>' +
    (ancha ? '<span class="b-mas">' + (uAbajo ? '<b>' + esc(r.unidadMas) + '</b> ' : '') + r.mas + '</span>' + nombre : '<span class="b-abajo">' + (quieta ? '' : num) + nombre + '</span>') +
    (aviso ? '<span class="b-aviso' + (aviso.prisa ? ' prisa' : '') + '" aria-hidden="true" data-aviso="' + esc(aviso.txt) + '"><b>' + aviso.k + '</b><span>' + esc(aviso.txt.slice(String(aviso.k).length + 1)) + '</span></span>' : '') + '</button>';
}
/* La cascada va por grupos y empieza cuando cada grupo entra en pantalla (la rejilla suele estar más
   abajo: antes caía sin que nadie la viera, a la vez que todo lo demás que se pinta al abrir). Los
   números suben en ese momento. Solo la primera vez; las lecturas siguientes no la repiten. */
var OBS_RJ = null;
function revelarGrupo(gr){
  if (!gr.classList.contains('entra') || gr.classList.contains('ya')) return;
  gr.classList.add('ya');
  /* Los números ya están montados (se pintaron al leer): aquí solo se vuelven a hacer rodar desde 0,
     cada uno cuando cae su baldosa. Solo se cambia `transform`: nada de recolocar la página mientras
     el dedo la desplaza (montarlos aquí daba un tirón justo al aparecer la rejilla). */
  var cols = $$('.odo-col', gr);
  cols.forEach(function(k){ k.style.transition = 'none'; k.style.transform = 'translateY(0)'; });
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    cols.forEach(function(k){
      var b = k.closest('.baldosa'), d = b ? parseFloat(b.style.getPropertyValue('--d')) || 0 : 0, j = Array.prototype.indexOf.call(k.closest('.odo').children, k.parentNode);
      k.style.transition = ''; k.style.transitionDelay = Math.round(d * 1000 + 180 + j * 70) + 'ms'; k.style.transform = 'translateY(' + (-k.dataset.a * 1.1) + 'em)';
    });
  }); });
  setTimeout(function(){ gr.classList.remove('entra', 'ya'); }, 1900);
}
/* La franja sube una vez cuando aparece o cambia su número (no en cada lectura ni en bucle), y solo
   cuando se ve: si estaba fuera de la pantalla, espera a que llegues. Si la rejilla está cayendo en
   cascada, sube justo después de que caiga su baldosa. Solo `transform`: nada que repinte la página. */
var OBS_AV = null;
function avisoLlega(av){
  var b = av.closest('.baldosa'), id = b && b.dataset.ir, txt = av.dataset.aviso, antes = RJ.mirando[id];
  if (!id) return;
  /* la baldosa se volvió a pintar (otra cosa cambió) con la franja aún esperando a verse: la espera pasa a la nueva */
  if (antes && antes !== av){ OBS_AV.unobserve(antes); delete RJ.mirando[id]; if (RJ.avisos[id] === txt){ if (MOV()) av.classList.add('espera'); RJ.mirando[id] = av; OBS_AV.observe(av); return; } }
  if (RJ.avisos[id] === txt) return;
  RJ.avisos[id] = txt;
  if (!MOV() || typeof IntersectionObserver !== 'function') return;
  av.classList.add('espera');
  if (!OBS_AV) OBS_AV = new IntersectionObserver(function(es){ es.forEach(function(x){
    if (!x.isIntersecting) return;
    var a = x.target, bb = a.closest('.baldosa'), gr = bb && bb.closest('.rj-grupo');
    OBS_AV.unobserve(a);
    if (!bb || !a.isConnected || RJ.mirando[bb.dataset.ir] !== a) return;
    delete RJ.mirando[bb.dataset.ir];
    if (!MOV()){ a.classList.remove('espera'); return; }
    var cae = gr && gr.classList.contains('entra');
    a.style.setProperty('--dl', cae ? ((parseFloat(bb.style.getPropertyValue('--d')) || 0) + .5).toFixed(2) + 's' : '0s');
    a.classList.add('llega'); a.classList.remove('espera');
    a.addEventListener('animationend', function fin(e){ if (e.animationName === 'av-num'){ a.classList.toggle('llega', false); a.removeEventListener('animationend', fin); } });
  }); }, { rootMargin:'0px 0px -8% 0px' });
  RJ.mirando[id] = av; OBS_AV.observe(av);
}
/* Y de vez en cuando (cada 9 s) un brillo cruza las franjas que se ven, para que no se pasen por alto
   (Jota, 4-dic: «que brille más»). Solo si la portada está a la vista, el panel no está quieto y nadie
   desplaza la pantalla; las que no se ven no brillan. Es un reflejo que se mueve con `transform`. */
var AV_VE = new Set(), OBS_AV_VE = null, DEDO_AV = 0;
function verAviso(av){
  if (typeof IntersectionObserver !== 'function') return;
  if (!OBS_AV_VE) OBS_AV_VE = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting && x.target.isConnected) AV_VE.add(x.target); else AV_VE.delete(x.target); }); });
  var b = av.closest('.baldosa'), id = b && b.dataset.ir, vieja = id && RJ.veo[id];
  if (vieja === av) return;
  if (vieja){ OBS_AV_VE.unobserve(vieja); AV_VE.delete(vieja); }
  if (id) RJ.veo[id] = av;
  OBS_AV_VE.observe(av);
}
/* Una baldosa que se queda sin franja lo olvida todo: si vuelve, aunque sea con el mismo número, sube. */
function sinAviso(id){
  delete RJ.avisos[id];
  if (RJ.mirando[id] && OBS_AV) OBS_AV.unobserve(RJ.mirando[id]); delete RJ.mirando[id];
  if (RJ.veo[id] && OBS_AV_VE){ OBS_AV_VE.unobserve(RJ.veo[id]); AV_VE.delete(RJ.veo[id]); } delete RJ.veo[id];
}
/* Con el movimiento quitado a mitad de una animación, `animationend` no llega: se quitan a mano para que
   no se repitan al volver a ponerlo. */
function avisosQuietos(){ $$('.b-aviso.llega,.b-aviso.brilla,.b-aviso.espera').forEach(function(a){ a.classList.remove('llega', 'brilla', 'espera'); }); }
/* ¿Se ve de verdad? Tapada por una capa («¿Qué apunto?», una ficha) no brilla. */
function aLaVista(a){ var r = a.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (y < 0 || y > innerHeight) return false; var e = document.elementFromPoint(x, y); return !!e && a.contains(e); }
['scroll', 'touchmove', 'wheel'].forEach(function(ev){ window.addEventListener(ev, function(){ DEDO_AV = Date.now(); }, { passive:true, capture:true }); });
setInterval(function(){
  AV_VE.forEach(function(a){ if (!a.isConnected){ AV_VE.delete(a); if (OBS_AV_VE) OBS_AV_VE.unobserve(a); } });
  if (!MOV()){ avisosQuietos(); return; }
  if (document.visibilityState !== 'visible' || !enMovil() || location.hash.replace('#', '') && location.hash !== '#inicio' || Date.now() - DEDO_AV < 1200) return;
  var i = 0, van = [];
  AV_VE.forEach(function(a){ if (!a.classList.contains('llega') && !a.classList.contains('brilla') && !a.classList.contains('espera') && aLaVista(a)) van.push(a); });
  van.forEach(function(a){
    a.style.setProperty('--db', (i++ * .12).toFixed(2) + 's');
    a.classList.add('brilla');
    a.addEventListener('animationend', function fin(e){ if (e.target === a && e.animationName === 'av-brillo'){ a.classList.toggle('brilla', false); a.removeEventListener('animationend', fin); } });
  });
}, 9000);
function pintarRejilla(){
  var cont = $('#rejilla'); if (!cont) return;
  if (!$('#rj-g-hoy', cont)) cont.innerHTML = GRUPOS_MOVIL.map(function(g){ return '<section class="rj-grupo" id="rj-' + g.id + '"><div class="rj-cab"><h3>' + esc(g.nombre) + '</h3><span>' + g.ids.length + ' secciones</span></div><div class="rj-baldosas" id="rj-g-' + g.id + '"></div></section>'; }).join('') +
    '<section class="rj-grupo rj-mas" id="rj-mas"><div class="rj-cab"><h3>Más</h3></div><div class="rj-baldosas" id="rj-g-fuera"></div>' +
    '<details class="rj-plegado" id="rj-plegado"><summary><span id="rj-mas-txt"></span><span class="rj-mas-ver">' + ico('atras') + '</span></summary><div class="rj-baldosas" id="rj-g-mas"></div></details></section>';
  var primera = !RJ.entro && enMovil() && MOV() && typeof IntersectionObserver === 'function';
  if (!RJ.entro && enMovil()) RJ.entro = true;
  /* «Más»: lo que corre prisa (algo en rojo) sale fuera, nunca escondido; lo demás, plegado. */
  var fuera = [], dentro = [];
  MAS_MOVIL.forEach(function(id){ var dt = datosTarjeta(id), av = avisoBaldosa(id, dt); (av && av.prisa || (id === 'salud' && SAL.error) ? fuera : dentro).push(id); }); /* Salud que no se pudo leer, fuera: si no se sabe, no se esconde (mientras se lee, en su sitio: si no, saltaba en cada apertura) */
  var porContestar = dentro.map(function(id){ return avisoBaldosa(id, datosTarjeta(id)); }).filter(Boolean);
  var mt = dentro.map(function(id){ return RJ.corto[id] || infoSec(id).nombre; }).join(' · ') + (porContestar.length ? ' · ' + porContestar.map(function(x){ return x.txt; }).join(', ') : '');
  if ($('#rj-mas-txt').textContent !== mt) $('#rj-mas-txt').textContent = mt;
  $('#rj-plegado').hidden = !dentro.length;
  GRUPOS_MOVIL.concat([{ id:'fuera', ids:fuera }, { id:'mas', ids:dentro }]).forEach(function(g){
    var caja = $('#rj-g-' + g.id), gr = caja.closest('.rj-grupo'), cambiados = ponerHijos(caja, g.ids.map(htmlBaldosa).join(''));
    /* el retraso de la cascada: por orden y por diagonal, para que caigan como una ola */
    var col = 0, i = 0;
    $$('.baldosa', caja).forEach(function(b){ var an = b.classList.contains('ancha'), d = i++ * .035 + (Math.floor(col / 3) + col % 3) * .03; col += an ? 2 : 1; b.style.setProperty('--d', d.toFixed(3) + 's'); });
    if (primera) gr.classList.add('entra'); /* sus números vuelven a rodar al aparecer */
    cambiados.forEach(function(el){ odos(el); });
    $$('.baldosa', caja).forEach(function(b){ var av = $('.b-aviso', b); if (av){ avisoLlega(av); verAviso(av); } else sinAviso(b.dataset.ir); });
  });
  if (primera){
    if (OBS_RJ) OBS_RJ.disconnect();
    OBS_RJ = new IntersectionObserver(function(es){ es.forEach(function(x){ if (x.isIntersecting){ OBS_RJ.unobserve(x.target); revelarGrupo(x.target); } }); }, { rootMargin:'0px 0px -12% 0px' });
    $$('.rj-grupo', cont).forEach(function(gr){ OBS_RJ.observe(gr); });
  }
}
(function(){
  var cont = $('#rejilla'); if (!cont) return;
  /* Al pulsar, se hunde con muelle; si se mantiene, se inclina hacia el dedo. Con el dedo espera un
     instante (como el iPhone): si lo que querías era desplazarte, la baldosa no se hunde ni rebota. */
  var pend = null;
  function hundir(b){ b.classList.add('pulsado'); }
  cont.addEventListener('pointerdown', function(e){
    var b = e.target.closest('.baldosa'); if (!b || !MOV()) return;
    if (e.pointerType === 'mouse'){ hundir(b); return; }
    pend = { b:b, x:e.clientX, y:e.clientY, t:setTimeout(function(){ if (pend && pend.b === b){ hundir(b); pend = null; } }, 90) };
  });
  cont.addEventListener('pointermove', function(e){
    if (pend && Math.hypot(e.clientX - pend.x, e.clientY - pend.y) > 8){ clearTimeout(pend.t); pend = null; }
    var b = e.target.closest('.baldosa.pulsado'); if (!b || !MOV()) return;
    var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    b.style.transform = 'scale(.94) perspective(500px) rotateX(' + (-y * 12).toFixed(2) + 'deg) rotateY(' + (x * 12).toFixed(2) + 'deg)';
  }, { passive:true });
  function soltar(e){
    /* un toque rápido: se ve hundirse un momento igual */
    if (pend && e && e.type === 'pointerup'){ var b = pend.b; clearTimeout(pend.t); pend = null; hundir(b); setTimeout(function(){ b.classList.remove('pulsado'); b.style.transform = ''; }, 130); return; }
    if (pend){ clearTimeout(pend.t); pend = null; }
    $$('.baldosa.pulsado', cont).forEach(function(b){ b.classList.remove('pulsado'); b.style.transform = ''; });
  }
  ['pointerup', 'pointercancel'].forEach(function(t){ document.addEventListener(t, soltar, true); });
  /* si el dedo se va a desplazar la página, la baldosa no se queda hundida */
  window.addEventListener('scroll', function(){ if (pend || $('.baldosa.pulsado', cont)) soltar(); }, { passive:true });
})();

/* Los cuadraditos de cuántas tareas tiene un día (el calendario de «Fechas»). El río del tiempo
   de la portada se quitó el 3-dic (Jota: «no me convence… puedo entrar si lo necesito»). */
function densidad(l){ return '<div class="densidad" aria-hidden="true">' + l.map(function(t){ return '<i class="' + (esTarde(t) && !LIBRE ? 'tarde' : '') + '"></i>'; }).join('') + '</div>'; }
/* La segunda llave de antes (la de los documentos) ya no se usa: se borra de este aparato. */
try { localStorage.removeItem('panel-jota-llave-docs'); } catch (_) {} // callado: si no hay almacenamiento, tampoco había llave
/* La portada (#856): la frase arriba y hasta tres hallazgos, cada uno con su botón. */
var INF_PREG = { clave:null, dicho:'' }; /* por rutina: noche y fin de semana comparten la #474 (revisor, R1-H1) */
/* Una lectura que llega sola no repinta la sección mientras Jota escribe en ella (en el iPhone se cerraría el
   teclado): se repinta al salir del campo. Antes solo lo hacía la hoja; ahora la «Hoja» y «Claude» reciben más
   lecturas (revisor, 9-dic, #834). Lo que Jota pulsa sí repinta en el acto (`refrescarSeccion`). */
var REPINTAR_AL_SALIR = false;
function refrescarDeFondo(){ if (escribiendoEnSeccion()){ REPINTAR_AL_SALIR = true; return; } REPINTAR_AL_SALIR = false; refrescarSeccion(); }

/* ================= «Hazla ya» y los agentes (Jota, 2-dic) =================
   El panel lo deja pedido en el tablero; lo hace la rutina «Hazla ya» de Claude en la nube, con las
   reglas de siempre (una sesión por producto, el revisor, el OK de Jota para lo de riesgo). Mientras
   esa rutina no esté puesta, lo pedido espera en el tablero y el panel lo dice. */
var PIDIENDO = {};
async function hazlaYa(nn, btn){
  var ins = ($('#th-hazla') && $('#th-hazla').value.trim()) || '';
  if (OCUPADO[nn] || PIDIENDO[nn]) return;
  PIDIENDO[nn] = 1; ocupando(btn, true);
  var com = null, volver = null;
  try {
    /* La nota antes que la etiqueta (revisor, 3-dic): la etiqueta lanza a Claude al momento, y sin la
       nota la rutina saldría por «no consta que lo pidieras». Sin nota, no se pide. */
    try { com = await TAB.comentar(nn, conMarca(textoHazla(ins))); volver = anotarMio(nn, com); }
    catch (e){ avisoError(e, 'No se ha pedido: no se pudo dejar la nota', btn); return; }
    var antes = null;
    try { antes = await cambiarTarea(nn, function(i){ return { labels:etiquetasConHazla(nombresEtq(i)) }; }, null); }
    catch (e){ avisoError(e, 'No se ha pedido', btn); }
    if (!antes){
      /* Sin la etiqueta, la nota sobra: una sesión la leería como una orden de Jota. */
      try { await TAB.borrarComentario(com.id); if (volver) volver(); } catch (_) { tostada('<b>Ojo:</b> quedó la nota «Hazla ya» en la tarea ' + nn + ' sin pedirse. Bórrala en el tablero.', { gesto:'duda' }); } // callado: se avisa con la tostada
      return;
    }
    vaciarSiIgual('#th-hazla', nn, ins); BORRADOR_HAZLA[nn] = $('#th-hazla') && ruta.tarea === nn ? $('#th-hazla').value : ''; /* ya va en la nota: si no, la ficha creería que queda texto sin publicar */
    tostada(RUTINA_HAZLA ? '<b>Pedido: Claude la hará.</b> Lo sigues en «Claude». Te pedirá el OK si es de riesgo y te aviso al móvil cuando acabe.'
      : '<b>Pedido y apuntado en la tarea.</b> Todavía no hay quien lo recoja (falta tu OK para poner la rutina): mientras tanto sigue en lo tuyo.', { gesto:'hecho', deshacer:function(){ quitarHazla(nn, com && com.id, volver); } });
    refrescar();
    salirDeTarea(nn, 'marca');
  } catch (e){ avisoError(e, 'No se ha pedido', btn); }
  finally { delete PIDIENDO[nn]; ocupando(btn, false); }
}
var BORRADOR_HAZLA = {}, BORRADOR_COM = {}; /* COM: el de una ficha que se dejó por otra (un «#N» dentro de ella) */
async function quitarHazla(nn, comId, volver){
  try {
    var a = await cambiarTarea(nn, function(i){ return { labels:etiquetasSinHazla(nombresEtq(i)) }; }, null);
    if (!a) return;
    /* La nota «Hazla ya» también se quita: si no, una sesión la leería como una orden de Jota. */
    var quedo = false;
    try {
      if (!comId){ var cs = await TAB.comentarios(nn); var h = cs.filter(function(c){ return /<!--\s*hazla-ya\s*-->/.test(c.body || '') && origen(c) === 'panel'; }).pop(); comId = h && h.id; }
      if (comId){ await TAB.borrarComentario(comId); if (volver) volver(); }
    } catch (_) { quedo = true; }
    DET.delete(nn); if (ruta.tarea === nn) cargarDetalle(nn, true);
    var txQ = quedo ? '<b>Quitada la etiqueta, pero la nota «Hazla ya» sigue en la tarea.</b> Bórrala en el tablero, o una sesión podría hacerla.' : '<b>Ya no.</b> Quitado «Hazla ya» y su nota.';
    tostada(txQ, { gesto:quedo ? 'falta' : 'contenta' }); refrescar();
    /* A medias (la nota sigue y una sesión podría leerla como orden), la ficha se queda con el aviso escrito. */
    if (quedo) ponerErrorFicha(txQ, $('[data-hazla-quitar="' + nn + '"]') || $('#th-hazla-ok'), nn); else salirDeTarea(nn, 'marca');
  } catch (e){ avisoError(e, 'No se ha podido quitar', ruta.tarea === nn ? $('[data-hazla-quitar="' + nn + '"]') : null); }
}
var AGN = { abierto:null, res:new Map() };
function agentePorId(id){ return AGENTES.concat([AGENTE_PREGUNTA]).filter(function(a){ return a.id === id; })[0] || null; }
/* ================= lo pedido a Claude (3-dic) =================
   Jota: «no sirve de nada tenerlo si luego se pierde en el tablero». Todo lo que se le pidió con
   «Hazla ya» o un agente, desde que se pide hasta siete días después de contestar (el buscador del
   tablero, modelo.js `listaPedidos`). «Nuevo» = contestado después de la última vez que Jota entró
   aquí (en este aparato). */
var CLD = { lista:null, error:null, cuando:0, leyendo:false, prev:null, dentro:false };
var CLAVE_VISTO_CLD = 'panel-claude-visto';
function vistoClaude(){
  try { var v = localStorage.getItem(CLAVE_VISTO_CLD); if (v) return v; localStorage.setItem(CLAVE_VISTO_CLD, new Date().toISOString()); } catch (_) {} // callado: sin almacenamiento, nada sale como «nuevo»
  return new Date().toISOString();
}
/* Lo de Claude que abriste desde «Todo» o la «Hoja» ya no te toca (revisor, 9-dic): se apunta la respuesta vista de
   cada tarea, y si Claude vuelve a contestar, vuelve a salir. */
var CLAVE_VISTAS_CLD = 'panel-claude-vistas';
function vistasClaude(){ try { var o = JSON.parse(localStorage.getItem(CLAVE_VISTAS_CLD) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (_){ return {}; } } // callado: sin almacenamiento, sale hasta que lo abras
function yaVistaClaude(x, vc){ return !!(vc[x.n] && vc[x.n] >= cuandoPedido(x)); }
/* Leer lo que Claude contestó lo da por visto: al leer la tarea entera (la ficha, venga de donde venga: «Todo», la
   «Hoja», «Claude», el buscador, un enlace o el aviso del móvil con la app cerrada) o «Ver lo que dice» de un agente.
   Se apunta la hora del último comentario leído, del tablero, sin mirar lo pedido a Claude: puede no estar leído aún
   (abierta desde un aviso, en frío) o ser de antes de que Claude acabara. Si Claude vuelve a hablar después, vuelve a
   salir. Si la tarea no se pudo leer, no se apunta nada (revisor, 9-dic, R2-H1 y R3-H1: la marca iba atada a un botón
   o a lo ya leído de Claude, y se escapaba por otro camino). */
function leidaClaude(nn, coms){
  var ult = (coms || []).reduce(function(m, c){ return c && c.created_at && c.created_at > m ? c.created_at : m; }, '');
  if (!ult) return;
  var o = vistasClaude(); if (o[nn] && o[nn] >= ult) return;
  var estaba = !!(CLD.lista && !CLD.error && claudeNuevas().some(function(x){ return x.n === +nn; }));
  var lim = new Date(Date.now() - 9 * 86400000).toISOString();
  Object.keys(o).forEach(function(k){ if (!(o[k] > lim)) delete o[k]; }); /* lo de más de 9 días ya no sale: fuera */
  o[nn] = ult; try { localStorage.setItem(CLAVE_VISTAS_CLD, JSON.stringify(o)); } catch (_) {} // callado: sin almacenamiento, sale hasta que lo abras otra vez
  /* Solo si estaba en la lista: que al volver ya no esté y que el número de abajo baje. */
  if (estaba) setTimeout(function(){ refrescar(); }, 450);
}
/* Entrar en «Claude» solo cambia lo que sale «Nuevo» allí dentro (su propia hora): lo que Claude te contestó sigue en
   «Todo» hasta que lo leas (revisor, 9-dic, #834; antes era la pestaña «A Claude» de «Te toca», y entrar lo daba por leído). */
var CLAVE_SECCION_CLD = 'panel-claude-seccion';
function entrarClaude(){
  var prev = null;
  try { prev = localStorage.getItem(CLAVE_SECCION_CLD); localStorage.setItem(CLAVE_SECCION_CLD, new Date().toISOString()); } catch (_) {} // callado: sin almacenamiento, lo nuevo se cuenta desde lo visto de siempre
  CLD.prev = prev || vistoClaude();
}
async function leerPedidosPanel(forzar){
  if (!TAB || CLD.leyendo || (!forzar && (CLD.lista || CLD.error) && Date.now() - CLD.cuando < 90000)) return;
  CLD.leyendo = true;
  var desde = new Date(Date.now() - 8 * 86400000);
  try { CLD.lista = await TAB.pedidos(iso(desde)); CLD.error = null; }
  catch (e){ CLD.error = e.message || 'error'; }
  CLD.cuando = Date.now(); CLD.leyendo = false;
  if ((TE_TOCA.indexOf(ruta.sec) >= 0 || ruta.sec === 'hoja' || ruta.sec === 'claude') && ruta.tarea == null) refrescarDeFondo(); /* también las cifras de las pestañas */
  actualizarParte(); pintarPila(); /* el parte cuenta lo que Claude te contestó */
}
/* Lo encontrado por el buscador más lo que la lista de abiertas ya sabe (lo recién pedido, que el
   buscador tarda un poco en ver). */
function pedidosVista(){
  var abiertas = [];
  ISSUES.forEach(function(i){ var l = nombresEtq(i); if (l.indexOf(ETQ.hazla) >= 0 || l.indexOf(ETQ.enMarcha) >= 0 || l.indexOf(ETQ.agente) >= 0) abiertas.push(i); });
  var vivas = new Map(abiertas.map(function(i){ return [i.number, i]; }));
  /* Las etiquetas de la lista de abiertas son más nuevas que las del buscador. */
  var buscadas = (CLD.lista || []).map(function(i){ var v = vivas.get(i.number); return v ? Object.assign({}, i, { labels:{ nodes:nombresEtq(v).map(function(n){ return { name:n }; }) }, state:'OPEN' }) : i; });
  return listaPedidos(buscadas.concat(abiertas), new Date());
}
function horaCorta(d){ return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
function proximaTxt(){
  var d = siguientePasada(new Date());
  return iso(d) === iso(new Date()) ? 'la próxima vuelta, a las ' + horaCorta(d) : 'la próxima vuelta, mañana a las ' + horaCorta(d);
}
var FIN_CHIP = { hecha:'Hecho', decidir:'Te pregunta algo', 'no-se-puede':'No se pudo desde la nube', 'ya-estaba':'Ya estaba hecho', parada:'Se paró a mitad', cortada:'Se cortó', 'sin-marca':'No la cogió' };
function chipPedido(x){
  if (x.estado === 'espera') return '<span class="chip ia">Esperando a Claude</span>';
  if (x.estado === 'marcha') return '<span class="chip ia">Claude está en ello</span>';
  if (x.estado === 'cerrada') return '<span class="chip">Cerrada</span>';
  var f = x.fin || {};
  if (f.tipo === 'pr') return f.riesgo ? '<span class="chip tuya">Espera tu OK para publicarse</span>' : f.medias ? '<span class="chip tarde">A medias</span>' : '<span class="chip">Hecho, falta publicarlo</span>';
  if (f.tipo === 'decidir' || x.pregunta) return '<span class="chip tuya">' + esc(FIN_CHIP.decidir) + '</span>';
  if (f.tipo === 'parada' || f.tipo === 'cortada') return '<span class="chip tarde">' + esc(FIN_CHIP[f.tipo]) + '</span>';
  return '<span class="chip">' + esc(FIN_CHIP[f.tipo] || 'Contestó') + '</span>';
}
function filaPedido(x, i, prev){
  var t = T(x.n), nuevo = !activoPedido(x) && prev && cuandoPedido(x) > prev;
  var titulo = t ? '<button type="button" data-tarea="' + x.n + '">' + esc(x.t) + '</button>' : '<a href="' + TABLERO(x.n) + '" target="_blank" rel="noopener noreferrer">' + esc(x.t) + '</a>';
  var linea = '';
  if (x.estado === 'espera'){
    var cola = Math.floor(i / 2), pasadas = pasadasDesde(x.pedido, new Date());
    linea = (x.pedido ? 'Pedido ' + haceTxt(x.pedido) + ' · ' : '') + (pasadas ? proximaTxt() : 'Claude se pone en unos minutos; si no, ' + proximaTxt()) + (cola ? ' (hay ' + i + ' antes; coge dos por vuelta)' : '');
    if (x.pedido && pasadas >= 2 + cola) linea = '<b>⚠️ Han pasado ' + pasadas + ' vueltas y Claude no la ha cogido.</b> Algo no va: díselo a una sesión en el Mac.';
  } else if (x.estado === 'marcha') linea = 'La cogió ' + (x.pedido ? 'tras pedirla ' + haceTxt(x.pedido) : 'hace poco') + '. Te aviso al móvil cuando acabe.';
  else if (x.estado === 'cerrada') linea = 'La cerró una sesión ' + haceTxt(x.cerrada) + '.';
  else linea = (x.fin && x.fin.linea ? esc(x.fin.linea) : 'Claude contestó en la tarea.') + ' <span class="mono" style="color:var(--suave)">' + esc(haceTxt(x.fin && x.fin.cuando)) + '</span>';
  /* Lo que contestó un agente se lee aquí mismo (9-dic, #834: antes, en la sección «Agentes»). */
  var res = x.agente ? AGN.res.get(x.n) : null;
  var resH = !res ? '' : res.estado === 'cargando' ? '<span class="th-nota cargando">Leyendo…</span>' : res.estado === 'error' ? '<span class="th-nota">No se pudo leer: ' + esc(res.error) + '</span>' : res.html ? '<div class="texto-md">' + res.html + '</div>' : '<span class="th-nota">Todavía no hay respuesta de Claude.</span>';
  var ver = x.agente && !(res && res.estado === 'cargando') ? '<button class="btn btn-chico" type="button" data-agente-ver="' + x.n + '">' + (res ? 'Volver a mirar' : 'Ver lo que dice') + '</button>' : '';
  return '<div class="fila' + (x.agente ? ' agente-res' : '') + '"' + (t ? ' data-vt="t-' + x.n + '"' : '') + '><span class="punto-color" style="--c:' + (t ? colorP(t.producto) : 'var(--suave)') + '"></span><span class="f-n">' + x.n + '</span>' +
    '<span class="f-t"><b>' + titulo + '</b><span class="ses-sub">' + (nuevo ? '<span class="chip ia">Nuevo</span> ' : '') + chipPedido(x) + (x.agente ? ' <span class="chip">Agente</span>' : '') + '</span>' +
    '<span class="ped-linea">' + linea + '</span>' + resH + '</span>' +
    '<span class="f-der">' + ver + '<a class="btn btn-chico" href="' + TABLERO(x.n) + '" target="_blank" rel="noopener noreferrer" aria-label="Abrir la ' + x.n + ' en el tablero">' + ico('flecha') + '</a></span></div>';
}
/* «Claude» (Jota, 9-dic, #834: juntar «Agentes» con «Pedido a Claude»): lo que le pides, desde que lo pides hasta que
   contesta, y debajo los agentes para lanzar. Ya no es una pestaña de «Te toca»: lo que te contestó sale en «Todo». */
function seccionClaude(r){
  r.titulo = 'Claude';
  r.sub = 'Lo que le pides con «🚀 Hazla ya» o con un agente, desde que lo pides hasta que contesta, y los agentes para lanzar cuando quieras. Lo contestado se queda aquí siete días.';
  var l = pedidosVista(), act = l.filter(activoPedido), res = l.filter(function(x){ return !activoPedido(x); });
  var prev = CLD.prev || vistoClaude(), enCola = act.filter(function(x){ return x.estado === 'espera'; });
  r.cuentas = cuenta(act.length, 'en cola o en marcha', 'c1') + cuenta(res.filter(function(x){ return cuandoPedido(x) > prev; }).length, 'respuestas nuevas', 'c2');
  var aviso = CLD.error ? '<p class="hoja-aviso">No he podido buscar lo que ya contestó: ' + esc(CLD.error) + ' <button class="btn btn-chico" type="button" data-claude-releer>Probar otra vez</button></p>'
    : !CLD.lista ? '<p class="th-nota cargando">Buscando lo que ya contestó…</p>' : '';
  var vacio = function(txt){ return '<div class="vacio">' + momo('var(--lima)', 40, { vivo:false }) + '<span>' + txt + '</span></div>'; };
  r.cuerpo = aviso +
    '<section class="grupo"><div class="grupo-cab"><h2>En cola o en marcha</h2><span class="cnt mono">' + act.length + '</span></div>' +
    (act.length ? '<div class="filas">' + act.map(function(x){ return filaPedido(x, x.estado === 'espera' ? enCola.indexOf(x) : 0, prev); }).join('') + '</div>' : vacio('Nada en cola. Pulsa «🚀 Hazla ya» en una tarea o lanza un agente.')) + '</section>' +
    '<section class="grupo"><div class="grupo-cab"><h2>Ya contestó</h2><span class="cnt mono">' + res.length + '</span><span class="nota">Los últimos siete días</span></div>' +
    (res.length ? '<div class="filas">' + res.map(function(x){ return filaPedido(x, 0, prev); }).join('') + '</div>' : (CLD.lista ? vacio('Estos días no ha contestado nada.') : '')) + '</section>' +
    agentesHTML() +
    '<p class="th-nota">Claude se pone al momento cuando pulsas «🚀 Hazla ya» o lanzas un agente (de 8 a 22) y, por si acaso, repasa a las y 23 de cada hora; coge dos cosas por vuelta. Nunca publica ni manda nada: lo de riesgo espera tu OK. Te aviso al móvil cuando se pone y cuando acaba.</p>';
  r.despues = function(){ leerPedidosPanel(); };
}
empezarVisita();
document.addEventListener('visibilitychange', function(){
  if (document.visibilityState !== 'visible') return;
  var antes = NV.desde; empezarVisita();
  if (NV.desde !== antes && PINTADO){ NV.ver = null; NV.pub = null; NV.pubError = null; leerPublicadas(); actualizarParte(); }
});
async function lanzarAgente(id, btn, informe, clave, rutina){
  var a = agentePorId(id); if (!a) return;
  var sel = informe ? '[id="inf-preg-' + clave + '"]' : '#agente-dicho', dicho = (($(sel) || {}).value || '').trim();
  if (a.pide && !dicho){ var inp = $(sel); if (inp){ inp.focus(); inp.placeholder = 'Hace falta esto para que pueda hacerlo'; } return; }
  if (AGN.lanzando) return; /* un repintado en medio no deja lanzarlo dos veces (revisor, R3-H5) */
  AGN.lanzando = true; ocupando(btn, true);
  var ahora = new Date(), cuando = fmtCorta(HOY) + ' a las ' + pad(ahora.getHours()) + ':' + pad(ahora.getMinutes());
  var titulo = '🤖 ' + a.nombre + (dicho ? ': ' + (dicho.length > 70 ? dicho.slice(0, 68) + '…' : dicho) : '');
  try {
    var nueva = await TAB.lanzarAgente(titulo, conMarca(textoAgente(a, informe && rutina ? dicho + ' (desde el informe de «' + rutina + '»)' : dicho, cuando, informe)));
    ISSUES.set(nueva.number, recortar(nueva)); if (!informe){ AGN.abierto = null; AGN.dicho = ''; }
    /* `🚀 hazla ya` va después, en otra llamada (revisor, 3-dic): creada con las dos etiquetas, GitHub
       manda tres avisos y la rutina arrancaba tres veces a la vez. Así arranca una. */
    var puesta = null;
    try { puesta = await cambiarTarea(nueva.number, function(i){ return { labels:etiquetasConHazla(nombresEtq(i)) }; }, null); }
    catch (e){ avisoError(e, 'Se creó el encargo, pero no se pudo lanzar'); }
    if (!puesta){ try { await cancelarAgente(nueva.number); } catch (_) {} return; } // callado: cancelarAgente avisa si falla
    if (informe) INF_PREG = { clave:null, dicho:'' }; /* solo si se lanzó: si falla, lo escrito sigue ahí (revisor) */
    tostada('<b>Lanzado: «' + esc(a.nombre) + '».</b> ' + (RUTINA_HAZLA ? 'Lo recoge Claude en la nube; el resultado sale aquí.' : 'Queda apuntado; lo hará Claude cuando se ponga la rutina.'), { gesto:'hecho', deshacer:function(){ cancelarAgente(nueva.number); } });
    refrescar();
  } catch (e){ avisoError(e, 'No se ha lanzado'); }
  finally { AGN.lanzando = false; ocupando(btn, false); if (!btn.isConnected) refrescarSeccion(); } /* repintado mientras lanzaba: el botón nuevo nació «Preguntando…» y apagado */
}

/* ---------- avisos al móvil ----------
   El aparato se suscribe aquí (el navegador le da una dirección para recibir avisos) y se apunta
   en la tarea cerrada de los aparatos (TAREA_APARATOS). Los avisos los manda el Mac de Jota
   (scripts/vigia.mjs) cada cinco minutos: el panel no tiene la llave para mandarlos. */
var REG = null, AP = { lista:null, error:null, ocupado:false, gen:0, aviso:null };
function esIOS(){ return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function instalada(){ return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
function nombreAparato(){ var u = navigator.userAgent; return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) || esIOS() ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Aparato'; }
function soporteAvisos(){
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return 'Este navegador no deja recibir avisos aquí.';
  if (esIOS() && !instalada()) return 'En el iPhone, los avisos solo llegan si abres el panel desde su icono de la pantalla de inicio (Compartir › Añadir a pantalla de inicio).';
  if (!('PushManager' in window) || !('Notification' in window)) return 'Este navegador no sabe recibir avisos. En el iPhone hace falta iOS 16.4 o más nuevo.';
  if (AP.sinSw) return AP.sinSw;
  if (!REG) return 'Todavía se está preparando: vuelve a abrir esta pantalla en unos segundos.';
  return null;
}
function u8(b64){ var s = atob(b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4)), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
function idNuevo(){ var a = new Uint8Array(9); crypto.getRandomValues(a); return Array.prototype.map.call(a, function(x){ return (x % 36).toString(36); }).join('') + Date.now().toString(36).slice(-4); }
function avisosMovilHTML(){
  var no = soporteAvisos(), mio = E.aparato, perm = window.Notification ? Notification.permission : 'default';
  var fila1;
  if (mio && window.Notification && perm !== 'granted') fila1 = '<div class="fila"><span class="f-t"><b>A este ' + esc(mio.nombre) + ' ya no le llegan los avisos:</b> ' + (perm === 'denied' ? 'se le quitó el permiso.' : 'no tiene permiso para enseñarlos.') + ' Vuelve a dárselo en ' + (esIOS() ? 'Ajustes › Notificaciones › Agenda' : 'los ajustes del navegador para esta página') + ', o quítalos de aquí.</span><span class="f-der"><button class="btn btn-chico" type="button" data-avisos="quitar">Quitarlos</button></span></div>';
  else if (mio) fila1 = '<div class="fila"><span class="f-t"><b>Este ' + esc(mio.nombre) + ' recibe avisos</b>' + (/^\d{4}-\d{2}-\d{2}$/.test(mio.desde || '') ? ' desde el ' + esc(fmtCorta(deIso(mio.desde))) : '') + '.</span><span class="f-der"><button class="btn btn-chico" type="button" data-avisos="probar">Mandarme una prueba</button><button class="btn btn-chico" type="button" data-avisos="quitar">Quitarlos</button></span></div>';
  else if (no) fila1 = '<div class="fila"><span class="f-t">' + esc(no) + '</span></div>';
  else if (perm === 'denied') fila1 = '<div class="fila"><span class="f-t">Le dijiste que no a los avisos en este aparato. Para cambiarlo: ' + (esIOS() ? 'Ajustes › Notificaciones › Agenda' : 'los ajustes del navegador para esta página') + ', y luego vuelve aquí.</span></div>';
  else fila1 = '<div class="fila"><span class="f-t">Este aparato todavía no recibe avisos.</span><span class="f-der"><button class="btn btn-chico btn-lima" type="button" data-avisos="activar">Recibir avisos aquí</button></span></div>';
  var otros = '';
  if (AP.error) otros = '<p class="th-nota">No he podido leer qué aparatos reciben avisos: ' + esc(AP.error) + '</p>';
  else if (AP.lista) otros = '<p class="th-nota">' + (AP.lista.length ? 'Reciben avisos: ' + AP.lista.map(function(a){ return esc(a.nombre) + (mio && a.id === mio.id ? ' (este)' : '') + (a.desde ? ' desde el ' + esc(fmtCorta(deIso(a.desde))) : ''); }).join(' · ') + '.' : 'Ningún aparato recibe avisos todavía.') + '</p>';
  if (AP.aviso) otros += '<p class="th-nota">' + esc(AP.aviso) + '</p>';
  return '<section class="grupo" id="avisos-movil"><div class="grupo-cab"><h2>Avisos al móvil</h2></div><div class="filas">' + fila1 + '</div>' +
    (typeof navigator.setAppBadge === 'function' ? '<p class="th-nota">El número del icono del panel dice cuántas cosas esperan tu OK' + (esIOS() ? '; en el iPhone sale si este aparato recibe avisos' : '') + '.</p>' : '') +
    '<p class="th-nota">Te aviso cuando algo vence, te toca o se rompe' + (RUTINA_HAZLA ? ', cuando Claude termina lo que le pediste con «Hazla ya»' : '') + ', y por la mañana un parte corto. De 22 a 8, nada. Los manda tu Mac: si está apagado o dormido, no salen.</p>' +
    (TAB && TAB.lenta ? '<p class="th-nota">La última lectura del tablero fue por el camino lento (tarda unos segundos más): ' + esc(TAB.lenta) + '</p>' : '') +
    (SES.estado ? '<p class="th-nota">' + (minutosDesde(SES.estado.leido) > 25 ? '⚠️ Tu Mac no da señales desde ' + esc(haceTxt(SES.estado.leido)) + ': mientras tanto no salen avisos.' : 'Tu Mac miró por última vez ' + esc(haceTxt(SES.estado.leido)) + '.') + '</p>' : '') + otros + '</section>';
}
function repintarAvisosMovil(){ var g = $('#avisos-movil'); if (g){ var t = document.createElement('div'); t.innerHTML = avisosMovilHTML(); g.replaceWith(t.firstChild); } }
async function leerAparatos2(){
  if (!TAB || AP.ocupado) return;
  var gen = ++AP.gen;
  var lista = null, error = null;
  try { var i = await TAB.aparatos(); lista = leerAparatos(i.body); }
  catch (e){ error = e.message || 'error'; }
  if (gen !== AP.gen || AP.ocupado) return; /* una lectura vieja no pisa lo que se acaba de hacer */
  AP.lista = lista || AP.lista; AP.error = error;
  if (E.aparato && AP.lista && !AP.lista.some(function(a){ return a.id === E.aparato.id; })){
    /* Lo quitó el Mac (el aparato ya no aceptaba avisos) o alguien desde el tablero. */
    E.aparato = null; guardar();
  }
  repintarAvisosMovil();
}
async function apuntarAparato(cambiar){
  AP.gen++;
  var i = await TAB.aparatos(), texto = cambiar(i.body || '');
  await TAB.cambiarAparatos(texto);
  var j = await TAB.aparatos(); AP.lista = leerAparatos(j.body); AP.error = null;
  return AP.lista;
}
async function avisos(que, btn){
  if (AP.ocupado) return;
  if (que === 'activar'){
    var no = soporteAvisos(); if (no){ tostada('<b>No se puede aquí.</b> ' + esc(no), { gesto:'falta' }); return; }
    AP.ocupado = true; ocupando(btn, true);
    var sub;
    /* Lo primero, sin esperar a nada: el iPhone solo pregunta si es justo al tocar el botón. */
    try { sub = await REG.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:u8(LLAVE_AVISOS) }); }
    catch (e){
      AP.ocupado = false; ocupando(btn, false);
      var den = window.Notification && Notification.permission === 'denied';
      tostada(den ? '<b>Sin permiso para avisar.</b> Si cambias de idea, actívalo en los ajustes del aparato.' : '<b>No se han podido activar.</b> ' + esc(e && e.message || ''), { gesto:'falta' });
      repintarAvisosMovil(); return;
    }
    var j = sub.toJSON(), yo = { id:(E.aparato && E.aparato.id) || idNuevo(), nombre:nombreAparato(), desde:iso(HOY), sub:{ endpoint:j.endpoint, keys:j.keys }, prueba:new Date().toISOString() };
    try {
      var l = await apuntarAparato(function(b){ return conAparato(b, yo); });
      if (!l.some(function(a){ return a.id === yo.id && a.sub.endpoint === yo.sub.endpoint; })) l = await apuntarAparato(function(b){ return conAparato(b, yo); });
      if (!l.some(function(a){ return a.id === yo.id; })) throw new Error('No se quedó apuntado en el tablero.');
      E.aparato = { id:yo.id, nombre:yo.nombre, desde:yo.desde, endpoint:yo.sub.endpoint }; guardar();
      tostada('<b>Avisos activados.</b> En unos minutos te llega una prueba: la manda tu Mac.', { gesto:'hecho' });
    } catch (e){
      try { await sub.unsubscribe(); } catch (_) {} // callado: si no se puede dar de baja, el Mac la quita sola cuando el servicio diga que no vale
      avisoError(e, 'No se han activado los avisos (si llegó a apuntarse, se quitará solo)');
    } finally { AP.ocupado = false; ocupando(btn, false); repintarAvisosMovil(); }
  } else if (que === 'probar' && E.aparato){
    AP.ocupado = true; ocupando(btn, true);
    try {
      var l2 = await apuntarAparato(function(b){ var a = leerAparatos(b).filter(function(x){ return x.id === E.aparato.id; })[0]; if (!a) throw new Error('Este aparato ya no está apuntado. Quita los avisos y vuelve a activarlos.'); a.prueba = new Date().toISOString(); return conAparato(b, a); });
      tostada('<b>Pedida.</b> Te llega en unos minutos (el Mac mira cada cinco). Si no llega, mira que el Mac esté encendido.', { gesto:'contenta' });
      AP.lista = l2;
    } catch (e){ avisoError(e, 'No se ha pedido la prueba'); }
    finally { AP.ocupado = false; ocupando(btn, false); repintarAvisosMovil(); }
  } else if (que === 'quitar' && E.aparato){
    AP.ocupado = true; ocupando(btn, true);
    var id = E.aparato.id;
    try {
      await apuntarAparato(function(b){ return sinAparato(b, id); });
      try { var s0 = REG && await REG.pushManager.getSubscription(); if (s0) await s0.unsubscribe(); } catch (_) {} // callado: ya no está apuntado en el tablero, así que el Mac no le manda nada
      E.aparato = null; guardar();
      tostada('<b>Avisos quitados</b> en este aparato.', { gesto:'contenta' });
    } catch (e){ avisoError(e, 'No se han quitado'); }
    finally { AP.ocupado = false; ocupando(btn, false); repintarAvisosMovil(); }
  }
}
/* Si el navegador cambió la dirección de los avisos (pasa a veces), se apunta la nueva. */
async function revisarSuscripcion(){
  if (!REG || !E.aparato || !TAB || !REG.pushManager) return;
  try {
    var s1 = await REG.pushManager.getSubscription();
    if (s1 && s1.endpoint === E.aparato.endpoint) return;
    if (!s1){ if (window.Notification && Notification.permission === 'granted') s1 = await REG.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:u8(LLAVE_AVISOS) }); else return; }
    var j = s1.toJSON(), yo = { id:E.aparato.id, nombre:E.aparato.nombre, desde:E.aparato.desde, sub:{ endpoint:j.endpoint, keys:j.keys } };
    await apuntarAparato(function(b){ return conAparato(b, yo); });
    E.aparato.endpoint = j.endpoint; guardar(); AP.aviso = null;
  } catch (e){
    /* Se intenta otra vez la próxima vez que se abra, y mientras tanto se dice en la campana. */
    AP.aviso = 'El navegador cambió la dirección de los avisos de este aparato y no he podido apuntar la nueva (' + (e.message || 'error') + '). Puede que no te lleguen hasta que vuelva a intentarlo.';
    repintarAvisosMovil();
  }
}

var BANDEJA = null;
var ocupadoMazo = false;
async function accionMazo(tipo){
  var c = $('#carta-top'); if (!c || ocupadoMazo) return;
  var nn = +c.dataset.n, t = T(nn), mp = $('#momo-portada');
  if (tipo === 'ahora' && $('#mazo-preguntas', c)){ $('#mazo-preguntas', c).click(); return; }
  if (tipo === 'ahora'){ c.classList.add('decidiendo'); var b = $('[data-letra]', c); if (b) b.focus(); return; }
  ocupadoMazo = true;
  try {
    if (tipo === 'lunes'){
      E.lunes[nn] = iso(proximoLunes()); guardar();
      var s = $('.sello', c);
      if (MOV()){ s.animate([{ transform:'rotate(-8deg) scale(2.2)' }, { transform:'rotate(-8deg) scale(.92)' }, { transform:'rotate(-8deg) scale(1)' }], { duration:260, fill:'forwards', easing:'cubic-bezier(.3,1.4,.5,1)' }); await espera(360);
        await animar(c, [{ transform:'none' }, { transform:'translateY(70%) scale(.82) rotate(-5deg)' }], { duration:300, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards' }); }
      gesto(mp, 'parpadea');
      tostada('<b>Para ' + esc(nombreCita()) + '.</b> No se escribe nada en el tablero: ese día ya sale en tu cita.', { gesto:'contenta', deshacer:function(){ delete E.lunes[nn]; guardar(); refrescar({ cartaNueva:true }); } });
    } else if (tipo === 'nolose' || tipo === 'apuntar'){
      var texto;
      if (tipo === 'nolose') texto = textoDecision('', '', true);
      else {
        var extra = ($('#decidir-texto') && $('#decidir-texto').value.trim()) || '', letra = c.dataset.eleccion || '';
        texto = textoDecision(letra, extra);
        if (!texto){ var inp = $('#decidir-texto'); if (inp){ inp.focus(); inp.placeholder = 'Elige una letra o escríbelo'; } ocupadoMazo = false; return; }
      }
      var btn = tipo === 'nolose' ? $('[data-dec="nolose"]', c) : $('#decidir-ok');
      ocupando(btn, true);
      var com;
      try { com = await TAB.comentar(nn, conMarca(texto)); }
      finally { ocupando(btn, false); }
      var volver = anotarMio(nn, com);
      if (tipo === 'nolose'){
        gesto(mp, 'falta');
        if (MOV()){ c.classList.add('girada'); await espera(900); await animar(c, [{ transform:'rotateY(180deg)' }, { transform:'rotateY(180deg) translateX(130%) rotate(10deg)' }], { duration:300, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards' }); }
        tostada('<b>Apuntado en la tarea: «No lo sé».</b> Una sesión se lo pregunta a quien lo sepa.', { gesto:'falta', deshacer:function(){ deshacerComentario(nn, com.id, volver); } });
      } else {
        gesto(mp, 'contenta');
        if (MOV()) await animar(c, [{ transform:'none' }, { transform:'translateX(130%) rotate(14deg)' }], { duration:300, easing:'cubic-bezier(.5,0,.75,0)', fill:'forwards' });
        tostada('<b>Apuntado en la tarea: «' + esc(texto) + '».</b> Una sesión lo aplica con /decidir.', { gesto:'hecho', deshacer:function(){ deshacerComentario(nn, com.id, volver); } });
      }
    }
  } catch (e){ avisoError(e, 'No se ha apuntado nada'); ocupadoMazo = false; return; }
  ocupadoMazo = false;
  refrescar({ cartaNueva:true });
  var df = DESDE_FICHA;
  if (df && df.nn === nn && ruta.sec === 'decisiones' && ruta.tarea == null && history.state && history.state.agenda && history.state.d === df.d + 1){
    DESDE_FICHA = null; SALIR = { nn:nn, marca:'marca', cuando:Date.now() };
    history.go(-2);
  }
}

/* ---------- fechas: calendario ---------- */
var CAL = { y:HOY.getFullYear(), m:HOY.getMonth(), dia:null };

/* ================= capas: pintar y quitar ================= */
function pintarSeccion(id){
  /* el marcador del foco vuelve a rodar al abrir; las cifras de la portada («cf…») no */
  Array.from(FLIP_PREV.keys()).forEach(function(k){ if (!/^cf\d/.test(k)) FLIP_PREV.delete(k); });
  /* Una visita nueva a una sección (no otra pintada de la misma: el cambio de ruta llega dos veces) */
  if (FIESTA_SEC !== id){ FIESTA_VISITA.clear(); FIESTA_SEC = id; }
  FIESTA_ARRIBA = true;
  var info = infoSec(id), s = construirSeccion(id), capa = $('#capa-seccion');
  capa.innerHTML = '<div class="velo" data-atras></div><article class="hoja" id="hoja" role="dialog" aria-modal="true" aria-labelledby="hoja-titulo" data-sec="' + id + '" style="--c:' + info.c + ';--s:' + info.s + '">' +
    '<header class="hoja-cab" id="hoja-cab"><span class="agarradera" aria-hidden="true"></span><button class="btn btn-chico btn-atras" type="button" data-atras id="hoja-atras">' + ico('atras') + 'Atrás <kbd>Esc</kbd></button>' +
    '<nav class="migas" aria-label="Dónde estás"><button type="button" data-ir="inicio">Agenda</button><span aria-hidden="true">›</span><span class="yo">' + esc(info.nombre) + '</span></nav><span class="espacio"></span>' +
    '<button class="btn-icono" type="button" data-buscar aria-label="Buscar">' + ico('buscar') + '</button></header>' +
    '<div class="portada"><div class="dentro"><span class="momo-port">' + s.momo + '</span><div><h1 class="titular" id="hoja-titulo">' + s.titulo + '</h1><p class="sub">' + s.sub + '</p></div><div class="cuentas" id="hoja-cuentas">' + s.cuentas + '</div></div></div>' +
    '<div class="hoja-cuerpo"><div class="dentro" id="hoja-cuerpo">' + s.cuerpo + '</div>' + momoFin(info) + '</div></article>';
  vigilarMomoFin();
  /* el contenido entra en cascada corta al abrir (no al refrescar); sin «Reducir movimiento» */
  var sinCascada = TT_SIN_CASCADA; TT_SIN_CASCADA = false;
  if (MOV() && !sinCascada){
    var hj = $('#hoja');
    $$('#hoja-cuerpo > *').forEach(function(el, k){ el.style.setProperty('--n', Math.min(k, 4)); });
    $$('#hoja-cuentas > *').forEach(function(el, k){ el.style.setProperty('--n', Math.min(k, 4)); });
    hj.classList.add('estrena'); setTimeout(function(){ hj.classList.remove('estrena'); }, 400);
  }
  capa.hidden = false;
  document.documentElement.classList.add('con-capa');
  var mp = $('#momo-portada'); if (mp && mp.classList.contains('falta')) mp.dataset.falta = '1';
  odos(capa);
  tacharHechas(capa); vigilarFiestas();
  if (s.despues) s.despues();
  prepararArrastre($('#hoja-cab'), $('#hoja'));
  if (SALTAR){ var sj = SALTAR; SALTAR = null; setTimeout(function(){ saltarA(sj); }, 300); } /* un enlace viejo (#seo, #agentes): baja a su sitio, ya abierta */
}
function refrescarSeccion(o){
  var h = $('#hoja'); if (!h) return;
  var act = document.activeElement, idAct = act && act.id && h.contains(act) && /^(INPUT|TEXTAREA)$/.test(act.tagName) ? act.id : null, selA = null;
  if (idAct){ try { selA = [act.selectionStart, act.selectionEnd]; } catch (_) {} } // callado: algunos campos no tienen selección
  /* Las notas de la hoja que Jota escribe se guardan al teclear (evento input), no aquí. */
  if ($('#agente-dicho')) AGN.dicho = $('#agente-dicho').value;
  var ipd = $('.inf-preg-dicho'); if (ipd && ipd.id === 'inf-preg-' + INF_PREG.clave) INF_PREG.dicho = ipd.value; /* solo el de su rutina (revisor, R2) */
  /* Una fiesta nueva solo entra si se ve el principio de la sección (si no, empujaría lo que se lee). */
  var c0 = $('#hoja-cuerpo'); FIESTA_ARRIBA = !c0 || c0.getBoundingClientRect().top > -40;
  var id = h.dataset.sec, s = construirSeccion(id), cuerpo = $('#hoja-cuerpo');
  var valorAct = idAct ? $('#' + idAct).value : null;
  /* Si Jota estaba decidiendo en el mazo, la carta vuelve igual: abierta, con su letra y lo escrito. */
  var ct = $('#carta-top'), decid = ct && ct.classList.contains('decidiendo') ? { n:ct.dataset.n, letra:ct.dataset.eleccion || '', txt:$('#decidir-texto') ? $('#decidir-texto').value : '' } : null;
  var antes = o && o.foto !== undefined ? o.foto : fotoFilas(cuerpo);
  cuerpo.innerHTML = s.cuerpo;
  if (decid){ var nc = $('#carta-top'); if (nc && nc.dataset.n === decid.n && $('#decidir-panel', nc)){ nc.classList.add('decidiendo'); /* sin letras (con preguntas), no: escondería sus botones (R6-H4) */ if (decid.letra){ nc.dataset.eleccion = decid.letra; $$('[data-letra]', nc).forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.letra === decid.letra); }); } var ti = $('#decidir-texto'); if (ti) ti.value = decid.txt; } }
  /* Lo que se estaba escribiendo sigue igual y con el cursor en su sitio (no se cierra el teclado). */
  if (idAct){ var nv = $('#' + idAct); if (nv){ if (valorAct != null && nv.value !== valorAct) nv.value = valorAct; nv.focus({ preventScroll:true }); if (selA) try { nv.setSelectionRange(selA[0], selA[1]); } catch (_) {} } } // callado: no todos los campos admiten cursor
  $('#hoja-cuentas').innerHTML = s.cuentas;
  odos(h); tacharHechas(cuerpo); vigilarFiestas();
  if (s.despues) s.despues();
  if (o && o.cartaNueva){ var c = $('#carta-top'); if (c && MOV()) c.classList.add('sube'); }
  /* En el siguiente fotograma, antes de pintarlo: la página se coloca una sola vez (la que iba a hacer el
     navegador de todos modos) y la fila nueva nunca se llega a ver en su sitio antes de salir del viejo. */
  /* Un solo movimiento pendiente: si llegan dos repintados antes del fotograma, vale la foto más vieja
     (si no, el segundo mediría las filas ya movidas por el primero y saldrían del lado contrario). */
  if (antes && antes.size){
    /* De otra sección (se cambió de pantalla en el mismo fotograma), la foto vieja no vale: la nueva. */
    if (FILAS_PEND && FILAS_PEND.cuerpo !== cuerpo){ FILAS_PEND.foto = antes; FILAS_PEND.cuerpo = cuerpo; }
    else if (!FILAS_PEND){
      FILAS_PEND = { foto:antes, cuerpo:cuerpo };
      requestAnimationFrame(function(){ var pe = FILAS_PEND; FILAS_PEND = null; if (pe && pe.cuerpo.isConnected) moverFilas(pe.cuerpo, pe.foto); });
    }
  }
}
/* ---------- las listas que se reordenan (Motion) ----------
   Al releer el tablero o tras una acción, la sección se vuelve a pintar entera: una tarea que cambia de
   fecha o de urgencia saltaba a su sitio nuevo sin que se viera de dónde venía. Se apunta dónde estaba
   cada fila antes (por su tarea, `data-vt`) y la fila nueva sale de allí y llega a su sitio en 0,22 s,
   sin rebote (Jota: ver qué cambió sin esperar). Solo `transform` y `opacity` (no repintan) y solo lo
   que se ve:
   - la que llega de lejos (más de media pantalla arriba o abajo, o de fuera de la vista) no cruza la
     pantalla: aparece con un fundido de 0,18 s (un grupo de arriba que desaparece sería un barrido);
   - nada si la ficha de una tarea está encima (no se vería; al cerrarla, la ficha ya vuela a su sitio);
   - como mucho 30 filas, y ninguna con «Reducir movimiento» o el panel quieto. */
var FILAS_MAX = 30, FILAS_PEND = null;
/* Qué se mueve: las filas y fichas de tareas (`data-vt`), no la carta del mazo (tiene sus animaciones). */
var SEL_FILAS = '[data-vt^="t-"]:not(.carta)';
/* Las posiciones van respecto al cuerpo de la sección, no a la pantalla: si Jota se está desplazando
   entre la foto y el fotograma siguiente, eso no cuenta como «la fila se movió» (revisor, 3-dic). */
function fotoFilas(cuerpo){
  if (!cuerpo || !MOV() || !$('#capa-tarea').hidden) return null;
  var foto = new Map(), cuenta = {}, alto = innerHeight, c = cuerpo.getBoundingClientRect();
  $$(SEL_FILAS, cuerpo).forEach(function(el){
    var k = el.dataset.vt; cuenta[k] = (cuenta[k] || 0) + 1;
    if (el.classList.contains('encoge')) return; /* ya se fue: si sigue en otra lista, llega allí sin cruzar la pantalla */
    var r = el.getBoundingClientRect();
    if (r.height && r.bottom > -alto / 2 && r.top < alto * 1.5) foto.set(k, { x:r.left - c.left, y:r.top - c.top });
  });
  /* Una tarea que sale dos veces (Fechas: la lista y el día elegido) no se sabe cuál es cuál: no se mueve. */
  Object.keys(cuenta).forEach(function(k){ if (cuenta[k] > 1) foto.set(k, null); });
  return foto;
}
/* Motion deja escrito el último fotograma en el estilo del elemento; se quita al acabar para que sigan
   valiendo los efectos por clase (la ficha que se levanta al pasar por encima o se hunde al pulsar). */
function limpiarAlAcabar(a, el, prop){ function q(){ el.style[prop] = ''; } if (a && a.finished) a.finished.then(q, q); }
function moverFilas(cuerpo, foto){
  if (!foto || !foto.size || !MOV()) return 0;
  var alto = innerHeight, c = cuerpo.getBoundingClientRect(), movidas = [], cuenta = {}, els = $$(SEL_FILAS, cuerpo);
  els.forEach(function(el){ cuenta[el.dataset.vt] = (cuenta[el.dataset.vt] || 0) + 1; });
  els.forEach(function(el){
    var k = el.dataset.vt, a = foto.get(k);
    if (a === null || cuenta[k] > 1) return;
    var r = el.getBoundingClientRect();
    if (!r.height || r.bottom < 0 || r.top > alto) return;
    if (!a){ movidas.push([el]); return; }
    var dx = a.x - (r.left - c.left), dy = a.y - (r.top - c.top);
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
    movidas.push(Math.abs(dy) > alto / 2 ? [el] : [el, dx, dy]);
  });
  movidas.slice(0, FILAS_MAX).forEach(function(m){
    try {
      if (m.length === 1) limpiarAlAcabar(motion(m[0], { opacity:[0, 1] }, { duration:.18, ease:'easeOut' }), m[0], 'opacity');
      else limpiarAlAcabar(motion(m[0], { transform:['translate(' + Math.round(m[1]) + 'px,' + Math.round(m[2]) + 'px)', 'none'] }, { duration:.22, ease:[.2, .8, .2, 1] }), m[0], 'transform');
    } catch (_) {} // callado: si no se puede animar, la fila ya está en su sitio
  });
  return movidas.length;
}
function quitarSeccion(){ FIESTA_VISITA.clear(); FIESTA_SEC = null; var c = $('#capa-seccion'); c.hidden = true; c.innerHTML = ''; if ($('#capa-tarea').hidden){ document.documentElement.classList.remove('con-capa'); cifrasAlVolver(); } }
/* Lo que cambió mientras había una sección encima, se ve girar al volver (cuando acaba la transición). */
function cifrasAlVolver(){ if (PINTADO) setTimeout(function(){ if (!document.documentElement.classList.contains('con-capa')) pintarCifras(); }, 280); }
function cerradaTxt(i){ return (i.state_reason === 'not_planned' ? 'Cerrada sin hacer' : i.state_reason === 'duplicate' ? 'Cerrada como repetida' : 'Hecha') + (i.closed_at ? ' el ' + fmtCorta(deIso(diaLocal(i.closed_at))) : ''); }
var MAS_ABIERTO = false; /* «Más» de la ficha: se queda como lo dejó Jota mientras está en la app */
document.addEventListener('toggle', function(e){ if (e.target && e.target.id === 'th-mas' && !(e.target.open && e.target.dataset.porError === '1')){ MAS_ABIERTO = e.target.open; if (e.target.dataset.porError) e.target.dataset.porError = '2'; } }, true);
function pintarTarea(nn){
  var t = T(nn); if (!t) return false;
  var p = PROD[t.producto], capa = $('#capa-tarea'), f = estadoFecha(t), d = dias(t);
  var datos = [
    ['Producto', esc(p.nombre)],
    ['Fecha', t.f ? (t.f.sinDia ? 'En ' + MESES_L[t.f.mes] : esc(fmtCorta(t.f.d))) + (f && f.tarde ? ' · <span style="color:var(--tarde-texto)">' + (-d) + (d === -1 ? ' día' : ' días') + ' de trabajo tarde</span>' : '') +
      (f && f.mv ? '<br><span class="th-nota-fecha">' + esc(f.mv.largo) + '</span>' : '') + (f && !t.f.sinDia && sinFestivos(fEf(t)) ? '<br><span class="th-nota-fecha">' + esc(sinFestivos(fEf(t))) + '</span>' : '') : 'Sin fecha'],
    ['Urgencia', { urgente:'Urgente', pronto:'Pronto', 'algun-dia':'Algún día' }[t.urgencia] || 'Sin poner'],
    ['Le toca a', t.espera ? (t.espera === 'jota' ? 'Ti' : esc(NOMBRES[t.espera] || t.espera)) : (t.decidir ? 'Ti (decidir)' : 'Nadie en concreto')],
    ['Quién la hace', t.sinTi ? 'La IA, sola' : 'Hace falta alguien'],
    ['Tocada', esc(fmtCorta(deIso(t.actualizada)))]
  ];
  /* En días de trabajo (Jota, 6-dic): «Mañana» un viernes es el lunes; el lunes de fiesta, el martes; fin de mes, su último día de trabajo. */
  var hoy7 = sigLaborable(sumar(HOY, 1)), lunes = primerLaborableSemana(sumar(HOY, (8 - HOY.getDay()) % 7 || 7)), semana = sigLaborable(sumar(HOY, 7)), finMes = ultimoLaborableMes();
  /* De la ficha pintada de ESTA tarea (al volver de la ficha de otra, su texto no pasa a esta; revisor, 6-dic). */
  var pintada = $('#tarea-hoja') ? +$('#tarea-hoja').dataset.n : null, mismaFicha = pintada === nn;
  if (pintada != null && !mismaFicha && !$('#capa-tarea').hidden){
    if ($('#th-com')) BORRADOR_COM[pintada] = $('#th-com').value;
    if ($('#th-hazla')) BORRADOR_HAZLA[pintada] = $('#th-hazla').value;
  }
  var borrador = $('#th-com') && mismaFicha ? $('#th-com').value : (BORRADOR_COM[nn] || '');
  delete BORRADOR_COM[nn];
  if ($('#th-hazla') && mismaFicha) BORRADOR_HAZLA[nn] = $('#th-hazla').value;
  var sec = ruta.sec;
  capa.innerHTML = '<div class="velo" data-atras></div><article class="tarea-hoja" id="tarea-hoja" data-n="' + nn + '" role="dialog" aria-modal="true" aria-labelledby="th-titulo" style="--c:' + colorP(p.id) + ';--s:var(--s-' + p.id + ')">' +
    '<header class="hoja-cab" id="th-cab"><span class="agarradera" aria-hidden="true"></span><button class="btn btn-chico btn-atras" type="button" data-atras id="tarea-atras">' + ico('atras') + 'Atrás</button>' +
    '<nav class="migas" aria-label="Dónde estás"><button type="button" data-ir="inicio">Agenda</button><span aria-hidden="true">›</span>' + (sec && sec !== 'producto-' + p.id ? '<button type="button" data-atras>' + esc(infoSec(sec).nombre) + '</button><span aria-hidden="true">›</span>' : '') +
    '<button type="button" data-ir="producto-' + p.id + '">' + esc(p.nombre) + '</button><span aria-hidden="true">›</span><span class="yo">' + t.n + '</span></nav><span class="espacio"></span>' +
    '<a class="btn btn-chico btn-atras" href="' + TABLERO(t.n) + '" target="_blank" rel="noopener">Abrir en el tablero ' + ico('flecha') + '</a></header>' +
    '<div class="th-cuerpo"><div class="th-arriba">' + momo(colorP(p.id), 66, { id:'momo-tarea', estado:t.hecha ? 'hecho' : (!LIBRE && (t.urgencia === 'urgente' || esTarde(t)) ? 'falta' : '') }) +
    '<div style="min-width:0"><div class="chips">' + chipsDe(t) + '</div><h2 class="th-titulo" id="th-titulo">' + tituloT(t) + '</h2></div></div>' +
    errorFichaHTML(nn, false) +
    '<div id="th-resumen">' + resumenHTML(nn) + '</div>' +
    '<div id="th-preguntas">' + preguntasHTML(nn) + '</div>' +
    '<div id="th-propuestas">' + propuestasHTML(nn) + '</div>' +
    '<div class="th-bloque"><h3>¿Está hecha?</h3><div class="th-acciones">' + (t.hecha ? '<span class="chip" style="background:var(--ok);color:var(--momo-tinta)">' + (t.vista ? cerradaTxt(VISTAS.get(t.n) || {}) : 'Hecha') + '</span>' + (t.vista ? ((VISTAS.get(t.n) || {}).state_reason === 'not_planned' ? '<button class="btn" type="button" data-reabrir="' + t.n + '">Volver a abrirla</button>' : '') : '<button class="btn" type="button" id="th-deshacer">Deshacer</button>') : (t.tipo === 'foco' || t.tipo === 'ideas' || t.tipo === 'desbloquea') ? '<span class="th-nota" style="border:0;margin:0;padding:0">' + (t.tipo === 'foco' ? 'La tarea del foco la cierran las sesiones a final de mes.' : t.tipo === 'desbloquea' ? 'Es la lista de «Lo que más desbloquea»: no se cierra, la pone al día una sesión cada lunes.' : 'El cajón de ideas no se cierra: se vacía.') + '</span>' : noSeCierra(t) ? '<span class="th-nota" style="border:0;margin:0;padding:0">' + esc(txtNoCierra(t)) + '</span>' : '<button class="btn btn-lima" type="button" id="th-hecha">' + ico('check') + 'Marcar hecha</button>' + botonQuitar(t)) + '</div>' + (noSeCierra(t) ? '' : notaNoQuitar(t)) + '</div>' +
    /* Lo que se usa poco, plegado (Jota, 9-dic: «que sea todo lo más claro posible»). Los ids siguen dentro. */
    '<details class="plegado th-mas" id="th-mas"' + (MAS_ABIERTO ? ' open' : '') + '><summary><b>Más: los datos, aplazar, urgencia' + (t.hecha ? '' : ', que la haga Claude') + '</b></summary>' +
    '<div class="th-datos">' + datos.map(function(x){ return '<div class="th-dato"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div>' +
    (t.hecha || t.tipo === 'desbloquea' ? '' : '<div class="th-bloque" id="th-aplazar"><h3>Aplazar</h3><div class="fila-fechas">' +
      [[hoy7, +hoy7 === +sumar(HOY, 1) ? 'Mañana' : 'El ' + SEM_L[hoy7.getDay()]], [lunes, 'El ' + SEM_L[lunes.getDay()]], [semana, 'En una semana'], [finMes, 'Fin de mes']].filter(function(x, i, l){ /* un viernes, «mañana» y «el lunes» son el mismo día: un botón */ return x[0] && l.findIndex(function(y){ return y[0] && +y[0] === +x[0]; }) === i; }).map(function(x){ return '<button class="btn btn-chico" type="button" data-aplazar="' + iso(x[0]) + '">' + x[1] + ' <span class="mono" style="opacity:.7">' + fmtCorta(x[0]) + '</span></button>'; }).join('') +
      '<span class="otra-fecha"><label class="oculto" for="th-fecha">Otra fecha</label><input type="date" id="th-fecha" min="' + iso(HOY) + '" max="' + (HOY.getFullYear() + 3) + '-12-31" value="' + (t.f && !t.f.sinDia ? iso(t.f.d) : '') + '"><button class="btn btn-chico" type="button" id="th-fecha-ok">Aplazar a ese día</button></span></div></div>' +
    '<div class="th-bloque"><h3>Urgencia</h3><div class="seg" role="group" aria-label="Urgencia">' + [['urgente','Urgente'],['pronto','Pronto'],['algun-dia','Algún día']].map(function(x){ return '<button type="button" data-urg="' + x[0] + '" aria-pressed="' + (t.urgencia === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>') +
    (t.hecha || t.tipo === 'foco' || t.tipo === 'ideas' || t.tipo === 'desbloquea' || t.agente ? '' : '<div class="th-bloque"><h3>Que la haga Claude</h3>' + (t.enMarcha
      ? '<div class="th-acciones"><span class="chip ia">Claude está en ello</span></div><p class="th-nota">La está haciendo la rutina «Hazla ya». Cuando acabe, lo dice en la tarea.</p>'
      : t.hazla
      ? '<div class="th-acciones"><span class="chip ia">Pedido: Claude la hará</span><button class="btn btn-chico" type="button" data-hazla-quitar="' + t.n + '">Ya no</button></div><p class="th-nota">' + (RUTINA_HAZLA ? 'La recoge la rutina «Hazla ya» de Claude en la nube, con las reglas de siempre. Cómo va, en «Claude».' : 'Queda apuntado en la tarea. Todavía no hay quien lo recoja (falta poner la rutina): sigue en lo tuyo.') + '</p>'
      : '<label class="oculto" for="th-hazla">Instrucciones para Claude</label><textarea class="caja-texto" id="th-hazla" maxlength="4000" placeholder="Si quieres, cómo la quieres («hazla así…»). Si no, vacío.">' + esc(BORRADOR_HAZLA[t.n] || '') + '</textarea><div style="margin-top:10px"><button class="btn btn-lima" type="button" id="th-hazla-ok">🚀 Hazla ya</button></div><p class="th-nota">' + (RUTINA_HAZLA ? 'Claude la hace con las reglas de siempre: lo de riesgo (dinero, base de datos, fichajes, claves) no se publica sin tu OK. Te aviso al móvil cuando esté hecha y cuando se publique.' : 'Todavía no hay quien lo recoja: falta poner la rutina «Hazla ya». Si lo pides ahora, queda apuntado en la tarea.') + '</p>') + '</div>') +
    '</details>' +
    (t.hecha ? '' : '<div class="th-bloque" id="th-escribir"><h3>Escribir en la tarea</h3><label class="oculto" for="th-com">Escribe un comentario</label><textarea class="caja-texto" id="th-com" maxlength="20000" placeholder="Lo que quieras dejar dicho en esta tarea. Las sesiones lo leen como una instrucción tuya.">' + esc(borrador) + '</textarea><div style="margin-top:10px"><button class="btn btn-chico" type="button" id="th-com-guardar">Publicar en la tarea</button></div></div>') +
    '<div id="th-detalle">' + detalleHTML(nn) + '</div></div></article>';
  capa.hidden = false;
  document.documentElement.classList.add('con-capa');
  tacharHechas(capa);
  colocarErrorFicha(false);
  prepararArrastre($('#th-cab'), $('#tarea-hoja'));
  cargarDetalle(nn);
}
/* ---------- el texto y los comentarios de la tarea, leídos al abrirla ---------- */
var DET = new Map(), COMS_TODOS = {};
document.addEventListener('toggle', function(e){
  var d = e.target; if (!d || !d.matches || !d.matches('details[data-com]')) return;
  var id = d.dataset.com, nn = +d.dataset.comN, cuerpo = $('.texto-md', d);
  if (!d.open){ COM_ABIERTO.delete(id); return; }
  COM_ABIERTO.add(id);
  var x = DET.get(nn), c = x && x.coms && x.coms.find(function(y){ return String(y.id) === id; });
  if (c && cuerpo && !cuerpo.childNodes.length){ cuerpo.innerHTML = md(c.body); tacharHechas(cuerpo); }
}, true);
document.addEventListener('input', function(e){ var t = e.target; if (t && t.dataset && t.dataset.pregBorrador) BORRADOR_PREG[t.dataset.pregBorrador] = t.value; });
document.addEventListener('input', function(e){ var t = e.target; if (t && t.dataset && t.dataset.decBorrador) BORRADOR_DEC[t.dataset.decBorrador] = t.value; if (t && t.dataset && t.dataset.fqBorrador) BORRADOR_FQ[t.dataset.fqBorrador] = t.value; });
document.addEventListener('toggle', function(e){
  var d = e.target; if (!d || !d.matches || !d.matches('details[data-todo]')) return;
  var nn = +d.dataset.todo, c = $('.lt-cuerpo', d), x = DET.get(nn);
  if (!d.open){ TODO_ABIERTO.delete(nn); return; }
  TODO_ABIERTO.add(nn);
  if (c && !c.childNodes.length && x && x.estado === 'ok'){ c.innerHTML = todoHTML(x, String(x.issue.body || '').trim(), { plano:true, sinFicha:d.dataset.fuera === '1' }); tacharHechas(c); }
}, true);
document.addEventListener('toggle', function(e){ var d = e.target; if (d && d.matches && d.matches('details[data-tecnico]')){ if (d.open) TECNICO_ABIERTO.add(+d.dataset.tecnico); else TECNICO_ABIERTO.delete(+d.dataset.tecnico); } }, true);
document.addEventListener('toggle', function(e){ var d = e.target; if (d && d.matches && d.matches('details[data-ficha]')){ if (d.open) FICHA_ABIERTA.add(+d.dataset.ficha); else FICHA_ABIERTA.delete(+d.dataset.ficha); } }, true);
function quitarTarea(){ ERR_FICHA = null; var c = $('#capa-tarea'); c.hidden = true; c.innerHTML = ''; if ($('#capa-seccion').hidden){ document.documentElement.classList.remove('con-capa'); cifrasAlVolver(); } }

/* ================= navegación ================= */
var ruta = { sec:null, tarea:null }, origenClick = null, saltarVT = false, VT_UA = false, vtActual = null;
function rutaValida(h){ return h === 'inicio' || !!SECC[h] || (h.indexOf('producto-') === 0 && !!PROD[h.slice(9)]); }
function leerHash(){
  var h; try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (_){ h = ''; }
  if (ALIAS_ANCLA[h]) SALTAR = ALIAS_ANCLA[h];
  if (ALIAS_SEC[h]){ h = ALIAS_SEC[h]; try { history.replaceState(history.state, '', '#' + h); } catch (_){} } // callado: sin historial, se queda la ruta vieja, que también vale
  if (!h || h === 'inicio') return { sec:null, tarea:null };
  if (h === 'tetoca') return { sec:mejorTT(), tarea:null };
  var m = h.match(/^tarea-(\d{1,15})$/);
  /* Una que no está en lo leído no manda a la portada en silencio (Jota, 10-dic): se queda donde estaba y
     `pedirSiFalta` la trae o dice que no la encuentra. */
  if (m) return TTN.has(+m[1]) ? { sec:ruta.sec, tarea:+m[1] } : { sec:ruta.sec, tarea:ruta.tarea }; /* ni la ficha abierta se cierra (revisor) */
  if (rutaValida(h)) return { sec:h, tarea:null };
  return { sec:null, tarea:null };
}
function ir(h, origen){
  if (origen) origenClick = origen;
  var ancla = ALIAS_ANCLA[h] || null;
  h = ALIAS_SEC[h] || h;
  if (ancla && ruta.sec === h && ruta.tarea == null){ saltarA(ancla); return; } /* ya estás en ella: solo baja */
  SALTAR = ancla;
  if (h === 'tetoca'){ if (TE_TOCA.indexOf(ruta.sec) >= 0 && ruta.tarea == null) return; h = mejorTT(); }
  var actual = (location.hash || '').slice(1) || 'inicio';
  if (h === actual && !(h === 'inicio' && (ruta.sec || ruta.tarea))) return;
  /* d: cuántos pasos lleva desde la portada (la barra de abajo vuelve de una vez) */
  try { history.pushState({ agenda:1, d:h === 'inicio' ? 0 : ((history.state && history.state.agenda) ? (history.state.d == null ? 1 : history.state.d) : 0) + 1 }, '', '#' + h); } catch (_) { location.hash = h; return; }
  aplicarRuta(leerHash());
}
function abrirTarea(nn, origen){ ir('tarea-' + nn, origen); }
function atras(o){
  if (o && o.sinTransicion) saltarVT = true;
  if (history.state && history.state.agenda){ history.back(); return; }
  var padre = ruta.tarea != null ? (ruta.sec || 'inicio') : 'inicio';
  try { history.replaceState(null, '', '#' + padre); } catch (_) {}
  aplicarRuta(padre === 'inicio' ? { sec:null, tarea:null } : { sec:padre, tarea:null });
}
function visibleDe(lista){
  for (var i = 0; i < lista.length; i++){ var r = lista[i].getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) return lista[i]; }
  return null;
}
function origenTarea(nn){
  if (origenClick && origenClick.isConnected){ var o = origenClick.closest('[data-vt="t-' + nn + '"]'); if (o) return o; }
  var ctx = ruta.sec && $('#hoja') ? $('#hoja') : $('#inicio');
  return visibleDe($$('[data-vt="t-' + nn + '"]', ctx));
}
function aplicarRuta(nr){
  if (nr.tarea != null && !T(nr.tarea)) nr = { sec:nr.sec, tarea:null };
  var v = ruta, saltar = saltarVT, porUA = VT_UA;
  saltarVT = false; VT_UA = false; /* de un solo uso, también si no hay nada que cambiar */
  if (v.sec === nr.sec && v.tarea === nr.tarea){ if (SALTAR && nr.tarea == null){ saltarA(SALTAR); } SALTAR = null; return; }
  if (nr.tarea != null) SALTAR = null;
  /* Al cerrar una ficha y volver a su sección: lo que se dejó de repintar mientras escribías y un salto pedido con una
     ruta vieja se hacen ahora (revisor, R3-H3 y R3-H4). */
  else if (v.tarea != null && v.sec === nr.sec && nr.sec) setTimeout(function(){
    if (ruta.tarea != null) return;
    if (REPINTAR_AL_SALIR && !escribiendoEnSeccion()) refrescarDeFondo();
    if (SALTAR){ var sj = SALTAR; SALTAR = null; saltarA(sj); }
  }, 300);
  /* «Decidir ahora» pone esa carta arriba solo mientras se está en el mazo (revisor, 3-dic). */
  if (nr.sec !== 'decisiones'){ MAZO_PRIMERA = null; DESDE_FICHA = null; }
  /* Una vez por visita (el cambio de ruta puede llegar dos veces: popstate y hashchange). */
  if (nr.sec === 'claude'){ if (!CLD.dentro){ CLD.dentro = true; entrarClaude(); } } else CLD.dentro = false;
  if (nr.sec === 'informes'){ if (!INF.dentro){ INF.dentro = true; entrarInformes(); } }
  else if (nr.tarea == null && INF.dentro){ INF.dentro = false; INF.prev = vistoInformes(); } /* al salir, lo visto deja de ser «nuevo» */
  cerrarMenu();
  var usar = MOV() && typeof document.startViewTransition === 'function' && !saltar;
  var nombrados = [];
  function nombrar(el, nom){ if (el){ el.style.viewTransitionName = nom; nombrados.push(el); } }
  var tipo = 'otro';
  if (v.sec === nr.sec && v.tarea == null && nr.tarea != null) tipo = 'abreTarea';
  else if (v.sec === nr.sec && v.tarea != null && nr.tarea == null) tipo = 'cierraTarea';
  else if (v.tarea == null && nr.tarea == null && v.sec == null && nr.sec != null) tipo = 'abreSec';
  else if (v.tarea == null && nr.tarea == null && v.sec != null && nr.sec == null) tipo = 'cierraSec';
  /* En el móvil la rejilla no se fotografía para hundirla detrás (3-dic, suavidad): capturarla entera
     costaba un fotograma más al abrir. La sección sigue creciendo desde la baldosa que tocas. */
  var tarjeta = function(id){ return visibleDe($$((enMovil() ? '#rejilla' : '#pila') + ' [data-vt="sec-' + id + '"]')); };
  var origen = null;
  function cambio(){
    ruta = nr;
    nombrados.forEach(function(el){ el.style.viewTransitionName = ''; }); nombrados = [];
    if (tipo === 'abreSec'){ pintarSeccion(nr.sec); if (usar) nombrar($('#hoja'), 'hoja'); }
    else if (tipo === 'cierraSec'){ quitarSeccion(); if (usar){ nombrar(tarjeta(v.sec), 'hoja'); if (!enMovil()) nombrar($('#pila'), 'pila'); } }
    else if (tipo === 'abreTarea'){ pintarTarea(nr.tarea); if (usar) nombrar($('#tarea-hoja'), 'ficha'); }
    else if (tipo === 'cierraTarea'){ quitarTarea(); if (usar){ var ctx = nr.sec && $('#hoja') ? $('#hoja') : $('#inicio'); nombrar(visibleDe($$('[data-vt="t-' + v.tarea + '"]', ctx)), 'ficha'); } }
    else {
      if (nr.sec !== v.sec){ if (nr.sec) pintarSeccion(nr.sec); else quitarSeccion(); }
      if (nr.tarea != null) pintarTarea(nr.tarea); else quitarTarea();
    }
    colorBarra(); pintarPie();
  }
  function enfocar(){
    if (SALIR) marcarAlVolver();
    var f = nr.tarea != null ? $('#tarea-atras') : (nr.sec ? $('#hoja-atras') : null);
    if (f) f.focus({ preventScroll:true });
    else if (tipo === 'cierraSec'){ var t = tarjeta(v.sec) || (v.sec === 'avisos' ? $('#btn-avisos') : null); if (t) t.focus({ preventScroll:true }); } /* la campana no tiene baldosa: a su botón (R1-H7) */
    if (nr.sec === 'foco' && tipo !== 'cierraTarea' && tipo !== 'abreTarea'){}
  }
  if (!usar){
    cambio();
    /* Sin transiciones de vista (navegadores viejos): la hoja sube un poco, con Motion y en 0,22 s. */
    if (MOV() && !porUA){ var el = tipo === 'abreTarea' ? $('#tarea-hoja') : (tipo === 'abreSec' || (tipo === 'otro' && nr.sec) ? $('#hoja') : null); if (el && tipo !== 'cierraTarea' && tipo !== 'cierraSec'){ try { limpiarAlAcabar(motion(el, { transform:['translateY(40px) scale(.96)', 'none'] }, { duration:.22, ease:[.2, .8, .2, 1] }), el, 'transform'); } catch (_) {} } } // callado: si no se puede animar, la hoja ya está puesta
    enfocar(); setTimeout(colorBarra, 300); return;
  }
  if (tipo === 'abreSec'){ nombrar(tarjeta(nr.sec), 'hoja'); if (!enMovil()) nombrar($('#pila'), 'pila'); }
  else if (tipo === 'cierraSec'){ nombrar($('#hoja'), 'hoja'); }
  else if (tipo === 'abreTarea'){ origen = origenTarea(nr.tarea); nombrar(origen, 'ficha'); }
  else if (tipo === 'cierraTarea'){ nombrar($('#tarea-hoja'), 'ficha'); }
  if (vtActual){ try { vtActual.skipTransition(); } catch (_) {} }
  var vt, hecho = false;
  function cambioUnaVez(){ if (hecho) return; hecho = true; cambio(); }
  try { vt = document.startViewTransition(cambioUnaVez); }
  catch (_) { cambioUnaVez(); enfocar(); return; }
  vtActual = vt;
  /* Si la transición se salta (pestaña oculta, otra encima), sus promesas fallan: es normal, no un error. */
  try { vt.ready.catch(function(){}); if (vt.updateCallbackDone) vt.updateCallbackDone.catch(function(){}); } catch (_) {}
  vt.finished.then(fin, fin);
  /* si el navegador no pinta (pestaña en segundo plano), no se queda esperando: se salta la animación */
  setTimeout(function(){ if (!hecho){ try { vt.skipTransition(); } catch (_) {} setTimeout(function(){ if (!hecho){ cambioUnaVez(); fin(); } }, 250); } }, 500);
  function fin(){ nombrados.forEach(function(el){ el.style.viewTransitionName = ''; }); if (vtActual === vt) vtActual = null; enfocar(); colorBarra(); }
  origenClick = null;
}
/* Volver con el gesto del iPhone (deslizar desde el borde): Safari ya anima el cambio y no se pone otra
   transición encima (hasUAVisualTransition; donde no existe, como siempre). */
window.addEventListener('popstate', function(e){ if (e && e.hasUAVisualTransition){ saltarVT = true; VT_UA = true; } aplicarRuta(leerHash()); });
window.addEventListener('hashchange', function(){ aplicarRuta(leerHash()); pedirSiFalta(); });
/* Un enlace «…/panel/#tarea-N» con el panel ya abierto, a una tarea que no está en lo leído: se trae. */
function pedirSiFalta(){ var nn = tareaDeRuta(rutaActual()); if (nn && PINTADO && TAB && !T(nn)) abrirCerrada(nn, rutaActual()); }
/* La ruta como la lee leerHash (decodificada), y el número de tarea que lleva, si es uno de verdad (como mucho 15 cifras, como leerHash). */
function rutaActual(){ try { return decodeURIComponent((location.hash || '').slice(1)); } catch (_){ return ''; } } // callado: un «#» roto no lleva a ninguna parte, como en leerHash
function tareaDeRuta(h){ var m = String(h || '').match(/^tarea-(\d{1,15})$/); return m ? +m[1] : null; }

/* ================= salir sola de la tarea (Jota, 6-dic) =================
   «Cuando se toma una decisión, se aplaza, se comenta o se hace alguna interacción, que el panel salga solo
   de la tarea.» Cuando el tablero confirma lo que Jota hizo en la ficha, la ficha se cierra sola con la
   transición de siempre al revés (encoge hacia su fila). Al volver, la fila dice qué pasó: se tacha y se va
   (hecha), ya no está (quitada) o se marca con el aro lima (lo demás); la tostada dice qué se hizo. Si el
   tablero dice que no, la ficha se queda, con el error escrito en ella y lo escrito intacto. Lo que solo
   mira (desplegar, leer, abrir enlaces) no la cierra. Si Jota ya se fue a otro sitio, no se le mueve nada. */
var SALIR = null, ERR_FICHA = null, DESDE_FICHA = null;
/* Lo escrito y sin publicar en la ficha abierta (el cuadro de escribir o el de «Hazla ya»): con eso no se cierra. */
function textoSinPublicar(soloEscribir){ var a = $('#th-com'), b = $('#th-hazla'), c = $('#dc-extra'), q = $('#fq-extra'); return !!((a && a.value.trim()) || (c && c.value.trim()) || (q && q.value.trim()) || borradorFQ(ruta.tarea) || (!soloEscribir && b && b.value.trim())); }
/* Lo escrito en una pregunta numerada que se cerró sin enviar (revisor, 9-dic): también cuenta. */
function borradorFQ(nn){
  if (nn == null) return false;
  var d = datosContestar(nn), ns = d ? d.num.lista.map(function(p){ return nn + '-' + p.n; }) : [];
  return ns.some(function(k){ return String(BORRADOR_FQ[k] || '').trim(); }); /* el de una pregunta que ya no está no cuenta: no hay dónde verlo */
}
/* Vacía un cuadro solo si sigue diciendo lo que se publicó: lo que Jota escribió mientras tanto se queda
   (revisor, 6-dic). Se busca otra vez, por si la ficha se repintó mientras se esperaba al tablero. */
function vaciarSiIgual(sel, nn, publicado){ var a = $(sel); if (a && ruta.tarea === nn && a.value.trim() === publicado) a.value = ''; }
function salirDeTarea(nn, marca){
  if (ruta.tarea !== nn || $('#capa-tarea').hidden) return false;
  /* Con texto sin publicar, la ficha se queda: al cerrarla se perdería (revisor, 6-dic). */
  /* Con la tarea ya cerrada (hecha o quitada), «Hazla ya» no sirve: solo cuenta el cuadro de escribir. */
  if (textoSinPublicar(marca === 'tacha' || marca === 'va')){
    var a = $('#th-com'), g = a && a.value.trim() ? $('#th-com-guardar') : $('#th-hazla-ok');
    ponerErrorFicha('<b>Hecho, y te dejo en la tarea:</b> tienes algo escrito sin publicar. Publícalo o bórralo, y sales con «Atrás».', g, nn);
    return false;
  }
  /* Una salida ya en marcha (dos respuestas casi a la vez): un segundo «atrás» sacaría también de la lista. */
  if (SALIR && Date.now() - SALIR.cuando < 1500) return false;
  SALIR = { nn:nn, marca:marca || 'marca', cuando:Date.now() };
  atras();
  return true;
}
/* Al acabar de volver (después de la transición: si no, la marca saldría en la foto y no se vería). */
function marcarAlVolver(){
  var s = SALIR; if (!s) return;
  SALIR = null;
  /* Se volvió a otra ficha (se abrió desde un «#N» de esta): allí no hay fila que marcar, pero lo cerrado se relee. */
  if (ruta.tarea != null){ if (s.marca === 'tacha') refrescar(); return; }
  if (Date.now() - s.cuando > 5000) return; /* el cambio de ruta no llegó a tiempo: mejor nada que una marca a destiempo */
  if (s.marca === 'tacha'){
    $$('.tachable[data-n="' + s.nn + '"]').forEach(function(x){ if (x.dataset.tachada !== '1') tachar(x, true); });
    encoger(s.nn);
    setTimeout(function(){ try { refrescar(); } finally { desencoger(s.nn); } }, MOV() ? 850 : 0);
  } else if (s.marca === 'marca') marcarFila(s.nn);
}
/* El aro lima de «esto cambió» en la fila (con el movimiento quitado, el mismo aro quieto un rato). */
function marcarFila(nn){
  var ctx = ruta.sec && $('#hoja') ? $('#hoja') : $('#inicio');
  var f = visibleDe($$('[data-vt="t-' + nn + '"]', ctx)); if (!f) return;
  var cl = MOV() ? 'cambia' : 'marcada';
  f.classList.remove('cambia', 'marcada'); void f.offsetWidth; f.classList.add(cl);
  setTimeout(function(){ f.classList.remove(cl); }, MOV() ? 1300 : 2500);
}
/* El error, escrito también en la ficha (la tostada se va): arriba, debajo del título. */
/* `nuevo`: solo la primera vez se anuncia (role=alert); al repintar la ficha, el mismo texto sin volver a leerlo. */
function errorFichaHTML(nn, nuevo){ return ERR_FICHA && ERR_FICHA.nn === nn ? '<p class="th-error" id="th-error"' + (nuevo ? ' role="alert"' : '') + '>' + ERR_FICHA.html + '</p>' : ''; }
/* La tarea de la ficha donde está un botón (aunque esa ficha ya se haya repintado o cerrado). */
function fichaDeBoton(btn){ var h = btn && btn.closest ? btn.closest('#tarea-hoja') : null; return h && h.dataset.n ? +h.dataset.n : null; }
/* `nn`: la tarea de la acción. El error solo se escribe en SU ficha, si es la que está abierta (revisor, 6-dic: si
   Jota ya abrió otra, saldría en la equivocada). */
function ponerErrorFicha(html, btn, nn){
  if (nn == null) nn = fichaDeBoton(btn);
  if (nn == null || ruta.tarea !== nn || $('#capa-tarea').hidden) return;
  /* Se pone justo debajo del botón que falló, donde está Jota (no arriba del todo, fuera de la vista). */
  var k = btn && btn.dataset ? Object.keys(btn.dataset)[0] : null;
  ERR_FICHA = { nn:nn, html:html, ancla:btn && btn.id && btn.id !== 'tarea-hoja' ? '#' + btn.id : k && k !== 'n' ? '[data-' + k.replace(/[A-Z]/g, function(m){ return '-' + m.toLowerCase(); }) + ']' : null };
  quitarErrorViejo();
  var a = $('#tarea-hoja .th-arriba'); if (a) a.insertAdjacentHTML('afterend', errorFichaHTML(nn, true));
  colocarErrorFicha(true);
}
function textoPerdido(tx){ return '<b>Informe cerrado.</b> Tenías algo escrito sin publicar; un informe cerrado ya no lo admite. Tu texto, para que no se pierda: «' + esc(tx) + '»'; }
function quitarErrorViejo(){ var v = $('#th-error'); if (v && v.parentNode) v.parentNode.removeChild(v); }
function colocarErrorFicha(mirar){
  var v = $('#th-error'), an = ERR_FICHA && ERR_FICHA.ancla, b = null;
  try { b = v && an ? $('#tarea-hoja ' + an) : null; } catch (_){ b = null; } // callado: un selector raro deja el error arriba, que también se ve
  var caja = null;
  if (b){
    /* Lo que se repinta solo al releer (el resumen, las propuestas, lo leído) borraría el error: va justo antes. */
    var mas = b.closest('#th-mas'); if (mas && !mas.open && !mas.dataset.porError){ mas.dataset.porError = '1'; mas.open = true; } /* una vez por ficha, y sin cambiar lo que Jota prefiere */ /* un error dentro de «Más» cerrado no se vería (revisor, 9-dic) */
    var viva = b.closest('#th-resumen, #th-propuestas, #th-detalle');
    if (viva) caja = { el:viva, donde:'beforebegin' };
    else {
      /* Fuera de las filas de botones (una fila flexible lo pondría de lado). */
      var c = b;
      while (c.parentElement && c.parentElement.id !== 'tarea-hoja' && !c.parentElement.classList.contains('th-cuerpo') && /flex|grid|inline/.test(getComputedStyle(c.parentElement).display)) c = c.parentElement;
      caja = { el:c, donde:'afterend' };
    }
  }
  if (caja) caja.el.insertAdjacentElement(caja.donde, v);
  if (mirar && v && v.scrollIntoView) v.scrollIntoView({ block:'center', behavior:MOV() ? 'smooth' : 'auto' }); // al centro: abajo lo tapan los avisos
}
function quitarErrorFicha(){ ERR_FICHA = null; var v = $('#th-error'); if (v) v.remove(); }

/* ================= acciones sobre tareas =================
   Cada una escribe en el tablero de verdad. Mientras va, el botón dice que está en ello; si
   falla, se dice por qué y no se cambia nada en pantalla. «Deshacer» lo deshace también en el
   tablero (vuelve a abrir, devuelve la fecha o la urgencia, borra el comentario). */
var OCUPADO = {}, COM_CIERRE = {};
function ocupando(btn, si){ if (!btn) return; if (si && ruta.tarea != null && fichaDeBoton(btn) === ruta.tarea) quitarErrorFicha(); btn.disabled = !!si; btn.classList.toggle('en-ello', !!si); if (si) btn.setAttribute('aria-busy', 'true'); else btn.removeAttribute('aria-busy'); }
function avisoError(e, que, btn){
  var m = e && e.message ? e.message : 'Algo ha fallado.';
  if (e && e.tipo === 'red') m = 'Sin conexión: no se ha cambiado nada en el tablero.';
  tostada('<b>' + esc(que) + '.</b> ' + esc(m), { gesto:'falta' });
  /* Hecho desde la ficha: el error se queda escrito en ella (y lo que escribió Jota, donde estaba). */
  var nf = fichaDeBoton(btn);
  if (nf != null && nf === ruta.tarea) ponerErrorFicha('<b>' + esc(que) + '.</b> ' + esc(m) + (textoSinPublicar() ? ' Lo que escribiste sigue aquí.' : ''), btn, nf);
  if (e && e.tipo === 'llave') pantallaLlave(m);
}
function fresca(nn){ return TAB.tarea(nn).then(function(i){ if (i.state !== 'open') { var er = new Error('Esa tarea ya no está abierta en el tablero.'); er.tipo = 'datos'; er.cerrada = i; throw er; } return i; }); }
/* Lo que vuelve de cambiar una tarea (REST) no trae su último comentario ni desde cuándo espera a
   Jota: se conserva lo que ya se sabía, o una tarea contestada volvería a «te toca» al aplazarla
   (revisor, 3-dic). Y una lectura que empezó antes del cambio no lo pisa (CAMBIADAS). */
var CAMBIADAS = new Map();
function guardarIssue(i){
  if (i.state !== 'open') return;
  var v = ISSUES.get(i.number) || HECHAS_AQUI.get(i.number), r = recortar(i);
  if (v){ r.ultimo = v.ultimo; r.esperaDesde = v.esperaDesde; r.decidirDesde = v.decidirDesde; }
  ISSUES.set(i.number, r); CAMBIADAS.set(i.number, { i:r, cuando:Date.now() });
}

async function marcarHecha(nn, btn){
  if (HECHAS_AQUI.has(nn)) return;
  if (!ISSUES.has(nn)){ tostada('<b>Esa tarea ya no está abierta</b> en el tablero.', { gesto:'falta' }); return; }
  var tf = T(nn); if (tf && noSeCierra(tf)){ tostada('<b>No se marca hecha desde aquí.</b> ' + esc(txtNoCierra(tf)), { gesto:'falta' }); return; } /* publicado con fallo: si se cerrara, la alerta se iría con el fallo aún fuera (revisor, 9-dic) */
  if (OCUPADO[nn]){ tostada('<b>Un momento:</b> esa tarea aún se está cambiando.', { gesto:'falta' }); return; }
  OCUPADO[nn] = 1; ocupando(btn, true);
  vibrar(); /* aquí y no antes: solo si de verdad se marca (y aún dentro del toque) */
  var enFicha = ruta.tarea === nn && !$('#capa-tarea').hidden;
  var nota = enFicha && $('#th-com') ? $('#th-com').value.trim() : '';
  /* Desde la ficha solo se tacha la ficha: la fila se tacha al volver, donde se ve. */
  $$((enFicha ? '#tarea-hoja ' : '') + '.tachable[data-n="' + nn + '"]').forEach(function(s){ tachar(s, true); });
  encoger(nn);
  var cerrada;
  try {
    /* Fresca justo antes, como «Quitar»: si una sesión le acaba de poner «publicado con fallo», no se cierra (revisor, 9-dic). */
    /* Y si ya no está abierta (una sesión la cerró), no se vuelve a cerrar con un «Hecho» que no es verdad (fresca). */
    var fr = await fresca(nn);
    if (nombresEtq(fr).indexOf(ETQ.conFallo) >= 0) throw Object.assign(new Error(TXT_CON_FALLO), { tipo:'datos', fallo:fr });
    if (nombresEtq(fr).indexOf(ETQ.vuelve) >= 0) throw Object.assign(new Error(TXT_VUELVE), { tipo:'datos', fallo:fr });
    cerrada = await TAB.cerrar(nn);
  }
  catch (e){ if (enFicha) btn = btn || $('#th-hecha'); desencoger(nn); delete OCUPADO[nn]; ocupando(btn, false); $$('.tachable[data-n="' + nn + '"]').forEach(function(s){ var c = s.closest('.t-titulo,.th-titulo,.carta h3,.f-t,.fr-t') || s.parentElement; $$('.tachon', c).forEach(function(x){ x.remove(); }); });
    /* Lo leído dice que ya lleva «publicado con fallo»: se guarda, para que salga en la alerta y la ficha pierda «Marcar hecha» (revisor, 9-dic). */
    if (e.fallo){ guardarIssue(e.fallo); refrescar(); tostada('<b>No se ha cerrado.</b> ' + esc(TXT_CON_FALLO), { gesto:'falta' }); return; }
    /* Ya la cerró otra sesión: se dice así, y deja de salir como abierta (como «Quitar»). Con la ficha abierta, refrescar() ya lo dice y vuelve atrás. */
    if (e.cerrada){ ISSUES.delete(nn); CERRADAS.set(nn, recortar(e.cerrada)); var enLaFicha = ruta.tarea === nn && !$('#capa-tarea').hidden; refrescar(); if (!enLaFicha) tostada('<b>Ya estaba cerrada</b> en el tablero.', { gesto:'contenta' }); return; }
    avisoError(e, 'No se ha cerrado', btn); return; }
  var com = null, faltaNota = false;
  try { com = await TAB.comentar(nn, conMarca('✅ Hecho' + (nota ? ': ' + nota : '.') + ' Lo cerró Jota desde el panel.')); }
  catch (_){ faltaNota = true; }
  if (nota && com) vaciarSiIgual('#th-com', nn, nota); /* solo en su ficha y si sigue diciendo lo mismo */
  if (com) COM_CIERRE[nn] = com.id;
  var hh = recortar(cerrada), vv = ISSUES.get(nn);
  if (vv){ hh.ultimo = vv.ultimo; hh.esperaDesde = vv.esperaDesde; hh.decidirDesde = vv.decidirDesde; }
  hh.cerradaAqui = Date.now();
  ISSUES.delete(nn); HECHAS_AQUI.set(nn, hh); CERRADAS.set(nn, recortar(cerrada));
  DET.delete(nn);
  delete OCUPADO[nn];
  HECHO_VISTO = nn; fijarLottie($('#momo-tarea'), 'hecho'); /* la tarea ya está hecha: su Momo se queda con el ✓, no vuelve a «falta» */
  gesto($('#momo-tarea'), 'hecho'); gesto(narrador, 'hecho');
  var mp = $('#momo-portada'); if (mp) gesto(mp, 'hecho');
  var enFoco = metas().some(function(x){ return x.ns.indexOf(nn) >= 0; });
  tostada('<b>Hecho.</b> Cerrada en el tablero.' + (faltaNota ? ' No se pudo dejar la nota de cierre' + (nota && ruta.tarea !== nn ? ': «' + esc(nota) + '»' : '') + '.' : '') + (enFoco ? ' El marcador del foco se mueve.' : ''),
    { gesto:'hecho', deshacer:function(){ deshacerHecha(nn, com && com.id); } });
  /* Desde la ficha se vuelve sola a la lista y allí se tacha y se va (`marcarAlVolver`). Si no se pudo dejar
     la nota que escribió Jota, la ficha se queda: su texto sigue en el cuadro. */
  if (enFicha && faltaNota && nota) ponerErrorFicha('<b>Hecha</b>, pero no se pudo dejar tu nota en el tablero. Tu texto, para que no se pierda: «' + esc(nota) + '»', null, nn);
  else if (enFicha && salirDeTarea(nn, 'tacha')) return;
  /* Releer quita la fila (ya no está abierta); si alguna se queda (en «hechas»), vuelve a verse. */
  setTimeout(function(){ try { refrescar(); } finally { desencoger(nn); } }, MOV() ? 850 : 0);
}
/* «Deshacer» mientras la tarea aún se está cambiando: espera a que acabe (hasta 20 s) en vez de
   rendirse (#725). */
async function esperarLibre(nn){ for (var k = 0; k < 40 && OCUPADO[nn]; k++) await espera(500); return !OCUPADO[nn]; }
async function deshacerHecha(nn, comId){
  if (!(await esperarLibre(nn))){ tostada('<b>Esa tarea sigue cambiándose.</b> Prueba a deshacer otra vez en un momento.', { gesto:'falta' }); return; }
  OCUPADO[nn] = 1;
  try {
    var i = await TAB.reabrir(nn), notaQueda = false;
    if (comId){ try { await TAB.borrarComentario(comId); } catch (_){ notaQueda = true; } }
    guardarIssue(i); HECHAS_AQUI.delete(nn); CERRADAS.delete(nn); delete COM_CIERRE[nn]; DET.delete(nn);
    var txD = '<b>Deshecho.</b> Vuelve a estar abierta en el tablero.' + (notaQueda ? ' Pero no se pudo borrar la nota «✅ Hecho»: bórrala en el tablero o escribe que sigue abierta.' : '');
    tostada(txD, { gesto:notaQueda ? 'falta' : 'contenta' });
    refrescar();
    /* A medias, la ficha se queda con el aviso escrito: la tostada se va en unos segundos. */
    if (notaQueda) ponerErrorFicha(txD, $('#th-deshacer'), nn); else salirDeTarea(nn, 'marca');
  } catch (e){ avisoError(e, 'No se ha podido deshacer', ruta.tarea === nn ? $('#th-deshacer') : null); }
  delete OCUPADO[nn];
}
/* ================= quitar una tarea (Jota, 4-dic) =================
   «Quiero poder borrar las tareas del tablero con un botón o una pulsación larga sobre la tarjeta».
   No se borra (la llave no puede, y así se deshace): se cierra como «no se hace» con una nota de
   Jota. La tarjeta se va en el acto; si el tablero dice que no, vuelve y se dice por qué. Lo que no
   es de Jota no se quita (motivoNoQuitar). */
var QUITADAS = new Map(); /* nn → { i, cuando, enCurso, cerrada } */
(function(){
  var p = null, tragar = false, desplazado = 0; /* tragar: el clic de soltar ese mismo dedo, dure lo que dure */
  function cancelar(){ if (!p) return; clearTimeout(p.t); clearTimeout(p.t0); p.el.classList.remove('mantener'); p = null; }
  document.addEventListener('pointerdown', function(e){
    cancelar(); tragar = false;
    if (e.pointerType === 'mouse' || e.button > 0 || !TAB) return;
    if (Date.now() - desplazado < MANTENER.trasDesplazar) return;
    var el = e.target.closest('.ticket[data-vt^="t-"],.fila[data-vt^="t-"]'); if (!el) return;
    var ctl = e.target.closest('button,a,input,textarea,select,summary,label,[data-prop],[data-quitar]');
    if (ctl && !ctl.matches('.t-abrir,.f-t > button')) return; /* solo el título; nunca otro botón de la tarjeta */
    var nn = +el.dataset.vt.slice(2); if (!nn || !T(nn) || T(nn).hecha) return;
    p = { el:el, nn:nn, x:e.clientX, y:e.clientY };
    /* El tinte empieza un poco después: un toque normal no lo enseña. */
    p.t0 = setTimeout(function(){ if (p && p.el === el) el.classList.add('mantener'); }, 120);
    p.t = setTimeout(function(){
      if (!p || p.el !== el) return;
      var n = p.nn; el.classList.remove('mantener'); p = null; tragar = true;
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {} // callado: vibrar es un extra
      quitarDelTablero(n, null);
    }, MANTENER.ms);
  }, { passive:true });
  document.addEventListener('pointermove', function(e){ if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) cancelar(); }, { passive:true });
  ['pointerup', 'pointercancel'].forEach(function(t){ document.addEventListener(t, cancelar, true); });
  document.addEventListener('scroll', function(){ desplazado = Date.now(); cancelar(); }, { capture:true, passive:true });
  /* El clic que llega al soltar tras quitarla no abre nada, y el menú del sistema no sale. */
  document.addEventListener('click', function(e){ if (tragar && e.detail !== 0 && !(e.target.closest && e.target.closest('#panel-vibra,label[for="panel-vibra"]'))){ e.preventDefault(); e.stopPropagation(); tragar = false; } }, true);
  document.addEventListener('contextmenu', function(e){ if (p || tragar) e.preventDefault(); }, true);
})();

/* ================= refresco general ================= */
function refrescar(o){
  /* Dónde estaba cada fila de la sección, antes de tocar nada de la página: si se mira después de
     repintar la portada, el navegador tiene que colocarlo todo dos veces (medido: tirón de ~100 ms más). */
  var foto = !$('#capa-seccion').hidden ? fotoFilas($('#hoja-cuerpo')) : null;
  calcular();
  pintarCifras(); pintarPila();
  tacharHechas($('#inicio'));
  pintarInsignia();
  if (NARRADO) actualizarParte();
  if (!$('#capa-seccion').hidden){ if (escribiendoEnSeccion()) REPINTAR_AL_SALIR = true; else { REPINTAR_AL_SALIR = false; refrescarSeccion(Object.assign({}, o, { foto:foto })); } } /* escribiendo, al salir del campo */
  if (!$('#capa-tarea').hidden && ruta.tarea != null){
    if (!T(ruta.tarea) && QUITADAS.has(+ruta.tarea)) return; /* se acaba de quitar desde la ficha: ya vuelve atrás */
    if (!T(ruta.tarea)){ /* se cerró desde fuera (una sesión, el móvil): se dice y se vuelve atrás */
      tostada('<b>La tarea ' + (+ruta.tarea) + ' ya no está abierta</b> en el tablero.', { gesto:'contenta' });
      atras({ sinTransicion:true }); return;
    }
    var sc = $('#tarea-hoja').scrollTop; pintarTarea(ruta.tarea); $('#tarea-hoja').scrollTop = sc;
    /* El «✓» de la tarea hecha, una vez por ficha: no en cada lectura con la ficha abierta. */
    var mt = $('#momo-tarea'); if (mt && (HECHAS_AQUI.has(ruta.tarea) || VISTAS.has(ruta.tarea)) && HECHO_VISTO !== ruta.tarea){ HECHO_VISTO = ruta.tarea; gesto(mt, 'hecho'); }
  }
}

/* ================= buscador / hablar con Momo ================= */
var BUS = { items:[], sel:0 };
function intencion(q){
  var c = cuentas();
  function tiene(){ for (var i = 0; i < arguments.length; i++) if (q.indexOf(arguments[i]) >= 0) return true; return false; }
  if (tiene('decid', 'decis', 'elegir')) return { txt:'Tienes ' + n(c.dec) + ' decisiones en el mazo.', ir:'decisiones', et:'Ir al mazo' };
  if (tiene('foco', 'meta', 'mes')) return { txt:c.focoPct == null ? 'No puedo calcular el foco.' : 'El foco va al ' + n(c.focoPct + ' %') + ' (' + c.focoH + ' de ' + c.focoT + ' tareas).', ir:'foco', et:'Ver el marcador' };
  if (tiene('retras', 'tarde', 'atras', 'vencid')) return { txt:(LIBRE ? n(c.tarde.length) + ' ' + pasaron(c.tarde.length) + ', pero hoy no corre prisa. ' : 'Van ' + n(c.tarde.length) + ' con retraso. ') + (c.peor ? 'La mayoría, de ' + esc(PROD[c.peor].nombre) + '.' : ''), ir:'avisos', et:'Abrir la campana' };
  if (tiene('toca', 'hoy', 'que hago', 'pendiente', 'mio')) return { txt:cuantasTeTocan(), ir:'tetoca', et:'Ver lo que te toca' };
  if (tiene('semana', 'hech', 'cerr')) return { txt:'En siete días se cerraron ' + n(c.semana) + ' tareas, ' + n(c.hoy) + ' hoy.', ir:'avisos', et:'Ver lo hecho' };
  if (tiene('fecha', 'calend', 'vence', 'viene', 'cuando')) return { txt:'Te enseño el calendario.', ir:'fechas', et:'Abrir las fechas' };
  if (tiene('informe', 'programad', 'rutina', 'propuest')) return { txt:'Las tareas programadas y lo que proponen sus informes.', ir:'informes', et:'Abrir los informes' };
  if (tiene('idea', 'cajon')) return { txt:'Los cajones de ideas, por producto.', ir:'ideas', et:'Abrir las ideas' };
  return null;
}
function buscar(qq){
  var q = norm(qq).trim(), palabras = q.replace(/[¿?¡!.,]/g, ' ').split(/\s+/).filter(Boolean), res = [];
  var it = qq.trim() ? intencion(q) : null;
  /* «apunta …», «anota …», «recuérdame …»: lo primero, apuntarlo en el buzón. */
  if (/^\s*(?:oye\s*,?\s*)?(?:momo\s*,?\s*)?(?:ap[uú]nta|anota|recu[eé]rdame)/i.test(qq)){
    var lo = qq.trim();
    res.push({ g:'Momo dice', momo:'Lo apunto en el buzón: «' + esc(tituloDeApunte(lo) || '…') + '».', t:'Apuntarlo', d:'buzón', ico:'sube', hacer:function(){ abrirApuntar(lo.replace(/^\s*(?:oye\s*,?\s*)?(?:momo\s*,?\s*)?(?:ap[uú]nta(?:me)?|anota(?:me)?|recu[eé]rdame)\s*(?:que\s+)?[:,]?\s*/i, '')); } });
    it = null;
  }
  if (it) res.push({ g:'Momo dice', momo:it.txt, t:it.et, d:'', hacer:function(){ ir(it.ir); } });
  function casa(txt){ var k = norm(txt); return palabras.every(function(w){ return k.indexOf(w) >= 0; }); }
  if (!palabras.length){
    res.push({ g:'Ir a', t:'Te toca', d:'todo lo tuyo en una lista: tu OK, decidir, recados e informes', ico:'bandeja', hacer:function(){ ir('tetoca'); } });
    ['foco','decisiones','hoja','fechas','avisos','ideas','claude','informes'].forEach(function(id){ res.push({ g:'Ir a', t:SECC[id].nombre, d:'', ico:SECC[id].ico, hacer:function(){ ir(id); } }); });
    D.productos.forEach(function(p){ res.push({ g:'Productos', t:p.nombre, d:p.que, c:p.id, hacer:function(){ ir('producto-' + p.id); } }); });
    return res;
  }
  if (casa('Te toca') || casa('bandeja')) res.push({ g:'Ir a', t:'Te toca', d:'todo lo tuyo en una lista: tu OK, decidir, recados e informes', ico:'bandeja', hacer:function(){ ir('tetoca'); } });
  Object.keys(SECC).forEach(function(id){ if (casa(SECC[id].nombre)) res.push({ g:'Ir a', t:SECC[id].nombre, d:'', ico:SECC[id].ico, hacer:function(){ ir(id); } }); });
  D.productos.forEach(function(p){ if (casa(p.nombre + ' ' + p.que + ' ' + p.id)) res.push({ g:'Productos', t:p.nombre, d:p.que, c:p.id, hacer:function(){ ir('producto-' + p.id); } }); });
  var num = q.replace(/^#/, '');
  var ts = TT.filter(function(t){ return String(t.n) === num || casa(t.t + ' ' + PROD[t.producto].nombre); })
    .sort(function(a, b){ return (String(b.n) === num) - (String(a.n) === num) || (a.hecha - b.hecha) || puntos(b) - puntos(a) || b.n - a.n; }).slice(0, 10);
  ts.forEach(function(t){ var f = estadoFecha(t); res.push({ g:'Tareas', n:t.n, t:t.t, d:t.hecha ? 'hecha' : (f ? f.txt : ''), c:t.producto, hacer:function(){ abrirTarea(t.n); } }); });
  D.hechas.filter(function(h){ return !TTN.has(h.n) && (String(h.n) === num || casa(h.t + ' ' + PROD[h.producto].nombre)); }).slice(0, 6).forEach(function(h){ res.push({ g:'Cerradas esta semana', n:h.n, t:h.t, d:'cerrada el ' + fmtCorta(deIso(h.cerrada)), c:h.producto, hacer:function(){ window.open(TABLERO(h.n), '_blank', 'noopener,noreferrer'); } }); });
  if (!res.length) res.push({ g:'Momo dice', momo:'No encuentro nada con «' + esc(qq.trim()) + '». Prueba con un número de tarea, un producto o «¿qué me toca?».', t:'Ver lo que te toca', hacer:function(){ ir('tetoca'); } });
  return res;
}
function resaltar(sel){ setTimeout(function(){ var el = $(sel); if (!el) return; el.scrollIntoView({ block:'center', behavior:MOV() ? 'smooth' : 'auto' }); if (el.animate && MOV()) el.animate([{ transform:'translate(0,0)' }, { transform:'translate(-3px,-3px)' }, { transform:'translate(0,0)' }], { duration:500, iterations:2 }); el.style.outline = '3px solid var(--lima)'; setTimeout(function(){ el.style.outline = ''; }, 2200); }, 600); }
function pintarBusqueda(){
  var q = $('#buscar-entrada').value, res = buscar(q), g = null, html = '';
  BUS.items = res.filter(function(r){ return r.hacer; });
  if (BUS.sel >= BUS.items.length) BUS.sel = 0;
  var idx = 0;
  res.forEach(function(r){
    if (r.g !== g){ g = r.g; html += '<div class="p-grupo">' + esc(g) + '</div>'; }
    if (r.momo) html += '<div class="p-momo">' + momo('var(--lima)', 40, { vivo:false, estado:'contenta', clave:'buscar' }) + '<div class="burbuja">' + r.momo + '</div></div>';
    var i = idx++;
    html += '<button class="p-item" type="button" role="option" id="p-op-' + i + '" data-p="' + i + '" aria-selected="' + (i === BUS.sel) + '">' +
      (r.c ? '<span class="punto-color" style="--c:' + colorP(r.c) + '"></span>' : (r.ico ? ico(r.ico) : ico('sube'))) +
      (r.n ? '<span class="pi-n">' + r.n + '</span>' : '') + '<span class="pi-t">' + esc(r.t) + '</span>' + (r.d ? '<span class="pi-d">' + esc(r.d) + '</span>' : '') + '</button>';
  });
  $('#buscar-res').innerHTML = html;
  $('#buscar-entrada').setAttribute('aria-activedescendant', 'p-op-' + BUS.sel);
}
var focoAntesBuscar = null;
function abrirBuscador(texto){
  var b = $('#buscador'); focoAntesBuscar = document.activeElement;
  b.hidden = false; BUS.sel = 0;
  $('#buscar-entrada').value = texto || '';
  pintarBusqueda();
  $('#buscar-entrada').focus();
  gesto($('#momo-buscador'), 'parpadea');
}
function cerrarBuscador(){ $('#buscador').hidden = true; if (focoAntesBuscar && focoAntesBuscar.focus && focoAntesBuscar.isConnected) focoAntesBuscar.focus({ preventScroll:true }); }
function elegirBusqueda(i){ var r = BUS.items[i]; if (!r) return; $('#buscador').hidden = true; r.hacer(); }

/* ================= eventos ================= */
document.addEventListener('click', function(e){
  var el;
  if (MENU && !e.target.closest('.menu-foco') && !e.target.closest('[data-foco-idea],[data-foco-cajon]')) cerrarMenu();
  /* Un enlace a una tarea que no está en lo leído (cerrada hace más de una semana) se abre aquí, tachada
     y con lo que se decidió, no en GitHub, donde su ficha parece pendiente (#70, 3-dic). */
  if ((el = e.target.closest('a[data-ref]'))){
    var nr = +el.dataset.ref;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || INTERNAS().indexOf(nr) >= 0) return; /* lo de siempre: GitHub */
    e.preventDefault(); if (TTN.has(nr)) abrirTarea(nr, el); else abrirDeEnlace(nr, el); return;
  }
  if ((el = e.target.closest('[data-meta]'))){ pasarAlFoco(el.dataset.idea, +el.dataset.meta); return; }
  if ((el = e.target.closest('[data-resp]'))){ responder(+el.dataset.resp); return; }
  if ((el = e.target.closest('[data-hecha]'))){ marcarHecha(+el.dataset.hecha, el); return; }
    if ((el = e.target.closest('[data-tarea]'))){ abrirTarea(+el.dataset.tarea, el); return; }
  if ((el = e.target.closest('[data-atras]'))){ atras(); return; }
  if ((el = e.target.closest('[data-nv-ver]'))){ abrirNv(el.dataset.nvVer || null); return; }
  if ((el = e.target.closest('[data-ir]'))){ var an = el.dataset.ancla; ir(el.dataset.ir, el); if (an) setTimeout(function(){ irA(an); }, 420); return; }
  if ((el = e.target.closest('[data-buscar]'))){ abrirBuscador(); return; }
  if ((el = e.target.closest('[data-cal-dia]'))){ CAL.dia = CAL.dia === el.dataset.calDia ? null : el.dataset.calDia; refrescarSeccion(); var fd = $('#fechas-dia'); if (fd && innerWidth < 760) fd.scrollIntoView({ behavior:MOV() ? 'smooth' : 'auto', block:'start' }); return; }
  if ((el = e.target.closest('[data-cal-mes]'))){ var dm = +el.dataset.calMes; if (dm === 0){ CAL.y = HOY.getFullYear(); CAL.m = HOY.getMonth(); } else { var nd = new Date(CAL.y, CAL.m + dm, 1); CAL.y = nd.getFullYear(); CAL.m = nd.getMonth(); } refrescarSeccion(); return; }
  if ((el = e.target.closest('[data-cajon]'))){ CAJON_ABIERTO[el.dataset.cajon] = !CAJON_ABIERTO[el.dataset.cajon]; refrescarSeccion(); return; }
  if ((el = e.target.closest('[data-foco-idea]'))){ menuFoco(el, el.dataset.focoIdea); return; }
  if ((el = e.target.closest('[data-foco-cajon]'))){ menuFoco(el, el.dataset.focoCajon); return; }
  if (e.target.closest('[data-recargar]') || e.target.closest('#foto')){ cargar(); return; }
  if (e.target.closest('[data-desconectar]')){ desconectar(); return; }
  if (e.target.closest('[data-movimiento]')){ cambiarMovimiento(); return; }
  if ((el = e.target.closest('[data-avisos]'))){ avisos(el.dataset.avisos, el); return; }
  if ((el = e.target.closest('[data-hoja-casilla]'))){ guardarRecado(el.dataset.hojaCasilla, true); return; }
  if ((el = e.target.closest('[data-hoja-guardar]'))){ guardarRecado(el.dataset.hojaGuardar, false); return; }
  if (e.target.closest('[data-inf-releer]')){ INF.error = null; leerInformesPanel(true); refrescarSeccion(); return; }
  if ((el = e.target.closest('[data-saltar]'))){ saltarA(el.dataset.saltar); return; }
  if (e.target.closest('[data-imprimir]')){ try { window.print(); if (navigator.standalone) tostada('Si no se abre la impresión, abre el panel en Safari y usa «Compartir → Imprimir».'); } catch (_){ tostada('<b>Este aparato no deja imprimir desde aquí.</b> Usa «Compartir → Imprimir» del navegador.', { gesto:'falta' }); } return; } // callado: el motivo va en la tostada
  if ((el = e.target.closest('[data-inf-abrir]'))){ var ni = +el.dataset.infAbrir; if (T(ni)) abrirTarea(ni, el); else abrirDeEnlace(ni, el); return; }
  if ((el = e.target.closest('[data-inf-cerrar]'))){ cerrarInformeAMano(+el.dataset.infCerrar, el); return; }
  if ((el = e.target.closest('[data-prop]'))){ var pp = el.dataset.prop.split(':'); responderPropuesta(+pp[0], +pp[1], pp[2], el.dataset.propT, el); return; }
  if (e.target.closest('[data-avance-releer]')){ leerAvance(true); return; }
  if (e.target.closest('[data-claude-releer]')){ leerPedidosPanel(true); return; }
  if (e.target.closest('[data-hoja-releer]')){ leerHojaPanel(true); return; }
  if (e.target.closest('[data-racha-releer]')){ leerRacha(true); return; }
  if ((el = e.target.closest('[data-desb-compartir]'))){ compartirDesb(el.dataset.desbCompartir, el); return; }
  if ((el = e.target.closest('[data-hoja-copiar]'))){ var rh = itemHoja(el.dataset.hojaCopiar); if (rh.x){ var bt = el; (navigator.clipboard ? navigator.clipboard.writeText(rh.x.msg) : Promise.reject()).then(function(){ bt.textContent = 'Copiado'; }, function(){ var pre = bt.previousElementSibling, rg = document.createRange(); rg.selectNodeContents(pre); var sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); bt.textContent = 'Seleccionado: cópialo'; }); setTimeout(function(){ bt.textContent = 'Copiar el texto'; }, 2500); } return; }
  if ((el = e.target.closest('#th-hazla-ok'))){ hazlaYa(ruta.tarea, el); return; }
  if ((el = e.target.closest('[data-salud-mirar]'))){ mirarSaludAhora(el); return; }
  if ((el = e.target.closest('[data-salud-tarea]'))){ abrirTareaSalud(el.dataset.saludTarea, el); return; }
  if ((el = e.target.closest('[data-tu-hazla]'))){ hazlaYa(+el.dataset.tuHazla, el); return; }
  if ((el = e.target.closest('[data-tu-hecha]'))){ marcarHecha(+el.dataset.tuHecha, el); return; }
  if ((el = e.target.closest('[data-tu-decidir]'))){
    MAZO_PRIMERA = +el.dataset.tuDecidir;
    /* Desde la ficha: al decidir, se vuelve a donde estaba antes de abrirla (salir sola de la tarea). */
    DESDE_FICHA = ruta.tarea === MAZO_PRIMERA && history.state && history.state.agenda ? { nn:MAZO_PRIMERA, d:history.state.d } : null;
    ir('decisiones', el); return;
  }
  if ((el = e.target.closest('[data-filtro-prod]'))){ var fp = el.dataset.filtroProd.split(':'); FILTRO_PROD[fp[0]] = fp[1];
    var secF = el.closest('.filtros-prod').nextElementSibling; if (secF) secF.dataset.filtro = fp[1];
    $$('[data-filtro-prod]', el.parentNode).forEach(function(b){ b.setAttribute('aria-pressed', String(b === el)); }); return; }
  if ((el = e.target.closest('[data-tu-ir]'))){ if ($('#th-mas')) $('#th-mas').open = true; irA(el.dataset.tuIr, 'button'); return; }
  /* «Dar el OK» y «Escribir lo que decides» no publican nada: dejan el texto en el cuadro y Jota lo publica. */
  if ((el = e.target.closest('[data-tu-escribir]'))){ var ca = $('#th-com'); if (ca && el.dataset.tuEscribir && ca.value.indexOf(el.dataset.tuEscribir) < 0) ca.value = ca.value.trim() ? ca.value.trim() + '\n\n' + el.dataset.tuEscribir : el.dataset.tuEscribir; irA('th-escribir', '#th-com'); return; }
  if ((el = e.target.closest('[data-hazla-quitar]'))){ quitarHazla(+el.dataset.hazlaQuitar, null); return; }
  if ((el = e.target.closest('[data-inf-preg-ok]'))){ var ck = el.dataset.infPregClave, pin = $('[id="inf-preg-' + ck + '"]'), rf = (cuentasInformes() || { est:[] }).est.filter(function(x){ return x.clave === ck; })[0]; if (pin) INF_PREG.dicho = pin.value; lanzarAgente(AGENTE_PREGUNTA.id, el, +el.dataset.infPregOk, ck, rf ? rf.nombre : null); return; }
  if ((el = e.target.closest('[data-inf-preg]'))){ INF_PREG = { clave:el.dataset.infPreg || null, dicho:'' }; refrescarSeccion(); var pq = INF_PREG.clave && $('[id="inf-preg-' + INF_PREG.clave + '"]'); if (pq) pq.focus(); return; }
  if ((el = e.target.closest('[data-agente-ok]'))){ lanzarAgente(el.dataset.agenteOk, el); return; }
  if ((el = e.target.closest('[data-agente]'))){ if ((el.dataset.agente || null) !== AGN.abierto) AGN.dicho = ''; AGN.abierto = el.dataset.agente || null; refrescarSeccion(); AGN.dicho = AGN.abierto ? AGN.dicho : ''; var ad = $('#agente-dicho'); if (ad) ad.focus(); return; }
  if ((el = e.target.closest('[data-agente-ver]'))){ verResultado(+el.dataset.agenteVer); return; }
  if (e.target.closest('#btn-apuntar') || e.target.closest('#fab-apuntar')){ abrirApuntar(''); return; }
  if (e.target.closest('[data-cerrar-apuntar]')){ cerrarApuntar(); return; }
  if ((el = e.target.closest('#apuntar-voz'))){ dictar(el); return; }
  if ((el = e.target.closest('#apuntar-ok'))){ apuntar(el); return; }
  if ((el = e.target.closest('[data-apuntar-prod]'))){ var pr = el.dataset.apuntarProd; AP_N.prod = AP_N.prod === pr ? null : pr; $$('[data-apuntar-prod]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.apuntarProd === AP_N.prod)); }); return; }
  if ((el = e.target.closest('[data-visto]'))){ marcarVisto(el.dataset.visto.split(' ').filter(Boolean)); return; }
  if ((el = e.target.closest('[data-visto-al-abrir]'))){ marcarVisto([el.dataset.vistoAlAbrir]); abrirTarea(+el.dataset.abrir, el); return; }
  if ((el = e.target.closest('[data-releer]'))){ cargarDetalle(+el.dataset.releer, true); pintarDetalle(+el.dataset.releer); return; }
  if ((el = e.target.closest('[data-coms-todos]'))){ COMS_TODOS[+el.dataset.comsTodos] = 1; pintarDetalle(+el.dataset.comsTodos); return; }
  if (e.target.closest('#llave-conectar')){ conectar(); return; }
  if ((el = e.target.closest('[data-dec]'))){ accionMazo(el.dataset.dec); return; }
  if ((el = e.target.closest('[data-letra]'))){ var c = $('#carta-top'); if (c){ c.dataset.eleccion = el.dataset.letra; $$('[data-letra]', c).forEach(function(b){ b.setAttribute('aria-pressed', b === el); }); var it = $('#decidir-texto'); if (it) it.value = ''; } return; }
  if (e.target.closest('#decidir-ok')){ accionMazo('apuntar'); return; }
  if (e.target.closest('#decidir-no')){ var c2 = $('#carta-top'); if (c2) c2.classList.remove('decidiendo'); return; }
  if ((el = e.target.closest('[data-bandeja]'))){ BANDEJA = BANDEJA === el.dataset.bandeja ? null : el.dataset.bandeja; refrescarSeccion(); return; }
  if ((el = e.target.closest('[data-devolver]'))){ delete E.lunes[+el.dataset.devolver]; guardar(); tostada('<b>De vuelta al mazo.</b>', { gesto:'contenta' }); refrescar({ cartaNueva:true }); return; }
  if ((el = e.target.closest('#th-fecha-ok'))){ aplazar(ruta.tarea, ($('#th-fecha') || {}).value, el); return; }
  if ((el = e.target.closest('[data-aplazar]'))){ aplazar(ruta.tarea, el.dataset.aplazar, el); return; }
  if ((el = e.target.closest('[data-urg]'))){ if (el.getAttribute('aria-pressed') !== 'true') cambiarUrgencia(ruta.tarea, el.dataset.urg, el); return; }
  if ((el = e.target.closest('#th-hecha'))){ marcarHecha(ruta.tarea, el); return; }
  if ((el = e.target.closest('[data-quitar]'))){ quitarDelTablero(+el.dataset.quitar, el); return; }
  if ((el = e.target.closest('[data-reabrir]'))){ reabrirSinHacer(+el.dataset.reabrir, el); return; }
  if (e.target.closest('#th-deshacer')){ deshacerHecha(ruta.tarea, COM_CIERRE[ruta.tarea]); return; }
  if ((el = e.target.closest('#th-com-guardar'))){ comentar(ruta.tarea, el); return; }
  if ((el = e.target.closest('[data-preg-ir]'))){ PREG[ruta.tarea] = +el.dataset.pregIr; pintarPreguntas(ruta.tarea); return; }
  if ((el = e.target.closest('[data-preg-op]'))){ var kq = ruta.tarea + ':' + (PREG[ruta.tarea] || 1); PREG_ELEG[kq] = PREG_ELEG[kq] === el.dataset.pregOp ? '' : el.dataset.pregOp; pintarPreguntas(ruta.tarea); return; }
  if ((el = e.target.closest('[data-preg-ok]'))){ contestarPregunta(ruta.tarea, el.dataset.pregOk, el); return; }
  if ((el = e.target.closest('[data-preg-nolose]'))){ contestarPregunta(ruta.tarea, 'nolose', el); return; }
  if ((el = e.target.closest('[data-dec-op]'))){ contestarTarea(ruta.tarea, 'letra', el.dataset.decOp, el); return; }
  if ((el = e.target.closest('[data-dec-nolose]'))){ contestarTarea(ruta.tarea, 'nolose', '', el); return; }
  if ((el = e.target.closest('[data-dec-enviar]'))){ contestarTarea(ruta.tarea, 'texto', '', el); return; }
  if ((el = e.target.closest('[data-fq-abrir]'))){ abrirNumerada(ruta.tarea, +el.dataset.fqAbrir); return; }
  if ((el = e.target.closest('[data-fq-op]'))){ contestarNumerada(ruta.tarea, +el.closest('[data-fq]').dataset.fq, 'letra', el.dataset.fqOp, el); return; }
  if ((el = e.target.closest('[data-fq-nolose]'))){ contestarNumerada(ruta.tarea, +el.closest('[data-fq]').dataset.fq, 'nolose', '', el); return; }
  if ((el = e.target.closest('[data-fq-enviar]'))){ contestarNumerada(ruta.tarea, +el.closest('[data-fq]').dataset.fq, 'texto', '', el); return; }
  if ((el = e.target.closest('[data-preg-luego]'))){ preguntaLuego(ruta.tarea); return; }
  if ((el = e.target.closest('[data-p]'))){ elegirBusqueda(+el.dataset.p); return; }
  if (e.target.closest('[data-cerrar-buscador]') || e.target.closest('#cerrar-buscador')){ cerrarBuscador(); return; }
});
document.addEventListener('keydown', function(e){ if (e.target && e.target.id === 'llave-entrada' && e.key === 'Enter'){ e.preventDefault(); conectar(); } });
/* Lo que Jota escribe en una nota de la hoja se guarda como borrador al teclear; al salir del cuadro,
   si llegó algo mientras escribía, se repinta. */
document.addEventListener('input', function(e){ var t = e.target; if (t && t.dataset && t.dataset.hojaNota) HJ.notas[t.dataset.hojaNota] = t.value; });
/* Al imprimir la «Hoja», los pasos («Cómo») de cada recado salen abiertos, y al acabar se dejan como estaban. */
var CERRADOS_AL_IMPRIMIR = [];
addEventListener('beforeprint', function(){ CERRADOS_AL_IMPRIMIR = $$('.hp-recados details:not([open])'); CERRADOS_AL_IMPRIMIR.forEach(function(d){ d.open = true; }); });
addEventListener('afterprint', function(){ CERRADOS_AL_IMPRIMIR.forEach(function(d){ d.open = false; }); CERRADOS_AL_IMPRIMIR = []; });
document.addEventListener('focusout', function(){ if (REPINTAR_AL_SALIR) setTimeout(function(){ if (REPINTAR_AL_SALIR && !escribiendoEnSeccion() && ruta.tarea == null) refrescarDeFondo(); }, 150); });
$('#buscar-entrada').addEventListener('input', function(){ BUS.sel = 0; pintarBusqueda(); });
$('#buscar-entrada').addEventListener('keydown', function(e){
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    e.preventDefault(); var k = BUS.items.length; if (!k) return;
    BUS.sel = (BUS.sel + (e.key === 'ArrowDown' ? 1 : -1) + k) % k;
    $$('.p-item').forEach(function(b, i){ b.setAttribute('aria-selected', i === BUS.sel); });
    var s = $('#p-op-' + BUS.sel); if (s) s.scrollIntoView({ block:'nearest' });
    $('#buscar-entrada').setAttribute('aria-activedescendant', 'p-op-' + BUS.sel);
  } else if (e.key === 'Enter'){ e.preventDefault(); elegirBusqueda(BUS.sel); }
});
$('#abrir-buscador').addEventListener('click', function(){ abrirBuscador(); });
$('#btn-avisos').addEventListener('click', function(e){ ir('avisos', e.currentTarget); });
$('#ir-inicio').addEventListener('click', function(){ if (ruta.sec || ruta.tarea) ir('inicio'); else window.scrollTo({ top:0, behavior:MOV() ? 'smooth' : 'auto' }); });
$('#btn-tema').addEventListener('click', function(){
  var oscuro = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  E.tema = oscuro ? 'light' : 'dark'; document.documentElement.dataset.theme = E.tema; guardar(); colorBarra(); TIRA_PREP = 0; setTimeout(prepararTira, 1500);
  gesto(narrador, 'parpadea');
});
document.addEventListener('keydown', function(e){
  var k = (e.key || '').toLowerCase();
  if ((e.metaKey || e.ctrlKey) && k === 'k'){ e.preventDefault(); if ($('#buscador').hidden) abrirBuscador(); else cerrarBuscador(); return; }
  if (e.key === 'Escape'){
    if (AP_N.abierta){ e.preventDefault(); cerrarApuntar(); return; }
    if (!$('#buscador').hidden){ e.preventDefault(); cerrarBuscador(); return; }
    if (MENU){ cerrarMenu(); return; }
    var c = $('#carta-top'); if (c && c.classList.contains('decidiendo')){ c.classList.remove('decidiendo'); return; }
    if (ruta.tarea != null || ruta.sec){ e.preventDefault(); atras(); }
    return;
  }
  var t = e.target, escribe = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  if (AP_N.abierta && e.key === 'Enter' && (e.metaKey || e.ctrlKey)){ e.preventDefault(); if (!e.repeat) apuntar($('#apuntar-ok')); return; }
  if (escribe || e.metaKey || e.ctrlKey || e.altKey || !$('#buscador').hidden || AP_N.abierta) return;
  if (k === 'n'){ e.preventDefault(); abrirApuntar(''); return; }
  if (k === '/'){ e.preventDefault(); abrirBuscador(); return; }
  /* «No lo sé» escribe en el tablero: solo con el botón, nunca con una tecla (ni repetida). */
  if (ruta.sec === 'decisiones' && ruta.tarea == null && (k === '1' || k === '2')){ e.preventDefault(); if (!e.repeat) accionMazo({ 1:'ahora', 2:'lunes' }[k]); return; }
  var atajo = { t:'tetoca', f:'foco', d:'decisiones', a:'avisos', c:'fechas', i:'ideas' }[k];
  if (atajo && ruta.tarea == null){ e.preventDefault(); ir(atajo); }
});

/* ================= leer el tablero ================= */
/* Lo justo de cada tarea. El texto entero solo de las que hacen falta en las listas (el foco, los
   cajones y las fichas de decisión); el de las demás se lee al abrirlas. */
function recortar(i){
  /* GitHub da «null» de texto a una tarea que solo tiene título: es un texto vacío, no «no se sabe»
     (revisor, 3-dic: una sola así apagaba «En ello» en todo el panel). Lo ya recortado trae ''. */
  if (i.body === null) i = Object.assign({}, i, { body:'' });
  var l = nombresEtq(i), conTexto = l.indexOf(ETQ.foco) >= 0 || l.indexOf(ETQ.ideas) >= 0 || l.indexOf(ETQ.desbloquea) >= 0 || l.indexOf(ETQ.decidir) >= 0 || i.title === TITULO_ROJO || l.indexOf(ETQ.agente) >= 0 || String(i.title || '').indexOf(TITULO_HOJA) === 0;
  return { number:i.number, title:i.title, labels:l, state:i.state, state_reason:i.state_reason || null, created_at:i.created_at || null, updated_at:i.updated_at, closed_at:i.closed_at || null, body:conTexto ? (i.body || '') : '',
    ultimo:i.ultimo === undefined ? undefined : (l.indexOf(ETQ.decidir) >= 0 || l.indexOf('espera: jota') >= 0 ? resumenUltimo(i.ultimo) : null),
    esperaDesde:i.esperaDesde || null, decidirDesde:i.decidirDesde || null,
    /* El resumen para Jota y cuántas casillas lleva: de todas, para verlo sin abrir la tarea (3-dic).
       undefined = no se sabe (lo guardado antes de esto); null = la tarea no lo tiene. */
    resumen:typeof i.body === 'string' && i.body ? resumenCorto(i.body) : (i.resumen !== undefined ? i.resumen : (typeof i.body === 'string' ? null : undefined)),
    /* Lo que dice que desbloquea o que espera (#851): del título y del texto entero, antes de recortarlo. */
    refs:typeof i.body === 'string' && (i.body || i.refs === undefined) ? refsDesbloqueo(i.title + '\n' + i.body) : i.refs,
    conPreguntas:typeof i.body === 'string' && i.body ? conPreguntas(i.body) : (i.conPreguntas !== undefined ? i.conPreguntas : (typeof i.body === 'string' ? false : undefined)),
    casillas:typeof i.body === 'string' && i.body ? casillasDe(i.body) : (i.casillas !== undefined ? i.casillas : (typeof i.body === 'string' ? null : undefined)),
    /* La ficha de un fallo que vuelve (#858): solo de las que llevan su etiqueta. */
    repetido:l.indexOf(ETQ.vuelve) < 0 ? null : typeof i.body === 'string' && i.body ? leerRepetido(i.body) : (i.repetido !== undefined ? i.repetido : (typeof i.body === 'string' ? null : undefined)),
    /* Y los pasos de su arreglo de raíz (las casillas), para la sección «Fallos que vuelven» (Jota, 10-dic). */
    pasos:l.indexOf(ETQ.vuelve) < 0 ? null : typeof i.body === 'string' && i.body ? casillas(i.body) : (i.pasos !== undefined ? i.pasos : (typeof i.body === 'string' ? [] : undefined)),
    /* Los avisos de Salud que mira esta tarea («<!-- salud: clave -->», 3-dic). */
    salud:typeof i.body === 'string' && i.body ? clavesSalud(i.body) : (i.salud !== undefined ? i.salud : (typeof i.body === 'string' ? [] : undefined)) };
}
function casillasDe(body){ var c = cuentaCasillas(body); return c.total ? c : null; }
/* Para el papel: siempre con la hora («ahora mismo» no dice nada impreso). */
function horaLeida(){
  if (!LEIDO) return 'todavía no';
  var d = new Date(LEIDO), hora = pad(d.getHours()) + ':' + pad(d.getMinutes());
  return iso(d) !== iso(new Date()) ? 'el ' + fmtCorta(new Date(d.getFullYear(), d.getMonth(), d.getDate())) + ' a las ' + hora : 'a las ' + hora;
}
function textoLeido(){
  if (!LEIDO) return 'todavía no';
  var m = Math.round((Date.now() - LEIDO) / 60000), d = new Date(LEIDO);
  var hora = pad(d.getHours()) + ':' + pad(d.getMinutes());
  if (iso(d) !== iso(new Date())) return 'el ' + fmtCorta(new Date(d.getFullYear(), d.getMonth(), d.getDate())) + ' a las ' + hora;
  return m < 1 ? 'ahora mismo' : 'a las ' + hora;
}
function pintarFoto(estado){
  var f = $('#foto'); if (!f) return;
  f.classList.toggle('cargando', estado === 'cargando' || estado === 'viejo');
  f.classList.toggle('mal', estado === 'mal');
  var viejo = LEIDO && Date.now() - LEIDO > 120000 ? ' · lo de ahora es ' + (iso(new Date(LEIDO)) === iso(new Date()) ? 'de las ' + pad(new Date(LEIDO).getHours()) + ':' + pad(new Date(LEIDO).getMinutes()) : textoLeido()) : '';
  f.textContent = estado === 'cargando' ? 'Leyendo el tablero…' + (PINTADO ? viejo : '') : estado === 'viejo' ? 'Todavía leyendo' + (viejo || ' · lo de ahora es de la última vez') : estado === 'mal' ? 'Sin conexión · lo último que leí, ' + textoLeido() : 'Tablero en directo · leído ' + textoLeido();
  f.title = 'Volver a leer el tablero';
}
function aplicarLectura(x){
  ISSUES = new Map(x.abiertas.map(function(i){ return [i.number, i]; }));
  CERRADAS = new Map(x.cerradas.map(function(i){ return [i.number, i]; }));
  CAMBIADAS.forEach(function(c, nn){
    if (c.cuando > (x.empezada || x.leido || 0)){ var f = ISSUES.get(nn); if (HECHAS_AQUI.has(nn)) return; if (f) ISSUES.set(nn, Object.assign({}, c.i, { ultimo:f.ultimo, esperaDesde:f.esperaDesde, decidirDesde:f.decidirDesde })); else { ISSUES.set(nn, c.i); CERRADAS.delete(nn); } }
    else CAMBIADAS.delete(nn);
  });
  /* Cerrada aquí: si la lectura empezó antes del cierre y la trae abierta, manda lo de aquí; si
     empezó después y la trae abierta, es que alguien la reabrió. */
  HECHAS_AQUI.forEach(function(i, nn){
    if (ISSUES.has(nn) && !(i.cerradaAqui > (x.empezada || x.leido || 0))) HECHAS_AQUI.delete(nn);
    else { ISSUES.delete(nn); CERRADAS.set(nn, i); }
  });
  /* Quitada aquí: mientras se quita, o si la lectura empezó antes, no vuelve; si empezó después y
     la trae abierta, es que alguien la reabrió. */
  QUITADAS.forEach(function(q, nn){
    if (q.enCurso || q.cuando > (x.empezada || x.leido || 0)){ ISSUES.delete(nn); if (!q.enCurso && q.cerrada) CERRADAS.set(nn, q.cerrada); }
    else QUITADAS.delete(nn); /* la lectura empezó después: manda ella (abierta solo si alguien la reabrió) */
  });
  FOCO_EST = new Map(x.focoEst || []);
  /* El último comentario viene en la misma lista (por GraphQL). Si se leyó por el camino antiguo o
     es una caché de antes, no se sabe: se dice, y todo cuenta como si le tocara. */
  ULT_SABIDO = x.abiertas.length > 0 && x.abiertas.every(function(i){ return i.ultimo !== undefined; });
  ULTIMO = x.ultimo || {}; DEC_SABIDO = !!x.decSabido || ULT_SABIDO;
  RECIENTES.forEach(function(r, nn){ if (r.cuando > (x.empezada || x.leido || 0)){ var i = ISSUES.get(nn); if (i && i.ultimo !== undefined) i.ultimo = r.u === undefined ? null : r.u; if (r.u === undefined) delete ULTIMO[nn]; else ULTIMO[nn] = r.u; } else RECIENTES.delete(nn); });
  LEIDO = x.leido; LEIDO_EMP = x.empezada || x.leido;
  var focoIss = x.abiertas.filter(function(i){ return i.labels.indexOf(ETQ.foco) >= 0; }).sort(function(a, b){ return b.number - a.number; })[0];
  D.foco = focoIss ? leerFoco(focoIss) : null;
  SECC.foco.nombre = D.foco && D.foco.mes ? 'Foco de ' + D.foco.mes.toLowerCase() : 'Foco del mes';
  D.cajones = {};
  x.abiertas.filter(function(i){ return i.labels.indexOf(ETQ.ideas) >= 0; }).forEach(function(i){
    var t = tareaDeIssue(i);
    (D.cajones[t.producto] = D.cajones[t.producto] || []).push({ n:i.number, t:t.t, items:leerCajon(i.body).filter(function(z){ return !z.hecha; }) });
  });
}
/* CARGANDO guarda la «generación» de la lectura en marcha: si se desconecta y se vuelve a conectar
   mientras lee, la lectura nueva no espera a la vieja (que ya no vale) y no se queda en «Leyendo». */
var CARGANDO = false, PINTADO = false, GEN = 0;
function aparecer(){
  var i = $('#inicio'); if (!MOV()) return;
  i.classList.remove('aparece'); void i.offsetWidth; i.classList.add('aparece');
  setTimeout(function(){ i.classList.remove('aparece'); }, 1400);
}
async function cargar(){
  if (!TAB || CARGANDO === GEN) return;
  var gen = GEN, empezada = Date.now(); CARGANDO = gen; pintarFoto('cargando');
  try {
    HOY = hoyDia(); LIBRE = diaLibre(HOY);
    var desde = sumar(HOY, -6);
    var r = await Promise.all([TAB.abiertas(function(n){ if (gen === GEN) avanceLectura(n); }), TAB.cerradasDesde(desde)]);
    /* Las tareas de los aparatos y de lo visto están cerradas a propósito: no son tareas hechas. */
    var abiertas = r[0].map(recortar), cerradas = r[1].filter(function(i){ return [TAREA_APARATOS, TAREA_VISTOS, TAREA_SESIONES, TAREA_SALUD, TAREA_INFORMES, TAREA_DOCS_VIEJA].indexOf(i.number) < 0; }).map(recortar);
    var porN = new Set(abiertas.map(function(i){ return i.number; })), cerrN = new Set(cerradas.map(function(i){ return i.number; }));
    /* Las tareas del foco que no están abiertas: se mira cómo están, una a una. */
    var focoEst = [];
    var focoIss = abiertas.filter(function(i){ return i.labels.indexOf(ETQ.foco) >= 0; }).sort(function(a, b){ return b.number - a.number; })[0];
    var fo = focoIss ? leerFoco(focoIss) : null;
    if (fo){
      var falta = [];
      fo.metas.forEach(function(m){ m.tareas.forEach(function(nn){ if (!porN.has(nn) && falta.indexOf(nn) < 0) falta.push(nn); }); });
      /* Las que la lista de metas ya da por cerradas (tachadas) no se preguntan una a una: con el mes
         avanzado serían decenas de lecturas antes de pintar (#739). */
      var tachadas = {}; fo.metas.forEach(function(m){ (m.cerradas || []).forEach(function(nn){ tachadas[nn] = 1; }); });
      await Promise.all(falta.map(function(nn){
        if (cerrN.has(nn) || tachadas[nn]){ focoEst.push([nn, 'cerrada']); return null; }
        return TAB.tarea(nn).then(function(i){ focoEst.push([nn, i.state === 'closed' ? 'cerrada' : 'abierta']); }, function(){ focoEst.push([nn, '?']); });
      }));
    }
    var ultimo = {}, decSabido = false;
    /* Solo hace falta si la lista vino sin los últimos comentarios (camino antiguo, por REST). */
    if (!abiertas.every(function(i){ return i.ultimo !== undefined; })){ try { ultimo = await TAB.ultimosDeDecisiones(); decSabido = true; } catch (_) {} } // callado: si falla, DEC_SABIDO queda en falso y el mazo lo dice
    var lectura = { leido:Date.now(), empezada:empezada, abiertas:abiertas, cerradas:cerradas, focoEst:focoEst, ultimo:ultimo, decSabido:decSabido };
    if (gen !== GEN) return; /* se desconectó mientras leía: no se guarda nada */
    clearTimeout(RESERVA);
    var primeraVez = !PINTADO;
    acabarLectura();
    aplicarLectura(lectura);
    try { localStorage.setItem(CLAVE_CACHE, JSON.stringify(lectura)); } catch (_) {} // callado: guardar la lectura es solo para abrir rápido; sin ella se lee al abrir
    DESDE_CACHE = false;
    vistaLeida(lectura.empezada); /* lo que cambie mientras dura la lectura sale la próxima vez */
    pintarTodo();
    if (primeraVez) aparecer();
    marcarRefs(); /* lo que se dejó sin mirar mientras se enseñaba lo guardado */
    pintarFoto('ok');
    leerVistosPanel(); leerSesionesPanel(true); leerHojaPanel(true); leerRacha(); leerAvance(); leerSEO(); leerSaludPanel(); leerInformesPanel(); leerPedidosPanel(); leerOkPanel(); leerPublicadas();
  } catch (e){
    if (gen !== GEN) return;
    clearTimeout(RESERVA); acabarLectura();
    pintarFoto('mal');
    if (e && e.tipo === 'llave'){ pantallaLlave(e.message); }
    else if (!PINTADO && LEIDO){ pintarTodo(); aparecer(); tostada('<b>No he podido leer el tablero.</b> Te enseño lo que leí ' + esc(textoLeido()) + '. ' + esc(e && e.message || ''), { gesto:'falta' }); }
    else if (!PINTADO){ pintarError(e); }
    else tostada('<b>No he podido leer el tablero.</b> ' + esc(e && e.message || ''), { gesto:'falta' });
  } finally { if (CARGANDO === gen) CARGANDO = false; }
}
function pintarError(e){
  ['#cifras', '#pila', '#rejilla'].forEach(function(s){ if ($(s + ' .esq')) $(s).innerHTML = ''; });
  $('#chat').innerHTML = '';
  burbuja('No he podido leer el tablero. ' + esc(e && e.message || '') + ' <button class="btn btn-chico" type="button" data-recargar>Probar otra vez</button>');
  $('#parte').classList.add('con-error'); /* se ve aunque el parte esté escondido */
  if (!PINTADO) pintarFallos();
  gesto(narrador, 'falta');
}
/* PENDIENTE: la ruta de un aviso del móvil tocado con el panel abierto, a abrir tras releer. Caduca al minuto
   (PENDIENTE_T): si la lectura falla, no se le lleva allí minutos después, esté donde esté (revisor, 10-dic). */
var NARRADO = false, PENDIENTE = null, PENDIENTE_T = 0;
/* La 749 era la de los resúmenes de «Documentos» (quitada el 4-dic): cerrada, ya no se escribe, y sigue sin ser una tarea. */
var TAREA_DOCS_VIEJA = 749;
var INTERNAS = function(){ return [TAREA_APARATOS, TAREA_VISTOS, TAREA_SESIONES, TAREA_SALUD, TAREA_INFORMES, TAREA_DOCS_VIEJA]; }; /* las del Mac y el panel no son tareas */
/* Lee una tarea cerrada que no está en lo leído y la deja a la vista, tachada (VISTAS). Devuelve
   { ok } o { motivo } con lo que pasó de verdad, para quien tenga que decirlo. */
async function leerCerrada(nn){
  if (INTERNAS().indexOf(nn) >= 0) return { motivo:'interna' };
  if (T(nn)) return { ok:true };
  var i = CERRADAS.get(nn);
  if (!i){
    var x; try { x = await TAB.tarea(nn); } catch (e){ return { motivo:'error', error:e && e.message || 'error' }; }
    if (!x || x.pull_request) return { motivo:'pr' };
    if (x.state !== 'closed') return { motivo:'abierta' };
    i = recortar(x);
  }
  if (!T(nn)){ VISTAS.set(nn, i); calcular(); }
  return { ok:true };
}
/* Un aviso al móvil que lleva a una tarea ya cerrada («Ya está publicado», lo que hizo un agente):
   se lee esa tarea y se abre, tachada. Si no se puede, el panel se queda en la portada, como antes. */
/* Desde el 10-dic las sesiones le nombran las tareas a Jota con un enlace a su panel («…/panel/#tarea-618»), así
   que cualquier tarea del tablero se abre: la que no está en lo leído se trae; una abierta que no estaba, se
   vuelve a leer el tablero una vez; y si aun así no se puede, se dice por qué y se da el enlace a GitHub. Nunca la
   portada en silencio. */
var RELEIDA = new Set(), TRAYENDO = new Set();
/* desdeAviso: viene de tocar un aviso del móvil (PENDIENTE), y entonces se le lleva aunque la ruta sea otra. Un
   enlace, en cambio, solo mientras Jota siga en él: si se fue a otro sitio, no se le mueve ni se le dice nada
   (revisor, 10-dic). */
async function abrirCerrada(nn, pend, desdeAviso){
  if (TRAYENDO.has(nn)) return; TRAYENDO.add(nn);
  var r; try { r = await leerCerrada(nn); } finally { TRAYENDO.delete(nn); }
  if (T(nn)) r = { ok:true }; /* llegó mientras tanto con otra lectura */
  var sigue = pend === rutaActual();
  if (!sigue && !desdeAviso) return;
  if (r.ok){
    if (sigue){ saltarVT = true; aplicarRuta({ sec:ruta.sec, tarea:nn }); } else ir(pend);
    return;
  }
  /* Abierta pero no en lo leído (recién creada): se lee el tablero una vez. El enlace sigue en la ruta, así que
     la lectura buena la abre (pintarTodo) solo si Jota sigue en él; si la lectura falla, no queda nada pendiente. */
  if (r.motivo === 'abierta' && sigue && !RELEIDA.has(nn)){ RELEIDA.add(nn); cargar(); return; }
  /* Sin la ruta que no lleva a nada: así no se vuelve a pedir ni a decir con cada lectura. */
  if (sigue){ try { history.replaceState(history.state, '', '#' + (ruta.tarea != null ? 'tarea-' + ruta.tarea : ruta.sec || 'inicio')); } catch (_){} } // callado: sin historial, se queda el enlace, que no hace nada
  noEncuentro(nn, r);
}
function noEncuentro(nn, r){
  var ver = ' <a href="' + TABLERO(nn) + '" target="_blank" rel="noopener noreferrer">Verla en GitHub</a>';
  tostada(r.motivo === 'pr' ? 'La ' + nn + ' no es una tarea del tablero: es un cambio de código.' + ver.replace('Verla', 'Verlo')
    : r.motivo === 'interna' ? 'La ' + nn + ' es una de las tareas internas del panel: no se abre aquí.' + ver
    : r.motivo === 'error' ? 'No he podido leer la ' + nn + ': ' + esc(String(r.error).replace(/\.\s*$/, '')) + '.' + ver
    : r.motivo === 'abierta' ? 'La ' + nn + ' está abierta en el tablero, pero no me llega al leerlo.' + ver
    : 'No encuentro la ' + nn + ' en el panel.' + ver, { gesto:'falta', dura:10000 });
}
/* Un enlace «#N» del texto de una tarea a otra que no está en lo leído (cerrada hace más de una
   semana): se abre aquí, tachada y con lo que se decidió, no en GitHub, donde su ficha parece
   pendiente (#70, 3-dic). Si Jota se fue a otro sitio mientras se leía, no se le lleva. */
/* Los «#N» ya cerrados se marcan donde salgan (el mazo, una tarea, un comentario): tachados y «(ya
   cerrada)». Jota veía en el mazo la #192, cuya ficha dice «Antes: decide #70», y la #70 lleva cerrada
   desde el 19-nov (3-dic). De lo que no está en lo leído se pregunta una vez por tarea, de 4 en 4. */
var REFS = new Map(), REFS_COLA = [], REFS_VAN = 0, REFS_REINTENTO = 120000;
/* Lo cerrado que se conoce por lo leído. Si lo que se enseña es lo guardado de la última vez, nada:
   una tarea pudo reabrirse desde entonces (revisor, 3-dic). */
function cerradasConocidas(){ var c = new Set(); if (DESDE_CACHE) return c; CERRADAS.forEach(function(_, k){ c.add(k); }); HECHAS_AQUI.forEach(function(_, k){ c.add(k); }); VISTAS.forEach(function(_, k){ c.add(k); }); return c; }
/* «PR #45», «commit #12»: es de otro repo, no una tarea del tablero. No se dice nada de su estado. */
function esDeOtroRepo(a){ var p = a.previousSibling, t = p && p.nodeType === 3 ? p.textContent : ''; return /(?:\bPR|pull request|commit|rama|issue)\s*\(?\s*$/i.test(t.slice(-20)); }
function marcarRefs(){
  if (!TAB) return;
  var cerr = cerradasConocidas(), ahora = Date.now();
  $$('a[data-ref]:not([data-ref-marcado])').forEach(function(a){
    if (esDeOtroRepo(a)){ a.dataset.refMarcado = '1'; return; }
    var n = +a.dataset.ref, e = estadoDeRef(n, DESDE_CACHE ? null : ISSUES, cerr, REFS), r = REFS.get(n);
    if (e === 'cerrada'){ a.dataset.refMarcado = '1'; a.classList.add('ref-cerrada'); a.title = 'Esta tarea ya está cerrada'; a.insertAdjacentHTML('afterend', '<span class="ref-nota"> (ya cerrada)</span>'); }
    else if (e) a.dataset.refMarcado = '1';
    else if (DESDE_CACHE && ISSUES.has(n)) return; /* abierta según lo guardado: se mira cuando llegue lo nuevo */
    else if ((!r || (r.fallo && ahora - r.fallo > REFS_REINTENTO)) && REFS_COLA.indexOf(n) < 0 && INTERNAS().indexOf(n) < 0){ REFS.set(n, '?'); REFS_COLA.push(n); }
  });
  while (REFS_VAN < 4 && REFS_COLA.length){
    var n = REFS_COLA.shift(); REFS_VAN++;
    TAB.tarea(n).then(function(x){ REFS.set(this, x && x.state ? { state:x.state, pull_request:!!x.pull_request } : { fallo:Date.now() }); }.bind(n),
      function(){ REFS.set(this, { fallo:Date.now() }); /* sin red o con error no se marca nada (no se dice «cerrada» sin saberlo); se vuelve a preguntar pasados 2 minutos */ }.bind(n))
      .then(function(){ REFS_VAN--; marcarRefs(); desbSupo(this); }.bind(n), function(){ REFS_VAN--; }); // callado: el contador siempre vuelve; lo que no se sabe, no se marca
  }
}
/* Al llegar una lectura nueva, se vuelve a mirar lo que estaba sin marcar (los que fallaron, tras 2 min). */
setInterval(function(){ if (REFS.size) marcarRefs(); }, REFS_REINTENTO);
var refsPendiente = null;
new MutationObserver(function(){ if (!refsPendiente) refsPendiente = setTimeout(function(){ refsPendiente = null; marcarRefs(); }, 60); }).observe(document.documentElement, { childList:true, subtree:true });
var ABRIENDO_ENLACE = null;
async function abrirDeEnlace(nn, el){
  if (ABRIENDO_ENLACE === nn) return; ABRIENDO_ENLACE = nn;
  var antes = location.hash;
  try {
    var r = await leerCerrada(nn);
    if (location.hash !== antes) return;
    if (r.ok){ abrirTarea(nn, el); return; }
    var ver = ' <a href="' + TABLERO(nn) + '" target="_blank" rel="noopener noreferrer">Verla en el tablero</a>';
    tostada(r.motivo === 'pr' ? 'La ' + nn + ' no es una tarea: es un cambio de código.' + ver.replace('Verla en el tablero', 'Verlo en GitHub')
      : r.motivo === 'abierta' ? 'La ' + nn + ' está abierta, pero no estaba en lo que leí: vuelve a cargar el panel para verla aquí.' + ver
      : 'No he podido leer la ' + nn + ': ' + esc(r.error) + '.' + ver, { gesto:'falta' });
  } finally { ABRIENDO_ENLACE = null; }
}
function pintarTodo(){
  $('#parte').classList.toggle('con-error', false);
  calcular();
  if (!PINTADO){
    pintarRespuestas(); pintarCifras(); pintarPila();
    tacharHechas($('#inicio'));
    pintarInsignia();
    PINTADO = true;
    setTimeout(prepararTira, 2500); /* también si lo primero que se pinta es lo guardado (lectura lenta o sin conexión) */
    var r0 = leerHash();
    if (r0.sec || r0.tarea != null){ saltarVT = true; aplicarRuta(r0); }
  } else refrescar();
  /* Una tarea pedida (por un aviso) que no estaba en lo leído antes: ahora que se leyó, se abre. */
  if (PENDIENTE && Date.now() - PENDIENTE_T > 60000) PENDIENTE = null;
  var deAviso = !!PENDIENTE, pend = PENDIENTE || rutaActual(); PENDIENTE = null;
  var nt = tareaDeRuta(pend);
  if (nt && ruta.tarea !== nt && T(nt)){
    if (pend === rutaActual()){ saltarVT = true; aplicarRuta({ sec:ruta.sec, tarea:nt }); } else ir(pend);
  } else if (nt && !T(nt)) abrirCerrada(nt, pend, deAviso);
  /* El parte se escribe una vez; las lecturas siguientes solo cambian la burbuja que cambió. */
  if (!NARRADO){ NARRADO = true; if (!narrando) narrar(); } else actualizarParte();
}

/* ================= la llave =================
   La crea Jota en GitHub (solo para el tablero, con permiso de leer y escribir tareas) y la pega
   aquí una vez en cada aparato. Se guarda solo en este aparato. */
var URL_NUEVA_LLAVE = 'https://github.com/settings/personal-access-tokens/new?name=' + encodeURIComponent('Panel de Jota') +
  '&description=' + encodeURIComponent('El panel de Jota: leer y escribir las tareas del tablero (solo momoia-tablero).') +
  '&target_name=jotamoreno87&expires_in=' + DIAS_LLAVE + '&issues=write';
function pantallaLlave(error){
  var c = $('#llave');
  $('#llave-nueva').href = URL_NUEVA_LLAVE;
  $('#llave-error').textContent = error || '';
  $('#llave-error').hidden = !error;
  c.hidden = false;
  document.documentElement.classList.add('con-llave');
  if (!$('#llave-momo').children.length) $('#llave-momo').innerHTML = momo('var(--lima)', 96, { estado:error ? 'falta' : '' });
  setTimeout(function(){ var i = $('#llave-entrada'); if (i) i.focus({ preventScroll:true }); }, 50);
}
function quitarPantallaLlave(){ $('#llave').hidden = true; document.documentElement.classList.remove('con-llave'); }
var CONECTANDO = false;
async function conectar(){
  if (CONECTANDO) return;
  var i = $('#llave-entrada'), v = String(i.value || '').trim(), err = $('#llave-error'), b = $('#llave-conectar');
  if (!llaveValida(v)){
    err.textContent = /^ghp_|^gho_/.test(v) ? 'Esa es una llave de las antiguas, que abren todos los repositorios. Crea una nueva con el botón de arriba: empieza por github_pat_.' : 'Eso no parece una llave del tablero. Tiene que empezar por github_pat_.';
    err.hidden = false; gesto($('#llave-momo'), 'falta'); i.focus(); return;
  }
  CONECTANDO = true; ocupando(b, true); err.hidden = true;
  var prueba = crearTablero(v);
  try {
    await prueba.comprobar();
    var guardada = true;
    try { localStorage.setItem(CLAVE_LLAVE, v); if (localStorage.getItem(CLAVE_LLAVE) !== v) guardada = false; } catch (_) { guardada = false; }
    /* La cuenta de caducidad empieza el día que se pega una llave NUEVA; pegar la misma no la reinicia (#725). */
    if (E.llaveFin !== v.slice(-6) || !E.conectada){ E.conectada = iso(HOY); E.llaveDias = DIAS_LLAVE; }
    E.llaveFin = v.slice(-6); guardar();
    i.value = '';
    TAB = prueba;
    gesto($('#llave-momo'), 'hecho');
    await espera(MOV() ? 400 : 0);
    quitarPantallaLlave();
    if (!guardada) tostada('<b>Conectado, pero este aparato no deja guardar la llave</b> (¿navegación privada?). Habrá que pegarla cada vez que lo abras.', { gesto:'falta' });
    if (!PINTADO) empezarLectura(0);
    cargar();
  } catch (e){
    err.textContent = e.message || 'No se pudo comprobar la llave.'; err.hidden = false; gesto($('#llave-momo'), 'falta');
  } finally { CONECTANDO = false; ocupando(b, false); }
}
function desconectar(){
  /* La llave se borra en el acto. Los avisos de este aparato se quitan detrás, sin hacer esperar:
     del navegador (así el servicio la da por muerta y el Mac la borra aunque falle lo otro) y de
     la tarea de los aparatos. Si falla algo, se dice. */
  var tab = TAB, id = E.aparato && E.aparato.id;
  INSIGNIA_APP = 0; try { if (typeof navigator.clearAppBadge === 'function') navigator.clearAppBadge().catch(function(){}); } catch (_){} // callado: sin número que quitar, nada que hacer
  (async function(){
    var malTablero = false, malNavegador = false;
    if (id && tab){ try { var ia = await tab.aparatos(); await tab.cambiarAparatos(sinAparato(ia.body, id)); } catch (_){ malTablero = true; } }
    if (REG && REG.pushManager){ try { var sb = await REG.pushManager.getSubscription(); if (sb) await sb.unsubscribe(); } catch (_){ malNavegador = true; } }
    if (malTablero && malNavegador) tostada('<b>No he podido quitar los avisos de este aparato.</b> Puede que te sigan llegando: quítalos en los ajustes del aparato.', { gesto:'falta' });
    else if (malTablero && id) tostada('<b>No he podido quitar este aparato de la lista de avisos,</b> pero se dio de baja en el navegador: el Mac lo quitará solo.', { gesto:'falta' });
  })();
  try { localStorage.removeItem(CLAVE_LLAVE); localStorage.removeItem(CLAVE_CACHE); } catch (_) {}
  E.conectada = null; E.aparato = null; E.vistaUltima = null; E.vistaDesde = null; NV.desde = null; guardar(); guardarVista(); GEN++;
  INF.gen++; INF.rastros = null; INF.error = null; INF.cuando = 0; INF.inf = new Map();
  SES.estado = null; SES.error = null; HJ.estado = null; HJ.notas = {}; HJ.recien = {}; HJ.n = null;
  RCH.hojas = null; RCH.error = null; RCH.cuando = 0; RCH.leyendo = null; FIESTA_VISITA.clear(); try { localStorage.removeItem(CLAVE_FIESTAS); } catch (_) {} // callado: solo dice qué fiestas ya salieron
  clearTimeout(VIS.t); VIS.estado = null; VIS.error = null; VIS.pendientes = new Set(); VIS.fallos = 0;
  TAB = null; ISSUES = new Map(); CERRADAS = new Map(); HECHAS_AQUI = new Map(); QUITADAS = new Map(); VISTAS = new Map(); REFS = new Map(); REFS_COLA = []; DET = new Map(); LEIDO = null; LEIDO_EMP = null;
  try { history.replaceState(null, '', '#inicio'); } catch (_) {}
  aplicarRuta({ sec:null, tarea:null });
  PINTADO = false; NARRADO = false; pintarFallos(); /* sin datos, la alerta de antes no se queda (revisor, 9-dic) */
  pantallaLlave('');
}

/* ================= arranque ================= */
try { if (E.tema) document.documentElement.dataset.theme = E.tema; } catch (_) {}
if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) $('#kbd-k').textContent = 'Ctrl K';
$('#barra-fecha').textContent = (SEM[HOY.getDay()] + ' ' + pad(HOY.getDate()) + '·' + pad(HOY.getMonth() + 1) + '·' + HOY.getFullYear()).toUpperCase();
$('#momo-barra').innerHTML = momo('var(--lima)', 34, { vivo:false });
$('#momo-buscador').innerHTML = momo('var(--lima)', 34, { vivo:false });
$('#momo-narrador').innerHTML = momo('var(--lima)', 138, { id:'narrador', toca:true, propio:'bombilla' }); momoDeNoche();
pintarMomosProd(); ponerParte(false);
narrador = $('#narrador');
colorBarra();
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(){ setTimeout(colorBarra, 0); TIRA_PREP = 0; setTimeout(prepararTira, 1500); }); } catch (_){} // callado: navegador viejo; el color queda el de las etiquetas de la página
/* Al volver a la app (el móvil la deja dormida), se lee otra vez si hace más de dos minutos. */
/* Al volver al panel (otra pestaña, otra ventana o la app del Dock) se vuelve a leer si hace más de
   30 s: Jota contesta en GitHub y vuelve, y no puede seguirle saliendo lo que ya contestó (3-dic). */
var INTENTO = 0;
function alVolver(){ if (document.visibilityState === 'visible' && TAB && navigator.onLine !== false && Date.now() - INTENTO > 30000 && (!LEIDO || Date.now() - LEIDO > 30000)){ INTENTO = Date.now(); cargar(); } }
document.addEventListener('visibilitychange', alVolver);
window.addEventListener('focus', alVolver);
window.addEventListener('online', alVolver);
setInterval(function(){ if (document.visibilityState === 'visible' && TAB && LEIDO && Date.now() - LEIDO > 300000) cargar(); if (LEIDO && CARGANDO === false) pintarFoto($('#foto').classList.contains('mal') ? 'mal' : 'ok'); }, 60000);

(function(){
  var llave = null;
  try { llave = localStorage.getItem(CLAVE_LLAVE); } catch (_) {}
  if (!llave || !llaveValida(llave)){ pintarFoto('cargando'); $('#foto').textContent = 'Sin conectar'; pantallaLlave(''); return; }
  TAB = crearTablero(llave);
  var cache = null;
  try { cache = JSON.parse(localStorage.getItem(CLAVE_CACHE) || 'null'); } catch (_) {}
  if (cache && cache.abiertas && cache.leido){ aplicarLectura(cache); DESDE_CACHE = true; }
  else cache = null;
  /* Sin conexión: lo de la última vez, diciendo de cuándo es. */
  if (cache && navigator.onLine === false){ pintarTodo(); aparecer(); pintarFoto('mal'); cargar(); return; }
  /* Con conexión: Momo lee y la pantalla aparece una vez, ya con lo nuevo. Si tarda mucho, se
     enseña lo de la última vez (diciendo de cuándo es) y lo nuevo entra después sin repintar todo. */
  empezarLectura(cache ? cache.abiertas.length : 0);
  /* Si GitHub tarda (red lenta), a los 3 s se enseña lo de la última vez con su hora (#739; antes, 7 s). */
  if (cache) RESERVA = setTimeout(function(){ if (!PINTADO && LEIDO){ acabarLectura(); pintarTodo(); aparecer(); pintarFoto('viejo'); } }, 3000);
  cargar();
})();

/* El tope de la lista (Jota, 5-dic: «un pequeño rebote y que se note una vibración como en iphone»).
   - El rebote lo pone el propio iPhone (`overscroll-behavior:contain` lo deja; `none` lo quitaría: la
     guarda 15 no deja ponerlo). No se añade otro: saldrían dos.
   - La vibración se probó (publicada el 5-dic, 90cfdcd) y se quitó el mismo día: en el iPhone de Jota no
     sonaba. Safari no tiene `navigator.vibrate`, y el truco del interruptor escondido solo vibra dentro del
     toque de la persona, no al llegar al borde desplazando. No hay otra forma desde una web. */

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')){
  window.addEventListener('load', function(){
    navigator.serviceWorker.register('sw.js').then(function(){ return navigator.serviceWorker.ready; })
      .then(function(r){ REG = r; repintarAvisosMovil(); revisarSuscripcion(); })
      .catch(function(e){ AP.sinSw = 'Este navegador no ha dejado preparar el panel para avisos (' + (e && e.message || 'error') + ').'; repintarAvisosMovil(); });
  });
  /* Al tocar un aviso con el panel ya abierto: ir a donde dice (solo partes del panel). Si es una
     tarea que aún no está en lo leído (una nueva), se lee el tablero y se abre después. */
  navigator.serviceWorker.addEventListener('message', function(e){
    var r = e.data && e.data.ir;
    if (typeof r !== 'string' || !/^[a-z0-9-]{1,40}$/.test(r)) return;
    var m = r.match(/^tarea-(\d+)$/);
    if (m && !TTN.has(+m[1])){ PENDIENTE = r; PENDIENTE_T = Date.now(); cargar(); return; }
    ir(r);
  });
}

/* Lo que usan los trozos (secciones.js y ficha.js): solo lo leen o lo llaman; ninguno lo cambia. */
export { $, $$, AGN, BANDEJA, CAL, CAMBIADAS, CERRADAS, CLAVE, CLD, COMS_TODOS, D, DEC_SABIDO, DESDE_CACHE, DET, DIA,
  E, FOCO_EST, GRUPOS_MOVIL, HECHAS_AQUI, HECHAS_DATOS, HOY, INF_PREG, INTERNAS, ISSUES, LEIDO_EMP, LIBRE, MAS_MOVIL,
  MOV, MQ_MOV, NOMBRES, OCUPADO, PIDIENDO, PLEGADO_ABIERTO, PROD, QUITADAS, REFS, SECC, SEM, SEM_L, T, TAB, TABLERO,
  TE_TOCA, TT, ULTIMO, ULT_SABIDO, VISTAS, abiertas, actualizarParte, animar, aplicarRuta, atras, avisoError,
  avisosMovilHTML, avisosQuietos, cajonDe, cajonSesiones, calcular, cerradasConocidas, chipsDe, cifrasAlVolver,
  colorP, cuentas, deIso, decisionesPendientes, densidad, diaLocal, dias, diasCal, diasQuedanMes, enMovil,
  entreSesiones, esContestada, esMal, esMia, esTarde, espera, esperarLibre, estadoFecha, fEf, fiestasDesb,
  fiestasFoco, fila, finDeMes, fmtCorta, fmtLarga, fresca, gesto, grupo, guardar, guardarIssue, horaLeida, ico,
  ideasDe, infoSec, ir, iso, leerAparatos2, leerRacha, leidaClaude, lineaTu, metas, momo, momoDeNoche, n, nombreCita,
  nombresEtq, norm, ocupando, ordenar, pad, parseFecha, pasaron, pedidosVista, pintarInsignia, pintarPila, plegable,
  ponerErrorFicha, ponerQuieto, porFecha, proximaTxt, proximoLunes, quienSabe, rachaHTML, recortar, refrescar,
  refrescarDeFondo, refrescarSeccion, resumenComentario, ruta, salirDeTarea, seccionClaude, sello, siguienteHTML,
  sinMarcas, sumar, textoLeido, textoLibre, textoPerdido, ticket, tituloT, tostada, vaciarSiIgual, vibrar,
  vistasClaude, vistoClaude, yaContesto, yaDe, yaVistaClaude };
