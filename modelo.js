/* El modelo del panel: cómo se lee una tarea del tablero.
   Todo lo de aquí es puro (sin red ni pantalla) para poder probarlo con `node --test`.
   Las reglas de las etiquetas son las del tablero (CLAUDE.md global): una de urgencia, una de
   dónde, `espera:` si la bloquea alguien, `⏰ con fecha` con la fecha al principio del título. */

export const DUENO = 'jotamoreno87';
export const NOMBRE_REPO = 'momoia-tablero';
export const REPO = DUENO + '/' + NOMBRE_REPO;
export const URL_TABLERO = 'https://github.com/' + REPO + '/issues/';

/* La marca de cada producto (colores y para qué sirve). Es identidad, no datos del tablero. */
export const PRODUCTOS = [
  { id:'momocheck', nombre:'MomoCheck', que:'Fichaje y registro horario', color:'#4F46E5', sobre:'#FFFDF8', web:'momocheck.es' },
  { id:'momotpv', nombre:'MomoTPV', que:'Caja y comandas para bares', color:'#FFD43B', sobre:'#211F26', web:'momotpv.es' },
  { id:'momofactu', nombre:'MomoFactu', que:'Facturas y Verifactu', color:'#0F766E', sobre:'#FFFDF8', web:'momofactu.es' },
  { id:'momodoc', nombre:'MomoDoc', que:'Documentos de la asesoría', color:'#C7D2FE', sobre:'#211F26', web:'momodoc.es' },
  { id:'negocio', nombre:'MomoIA', que:'La marca, la web y el negocio', color:'#C3F53C', sobre:'#211F26', web:'momoia.online' },
  { id:'personal', nombre:'Personal', que:'Lo tuyo fuera del trabajo', color:'#F5F1EA', sobre:'#211F26', web:null }
];
const IDS = PRODUCTOS.map(p => p.id);

export const ETQ = {
  urgente:'🔴 urgente', pronto:'🟠 pronto', 'algun-dia':'🟡 algun dia',
  fecha:'⏰ con fecha', decidir:'🗳️ para decidir', sinTi:'🤖 sin ti', compartido:'⚠️ compartido',
  ideas:'💡 ideas', foco:'🎯 foco', buzon:'📥 buzon', hazla:'🚀 hazla ya', enMarcha:'🚀 en marcha', agente:'🤖 agente',
  /* Lo que espera el OK de Jota y lo ya publicado (5-dic, #794): las ponen las sesiones, nunca el panel. */
  esperaOk:'✋ espera tu OK', publicado:'✅ publicado',
  /* La tarea fija de «Lo que más desbloquea» (6-dic): la escribe la IA, el panel solo la lee. */
  desbloquea:'🔓 desbloquea',
  /* Algo que salió a producción con un fallo que el revisor marcó 🟠 o 🔴 (9-dic, #817): la ponen las sesiones y
     la quitan cuando el arreglo está publicado. El panel solo la lee y la enseña arriba del todo. */
  conFallo:'🚨 publicado con fallo',
  /* Un fallo que vuelve (10-dic, #858): lo pone el centro, con su ficha <!-- repetido --> en la tarea. */
  vuelve:'🔁 vuelve a fallar',
  /* Una ficha que se aplica sola a los 7 días si Jota no dice nada (skill /decidir §9): nunca se pliega. */
  aplicaSola:'⏳ se aplica sola'
};
const URGENCIAS = ['urgente', 'pronto', 'algun-dia'];

export const MESES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
export const MESES_L = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function nombres(issue){ return (issue.labels || []).map(l => typeof l === 'string' ? l : l.name); }

/* Quita la fecha del principio del título: «[11-sep] Algo» → { fecha:'11-sep', resto:'Algo' }. */
export function partirTitulo(titulo){
  const m = String(titulo || '').match(/^\s*\[([^\]]+)\]\s*/);
  if (!m) return { fecha:null, resto:String(titulo || '').trim() };
  return { fecha:m[1].trim(), resto:titulo.slice(m[0].length).trim() };
}

export function tareaDeIssue(issue){
  const l = nombres(issue);
  const { fecha, resto } = partirTitulo(issue.title);
  /* Sin etiqueta de urgencia es «sin poner» (null), no «algún día»: no se inventa. */
  const urg = l.includes(ETQ.urgente) ? 'urgente' : l.includes(ETQ.pronto) ? 'pronto' : l.includes(ETQ['algun-dia']) ? 'algun-dia' : null;
  const prod = IDS.find(p => l.includes(p));
  const esp = l.find(x => x.startsWith('espera:'));
  const talla = l.find(x => x.startsWith('talla:'));
  return {
    n:issue.number,
    t:resto,
    fecha:fecha,
    producto:prod || 'negocio',
    sinProducto:!prod,
    urgencia:urg,
    espera:esp ? esp.replace(/^espera:\s*/, '') : null,
    decidir:l.includes(ETQ.decidir),
    sinTi:l.includes(ETQ.sinTi),
    hazla:l.includes(ETQ.hazla),
    enMarcha:l.includes(ETQ.enMarcha),
    agente:l.includes(ETQ.agente),
    compartido:l.includes(ETQ.compartido),
    conFallo:l.includes(ETQ.conFallo),
    vuelve:l.includes(ETQ.vuelve), aplicaSola:l.includes(ETQ.aplicaSola),
    talla:talla ? talla.replace(/^talla:\s*/, '') : null,
    tipo:l.includes(ETQ.ideas) ? 'ideas' : l.includes(ETQ.foco) ? 'foco' : l.includes(ETQ.desbloquea) ? 'desbloquea' : /^Comprobar/i.test(resto) ? 'comprobar' : 'tarea',
    actualizada:String(issue.updated_at || '').slice(0, 10),
    cerrada:issue.state === 'closed' ? String(issue.closed_at || '').slice(0, 10) : null,
    etiquetas:l
  };
}

/* ---------- fechas ----------
   Las fechas del tablero no llevan año casi nunca («3-dic», «enero»). Se toma el año que deja la
   fecha más cerca de hoy: hasta cuatro meses atrás o hasta ocho meses adelante. El 2-dic-2026,
   «sep»–«dic» son de 2026 y «ene»–«ago» de 2027, como decía la maqueta. */
function sinHora(d){ return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function anioNatural(mes, dia, hoy){
  const y = hoy.getFullYear();
  const c = new Date(y, mes, dia);
  if (c < new Date(y, hoy.getMonth() - 4, hoy.getDate())) return y + 1;
  if (c > new Date(y, hoy.getMonth() + 8, hoy.getDate())) return y - 1;
  return y;
}
/* Con `creada` (cuándo se creó la tarea), el año sale de ahí, como el vigía de fechas del tablero:
   el de su creación, salvo que eso la deje más de 45 días antes de crearla (entonces, el siguiente).
   Así una tarea atrasada muchos meses no salta al año que viene (#725). */
function anioDeCreacion(mes, dia, creada){
  const c = new Date(creada); if (isNaN(c)) return null;
  const y = c.getFullYear();
  return new Date(y, mes, dia) < new Date(c.getFullYear(), c.getMonth(), c.getDate() - 45) ? y + 1 : y;
}
export function parseFecha(s, hoy, creada){
  if (!s) return null;
  hoy = sinHora(hoy);
  const x = String(s).trim().toLowerCase();
  const im = MESES_L.indexOf(x);
  if (im >= 0){ const y0 = (creada && anioDeCreacion(im, 15, creada)) || anioNatural(im, 15, hoy); return { d:new Date(y0, im + 1, 0), sinDia:true, mes:im, y:y0 }; }
  const m = x.match(/^(\d{1,2})-([a-z]{3})[a-z]*(?:-(\d{4}))?$/);
  if (!m) return null;
  const mi = MESES.indexOf(m[2]); if (mi < 0) return null;
  const dia = +m[1]; if (dia < 1 || dia > 31) return null;
  const y = m[3] ? +m[3] : ((creada && anioDeCreacion(mi, dia, creada)) || anioNatural(mi, dia, hoy));
  const d = new Date(y, mi, dia);
  if (d.getMonth() !== mi) return null; /* «31-feb» no es una fecha */
  return { d, sinDia:false };
}
/* Lo contrario: una fecha como se escribe en el título. Sin año si se entiende sin él. */
export function fmtCorta(d, hoy, creada){
  /* Sin año solo si se lee igual por las dos reglas (la de hoy y la de la creación de la tarea). */
  const natural = anioNatural(d.getMonth(), d.getDate(), sinHora(hoy)) === d.getFullYear() &&
    (!creada || anioDeCreacion(d.getMonth(), d.getDate(), creada) === d.getFullYear());
  return d.getDate() + '-' + MESES[d.getMonth()] + (natural ? '' : '-' + d.getFullYear());
}
/* El título con la fecha nueva: cambia la que había o la pone delante. */
export function tituloConFecha(titulo, d, hoy, creada){
  const { fecha, resto } = partirTitulo(titulo);
  const base = fecha && !parseFecha(fecha, hoy) ? titulo.trim() : resto; /* «[algo]» que no es fecha se respeta */
  return '[' + fmtCorta(d, hoy, creada) + '] ' + base;
}

/* ---------- etiquetas ---------- */
export function etiquetasConUrgencia(etiquetas, u){
  if (!URGENCIAS.includes(u)) throw new Error('Urgencia desconocida: ' + u);
  const sin = etiquetas.filter(x => x !== ETQ.urgente && x !== ETQ.pronto && x !== ETQ['algun-dia']);
  return sin.concat([ETQ[u]]);
}
export function etiquetasConFecha(etiquetas){
  return etiquetas.includes(ETQ.fecha) ? etiquetas.slice() : etiquetas.concat([ETQ.fecha]);
}

/* ---------- el foco del mes ----------
   La tarea `🎯 foco` abierta. Sus metas son la lista numerada de la ficha:
   «1. **La meta**: … (#693) … *Cumplida cuando:* lo que sea.» */
export function leerFoco(issue){
  if (!issue) return null;
  const mes = (String(issue.title).match(/Foco de (\w+)/i) || [])[1] || null;
  const metas = [];
  String(issue.body || '').split('\n').forEach(linea => {
    const m = linea.match(/^\s*(\d+)\.\s+\*\*(.+?)\*\*:?(.*)$/);
    if (!m) return;
    const resto = m[3];
    const tareas = [];
    const re = /(?:issues\/(\d+)|#(\d+))/g; let r;
    while ((r = re.exec(resto))) { const n = +(r[1] || r[2]); if (!tareas.includes(n)) tareas.push(n); }
    const c = resto.match(/\*?Cumplida cuando:?\*?:?\s*(.+)$/i);
    metas.push({ t:limpiarMd(m[2]), cumplida:c ? limpiarMd(c[1]).replace(/\.$/, '') : null, tareas });
  });
  metasDeLista(String(issue.body || ''), metas);
  return { mes:mes ? mes.charAt(0).toUpperCase() + mes.slice(1).toLowerCase() : null, n:issue.number, metas };
}
/* Debajo de la ficha, las sesiones llevan «## Las tareas de cada meta», con un «### <la meta>» por meta y
   una línea «- [#n](enlace) título» por tarea (4-dic). Cada apartado se junta con su meta de la ficha: por el
   nombre igual, luego por su número («### 1. …»), luego por un nombre dentro del otro y, si ninguno casa y hay
   tantos apartados como metas, por el orden. Uno que no casa con ninguna no crea una meta (sería inventarla,
   revisor 4-dic): sus tareas se quedan fuera de las metas. Un apartado repetido suma a su meta. De cada
   línea vale solo una viñeta sin sangría y su tarea: un enlace al tablero o un «#n» al principio (no la
   sublista ni un cambio de código de otro repo). Las cerradas van tachadas (~~ ~~): se apunta que el tablero
   las da por cerradas, para no preguntarlo una a una. Lo de un bloque de código o un comentario no cuenta. */
const normMeta = s => limpiarMd(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
const RE_TAREA_META = /^(?:\[[ xX]\]\s+)?(~~)?\s*(?:\[#(\d+)\]\(https:\/\/github\.com\/(?:jotamoreno87|momoia-share)\/momoia-tablero\/issues\/\2\)|\[[^\]]*\]\(https:\/\/github\.com\/(?:jotamoreno87|momoia-share)\/momoia-tablero\/issues\/(\d+)\)|#(\d+)\b)/;
export function metasDeLista(body, metas){
  const lineas = String(body || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  let dentro = false, codigo = false, actual = null; const aps = [];
  for (const l of lineas){
    if (/^\s*(```|~~~)/.test(l)){ codigo = !codigo; continue; }
    if (codigo) continue;
    if (/^##\s+/.test(l)){ dentro = /^##\s+(?:las\s+)?tareas\s+de\s+cada\s+meta\b/i.test(l); actual = null; continue; }
    if (!dentro) continue;
    const h = l.match(/^###\s+(.+?)\s*$/);
    if (h){ const num = h[1].match(/^(?:meta\s+)?(\d+)[.):-]\s+/i); actual = { t:limpiarMd(h[1]).replace(/:$/, ''), sinNum:limpiarMd(num ? h[1].slice(num[0].length) : h[1]).replace(/:$/, ''), num:num ? +num[1] : null, tareas:[], cerradas:[] }; aps.push(actual); continue; }
    const it = actual && l.match(/^[-*+]\s+(.*)$/);
    if (!it) continue;
    const r = it[1].match(RE_TAREA_META);
    if (!r) continue;
    const n = +(r[2] || r[3] || r[4]);
    if (!actual.tareas.includes(n)) actual.tareas.push(n);
    if (r[1] && !actual.cerradas.includes(n)) actual.cerradas.push(n);
  }
  if (!aps.length) return metas;
  const casadas = new Map();
  const nombre = m => normMeta(m.t);
  /* 1 · el nombre igual (también un apartado repetido: suma a la misma meta) */
  for (const a of aps){ const i = metas.findIndex(m => nombre(m) && (nombre(m) === normMeta(a.t) || nombre(m) === normMeta(a.sinNum))); if (i >= 0){ a.casa = i; casadas.set(i, true); } }
  /* 2 · el número, si su meta no tiene ya otro apartado (el mismo repetido sí: suma) */
  for (const a of aps) if (a.casa == null && a.num && a.num <= metas.length && (!casadas.has(a.num - 1) || casadas.get(a.num - 1) === normMeta(a.sinNum))){ a.casa = a.num - 1; casadas.set(a.casa, normMeta(a.sinNum)); }
  /* 3 · un nombre dentro del otro */
  for (const a of aps) if (a.casa == null){ const na = normMeta(a.sinNum); const i = metas.findIndex((m, k) => !casadas.has(k) && na.length > 3 && (nombre(m).includes(na) || na.includes(nombre(m)))); if (i >= 0){ a.casa = i; casadas.set(i, true); } }
  /* 4 · ninguno casó y hay los mismos: en orden */
  if (aps.every(a => a.casa == null) && aps.length === metas.length) aps.forEach((a, k) => { a.casa = k; });
  for (const a of aps){
    if (a.casa == null) continue;
    const m = metas[a.casa]; m.cerradas = m.cerradas || []; m.lista = m.lista || [];
    /* m.lista: el orden de la lista de la meta (el «Siguiente» del foco sale de aquí, 6-dic). */
    a.tareas.forEach(n => { if (!m.tareas.includes(n)) m.tareas.push(n); if (!m.lista.includes(n)) m.lista.push(n); });
    a.cerradas.forEach(n => { if (!m.cerradas.includes(n)) m.cerradas.push(n); });
  }
  return metas;
}
function limpiarMd(s){ return String(s).replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim(); }

/* ---------- el cajón de ideas ----------
   Cada `💡 Ideas: <producto>` lleva sus ideas como casillas: «- [ ] la idea». */
export function leerCajon(body){
  const out = [];
  String(body || '').replace(/<!--[\s\S]*?-->/g, '').split('\n').forEach((linea, i) => {
    const m = linea.match(/^\s*[-*+]\s+\[( |x|X)\]\s+(.+)$/);
    if (m) out.push({ texto:limpiarMd(m[2]), hecha:m[1] !== ' ', linea:i });
  });
  return out;
}

/* ---------- decisiones ----------
   La ficha va entre <!-- ficha:inicio --> y <!-- ficha:fin -->. Las letras, las que tenga. */
export function fichaDe(body){
  const b = String(body || '');
  const m = b.match(/<!--\s*ficha:inicio[^>]*-->([\s\S]*?)<!--\s*ficha:fin[^>]*-->/);
  return m ? m[1].trim() : null;
}
/* Las letras que trae la ficha. Si no se ven al menos dos, ninguna: no se inventan opciones. */
export function letrasDe(ficha){
  if (!ficha) return [];
  /* Con preguntas marcadas, cada una tiene sus letras: juntarlas daría una «B» que no dice a cuál (#835, R1-H1). */
  if (/<!--\s*pregunta\b/i.test(String(ficha))) return [];
  const s = new Set();
  const re = /(?:^|\n)\s*(?:[-*]\s+|#+\s+)?\*\*(?:Opción\s+)?([A-E])\b/g; let r;
  while ((r = re.exec(String(ficha || '')))) s.add(r[1]);
  const l = Array.from(s).sort();
  return l.length >= 2 ? l : [];
}
/* Una ficha de las de antes que pregunta varias cosas, cada una con sus letras (la misma letra en dos opciones, como
   «- **A ·** …» cinco veces): una letra suelta no diría a cuál contesta. Ahí no se ponen letras, ni en el mazo ni en
   la tarea: se contesta con tus palabras. */
export function fichaVarias(ficha){
  if (!ficha || /<!--\s*pregunta\b/i.test(String(ficha))) return false;
  const c = {}, re = /(?:^|\n)\s*(?:[-*]\s+|#+\s+)?\*\*(?:Opción\s+)?([A-E])\b/g; let r;
  while ((r = re.exec(String(ficha)))) if ((c[r[1]] = (c[r[1]] || 0) + 1) > 1) return true;
  return false;
}
/* Las opciones de una ficha con su nombre («A · Hecho» → { letra:'A', nombre:'Hecho' }), para contestarla desde la
   tarea (Jota, 9-dic, con la #342: «¿no te pedí la opción de poder responder a estas tareas desde aquí?»). Las
   letras son las de `letrasDe`, ni una más: sin nombre legible, la letra sola. */
export function opcionesFicha(ficha){
  const letras = fichaVarias(ficha) ? [] : letrasDe(ficha);
  if (!letras.length) return [];
  const nom = {};
  /* El nombre va dentro de la negrita («**A · Hecho**», con su cursiva si la lleva) o, si la negrita solo lleva la
     letra («**A** · Hecho», «**A ·** Preguntar.»), es lo que sigue hasta el primer punto, paréntesis o dos puntos
     (revisor, 9-dic: sin nombre, Jota tocaría a ciegas). Largo, se corta con «…» a la vista, nunca callado. */
  const re = /(?:^|\n)\s*(?:[-*]\s+|#+\s+)?\*\*(?:Opción\s+)?([A-E])\b\s*[·.:)—–-]?\s*((?:[^*\n]|\*(?!\*))*)\*\*([^\n]*)/g; let r;
  const limpio = t => t.replace(/\*+|`|_{2,}/g, '').replace(/\s+/g, ' ').trim();
  while ((r = re.exec(String(ficha)))){
    if (nom[r[1]]) continue;
    let n = limpio(r[2]).replace(/[\s.:·—–-]+$/, ''), fuera = false;
    if (!n){
      /* Fuera de la negrita, hasta el final de la primera frase: un punto, dos puntos o punto y coma seguidos de
         espacio (no «1.500», «10:30» ni «momoia.online»), un paréntesis o una raya. Si queda algo detrás, «…». */
      const todo = limpio(r[3]).replace(/^[\s·.:—–-]+/, ''), corte = todo.search(/[.:;](?=\s|$)|\s\(|\s[—–]\s/);
      n = (corte >= 0 ? todo.slice(0, corte) : todo).trim();
      if (n.length > 80) n = n.slice(0, 80).replace(/\s+\S*$/, '');
      if (n && n.length < todo.replace(/[.:;\s]+$/, '').length) n += '…';
      fuera = true;
    }
    nom[r[1]] = { n, fuera, linea:limpio(r[0]) };
  }
  /* `fuera`: el nombre se sacó de fuera de la negrita (adivinando dónde acaba); `linea`, la opción entera, para la
     huella: si cambia cualquier cosa de la línea («1.500 €» por «1.800 €»), cambia. */
  return letras.map(l => ({ letra:l, nombre:nom[l] ? nom[l].n : '', fuera:!!(nom[l] && nom[l].fuera), linea:nom[l] ? nom[l].linea : '' }));
}
/* La huella de las opciones (letra y nombre): si una sesión reescribe la ficha y la B pasa a decir otra cosa, lo
   tocado en la pantalla de antes no se apunta (revisor, 9-dic; como la huella de las preguntas, #835). */
/* Qué se decide, en llano, para ponerlo encima de las letras (Jota, 9-dic, con la #342: «¿dónde están las
   preguntas?»). Por orden: una línea «Qué hay que decidir: …» de la ficha; si no, su título «## …» sin el emoticón
   (ni «Para decidir:», que ya lo dice la caja); si no, el título de la tarea sin la fecha. Nunca vacío: si no queda
   nada, null, y la caja lo dice. */
export function preguntaFicha(ficha, tituloTarea){
  const limpio = t => String(t || '').replace(/<!--[\s\S]*?-->/g, '').replace(/\*+|`|_{2,}/g, '').replace(/\s+/g, ' ').trim();
  const sinEmoji = t => t.replace(/^[^\p{L}\p{N}¿¡«"(]+/u, '').trim();
  const f = String(ficha || '');
  const l = f.match(/(?:^|\n)\s*(?:[-*]\s+)?\*\*\s*(?:Qué hay que decidir|Lo que hay que decidir|Qué decides|Qué se decide)\s*[:?]?\s*\*\*\s*:?\s*([^\n]+)/i);
  if (l && limpio(l[1])) return limpio(l[1]);
  const h = f.match(/(?:^|\n)\s*#{1,3}\s+([^\n]+)/);
  if (h){ const t = sinEmoji(limpio(h[1])).replace(/^Para decidir\s*[:·—–-]\s*/i, '').trim(); if (t.length > 3 && !/[:·—–-]$/.test(t)) return t; } /* «Recado:» solo no dice nada */
  const t = sinEmoji(limpio(tituloTarea).replace(/^\[[^\]]*\]\s*/, ''));
  return t || null;
}

/* Las preguntas numeradas de una ficha (en la #342, las 13 para los bares), para contestarlas una a una tocándolas
   (Jota, 9-dic: «poder leer las preguntas y contestarlas haciendo clic a la pregunta y después poner una letra o un
   comentario»). La primera lista numerada antes de «Opciones», seguida (se corta si la numeración vuelve atrás), con
   al menos dos y la mitad con «?»: unos pasos numerados no son preguntas. Cada una, con su número tal cual, su texto,
   su texto plano (para el comentario) y sus letras si debajo trae opciones «- **A · …**» sangradas. Con dónde
   empieza y acaba la lista en la ficha (`antes`, `despues`), para pintar la ficha entera con la lista tocable. */
export function preguntasNumeradas(ficha){
  const lineas = String(ficha || '').split('\n'), l = [];
  let ini = -1, fin = -1, cur = null;
  for (let i = 0; i < lineas.length; i++){
    const ln = lineas[i];
    if (/^\s*(?:[-*]\s+)?\*\*\s*Opciones/i.test(ln)) break;
    const m = ln.match(/^\s{0,3}(\d{1,2})[.)]\s+(\S.*)$/);
    if (m){
      if (l.length && +m[1] <= l[l.length - 1].n) break; /* otra lista */
      cur = { n:+m[1], texto:m[2].trim(), sub:[] }; l.push(cur); if (ini < 0) ini = i; fin = i; continue;
    }
    if (cur && /^\s{2,}\S/.test(ln)){ cur.sub.push(ln.trim()); fin = i; continue; }
    if (cur && !ln.trim()) continue;
    if (l.length) break;
  }
  if (l.length < 2 || l.filter(x => /\?/.test(x.texto + ' ' + x.sub.join(' '))).length * 2 < l.length) return { lista:[], antes:String(ficha || ''), despues:'' };
  const plano = t => t.replace(/<!--[\s\S]*?-->/g, '').replace(/\*+|`|_{2,}/g, '').replace(/\s+/g, ' ').trim();
  return {
    lista:l.map(x => { const ops = opcionesFicha(x.sub.join('\n')); return { n:x.n, texto:x.texto + (x.sub.length && ops.length < 2 ? ' ' + x.sub.join(' ') : ''), plano:plano(x.texto), ops:ops.length >= 2 ? ops : [] }; }),
    antes:lineas.slice(0, ini).join('\n'), despues:lineas.slice(fin + 1).join('\n')
  };
}
/* El comentario al contestar una: «**Pregunta 3** · ¿La terraza tiene otro precio?: sí, 0,50 € más», con la
   respuesta como la del mazo (`textoDecision`) y una marca para leerla y para que no saque la tarea de «te toca»
   (falta la decisión de la ficha). El texto de la pregunta, plano y como mucho 160 letras. */
/* `listo`: con esta respuesta, ¿está todo lo que la tarea esperaba de Jota? Lo decide quien escribe, con la tarea y
   sus comentarios leídos en ese momento (`listoNumerada`): si la decisión ya estaba tomada (contestar una pregunta
   después de decidir no la devuelve a «te toca»; revisor, 9-dic, la misma causa que #835 R1-H1), o si en una tarea sin
   letras era la última pregunta que faltaba. Sin `listo`, no cuenta como contestada. */
const RE_NUMERADA = /<!--\s*respuesta-numerada:\s*(\d{1,2})(\s+listo=1)?\s*-->/;
const preguntaCorta = p => p.plano.length > 160 ? p.plano.slice(0, 160).replace(/\s+\S*$/, '') + '…' : p.plano;
export function textoNumerada(p, letra, extra, nolose, listo){
  const r = nolose && String(extra || '').trim() ? 'No lo sé. ' + String(extra).trim() : textoDecision(letra, extra, nolose); /* lo escrito no se pierde */
  return '**Pregunta ' + p.n + '** · ' + preguntaCorta(p) + ': ' + r + '\n<!-- respuesta-numerada: ' + p.n + (listo ? ' listo=1' : '') + ' -->';
}
export function esNumerada(body){ return RE_NUMERADA.test(String(body || '')); }
export function numeradaLista(body){ const m = String(body || '').match(RE_NUMERADA); return !!(m && m[2]); }
/* Si con la respuesta a la pregunta `k` queda todo lo que la tarea esperaba de Jota. `iss` y `coms`, leídos ahora;
   `modo`, el de `modoContestar`. */
/* `desde`, el de `desdeRespuesta`: lo mismo que usan el panel y el vigía para «contestada» (segunda mirada del
   revisor, 9-dic: con otra fecha, un «listo» viejo o un comentario de antes de la ficha la sacaban de «te toca»). */
/* Desde cuándo vale una respuesta de Jota (#725), en una sola pieza para el panel y para escribir una respuesta: en
   una decisión, lo más tarde entre el día de la ficha y la hora en que pasó a «para decidir»; en un recado, la hora en
   que pasó a «espera: jota». */
export function desdeRespuesta(decidir, body, decidirDesde, esperaDesde, hoy){
  if (decidir){ const ff = fechaFicha(body, hoy), pd = decidirDesde ? new Date(decidirDesde) : null; return ff && pd ? (pd > ff ? pd : ff) : (pd || ff); }
  return esperaDesde ? new Date(esperaDesde) : null;
}
export function listoNumerada(iss, coms, modo, k, desde){
  const ult = (coms || []).length ? coms[coms.length - 1] : null;
  if (ult && contestada(ult, desde || null, iss && iss.body)) return true;
  if (modo !== 'libre') return false;
  const lista = preguntasNumeradas(fichaDe(iss && iss.body)).lista, r = leerNumeradas(coms, lista, desde);
  return lista.length > 0 && lista.every(p => p.n === k || r[p.n]);
}
/* Lo contestado de cada pregunta numerada de `lista`: lo último de Jota (a mano o desde el panel) para cada número,
   solo si el comentario nombra la pregunta como es ahora (revisor, 9-dic: si una sesión reescribe la ficha y la 2 pasa
   a ser otra, lo contestado a la de antes no vale). La respuesta es lo que sigue a «la pregunta: ». */
export function leerNumeradas(coms, lista, desde){
  const r = {}, por = {};
  for (const p of lista || []) por[p.n] = p;
  for (const c of coms || []){
    const b = String(c && c.body || ''), m = b.match(RE_NUMERADA); if (!m || !por[+m[1]]) continue;
    const cu = c.createdAt || c.created_at; if (desde && cu && new Date(cu) < desde) continue;
    const o = origen(c), autor = c.author ? c.author.login : c.user ? c.user.login : null;
    if (o !== 'panel' && !(o === 'persona' && (!autor || autor === JOTA))) continue;
    const t = b.replace(/<!--[\s\S]*?-->/g, '').trim().replace(/^\*\*Pregunta\s+\d+\*\*\s*·\s*/, ''), q = preguntaCorta(por[+m[1]]) + ': ';
    if (!t.startsWith(q)) continue;
    r[+m[1]] = { texto:t.slice(q.length).trim(), cuando:c.createdAt || c.created_at || null };
  }
  return r;
}
/* La última respuesta de Jota que no es una pregunta numerada suelta: la que decide (para «Ya contestaste: …»). */
export function ultimaDecision(coms, desde){
  for (let i = (coms || []).length - 1; i >= 0; i--){
    const c = coms[i], o = origen(c), autor = c.author ? c.author.login : c.user ? c.user.login : null, cu = c.createdAt || c.created_at;
    if (desde && cu && new Date(cu) < desde) return null; /* de antes de la ficha: no es la respuesta a esta */
    if (esNumerada(c.body) || (o !== 'panel' && !(o === 'persona' && (!autor || autor === JOTA)))) continue;
    return c;
  }
  return null;
}
export function huellaOpciones(ops){ return (ops || []).map(o => o.letra + '·' + (o.linea || o.nombre)).join('|'); }
/* La que recomienda la ficha («**Recomiendo A**…»), si es una de sus letras y solo una; si no, null. La letra, en
   mayúscula: «Recomiendo a Molina» no es la A (revisor, 9-dic). Si el resto de la frase nombra otra letra
   («**Recomiendo A**, o B si llueve»), no se sabe cuál. */
export function recomiendaFicha(ficha){
  const ok = new Set(letrasDe(ficha));
  const m = String(ficha || '').match(/(?:^|[\s(])\*\*[ \t]*[Rr]ecomiendo[ \t]+(?:[Ll]a\s+)?(?:[Oo]pción\s+)?([A-E])(?![\p{L}\p{N}])([^\n]*)/u);
  if (!m || !ok.has(m[1])) return null;
  /* Hasta el porqué: «**Recomiendo B**, porque la A cuesta el doble» recomienda la B (revisor, segunda pasada). */
  const frase = m[2].split(/\.(?:\*\*)?(?:\s|$)|,?\s*porque(?![\p{L}])|\(/u)[0];
  if (new RegExp('(?:^|[^\\p{L}\\p{N}])[' + Array.from(ok).join('') + '](?![\\p{L}\\p{N}])', 'u').test(frase)) return null;
  return m[1];
}
/* Si la ficha se puede plegar tras «Leerlo todo» porque arriba están sus letras con su nombre: solo si todas lo
   tienen. Con alguna sin nombre, la ficha se queda a la vista (revisor, 9-dic). */
export function fichaConNombres(ficha){
  const o = opcionesFicha(ficha);
  /* Con nombres sacados de fuera de la negrita (adivinando dónde acaban), la ficha se queda a la vista. */
  return o.length >= 2 && o.every(x => x.nombre && !x.fuera);
}
/* Lo que se escribe al contestar una ficha, sea desde el mazo o desde la tarea: el mismo texto, para que
   /decidir aplicar lo lea igual («B» o «B. y además…»; «No lo sé.»; o lo escrito, sin letra). */
export function textoDecision(letra, extra, nolose){
  if (nolose) return 'No lo sé.';
  const e = String(extra || '').trim();
  return letra ? letra + (e ? '. ' + e : '') : e;
}
/* Cómo se contesta una tarea desde su ficha, si no trae preguntas marcadas (esas van por `leerPreguntas`):
   'ficha' si trae una ficha de las de antes con al menos dos letras y aún espera a Jota; 'varias' si esa ficha
   pregunta varias cosas, cada una con sus letras (`fichaVarias`: caja de texto, sin letras); 'libre' si espera a Jota
   sin ficha con letras (una caja de texto); null si no le toca contestar nada, o lo contesta otra pieza (el foco,
   los cajones, «Lo que más desbloquea», un informe con propuestas o la hoja de la semana). */
export function modoContestar(issue, body){
  if (!issue || issue.state === 'closed') return null;
  const b = body != null ? body : issue.body;
  if (leerPreguntas(b)) return null;
  const l = (issue.labels || []).map(x => typeof x === 'string' ? x : x && x.name);
  if (l.includes(ETQ.foco) || l.includes(ETQ.ideas) || l.includes(ETQ.desbloquea)) return null;
  if (/^\s*🗒️?\s*La hoja/.test(String(issue.title || ''))) return null;
  if (leerPropuestas(b)) return null;
  if (!(l.includes(ETQ.decidir) || l.includes('espera: jota'))) return null;
  const p = partirFicha(b);
  if (p && fichaVarias(p.ficha)) return 'varias';
  return p && letrasDe(p.ficha).length ? 'ficha' : 'libre';
}
/* Al decidir, nadie borra la ficha del texto de la tarea (#70, 3-dic: Jota la leyó cerrada y con
   «Contesta con la letra» y no sabía qué hacer). Se parte para enseñarla plegada, como lo que fue. */
export function partirFicha(body){
  const b = String(body || '');
  const m = b.match(/<!--\s*ficha:inicio[^>]*-->([\s\S]*?)<!--\s*ficha:fin[^>]*-->/);
  if (!m) return null;
  /* Una marca escrita como código («`<!-- ficha:inicio -->`») es alguien contando el formato. */
  if (b[m.index - 1] === '`') return null;
  /* Si las marcas van dentro de un bloque de código, es un ejemplo, no una ficha. */
  if (((b.slice(0, m.index).match(/```/g)) || []).length % 2) return null;
  return { antes:b.slice(0, m.index).trim(), ficha:m[1].trim(), despues:b.slice(m.index + m[0].length).trim() };
}
/* ---------- el resumen para Jota (3-dic) ----------
   Jota, mirando la #708: «no sé exactamente qué es lo que ha hecho o no». Desde el 3-dic cada tarea
   lleva arriba, entre <!-- resumen --> y <!-- /resumen -->, «✅ Hecho», «⏳ Falta» y «👉 Tú» en
   palabras de todos los días (cierre-comun.md §D del centro). Lo escriben las sesiones; el panel
   solo lo lee: si no está o está mal cerrado, no hay resumen (nunca uno inventado). */
const RE_ABRE_RESUMEN = /<!--\s*resumen\s*-->/g;
const CAMPO_RESUMEN = /^\s*(?:[-*+]\s+)?(?:\*\*|__)?\s*(?:(?:✅|⏳|👉)️?\s*)?(?:\*\*|__)?\s*(Hecho|Falta|Tú|Tu)\s*(?:\*\*|__)?\s*:\s*(?:\*\*|__)?\s*(.*)$/i;
/* Las cuatro líneas «en llano» que van antes de ✅ (4-dic, cierre-comun.md §D del centro): «¿Por qué?»,
   «¿Qué cambia?», «Para los clientes:» y «Para nosotros:». Sin emoticono. La etiqueta tiene que acabar
   en «?» o «:» (dentro o fuera de la negrita): una frase que empiece por «Para nosotros es…» no cuenta. */
const CAMPO_LLANO = /^\s*(?:[-*+]\s+)?(\*\*|__)?\s*(¿\s*por\s+qu[eé]|por\s+qu[eé]|¿\s*qu[eé]\s+cambia|qu[eé]\s+cambia|para\s+(?:los\s+)?clientes|para\s+nosotros)(?=\s*(?:\*\*|__)?\s*[?:])\s*[?:]?\s*\1\s*[?:]?\s*(.*)$/i;
function campoLlano(etq){
  const e = etq.toLowerCase();
  return /por\s+qu/.test(e) ? 'porque' : /cambia/.test(e) ? 'cambia' : /clientes/.test(e) ? 'clientes' : 'nosotros';
}
/* «Para los clientes» empieza siempre por una de tres frases: «Afecta hoy.», «Podría afectar.» o «No les
   afecta.». Se saca como etiqueta de color; lo que sigue es la explicación. Si no empieza así, sin etiqueta
   (nunca una adivinada). */
export function afectaClientes(txt){
  const s = String(txt || '').trim();
  const m = s.match(/^(?:\*\*|__)?\s*(afecta\s+hoy|podr[ií]a\s+afectar|no\s+(?:les\s+)?afecta)\b/i);
  if (!m) return { afecta:null, texto:s };
  const k = /^afecta/i.test(m[1]) ? 'hoy' : /^podr/i.test(m[1]) ? 'podria' : 'no';
  /* Lo que sigue a la frase es la explicación: «Afecta hoy. Un bar…» → «Un bar…»; «Afecta hoy a tres bares.»
     → «a tres bares.» (la etiqueta ya dice la frase: no se repite). */
  const fin = s.slice(m[0].length).replace(/^\s*(?:\*\*|__)?\s*[.:,]?\s*(?:\*\*|__)?\s*/, '');
  return { afecta:k, texto:fin.trim() };
}
/* ¿La posición `i` del texto cae dentro de un bloque de código (``` o ~~~)? */
function dentroDeCodigo(b, i){
  let dentro = false;
  for (const l of b.slice(0, i).split('\n').slice(0, -1)) if (/^\s*(```|~~~)/.test(l)) dentro = !dentro;
  return dentro;
}
/* Una marca escrita para contar el formato: entre comillas de código o dentro de un bloque. */
function deEjemplo(b, i){ return b[i - 1] === '`' || dentroDeCodigo(b, i); }
export function leerResumen(body){
  const b = String(body || '').replace(/\r/g, '');
  /* La primera apertura que no sea un ejemplo (una sesión puede contar el formato antes de ponerlo) y el
     primer cierre de verdad después de ella. */
  const RE_CIERRA = /<!--\s*\/resumen\s*-->/g;
  let a = null, c = null, x;
  RE_ABRE_RESUMEN.lastIndex = 0;
  while ((x = RE_ABRE_RESUMEN.exec(b))) if (!deEjemplo(b, x.index)){ a = x; break; }
  if (!a) return null;
  RE_CIERRA.lastIndex = a.index + a[0].length;
  while ((x = RE_CIERRA.exec(b))) if (!deEjemplo(b, x.index)){ c = x; break; }
  if (!c) return null;
  const m = [b.slice(a.index, c.index + c[0].length), b.slice(a.index + a[0].length, c.index)]; m.index = a.index;
  /* Dos aperturas antes del cierre: algo quedó mal cerrado y no se adivina cuál vale. */
  if (/<!--\s*resumen\s*-->/.test(m[1])) return null;
  const r = { fecha:null, porque:null, cambia:null, clientes:null, nosotros:null, hecho:null, falta:null, tu:null, otras:[] };
  let ultimo = null;
  for (const l of m[1].split('\n')){
    if (!l.trim()) continue;
    const c = l.match(CAMPO_RESUMEN);
    if (c){
      const k = { hecho:'hecho', falta:'falta', 'tú':'tu', tu:'tu' }[c[1].toLowerCase()], v = c[2].trim();
      /* Un campo repetido se suma, no se pisa. */
      r[k] = r[k] && v ? r[k] + ' ' + v : (r[k] || v || null); ultimo = k; continue;
    }
    const ll = l.match(CAMPO_LLANO);
    if (ll){ const k = campoLlano(ll[2]), v = ll[3].trim(); r[k] = r[k] && v ? r[k] + ' ' + v : (r[k] || v || null); ultimo = k; continue; }
    /* La línea de cabecera («En pocas palabras · al día el 4-dic»), solo antes de ningún campo: una línea que
       sigue a un campo y nombra una fecha es de ese campo (revisor, 4-dic). */
    const f = !ultimo && l.match(/al\s+d[ií]a\s+el\s+(\d{1,2}-[a-zA-Z]{3})/i);
    if (f && !r.fecha) r.fecha = f[1].toLowerCase();
    if (f || (!ultimo && /en pocas palabras/i.test(l))) continue;
    /* Lo que sigue a un campo es de ese campo: la línea partida en dos, o una sublista («· uno · dos»). */
    const sub = l.match(/^\s*[-*+]\s+(.*)$/), t = (sub ? sub[1] : l).trim();
    if (ultimo){ r[ultimo] = r[ultimo] ? r[ultimo] + (sub ? ' · ' : ' ') + t : t; continue; }
    /* Antes de ningún campo: se enseña tal cual, nada se tira. */
    r.otras.push(t);
  }
  if (!r.hecho && !r.falta && !r.tu) return null;
  r.tuTipo = tipoTu(r.tu);
  /* «En llano» solo si trae alguna de las cuatro: el resumen de antes (solo ✅ ⏳ 👉) sigue igual. */
  r.llano = !!(r.porque || r.cambia || r.clientes || r.nosotros);
  const af = afectaClientes(r.clientes); r.afecta = af.afecta; r.clientesTexto = r.clientes ? af.texto : null;
  r.resto = (b.slice(0, m.index) + b.slice(m.index + m[0].length)).trim();
  return r;
}
/* ¿Trae la tarea una marca de resumen (de verdad, no de ejemplo), se haya podido leer o no? Para no decir
   «no tiene resumen» cuando lo tiene mal escrito. */
export function tieneMarcaResumen(body){
  const b = String(body || '').replace(/\r/g, ''); let x; RE_ABRE_RESUMEN.lastIndex = 0;
  while ((x = RE_ABRE_RESUMEN.exec(b))) if (!deEjemplo(b, x.index)) return true;
  return false;
}
/* Lo mismo sin el resto del texto: lo que se guarda de cada tarea para las listas. */
export function resumenCorto(body){
  const r = leerResumen(body); if (!r) return null;
  return { fecha:r.fecha, hecho:r.hecho, falta:r.falta, tu:r.tu, tuTipo:r.tuTipo, cambia:r.cambia, afecta:r.afecta };
}
/* Qué pide «👉 Tú», para poner al lado el botón de hacerlo. Si nombra varias, la primera que dice.
   «nada» al principio es nada, aunque luego cuente que pedirán un OK. Una palabra negada («no le des a
   Hazla ya», «no hace falta que decidas») no cuenta: mejor sin botón que con uno que contradiga el texto. */
export function tipoTu(tu){
  const s = String(tu || '').toLowerCase().replace(/\*|_/g, '').trim();
  if (!s) return null;
  if (/^(?:(?:todav[ií]a|a[uú]n|de momento|por ahora|hoy)[\s,]+)?nada\b/.test(s)) return 'nada';
  const tipos = [['decidir', /decid|\belegir\b|\belige\b/g], ['ok', /\bok\b|visto bueno/g], ['hazla', /hazla ya/g], ['aplazar', /aplaz/g],
    ['hecha', /m[aá]rca(?:la)?\s+(?:como\s+)?hecha|ci[eé]rrala/g], ['recado', /recado/g]];
  const negada = i => /(?:^|[^a-záéíóúñ])(?:no|ni|sin|nunca|todav[ií]a no|a[uú]n no)(?:[^a-záéíóúñ][^.;:]{0,28})?$/.test(s.slice(Math.max(0, i - 32), i));
  let tipo = null, pos = Infinity;
  for (const [k, re] of tipos){ re.lastIndex = 0; let m; while ((m = re.exec(s))){ if (!negada(m.index)){ if (m.index < pos){ pos = m.index; tipo = k; } break; } } }
  return tipo;
}
/* Las casillas del texto («- [x] …» y «- [ ] …»), fuera de los bloques de código y de lo invisible. */
export function casillas(body){
  const out = []; let enCodigo = false;
  for (const l of String(body || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n')){
    if (/^\s*(```|~~~)/.test(l)){ enCodigo = !enCodigo; continue; }
    if (enCodigo) continue;
    const m = l.match(/^\s*(?:[-*+]|\d+[.)])\s+\[( |x|X)\]\s+(.*\S)\s*$/);
    if (m) out.push({ hecha:m[1] !== ' ', texto:m[2] });
  }
  return out;
}
/* Cuántas hay y cuántas hechas. */
export function cuentaCasillas(body){
  const c = casillas(body);
  return { hechas:c.filter(x => x.hecha).length, total:c.length };
}
/* El nombre corto de una casilla: lo que va en negrita al principio, si lo hay y dice algo (tres palabras
   o más: «**A** y **B**» o «**No** subir…» van enteras); si no, el texto. */
export function tituloCasilla(texto){
  /* Lo de antes de la negrita, si es poco («(Fable, 3-dic) **Algo.**»), se queda. */
  const m = String(texto || '').match(/^([^*_]{0,30}?)(?:\*\*|__)(.+?)(?:\*\*|__)/);
  return (m && m[2].trim().split(/\s+/).length >= 3 ? m[1] + m[2] : String(texto || '')).trim();
}

/* ¿La ficha espera todavía a Jota? Solo si la tarea está abierta y sigue con «🗳️ para decidir» o
   «espera: jota» (/decidir §6 quita las dos al aplicar). La del foco no es una decisión: sus metas. */
export function fichaViva(issue){
  const l = (issue && issue.labels || []).map(x => typeof x === 'string' ? x : x && x.name);
  if (l.includes(ETQ.foco) || l.includes(ETQ.ideas)) return true;
  return !!issue && issue.state === 'open' && (l.includes(ETQ.decidir) || l.includes('espera: jota'));
}
/* Un «#N» del texto de una tarea: ¿sigue abierta? Lo de una ficha vieja («Antes: decide #70») se lee
   como pendiente aunque la #70 se cerrara hace semanas (3-dic). Se sabe por lo leído (todas las abiertas
   están en `abiertas`: la lista nunca se lee a medias) o por lo que se preguntó de esa tarea. null = no
   se sabe todavía; entonces no se dice nada. */
export function estadoDeRef(n, abiertas, cerradas, leidas){
  if (abiertas && abiertas.has(n)) return 'abierta';
  if (cerradas && cerradas.has(n)) return 'cerrada';
  const l = leidas && leidas.get(n);
  if (!l || l === '?') return null;
  return l.pull_request ? 'otra' : l.state === 'closed' ? 'cerrada' : l.state === 'open' ? 'abierta' : null;
}
/* La letra que se eligió, de los comentarios. Manda el más nuevo de Jota o de una sesión (de nadie más),
   posterior a la ficha si se sabe su día, que nombre una letra de la ficha: si dice cuál con la forma
   de siempre («Decidido por Jota el 11-nov: B», «Decidido B», o Jota contestando «B» / «B. Y además…»),
   esa; si la nombra de otra forma («No, mejor B», «la A queda descartada»), null. No se inventa. */
export function letraDecidida(coms, letras, desde){
  const ok = new Set(letras || []);
  if (!ok.size) return null;
  const suelta = new RegExp('(?:^|[^\\p{L}\\p{N}])([' + Array.from(ok).join('') + '])(?![\\p{L}\\p{N}])', 'u');
  const forma = /(?<!\p{L})[Dd]ecid(?:id[oa]s?|ió|o)(?!\p{L})(?:\s+por\s+[^:\n.]{1,60}?\s*:)?\s*:?\s*(?:[Ll]a\s+)?(?:[Oo]pción\s+)?([A-E])(?=$|\s*[.,;:)!·(—–-]|\s*\n|\s+(?:el|y|en|del|por|que|con|para|porque)(?!\p{L}))/gu;
  for (let i = (coms || []).length - 1; i >= 0; i--){
    const c = coms[i], o = origen(c);
    if (o === 'codex' || esNumerada(c.body)) continue; /* una respuesta a una pregunta suelta no es la decisión */
    if (o !== 'sesion'){
      const autor = c.author ? c.author.login : c.user ? c.user.login : null;
      if (autor !== JOTA) continue;
    }
    const cuando = c.createdAt || c.created_at;
    if (desde && cuando && new Date(cuando) < desde) continue;
    const t = String(c.body || '').replace(/<!--[\s\S]*?-->/g, '').replace(/[*_`~]/g, '').trim();
    /* Una letra suelta de Jota solo vale si se sabe desde cuándo pregunta la ficha. */
    if (o !== 'sesion' && desde){
      const ini = t.match(/^(?:[Oo]pción\s+)?([A-Ea-e])(?:\.(?=\s|$)|!?$)/);
      if (ini && ok.has(ini[1].toUpperCase())) return ini[1].toUpperCase();
    }
    let m, l = null; forma.lastIndex = 0;
    while ((m = forma.exec(t))){
      if (/(?:^|[\s¿¡])(?:no|aún|todavía|sin|nada)(?![\p{L}])[^.\n]{0,15}$/iu.test(t.slice(Math.max(0, m.index - 25), m.index))) return null;
      if (!ok.has(m[1])) continue;
      /* «Decidido: A, B o C según el bar»: si la frase nombra otra letra, no se sabe. */
      const resto = t.slice(m.index + m[0].length).split(/[.\n]/)[0], otra = new RegExp(suelta.source, 'gu'); let r;
      while ((r = otra.exec(resto))) if (r[1] !== m[1]) return null;
      if (l && l !== m[1]) return null; l = m[1];
    }
    if (l) return l;
    if (suelta.test(t)) return null;
  }
  return null;
}

/* ---------- comentarios: quién lo escribió ----------
   Regla del tablero: los de las sesiones llevan <!-- claude -->, los de Codex <!-- codex -->.
   Los del panel llevan <!-- panel -->: los escribe Jota, así que son suyos (instrucciones). */
export const MARCA_PANEL = '<!-- panel -->';
export function origen(c){
  const b = String(c && c.body || '');
  if (/<!--\s*claude\s*-->/.test(b)) return 'sesion';
  if (/<!--\s*codex\s*-->/.test(b)) return 'codex';
  if (b.includes(MARCA_PANEL)) return 'panel';
  return 'persona';
}
/* Una decisión está contestada si lo último que se dijo lo dijo una persona. */
/* Como en /decidir §6: el último comentario es de Jota (no de una sesión, Codex ni otra persona)
   y es posterior a la ficha, si la ficha dice de qué día es («<!-- ficha:inicio 22-nov -->»). */
export const JOTA = 'jotamoreno87';
export function fechaFicha(body, hoy){
  const m = String(body || '').match(/<!--\s*ficha:inicio\s+([^\s>]+)\s*-->/);
  const f = m ? parseFecha(m[1], hoy) : null;
  if (!f || f.sinDia) return null;
  /* Una ficha nunca es del futuro: si el año «más cercano» cae por delante de hoy, es del anterior. */
  const d = f.d;
  return d > hoy ? new Date(d.getFullYear() - 1, d.getMonth(), d.getDate()) : d;
}
/* Lo justo del último comentario para saber de quién es y cuándo (se guarda en el aparato con la
   lectura; el texto entero no hace falta). */
export function resumenUltimo(c){
  if (!c) return null;
  const body = String(c.body || '');
  const rpq = leerRespuestaPregunta(body), pf = c.body != null ? faltanDe(body) : (c.pf !== undefined ? c.pf : null);
  return { o:origen(c), hz:/<!--\s*hazla-ya\s*-->/.test(body) || !!c.hz, rp:/<!--\s*respuesta:/.test(body) || !!c.rp, rn:c.body != null ? (esNumerada(body) ? (numeradaLista(body) ? 2 : 1) : 0) : (c.rn || 0), pp:!!(rpq && rpq.faltan.length) || !!c.pp, pf, autor:c.author ? c.author.login : c.user ? c.user.login : (c.autor || null), cuando:c.createdAt || c.created_at || c.cuando || null,
    texto:body.replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim().slice(0, 160) };
}
/* «cuerpo», el texto de la tarea (#835, revisor R1-H1): si trae preguntas marcadas, solo cuenta como contestada
   cuando el último comentario de Jota dice que ya no falta ninguna (la marca de una respuesta o la que pone el
   panel a cualquier comentario suyo). Uno sin marca escrito a mano en GitHub vale si la tarea trae UNA pregunta; con
   varias no se sabe si las contestó todas («lo miro luego»), y se queda en «te toca» (R2-H2, R3-H2). Las sesiones lo
   aplican igual (/decidir §6 1 bis): esto solo decide si sigue a la vista de Jota. */
export function contestada(ultimo, desde, cuerpo){
  if (!ultimo) return false;
  const o = ultimo.o || origen(ultimo);
  if (o !== 'persona' && o !== 'panel') return false;
  /* Pedirle a Claude que la haga («Hazla ya») no es contestar. */
  if (ultimo.hz || /<!--\s*hazla-ya\s*-->/.test(String(ultimo.body || ''))) return false;
  /* Contestar una propuesta de un informe (Informes, 4-dic) tampoco: el informe sigue esperando las demás. */
  if (ultimo.rp || /<!--\s*respuesta:/.test(String(ultimo.body || ''))) return false;
  /* Contestar una pregunta numerada de la ficha (9-dic) tampoco, salvo que con ella esté todo (`listo`: la decisión
     ya estaba tomada, o era la última pregunta de una tarea sin letras). */
  if (ultimo.body != null ? esNumerada(ultimo.body) && !numeradaLista(ultimo.body) : (ultimo.rn === 1 || ultimo.rn === true)) return false;
  /* Contestar una de varias preguntas (#835) tampoco, mientras queden otras: «faltan» lo dice. */
  if (ultimo.pp){ return false; }
  { const r = ultimo.body != null ? leerRespuestaPregunta(ultimo.body) : null; if (r && r.faltan.length) return false; }
  if (cuerpo != null){
    const pq = leerPreguntas(cuerpo);
    /* Preguntas que no se saben leer: nunca la sacan de «te toca» sin la marca de que no falta ninguna (R4-H1). Así
       un «mal escritas» de más solo estorba, no esconde nada. */
    if (pq && !pq.ok){ const f = ultimo.body != null ? faltanDe(ultimo.body) : ultimo.pf; if (!f || f.length) return false; }
    if (pq && pq.ok && pq.lista.length){ const f = ultimo.body != null ? faltanDe(ultimo.body) : ultimo.pf; if (f ? f.length : (o === 'panel' || pq.lista.length > 1)) return false; }
  }
  const autor = ultimo.author ? ultimo.author.login : ultimo.user ? ultimo.user.login : (ultimo.autor || null);
  if (autor && autor !== JOTA) return false;
  const cuando = ultimo.createdAt || ultimo.created_at || ultimo.cuando;
  if (desde && cuando && new Date(cuando) < desde) return false;
  return true;
}
export function conMarca(texto){ return String(texto).trim() + '\n\n' + MARCA_PANEL; }

/* ---------- texto del tablero a HTML, sin riesgos ----------
   Se escapa TODO primero y después se ponen unas pocas etiquetas conocidas. Nunca se mete HTML
   que venga del tablero: un título o un comentario con <script> se ve como texto. */
export function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
}
function enlaceSeguro(urlEsc){
  /* urlEsc ya viene escapada; solo http(s) */
  return /^https?:\/\//i.test(urlEsc) ? urlEsc : null;
}
export function enLinea(txt, o){
  const trozos = [];
  let s = esc(String(txt == null ? "" : txt).replace(/\u0000/g, "")).replace(/`([^`]+)`/g, (_, c) => { trozos.push('<code>' + c + '</code>'); return '\u0000' + (trozos.length - 1) + '\u0000'; });
  /* Las direcciones nunca llevan trozos ya hechos (\u0000): así un enlace no puede quedar dentro
     del href de otro y romper sus comillas. */
  const suelta = t => t.replace(/\u0000(\d+)\u0000/g, (_, i) => trozos[+i]);
  s = s.replace(/!\[([^\]]*)\]\(([^)\s\u0000]+)[^)\u0000]*\)/g, (m, alt, url) => {
    const u = enlaceSeguro(url); if (!u) return m;
    trozos.push('<a href="' + u + '" target="_blank" rel="noopener noreferrer">[imagen' + (alt ? ': ' + alt : '') + ']</a>'); return '\u0000' + (trozos.length - 1) + '\u0000';
  });
  s = s.replace(/\[([^\]]+)\]\(([^)\s\u0000]+)[^)\u0000]*\)/g, (m, t, url) => {
    const u = enlaceSeguro(url); if (!u) return m;
    const ref = u.match(new RegExp('^https://github\\.com/' + REPO.replace('/', '\\/') + '/issues/(\\d+)$'));
    trozos.push('<a href="' + u + '" target="_blank" rel="noopener noreferrer"' + (ref ? ' data-ref="' + ref[1] + '"' : '') + '>' + suelta(t) + '</a>'); return '\u0000' + (trozos.length - 1) + '\u0000';
  });
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)\u0000]+)/g, (m, pre, url) => {
    const limpia = url.replace(/[.,;:]+$/, ''), cola = url.slice(limpia.length);
    trozos.push('<a href="' + limpia + '" target="_blank" rel="noopener noreferrer">' + limpia + '</a>'); return pre + '\u0000' + (trozos.length - 1) + '\u0000' + cola;
  });
  if (!(o && o.sinRefs)) s = s.replace(/(^|[^\w&\u0000])#(\d{1,5})\b/g, (m, pre, n) => {
    trozos.push('<a href="' + URL_TABLERO + n + '" target="_blank" rel="noopener noreferrer" data-ref="' + n + '">#' + n + '</a>'); return pre + '\u0000' + (trozos.length - 1) + '\u0000';
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>').replace(/(^|[^_\w])_([^_\s][^_]*?)_(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  /* Una sola pasada: el texto de un enlace ya se soltó al hacerlo (suelta); lo que quede dentro
     de un trozo no se vuelve a expandir. */
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => trozos[+i]);
}
/* `o.sinRefs`: los «#31» no se enlazan al tablero (en los documentos de los repos suelen ser PR). */
export function md(texto, o){
  const eL = t => enLinea(t, o);
  const lineas = String(texto || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const out = [];
  let i = 0, parrafo = [];
  function cerrarP(){ if (parrafo.length){ out.push('<p>' + parrafo.map(eL).join('<br>') + '</p>'); parrafo = []; } }
  while (i < lineas.length){
    const l = lineas[i];
    if (/^\s*```/.test(l)){
      cerrarP(); const cod = []; i++;
      while (i < lineas.length && !/^\s*```/.test(lineas[i])) cod.push(lineas[i++]);
      i++; out.push('<pre><code>' + esc(cod.join('\n')) + '</code></pre>'); continue;
    }
    if (!l.trim()){ cerrarP(); i++; continue; }
    const h = l.match(/^(#{1,6})\s+(.*)$/);
    if (h){ cerrarP(); const nv = Math.min(6, h[1].length + 2); out.push('<h' + nv + '>' + eL(h[2].replace(/\s#+$/, '')) + '</h' + nv + '>'); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)){ cerrarP(); out.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(l)){
      cerrarP(); const q = [];
      while (i < lineas.length && /^\s*>/.test(lineas[i])) q.push(lineas[i++].replace(/^\s*>\s?/, ''));
      out.push('<blockquote>' + md(q.join('\n'), o) + '</blockquote>'); continue;
    }
    if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lineas.length && /^\s*\|?\s*:?-{2,}/.test(lineas[i + 1])){
      cerrarP();
      const celdas = x => x.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => eL(c.trim()));
      const cab = celdas(l); i += 2; const filas = [];
      while (i < lineas.length && /^\s*\|.*\|\s*$/.test(lineas[i])) filas.push(celdas(lineas[i++]));
      out.push('<div class="md-tabla"><table><thead><tr>' + cab.map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' +
        filas.map(f => '<tr>' + f.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if (/^\s*([-*+]|\d+[.)])\s+/.test(l)){
      cerrarP();
      const items = [];
      while (i < lineas.length && (/^\s*([-*+]|\d+[.)])\s+/.test(lineas[i]) || (/^\s{2,}\S/.test(lineas[i]) && items.length))){
        const li = lineas[i];
        const m = li.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        if (m) items.push({ sangria:m[1].replace(/\t/g, '  ').length, num:/\d/.test(m[2]), txt:m[3] });
        else items[items.length - 1].txt += ' ' + li.trim();
        i++;
      }
      out.push(lista(items, 0, items.length, o));
      continue;
    }
    parrafo.push(l); i++;
  }
  cerrarP();
  return out.join('');
}
function lista(items, a, b, o){
  if (a >= b) return '';
  const base = items[a].sangria, tag = items[a].num ? 'ol' : 'ul';
  let html = '<' + tag + '>', k = a;
  while (k < b){
    const it = items[k]; let j = k + 1;
    while (j < b && items[j].sangria > base) j++;
    const cb = it.txt.match(/^\[( |x|X)\]\s+(.*)$/);
    const cuerpo = cb ? '<span class="md-casilla' + (cb[1] !== ' ' ? ' marcada' : '') + '" aria-label="' + (cb[1] !== ' ' ? 'hecho' : 'por hacer') + '">' + (cb[1] !== ' ' ? '✓' : '') + '</span> ' + enLinea(cb[2], o) : enLinea(it.txt, o);
    html += '<li' + (cb ? ' class="md-tarea"' : '') + '>' + cuerpo + lista(items, k + 1, j, o) + '</li>';
    k = j;
  }
  return html + '</' + tag + '>';
}

/* ---------- avisos al móvil: los aparatos ----------
   Los aparatos que reciben avisos se apuntan en una tarea CERRADA del tablero (no es una tarea:
   así no sale en ninguna lista). Cada uno es una línea invisible «<!-- aparato {…} -->» en su
   texto. El panel solo escribe su propia línea; el Mac (scripts/vigia.mjs) las lee para mandar
   los avisos y borra las que el aparato ya no quiere. */
export const TAREA_APARATOS = 727; /* cerrada a propósito: no sale en ninguna lista */
/* La llave PÚBLICA de los avisos (VAPID). La privada vive solo en el llavero del Mac. */
export const LLAVE_AVISOS = 'BAL_UW9ptWLxtFz4T3UMfRohEhUomxX9vs91EhSh7UTUl7oj5R1lF5DbvJ1I5Y5yb1_lLbS1uJ29OjwtO7EajOw';
/* Solo los servicios de avisos de verdad (Apple, Google, Mozilla, Microsoft): una línea que
   apunte a otro sitio no se usa, para que nadie pueda desviar los avisos a un servidor suyo. */
/* Solo los servicios de avisos de verdad (Apple, Google, Mozilla, Microsoft): una línea que
   apunte a otro sitio no se usa, para que nadie pueda desviar los avisos a un servidor suyo.
   Chrome a veces da direcciones de Google que no son fcm.googleapis.com («jmt17.google.com/fcm/…»). */
export const SERVICIOS_AVISOS = /^https:\/\/(([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\/(?!(?:.*\/)?\.{1,2}(?:[\/?#]|$))(?!.*%2e)[A-Za-z0-9._~:\/?#@!$&()*+,;=%-]+|[a-z0-9-]+\.google\.com\/fcm\/send\/[A-Za-z0-9:_-]+)$/i;
const RE_APARATO = /<!--\s*aparato\s+(\{[^\n]*?\})\s*-->/g;
export const TEXTO_APARATOS = '**No es una tarea.** Aquí apunta el panel de Jota los aparatos que reciben sus avisos al móvil, y el Mac los lee para mandárselos (lo cuenta el `CLAUDE.md` de `momoia-panel`). Lo escribe el panel solo: no hace falta tocarlo. Quitar una línea es que ese aparato deja de recibir avisos.';
/* Un aparato tal como se usa: cada campo con su forma, o fuera. Lo que viene del tablero no se fía. */
function normalAparato(a){
  if (!a || typeof a !== 'object' || typeof a.id !== 'string' || !/^[a-z0-9]{8,32}$/.test(a.id)) return null;
  const s = a.sub;
  if (!s || typeof s !== 'object' || typeof s.endpoint !== 'string' || s.endpoint.length > 1000 || !SERVICIOS_AVISOS.test(s.endpoint)) return null;
  const k = s.keys;
  /* p256dh: 65 bytes (87 letras, empieza por 04 → «B»); auth: 16 bytes (22 letras). */
  if (!k || typeof k.p256dh !== 'string' || !/^B[A-Za-z0-9_-]{86}$/.test(k.p256dh) || typeof k.auth !== 'string' || !/^[A-Za-z0-9_-]{22}$/.test(k.auth)) return null;
  const out = { id:a.id, nombre:(typeof a.nombre === 'string' ? a.nombre : '').replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 30) || 'Aparato',
    desde:typeof a.desde === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.desde) ? a.desde : null,
    sub:{ endpoint:s.endpoint, keys:{ p256dh:k.p256dh, auth:k.auth } } };
  if (typeof a.prueba === 'string' && /^[0-9TZ:.-]{10,30}$/.test(a.prueba)) out.prueba = a.prueba;
  return out;
}
/* Los aparatos apuntados, sin repetidos (ni por id ni por dirección: si se repite, vale el último). */
export function leerAparatos(body){
  const l = [];
  String(body || '').replace(RE_APARATO, (_, j) => {
    let a = null;
    try { a = normalAparato(JSON.parse(j)); } catch (_) {} // callado: una línea que no es JSON no es un aparato; no se usa
    if (a) l.push(a);
    return '';
  });
  return l.filter((a, i) => !l.slice(i + 1).some(b => b.id === a.id || b.sub.endpoint === a.sub.endpoint));
}
function lineaAparato(a){
  const j = JSON.stringify(a);
  if (j.includes('-->') || j.includes('\n')) throw new Error('Esa suscripción no se puede apuntar.');
  return '<!-- aparato ' + j + ' -->';
}
/* El texto con este aparato puesto (o cambiado), sin tocar los demás. */
export function conAparato(body, a){
  const n = normalAparato(a);
  if (!n) throw new Error(a && a.sub && typeof a.sub.endpoint === 'string' && !SERVICIOS_AVISOS.test(a.sub.endpoint) ? 'Esa suscripción no es de un servicio de avisos conocido.' : 'Esa suscripción no tiene la forma esperada.');
  /* Fuera las líneas de este aparato: por su id y por su dirección (si perdió su id, no queda doble). */
  const otros = leerAparatos(body).filter(x => x.id !== n.id && x.sub.endpoint !== n.sub.endpoint);
  return [TEXTO_APARATOS, ''].concat(otros.concat([n]).map(lineaAparato)).join('\n') + '\n';
}
export function sinAparato(body, id){
  return [TEXTO_APARATOS, ''].concat(leerAparatos(body).filter(x => x.id !== id).map(lineaAparato)).join('\n') + '\n';
}

/* ---------- la campana (Jota, 2-dic: «las notificaciones son un caos») ----------
   Solo suenan tres cosas: lo que te toca (y no has contestado ya), algo roto (la tarea 🩺 de la
   vigilancia) y lo que vence hoy o mañana. Lo demás (lo atrasado, lo hecho, los avisos entre
   productos) va a un resumen sin número rojo.
   Lo que Jota ya vio se apunta en otra tarea CERRADA del tablero (una línea invisible
   «<!-- vistos {…} -->»), así vale en todos sus aparatos. La primera vez, todo lo que había se da
   por visto y sale UN resumen, no un aviso por tarea. */
export const TAREA_VISTOS = 729; /* cerrada a propósito */
export const TEXTO_VISTOS = '**No es una tarea.** Aquí apunta el panel de Jota lo que ya vio en su campana, para que no le vuelva a sonar en ningún aparato (lo cuenta el `CLAUDE.md` de `momoia-panel`). Lo escribe el panel solo.';
const RE_VISTOS = /<!--\s*vistos\s+(\{[^\n]*\})\s*-->/;
const RE_CLAVE = /^(toca|roto|vence):\d{1,6}(:[0-9a-z-]{1,40})?$/;
/* null si nunca se ha apuntado nada (la primera vez); si no, { desde, claves:Set }. */
export function leerVistos(body){
  const m = String(body || '').match(RE_VISTOS);
  if (!m) return null;
  let j; try { j = JSON.parse(m[1]); } catch (_) { return null; } /* una línea rota cuenta como «primera vez»: se da todo por visto, nunca se inventa un aviso */
  if (!j || !Array.isArray(j.claves)) return null;
  const ini = j.inicial && typeof j.inicial === 'object' ? { toca:Math.max(0, +j.inicial.toca || 0), roto:Math.max(0, +j.inicial.roto || 0), vence:Math.max(0, +j.inicial.vence || 0) } : null;
  return { desde:typeof j.desde === 'string' ? j.desde.slice(0, 30) : null, claves:new Set(j.claves.filter(c => typeof c === 'string' && RE_CLAVE.test(c)).slice(0, 3000)), inicial:ini };
}
export function conVistos(claves, desde, inicial){
  const l = Array.from(claves).filter(c => RE_CLAVE.test(c)).sort();
  const j = { desde:String(desde || '').slice(0, 30), claves:l };
  if (inicial && typeof inicial === 'object') j.inicial = { toca:+inicial.toca || 0, roto:+inicial.roto || 0, vence:+inicial.vence || 0 };
  return TEXTO_VISTOS + '\n\n<!-- vistos ' + JSON.stringify(j) + ' -->\n';
}
/* Los avisos de la campana a partir de las tareas ya leídas.
   t: { n, t, producto, f, mia, roto, huella, actualizada }. Uno por tarea: roto > te toca > vence. */
export function avisosCampana(tareas, hoy){
  const out = [];
  const d0 = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()), libre = !!diaLibre(d0);
  const isoD = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  tareas.forEach(t => {
    if (t.roto) out.push({ clave:'roto:' + t.n + ':' + String(t.huella || t.actualizada || '').replace(/[^0-9a-z-]/g, '').slice(0, 40), tipo:'roto', n:t.n, producto:t.producto, t:t.t });
    else if (t.mia) out.push({ clave:'toca:' + t.n + (t.marca ? ':' + String(t.marca).replace(/[^0-9a-z-]/g, '').slice(0, 40) : ''), tipo:'toca', n:t.n, producto:t.producto, t:t.t });
    else if (t.f && !t.f.sinDia && !libre){
      /* En días de trabajo (Jota, 6-dic): un viernes, lo del lunes «vence el siguiente»; lo que cae en sábado o en
         fiesta cuenta el siguiente día de trabajo. Un sábado o un festivo no avisa de nada que corra prisa. */
      const dias = laborables(d0, sigLaborable(t.f.d));
      if (dias === 0 || dias === 1) out.push({ clave:'vence:' + t.n + ':' + isoD(t.f.d), tipo:'vence', n:t.n, producto:t.producto, t:t.t, dias, cuando:dias === 0 ? 'hoy' : diaSiguienteTexto(d0) });
    }
  });
  return out;
}

/* ---------- apuntar en un segundo ----------
   El título de lo apuntado: la primera línea, sin «Momo, apunta…» delante, y como mucho 90 letras.
   Las únicas etiquetas que puede poner el panel al apuntar: el buzón y, si Jota lo elige, el producto. */
export function tituloDeApunte(texto){
  let t = String(texto || '').trim().split('\n')[0].trim();
  t = t.replace(/^(?:oye\s*,?\s*)?(?:momo\s*,?\s*)?(?:ap[uú]nta(?:me)?|anota(?:me)?|recu[eé]rdame)\s*(?:que\s+)?[:,]?\s*/i, '');
  t = t.replace(/^\[[^\]]*\]\s*/, ''); /* un «[fecha]» delante lo pondría una sesión, no el buzón */
  t = t.charAt(0).toUpperCase() + t.slice(1);
  return t.length > 90 ? t.slice(0, 89).replace(/\s+\S*$/, '') + '…' : t;
}
export function etiquetasApunte(producto){
  return [ETQ.buzon].concat(IDS.includes(producto) ? [producto] : []);
}

/* ---------- «Hazla ya» ----------
   El botón se quitó del panel el 17-dic. La rutina de la nube sigue recogiendo lo que lleve `🚀 hazla ya` (lo
   ponen las sesiones), y el panel solo dice que Claude la está haciendo. */
/* ¿Está puesta la rutina «Hazla ya» que recoge lo pedido? Mientras no (decisión de Jota en #730),
   lo pedido sigue contando como suyo y el panel dice que espera. Se pone a true al ponerla. */
export const RUTINA_HAZLA = true;
/* Sin lo que va entre comillas invertidas ni los bloques de código: una marca citada como ejemplo
   («`<!-- hazla-fin: pr -->`») no cuenta. Lo usan el panel y el vigía del Mac. */
export const sinCodigo = b => String(b || '').replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '').replace(/`[^`\n]*`/g, '');

/* La primera línea de lo que contestó Claude, sin marcas ni adornos: la que le llega al móvil. */
export function primeraLinea(body){
  const l = sinCodigo(String(body || '')).replace(/<!--[\s\S]*?-->/g, '').split('\n')
    .map(x => x.replace(/^\s*(?:[#>*-]+\s*)+/, '').replace(/\*\*|__|`/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').trim()).find(Boolean) || '';
  return l.length > 160 ? l.slice(0, 157).trimEnd() + '…' : l;
}
/* ---------- Publicado con fallo (Jota, 9-dic: «sobre todo en productos que estén en uso por clientes como
   MomoCheck y MomoTPV tiene que salir en algún sitio una alerta grande para solucionar este tipo de errores») ----------
   Ningún 🟠 ni 🔴 del revisor sale a producción sin arreglar. Si uno ya está fuera, su tarea lleva la etiqueta
   «🚨 publicado con fallo» hasta que el arreglo esté publicado (#817 fue la primera). El panel la enseña arriba del
   todo, en rojo, y nada más: ni la pone ni la quita. Primero lo de los productos con clientes, en este orden. */
export const PRODUCTOS_CON_CLIENTES = ['momocheck', 'momotpv', 'momofactu'];
/* La ficha de un fallo que vuelve (#858), como `leerFichaRepetido` de scripts/lib/tablero.mjs del centro: las tres
   líneas entre <!-- repetido --> y <!-- /repetido -->. null si no la lleva. Lo que falta («— (falta)» o vacío) es null:
   el panel dice que no se sabe, nunca lo rellena. */
const CAMPOS_REPETIDO = { veces:'Cuántas veces y dónde', porque:'Por qué pasa', para:'Qué lo para ahora' };
export function leerRepetido(body){
  const b = String(body || '').replace(/\r/g, '').match(/<!-- repetido -->[\s\S]*?<!-- \/repetido -->/);
  if (!b) return null;
  const f = {};
  for (const [k, nombre] of Object.entries(CAMPOS_REPETIDO)){
    const v = ((b[0].match(new RegExp('\\*\\*' + nombre + ':\\*\\*[ \\t]*(.*)')) || [])[1] || '').trim();
    f[k] = !v || /^—/.test(v) ? null : v; /* como cerrar.mjs del centro: lo que empieza por «—» es que falta */
  }
  return f;
}
export function fallosQueVuelven(issues){
  const pos = t => { const k = PRODUCTOS_CON_CLIENTES.indexOf(t.producto); return t.sinProducto || k < 0 ? PRODUCTOS_CON_CLIENTES.length : k; };
  return (issues || []).filter(i => i && !i.pull_request && (!i.state || i.state === 'open') && nombres(i).includes(ETQ.vuelve)) /* también los publicados con fallo: su sección es la única con su ficha (revisor, 10-dic) */
    .map(tareaDeIssue).sort((a, b) => pos(a) - pos(b) || a.n - b.n);
}
/* Un paso del arreglo de raíz, en corto para la lista de «Fallos que vuelven» (Jota, 10-dic): sin la talla de
   delante («**S** ·», «**MomoCheck · S** ·» o «**momotpv · S · …**:», con su emoticono si lo lleva: en pantalla no van), hasta el final de la primera frase y como mucho unas 160 letras, cortando entre palabras y
   sin dejar un `código`, una **negrita** ni un [enlace]( a medias. Si no queda nada, el texto entero. `cortado` dice si quedó algo detrás (se pinta «…»: lo entero está en la tarea). */
export function pasoCorto(texto){
  const EMO = '(?:[\\p{Extended_Pictographic}\\uFE0F\\u200D]+\\s*)*';
  /* La talla: una negrita de delante con una parte «S», «M» o «L» sola entre «·» («**S**», «**MomoCheck · S**»,
     «**momotpv · S · …**»), o la letra suelta. «**Lógica**», «**Sí**» o «**Plan A / M**» no son tallas. */
  const todo = String(texto || '')
    .replace(new RegExp('^\\s*' + EMO + '(?:\\*\\*|__)(?:[^*_]*?·\\s*)?[SML](?:\\s*·[^*_]*?)?(?:\\*\\*|__)\\s*[·:]\\s*', 'u'), '')
    .replace(new RegExp('^\\s*' + EMO + '[SML]\\s*·\\s*', 'u'), '')
    .replace(new RegExp('^\\s*' + EMO + '·\\s*', 'u'), '')
    .replace(new RegExp('^\\s*[\\p{Extended_Pictographic}\\uFE0F\\u200D]+\\s*', 'u'), '').replace(/\s+/g, ' ').trim();
  const fin = todo.replace(/[.;:]\s*$/, '');
  if (!fin) return { texto:'— (paso sin texto)', cortado:false };
  let c = (fin.match(/^.*?[^\s.][.;](?=\s)/) || [fin])[0].replace(/[.;]$/, '');
  if (c.length > 160){ c = c.slice(0, 160); const e = c.lastIndexOf(' '); if (e > 60) c = c.slice(0, e); }
  const recorta = (s, k) => s.slice(0, k).replace(/[\s,;:·(—-]+$/, '');
  if (c.length < fin.length){
    /* Solo si se cortó: un [enlace](…) partido se quita entero; un corchete que no es enlace se queda. */
    const ab = c.lastIndexOf('[');
    if (ab >= 0 && /^\[[^\]]*\]\(/.test(fin.slice(ab)) && !/^\[[^\]]*\]\([^)]*\)/.test(c.slice(ab))) c = recorta(c, ab);
    c = c.replace(/[\s,;:·(—-]+$/, '');
  }
  if ((c.match(/`/g) || []).length % 2) c = recorta(c, c.lastIndexOf('`'));
  if ((c.match(/\*\*/g) || []).length % 2) c = recorta(c, c.lastIndexOf('**'));
  if (!c) return { texto:fin, cortado:false }; /* mejor entero que un paso vacío (revisor, 10-dic) */
  return { texto:c, cortado:c.length < fin.length };
}
export function publicadosConFallo(issues){
  const l = [];
  for (const i of issues || []){
    if (!i || i.pull_request || (i.state && i.state !== 'open')) continue;
    if (!nombres(i).includes(ETQ.conFallo)) continue;
    l.push(tareaDeIssue(i));
  }
  const pos = t => { const k = PRODUCTOS_CON_CLIENTES.indexOf(t.producto); return t.sinProducto || k < 0 ? PRODUCTOS_CON_CLIENTES.length : k; };
  return l.sort((a, b) => pos(a) - pos(b) || a.n - b.n);
}

/* ---------- Lo que espera tu OK y lo publicado (5-dic, #794) ----------
   Al pedir el OK a la sesión principal (cierre-comun.md §G del centro), la sesión que hizo el trabajo pone en
   su tarea la etiqueta «✋ espera tu OK» y deja un comentario suyo con esta forma (una línea cada cosa):
     ✋ **Listo para publicar:** qué es, en llano
     **Riesgo:** bajo · por qué
     **Lo revisó:** Fable
     **Propuesta de cambio:** https://github.com/momoia-share/<repo>/pull/<n>
     <!-- espera-ok: riesgo=bajo -->
     <!-- claude -->
   Al fusionar con el OK de Jota, la principal le quita «✋ espera tu OK» y le pone «✅ publicado»; si se
   descarta, solo se la quita. El panel solo lo lee y lo enseña: no aprueba nada. */
const RE_PR_OK = /https:\/\/github\.com\/momoia-share\/[A-Za-z0-9._-]+\/pull\/\d+/;
const cuandoCom = c => (c && (c.created_at || c.createdAt)) || '';
/* El último aviso de «listo, espera tu OK» de una sesión en los comentarios de una tarea (fuera de bloques de
   código: ahí es un ejemplo). null si no hay ninguno. Lo que no dice, null: nunca uno adivinado. */
export function leerEsperaOk(coms){
  const l = (coms || []).filter(c => origen(c) === 'sesion' && /<!--\s*espera-ok\b/.test(sinCodigo(c.body)));
  if (!l.length) return null;
  const c = l.slice().sort((a, b) => Date.parse(cuandoCom(a)) - Date.parse(cuandoCom(b))).pop();
  const b = sinCodigo(String(c.body || '')).replace(/\r/g, '');
  const lineas = b.replace(/<!--[\s\S]*?-->/g, '').split('\n').map(x => x.replace(/\*\*|__/g, '').replace(/^\s*(?:[-*>]\s*)*(?:✋\uFE0F?\s*)?/, '').trim());
  const corta = s => s.length > 200 ? s.slice(0, 197).trimEnd() + '…' : s;
  const campo = et => { const x = lineas.find(y => norm(y).startsWith(et)); if (x == null) return null; const v = x.slice(et.length).replace(/^[\s:·—-]+/, '').trim(); return v ? corta(v) : null; };
  const rl = campo('riesgo');
  const mk = b.match(/<!--\s*espera-ok:\s*riesgo=(bajo|medio|alto)\s*-->/);
  const deLinea = rl && rl.match(/^(bajo|medio|alto)\b/i);
  return {
    id:c.id || null, cuando:cuandoCom(c) || null, que:campo('listo para publicar'),
    riesgo:mk ? mk[1] : (deLinea ? deLinea[1].toLowerCase() : null),
    porque:rl ? (rl.replace(/^(bajo|medio|alto)\b[\s·:—,.-]*/i, '').trim() || null) : null,
    reviso:campo('lo reviso'), pr:(b.match(RE_PR_OK) || [null])[0]
  };
}
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/* Lo que se publicó desde una fecha: las tareas a las que se les puso «✅ publicado» desde entonces (por la
   historia de sus etiquetas), lo último arriba. */
export function publicadasDesde(nodes, desde){
  const d = +new Date(desde);
  return (nodes || []).map(i => {
    const ev = ((i.timelineItems && i.timelineItems.nodes) || []).filter(e => e && e.label && e.label.name === ETQ.publicado && Date.parse(e.createdAt) >= d).map(e => e.createdAt).sort((a, b) => Date.parse(a) - Date.parse(b)).pop();
    return ev ? { n:i.number, t:partirTitulo(i.title || '').resto, cuando:ev } : null;
  }).filter(Boolean).sort((a, b) => Date.parse(b.cuando) - Date.parse(a.cuando));
}
/* ---------- Lo nuevo desde la última vez (5-dic, #794) ----------
   «La última vez» es la hora en que empezó la última lectura buena del tablero que se vio en ESE aparato (no la de
   tenerlo abierto: sin conexión no se da nada por visto). Si hace más de media hora, lo nuevo se cuenta desde entonces; si menos (recargar, volver de otra
   app un momento), se sigue contando desde la misma hora de antes, para que el resumen no se vacíe. La primera
   vez en un aparato, null: no se sabe desde cuándo. */
export const HUECO_VISITA = 30 * 60000;
export function visitaDesde(ahora, ultima, desdeAntes){
  if (!(ultima > 0) || ultima > ahora) return null;
  if (ahora - ultima > HUECO_VISITA) return ultima;
  return desdeAntes > 0 && desdeAntes <= ultima ? desdeAntes : null;
}
/* ---------- las sesiones de IA ----------
   El Mac (scripts/vigia.mjs) escribe cómo están sus sesiones en otra tarea CERRADA del tablero,
   en una línea invisible «<!-- sesiones {…} -->». La lee la rutina «Hazla ya» (para no pisar una
   sesión que trabaja en ese repo); el panel solo mira su hora, la señal de vida del Mac (la sección
   «Sesiones de IA» se quitó el 2-dic). Todo lo que trae se comprueba antes de usarlo. */
export const TAREA_SESIONES = 731; /* cerrada a propósito */
const ESTADOS_SESION = ['espera', 'trabaja', 'revisar', 'terminada', 'otra'];
const RE_SESIONES = /<!--\s*sesiones\s+(\{[^\n]*\})\s*-->/;
export function leerEstadoSesiones(body){
  const m = String(body || '').match(RE_SESIONES);
  if (!m) return null;
  let j; try { j = JSON.parse(m[1]); } catch (_) { return null; }
  if (!j || typeof j !== 'object' || !Array.isArray(j.sesiones) || typeof j.leido !== 'string' || isNaN(Date.parse(j.leido))) return null;
  const txt = (s, n) => typeof s === 'string' ? s.slice(0, n) : '';
  return {
    leido:j.leido, error:txt(j.error, 200), /* con error, la lista no vale: el panel no da cifras */
    sesiones:j.sesiones.slice(0, 60).filter(s => s && typeof s === 'object' && ESTADOS_SESION.includes(s.estado)).map(s => ({
      id:txt(s.id, 40), titulo:txt(s.titulo, 120) || 'Sin título', carpeta:txt(s.carpeta, 40), estado:s.estado,
      hace:txt(s.hace, 160), necesita:txt(s.necesita, 200), ultima:typeof s.ultima === 'string' && !isNaN(Date.parse(s.ultima)) ? s.ultima : null,
      programada:!!s.programada, abierta:!!s.abierta,
      remota:typeof s.remota === 'string' && /^session_[A-Za-z0-9]{10,40}$/.test(s.remota) ? s.remota : null
    }))
  };
}
/* La dirección para abrir una sesión en Claude (Remote Control): solo con la forma que debe tener. */
export function textoSesiones(estado){
  const n = k => estado.sesiones.filter(s => s.estado === k).length;
  return '**No es una tarea.** Aquí escribe el Mac de Jota, cada pocos minutos, cómo están sus sesiones de IA, y el panel lo lee (lo cuenta el `CLAUDE.md` de `momoia-panel`). No hace falta tocarlo.\n\n' +
    'Leído ' + estado.leido.slice(0, 16).replace('T', ' a las ') + ' (hora UTC): ' + n('espera') + ' esperan a Jota · ' + n('trabaja') + ' trabajando · ' + n('revisar') + ' para revisar.\n\n' +
    '<!-- sesiones ' + JSON.stringify(estado).replace(/-->/g, '--\\u003e') + ' -->\n';
}

/* ---------- la hoja de la semana: quitada (17-dic) ----------
   Vivía en una tarea «🗒️ La hoja …» escrita con `scripts/hoja.mjs`; ahora lo de Jota es «Te toca» y la rutina del
   lunes del centro escribe una tarea normal. Las hojas viejas que queden abiertas no son tareas de la lista. */
export const TITULO_HOJA = '🗒️ La hoja';

/* ---------- ¿avanzamos o se acumula? ----------
   Por semana (de lunes a domingo): cuántas tareas entran, cuántas salen hechas y cuántas se cierran
   en total (hechas + «no hacer»), contadas por el buscador de GitHub en UNA consulta. Con las
   abiertas de hoy se reconstruye cuántas había abiertas al acabar cada semana. */
function isoL(d){ return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
export function semanasAtras(hoy, n){
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const lunes = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  const out = [];
  for (let k = n - 1; k >= 0; k--){
    const a = new Date(lunes.getFullYear(), lunes.getMonth(), lunes.getDate() - 7 * k), b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6);
    out.push({ desde:isoL(a), hasta:isoL(b), lunes:a, actual:k === 0 });
  }
  return out;
}
export function consultaSemanas(repo, semanas){
  return '{' + semanas.map((s, i) => {
    const r = 'repo:' + repo + ' is:issue ';
    return 'e' + i + ':search(query:"' + r + 'created:' + s.desde + '..' + s.hasta + '",type:ISSUE){issueCount} ' +
      'h' + i + ':search(query:"' + r + 'closed:' + s.desde + '..' + s.hasta + ' reason:completed",type:ISSUE){issueCount} ' +
      'c' + i + ':search(query:"' + r + 'closed:' + s.desde + '..' + s.hasta + '",type:ISSUE){issueCount}';
  }).join(' ') + '}';
}
/* datos: la respuesta de la consulta; abiertasHoy: cuántas hay abiertas ahora. */
export function serieSemanas(semanas, datos, abiertasHoy){
  const v = (k, i) => { const x = datos && datos[k + i]; return x && Number.isInteger(x.issueCount) ? x.issueCount : null; };
  const filas = semanas.map((s, i) => ({ desde:s.desde, hasta:s.hasta, actual:s.actual, entran:v('e', i), hechas:v('h', i), cerradas:v('c', i) }));
  /* Hacia atrás: al acabar la semana anterior había las de ahora menos lo que entró después más lo que salió después. */
  let abiertas = Number.isInteger(abiertasHoy) ? abiertasHoy : null;
  for (let i = filas.length - 1; i >= 0; i--){
    filas[i].abiertas = abiertas;
    const f = filas[i];
    abiertas = abiertas == null || f.entran == null || f.cerradas == null ? null : abiertas - f.entran + f.cerradas;
  }
  return filas;
}

/* ---------- SEO: los informes de cada semana (tarea #721) ----------
   Los deja el programa `seo-semanal.yml` del tablero como comentarios «**📈 Google, dd-mm-aaaa**»
   con la salida de `scripts/seo.mjs` del centro. Aquí solo se leen. */
export const TAREA_SEO = 721;
const numES = s => { const v = Number(String(s).replace(/\./g, '').replace(',', '.')); return isFinite(v) ? v : null; };
const RE_FILA = /^\s*([\d.]+)\s+clics\s+·\s+([\d.]+)\s+impr\.\s+·\s+CTR\s+([\d,]+)\s+%\s+·\s+pos\.\s+([\d,]+)\s+·\s+(.+?)\s*$/;
/* Los retoques de SEO que propone Claude cada mes (rutina marketing-mes del centro, Jota 2-dic): el
   último comentario de #721 que empieza por «**🔧 Retoques de SEO del mes**», uno por línea. Uno está
   hecho si un comentario posterior que empieza por «🔧 Hecho:» nombra su misma página. null si no hay. */
const RE_RETOQUES = /^\s*\*\*🔧 Retoques de SEO del mes\*\*/;
/* La página de un retoque: la primera dirección con ruta (momotpv.es/precios); si no hay, la web. */
const paginaDe = t => {
  const l = Array.from(String(t).matchAll(/(?:https?:\/\/)?((?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s)\]»>`*,;]*)?)/gi)).map(m => m[1].replace(/^www\./i, '').replace(/[.\/]+$/, '').toLowerCase());
  return l.find(x => x.includes('/')) || l[0] || null;
};
export function leerRetoquesSEO(comentarios){
  const cs = (comentarios || []).filter(c => c && typeof c.body === 'string');
  const i = cs.map(c => RE_RETOQUES.test(c.body)).lastIndexOf(true); if (i < 0) return null;
  const c = cs[i];
  const lineas = c.body.replace(/<!--[\s\S]*?-->/g, '').split('\n').slice(1).map(l => l.trim()).filter(l => l && !/^#/.test(l)).map(l => l.replace(/^(?:[-*]|\d+[.)])\s+/, '')).slice(0, 10);
  const hechos = cs.slice(i + 1).filter(x => /^\s*🔧 Hecho:/.test(x.body)).map(x => x.body.toLowerCase());
  return { cuando:c.created_at || c.createdAt || null, retoques:lineas.map(t => { const pg = paginaDe(t); return { texto:t, hecho:!!(pg && hechos.some(h => pg.includes('/') ? h.includes(pg) : new RegExp(pg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\/\\w.-])').test(h))) }; }) };
}
export function leerInformeSEO(body){
  const b = String(body || '');
  const f = b.match(/📈 Google,\s*(\d{2})-(\d{2})-(\d{4})/);
  if (!f) return null;
  const out = { fecha:f[3] + '-' + f[2] + '-' + f[1], periodos:{} };
  b.split(/^###\s+/m).slice(1).forEach(sec => {
    const dias = (sec.match(/^Últimos\s+(\d+)\s+días/) || [])[1]; if (!dias) return;
    const rango = sec.match(/del\s+(\d{4}-\d{2}-\d{2})\s+al\s+(\d{4}-\d{2}-\d{2})/);
    const webs = [];
    sec.split(/^■\s+/m).slice(1).forEach(w => {
      const lineas = w.split('\n'), web = lineas[0].replace(/\s*\(permiso:[^)]*\)\s*$/, '').trim().replace(/^sc-domain:/, '').replace(/^https?:\/\//, '').replace(/\/$/, '');
      const s = { web:web.slice(0, 80), total:null, sinDatos:false, busquedas:[], paginas:[] };
      let modo = null;
      lineas.slice(1).forEach(l => {
        const t = l.match(/^\s*total:\s*(.*)$/);
        if (t){
          if (/sin datos/i.test(t[1])) s.sinDatos = true;
          const m = t[1].match(/([\d.]+)\s+clics\s+·\s+([\d.]+)\s+impr\.\s+·\s+CTR\s+([\d,]+)\s+%\s+·\s+pos\.\s+([\d,]+)/);
          if (m) s.total = { clics:numES(m[1]), impr:numES(m[2]), ctr:numES(m[3]), pos:numES(m[4]) };
          return;
        }
        if (/^\s*búsquedas que la enseñan/.test(l)){ modo = 'busquedas'; return; }
        if (/^\s*páginas que salen/.test(l)){ modo = 'paginas'; return; }
        if (/^\s*sitemaps:/.test(l)){ modo = null; return; }
        const r = modo && l.match(RE_FILA);
        if (r){
          const fila = { clics:numES(r[1]), impr:numES(r[2]), ctr:numES(r[3]), pos:numES(r[4]) };
          if (modo === 'busquedas') fila.q = r[5].replace(/^«|»$/g, '').slice(0, 120);
          else { const u = r[5].trim(); if (!/^https:\/\/[^\s"<>]+$/.test(u)) return; fila.url = u.slice(0, 300); }
          s[modo].push(fila);
        }
      });
      webs.push(s);
    });
    out.periodos[dias] = { desde:rango ? rango[1] : null, hasta:rango ? rango[2] : null, webs };
  });
  return Object.keys(out.periodos).length ? out : null;
}

/* ---------- la salud de cada producto ----------
   La escribe el vigía del Mac en la tarea CERRADA #734 (`<!-- salud {…} -->`): las líneas del
   Comprobador y del Cuidador del centro y los errores de pantalla de MomoCheck. El panel solo la lee. */
export const TAREA_SALUD = 734;
const RE_SALUD = /<!--\s*salud\s+(\{[^\n]*\})\s*-->/;
const ESTADOS_SALUD = ['rojo', 'ambar', 'ok', 'info'];
export function leerSalud(body){
  const m = String(body || '').match(RE_SALUD);
  if (!m) return null;
  let j; try { j = JSON.parse(m[1]); } catch (_) { return null; }
  if (!j || typeof j.leido !== 'string' || isNaN(Date.parse(j.leido)) || !Array.isArray(j.lineas)) return null;
  const t = (s, n) => typeof s === 'string' ? s.slice(0, n) : '';
  return {
    leido:j.leido,
    fallos:(Array.isArray(j.fallos) ? j.fallos : []).map(x => t(x, 240)).filter(Boolean).slice(0, 10),
    centro:t(j.centro, 12) || null, quitadas:Number.isInteger(j.quitadas) ? j.quitadas : 0, recortadas:Math.max(0, j.lineas.length - 300),
    lineas:j.lineas.slice(0, 300).filter(x => x && ESTADOS_SALUD.includes(x.estado) && IDS.includes(x.producto)).map(x => ({ fuente:t(x.fuente, 20), seccion:t(x.seccion, 80), estado:x.estado, texto:t(x.texto, 220), producto:x.producto })),
    momocheck:j.momocheck && Array.isArray(j.momocheck.errores) ? { errores:j.momocheck.errores.slice(0, 11).map(e => ({ empresa:t(e.empresa, 80), n:Number.isInteger(e.n) ? e.n : 0, ultimo:typeof e.ultimo === 'string' && !isNaN(Date.parse(e.ultimo)) ? e.ultimo : null, mensaje:t(e.mensaje, 160) })) } : null
  };
}
/* Lo que paga cada cliente, de las líneas del Cuidador («AGM ÁGUILAS SL · 50 € · fichan…»). Solo las
   de cliente (no las de detalle); si una no trae importe, no se cuenta y se dice. */
export function ingresosDe(lineas){
  const out = { total:0, clientes:[], sinImporte:0 };
  (lineas || []).filter(x => x.fuente === 'clientes' && x.producto !== 'negocio').forEach(x => {
    const m = String(x.texto).match(/^([^:·]{2,80}?)\s+·\s+(?:[^·]*?\b)?(\d+(?:[.,]\d+)?)\s*€/);
    if (!m) { if (/^[^:]{2,80}\s+·/.test(x.texto) && !/:/.test(x.texto.split(' · ')[0])) out.sinImporte++; return; }
    if (/:/.test(m[1])) return; /* una línea de detalle («Cliente: …») */
    const v = Number(m[2].replace(',', '.'));
    out.clientes.push({ nombre:m[1].trim(), producto:x.producto, euros:v });
    out.total += v;
  });
  return out;
}
/* ---------- la salud: cada aviso con su tarea (3-dic) ----------
   Jota: «si yo veo esos errores, me da la impresión de que no están solucionados». Cada línea tiene
   una clave que no cambia de una pasada a otra (de dónde sale, su sección, su repo y su nombre, sin
   las horas ni las cifras). Una tarea abierta que lleve «<!-- salud: <clave> -->» es que alguien la
   está mirando: la línea sale como «En ello». Solo es rojo lo que nadie mira. */
/* Un trozo de la clave: sin horas («hace 13 h», «(hace 3 días)») ni cifras sueltas, pero con los números
   que identifican algo («#45», «alertas_1», «d7191b1»): si no, dos avisos distintos compartirían clave
   (revisor, 3-dic). */
function trocito(s){
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/\(?\s*(?:el [uú]ltimo,?\s*)?hace\s+\d+([.,]\d+)?\s*[a-z]*\s*\)?/g, ' ')
    .replace(/(^|[^#\w])\d+([.,]\d+)?(?!\w)/g, '$1 ')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '');
}
export function claveSalud(x){
  const sec = String(x && x.seccion || ''), txt = String(x && x.texto || '');
  const num = sec.match(/^(\d+)\s+·/);
  const r = txt.match(/^([a-z0-9][a-z0-9.-]{1,40})\s+·\s+([\s\S]*)$/);
  const resto = r ? r[2] : txt;
  const corte = resto.search(/:\s|\s—\s/);
  return [trocito(x && x.fuente) || 'salud', num ? num[1] : (trocito(sec) || '-'), r ? r[1].replace(/[^a-z0-9.-]/g, '') : '-', trocito(corte > 0 ? resto.slice(0, corte) : resto) || '-'].join('/');
}
const RE_MARCA_SALUD = /<!--\s*salud:\s*([a-z0-9][a-z0-9\/._-]{2,160}?)\s*-->/g;
/* Las claves de salud que lleva el texto de una tarea (fuera de los bloques de código). */
export function clavesSalud(body){
  const b = String(body || '').replace(/```[\s\S]*?(```|$)/g, '').replace(/~~~[\s\S]*?(~~~|$)/g, '').replace(/`[^`\n]*`/g, '');
  const s = new Set(); let m;
  RE_MARCA_SALUD.lastIndex = 0;
  while ((m = RE_MARCA_SALUD.exec(b))) s.add(m[1]);
  return Array.from(s);
}
/* Cada línea con su clave y, si la hay, la tarea abierta que la mira (la de número más bajo: la primera
   que se abrió). `tareas`: [{ n, salud:[claves] }]; si es null, no se sabe y ninguna sale «En ello». */
export function lineasConTarea(lineas, tareas){
  const de = new Map();
  (tareas || []).slice().sort((a, b) => a.n - b.n).forEach(t => (t.salud || []).forEach(k => { if (!de.has(k)) de.set(k, t.n); }));
  /* Dos líneas de ahora con la misma clave (p. ej. dos despachos tapados igual): no se sabe de cuál es
     una tarea, así que ninguna sale «En ello» (mejor un rojo de más que uno escondido). */
  const veces = {};
  (lineas || []).forEach(x => { if (x.fuente !== 'clientes'){ const k = claveSalud(x); veces[k] = (veces[k] || 0) + 1; } });
  return (lineas || []).map(x => { const clave = claveSalud(x), repetida = x.fuente !== 'clientes' && veces[clave] > 1;
    return Object.assign({}, x, { clave, repetida, tarea:x.fuente === 'clientes' || repetida ? null : (de.get(clave) || null) }); });
}
/* Lo que de verdad está en rojo: ni lo de los clientes (es información) ni lo que ya tiene su tarea. */
export function rojosSalud(lineas, tareas){
  return lineasConTarea(lineas, tareas).filter(x => x.estado === 'rojo' && x.fuente !== 'clientes' && !x.tarea);
}
/* La petición de «Mirar ahora» del panel: un comentario en la #734 que recoge el Mac. */
export const MARCA_MIRAR_SALUD = '<!-- salud-mirar -->';
export function textoMirarSalud(){ return '🩺 **Mira la salud ahora.** Lo pide Jota desde el panel. Lo recoge su Mac en unos minutos y borra esta nota: no hay que hacer nada.\n\n' + MARCA_MIRAR_SALUD; }
export function esPeticionSalud(c){
  /* Solo la nota tal como la escribe el panel: un comentario que solo cuenta la marca no se toca (revisor, 3-dic). */
  return !!c && typeof c.body === 'string' && c.body.length < 600 && c.body.trim().indexOf(textoMirarSalud().split('\n')[0]) === 0 && sinCodigo(c.body).indexOf(MARCA_MIRAR_SALUD) >= 0;
}
/* La tarea que abre «Abrir tarea» junto a un rojo: con la marca, para que la línea pase a «En ello». */
export function textoTareaSalud(x){
  return '🩺 **Lo vio la salud del panel** (' + (x.fuente === 'comprobador' ? 'el Comprobador' : x.fuente || 'el Mac') + (x.seccion ? ', «' + x.seccion + '»' : '') + '):\n\n> ' + String(x.texto || '').replace(/\n/g, ' ') +
    '\n\nLa abrió Jota desde el panel para que alguien lo mire. Mientras esté abierta, en el panel sale «En ello» y no como fallo. **Que no se borre la línea de abajo** (es como el panel sabe de qué aviso es).\n\n<!-- salud: ' + claveSalud(x) + ' -->';
}
export function textoSalud(est){
  const rojos = est.lineas.filter(x => x.estado === 'rojo').length + est.fallos.length;
  return '**No es una tarea.** Aquí escribe el Mac de Jota, unas veces al día, lo que dicen el Comprobador y el Cuidador del centro y los errores de MomoCheck, y el panel lo lee (lo cuenta el `CLAUDE.md` de `momoia-panel`). Solo empresas y cifras: ningún nombre de trabajador.\n\n' +
    'Leído ' + est.leido.slice(0, 16).replace('T', ' a las ') + ' (hora UTC): ' + rojos + ' en rojo.\n\n<!-- salud ' + JSON.stringify(est).replace(/-->/g, '--\\u003e') + ' -->\n';
}

/* ---------- Por publicar, de cada producto (Jota, 17-dic) ----------
   Para la tanda de las 19:00: lo que entraría con su OK y lo que aún no. La llave del panel solo lee el tablero
   (de grano fino: `momoia-tablero` e «Issues»), así que NO lee los cambios de los repos de producto: los lee el
   vigía del Mac con el `gh` de siempre y los deja en la tarea CERRADA TAREA_PUBLICAR, en una línea invisible
   «<!-- por-publicar {…} -->». El panel solo la lee (como la #731 y la #734). Lo de cada cambio:
     listo   el freno del centro (antes-de-fusionar.mjs) da verde: lleva su ✋ y nada lo para. Va en la tanda.
     marcha  abierto sin ✋, o en borrador.
     freno   tiene ✋, pero el freno para: motivo, su primer 🔴.
     nose    no se sabe si el freno da verde (no se ha corrido, se cortó o no pudo mirar): motivo.
     noche   lo dejó el turno de noche o «Hazla ya» (rama claude/noche-… o claude/hazla-…) y nadie lo ha recogido.
     parado  el propio cambio dice «no publicar» o «no fusionar».
     pausa   su producto está parado a propósito hasta una fecha (un comentario en TAREA_PUBLICAR: leerPausas).
   Lo fusionado y sin publicar: el panel (los commits de main desde la versión servida) y, aparte, las funciones de
   MomoCheck por redesplegar, que salen de la salud (#734: se enlaza, no se copia). Lo demás que no se sabe, «—». */
export const TAREA_PUBLICAR = 951; /* cerrada a propósito */
export const REPOS_PUB = [
  { repo:'momoia-share/momotpv', prod:'momotpv', nombre:'MomoTPV' },
  { repo:'momoia-share/momocheck', prod:'momocheck', nombre:'MomoCheck' },
  { repo:'momoia-share/momodoc', prod:'momodoc', nombre:'MomoDoc' },
  { repo:'momoia-share/momoia-web', prod:'web', nombre:'La web' },
  { repo:'momoia-share/momoia-panel', prod:'panel', nombre:'El panel' },
  { repo:'momoia-share/momoia', prod:'centro', nombre:'El centro' }
];
export const ESTADOS_PUB = ['programado', 'listo', 'marcha', 'freno', 'nose', 'noche', 'parado', 'pausa'];
/* El grupo en que sale cada estado: lo que ya tiene el OK de Jota (19-dic), lo que va en la tanda, lo que se está
   haciendo y lo que espera. */
export const GRUPO_PUB = { programado:'programado', listo:'listo', marcha:'marcha', freno:'marcha', nose:'marcha', noche:'espera', parado:'espera', pausa:'espera' };
const RE_PUBLICAR = /<!--\s*por-publicar\s+(\{[^\n]*\})\s*-->/;
/* Un día que existe («2026-13-45» no: R2-H7). */
/* Las palabras de «salvo»: de tres letras o más (una «a» suelta dejaría pasar todo y la cabecera diría «En pausa»). */
const palabraEn = (t, w) => { const i = t.indexOf(w); if (!w || i < 0) return false; const no = /[\p{L}\p{N}]/u; return (i === 0 || !no.test(t[i - 1])) && (i + w.length === t.length || !no.test(t[i + w.length])) || palabraEn(t.slice(i + 1), w); };
const salvoPausa = l => (Array.isArray(l) ? l : []).map(x => tPub(x, 40)).filter(x => x.replace(/[^\p{L}\p{N}]/gu, '').length >= 3).slice(0, 10);
const diaReal = s => { if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; const d = new Date(s + 'T12:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
/* Quién escribió una pausa, en palabras de Jota (se enseña al quitarla). */
export const QUIEN_PAUSA = { sesion:'una sesión', panel:'tú, desde el panel', persona:'una persona, en el tablero' };
const esIso = s => typeof s === 'string' && !isNaN(Date.parse(s));
const tPub = (s, n) => typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, n) : '';
export function textoPublicar(est){
  const listos = est.repos.reduce((a, r) => a + r.prs.filter(p => p.estado === 'listo').length, 0);
  return '**No es una tarea.** Aquí escribe el Mac de Jota, cada cuarto de hora, lo que queda por publicar de cada producto, y el panel lo lee en «Por publicar» (lo cuenta el `CLAUDE.md` de `momoia-panel`). No hace falta tocarlo.\n\n' +
    'Las pausas de un producto se escriben aquí como comentario: `<!-- pausa {"prod":"momotpv","hasta":"AAAA-MM-DD","salvo":["palabra"],"motivo":"…"} -->` (lo explica `docs/LOGICA.md` del panel).\n\n' +
    'Leído ' + est.leido.slice(0, 16).replace('T', ' a las ') + ' (hora UTC): ' + listos + ' listo(s) para la tanda.\n\n' +
    '<!-- por-publicar ' + JSON.stringify(est).replace(/-->/g, '--\\u003e') + ' -->\n';
}
/* Lo que escribió el Mac, comprobado entero antes de usarlo: lo que no tiene la forma que debe se descarta (y un
   repo con un cambio raro se dice como no leído, nunca a medias). null si no hay nada que valga. */
export function leerPublicar(body){
  const m = String(body || '').match(RE_PUBLICAR);
  if (!m) return null;
  let j; try { j = JSON.parse(m[1]); } catch (_) { return null; }
  if (!j || !esIso(j.leido) || !Array.isArray(j.repos)) return null;
  /* La forma de antes del 19-dic (versión 1) no dice si choca, si tiene tu OK ni qué completa: eso no se sabe, y un
     «listo» de entonces no se da por listo (revisor R1-H4: el panel publicado con el vigía aún sin reinstalar). */
  const nueva = j.version >= 2;
  const repos = REPOS_PUB.map(rp => {
    const r = j.repos.find(x => x && x.repo === rp.repo);
    if (!r) return { repo:rp.repo, prod:rp.prod, nombre:rp.nombre, error:'el Mac no lo ha escrito', prs:[] };
    if (r.error) return { repo:rp.repo, prod:rp.prod, nombre:rp.nombre, error:tPub(r.error, 240) || 'no se pudo leer', prs:[] };
    if (!Array.isArray(r.prs)) return { repo:rp.repo, prod:rp.prod, nombre:rp.nombre, error:'lo escrito no tiene la forma que debe', prs:[] };
    /* Más de cien no se cortan callados (R7): el producto entero se dice como no leído. */
    if (r.prs.length > 100) return { repo:rp.repo, prod:rp.prod, nombre:rp.nombre, error:'tiene más de cien cambios abiertos y no los enseño a medias', prs:[] };
    const reUrl = new RegExp('^https://github\\.com/' + rp.repo.replace(/[.]/g, '\\.') + '/pull/(\\d+)$');
    const prs = r.prs.slice(0, 100).map(p => {
      const u = p && typeof p.url === 'string' && p.url.match(reUrl);
      if (!u || !Number.isInteger(p.n) || +u[1] !== p.n || !ESTADOS_PUB.includes(p.estado) || !esIso(p.creado)) return null;
      /* Lo del 19-dic: el OK de Jota (vale para el último commit, o viejo), la marca de las 4:00, si choca con main y qué
         tareas completa. Lo que no tiene la forma que debe se dice como no sabido, nunca se inventa (resuelve: null). */
      const res = Array.isArray(p.resuelve) ? p.resuelve.slice(0, 30).map(x => x && Number.isInteger(x.n) && x.n > 0 && x.n < 1e5 ? { n:x.n, trozos:(Array.isArray(x.trozos) ? x.trozos : []).slice(0, 4).map(t => tPub(t, 80)).filter(Boolean) } : null) : null;
      const x = { n:p.n, url:p.url, titulo:tPub(p.titulo, 160) || '—', creado:p.creado, listoDesde:esIso(p.listoDesde) ? p.listoDesde : null,
        frenoCuando:esIso(p.frenoCuando) ? p.frenoCuando : null, borrador:!!p.borrador, estado:p.estado, motivo:tPub(p.motivo, 240),
        ok:p.ok === 'vale' || p.ok === 'viejo' ? p.ok : null, okCuando:esIso(p.okCuando) ? p.okCuando : null, luna:p.luna === true,
        choca:p.choca === true ? true : p.choca === false ? false : null, aviso:tPub(p.aviso, 400),
        resuelve:res && !res.some(y => !y) ? res : null, resuelveNada:p.resuelveNada === true, resuelveDuda:p.resuelveDuda === true || (Array.isArray(p.resuelve) && p.resuelve.length > 30),
        resuelveSinLeer:!nueva };
      if (!nueva && (x.estado === 'listo' || x.estado === 'programado')) Object.assign(x, { estado:'nose', motivo:'el Mac aún lo mira a la forma de antes: no sé si choca con lo publicado ni si ya tiene tu OK' });
      return x;
    });
    if (prs.some(p => !p)) return { repo:rp.repo, prod:rp.prod, nombre:rp.nombre, error:'algún cambio escrito no tiene la forma que debe', prs:[] };
    return { repo:rp.repo, prod:rp.prod, nombre:rp.nombre, error:'', prs };
  });
  let panel = null;
  if (j.panel && typeof j.panel === 'object'){
    const pn = j.panel, hex = s => typeof s === 'string' && /^[0-9a-f]{7,40}$/.test(s);
    const reUrlP = /^https:\/\/github\.com\/momoia-share\/momoia-panel\/(pull\/\d+|commit\/[0-9a-f]{7,40})$/;
    if (pn.error) panel = { error:tPub(pn.error, 240) || 'no se pudo saber', cambios:[] };
    else if (!hex(pn.servida) || !Array.isArray(pn.cambios)) panel = { error:'lo escrito no tiene la forma que debe', cambios:[] };
    else {
      const cambios = pn.cambios.slice(0, 100).map(c => c && hex(c.sha) && typeof c.url === 'string' && reUrlP.test(c.url) && esIso(c.cuando) ? { sha:c.sha, titulo:tPub(c.titulo, 160) || '—', url:c.url, cuando:c.cuando } : null);
      panel = cambios.some(c => !c) ? { error:'algún cambio escrito no tiene la forma que debe', cambios:[] } : { servida:pn.servida, main:hex(pn.main) ? pn.main : null, cambios, mas:Number.isInteger(pn.mas) && pn.mas > 0 ? pn.mas : 0, error:'' };
    }
  }
  const unaPausa = p => p && REPOS_PUB.some(r => r.prod === p.prod) && diaReal(p.hasta) ? { prod:p.prod, hasta:p.hasta, salvo:salvoPausa(p.salvo), motivo:tPub(p.motivo, 200),
    quien:Object.prototype.hasOwnProperty.call(QUIEN_PAUSA, p.quien) ? p.quien : null, como:p.como === 'acorto' ? 'acorto' : p.como === 'quito' ? 'quito' : null, cuando:esIso(p.cuando) ? p.cuando : null } : null;
  const pausas = (Array.isArray(j.pausas) ? j.pausas : []).slice(0, 20).map(unaPausa).filter(Boolean);
  const quitadas = (Array.isArray(j.quitadas) ? j.quitadas : []).slice(0, 20).map(unaPausa).filter(Boolean);
  return { leido:j.leido, repos, panel, pausas, quitadas };
}
/* La salida del freno del centro (antes-de-fusionar.mjs, un solo PR) → si da verde, si tiene ✋ y desde cuándo, y
   sus 🔴. Solo vale si llegó al final (su última línea): una salida cortada no dice nada. Pura. */
export function leerFreno(salida, codigo){
  const t = String(salida || '');
  const fin = /✅ Sin 🟠\/🔴 abiertos: se puede fusionar\.|🔴 No fusiones: mira lo de arriba\./.test(t);
  const lineas = t.split('\n');
  const rojos = lineas.map(l => l.match(/^\s+🔴\s+(.+)$/u)).filter(Boolean).map(x => x[1].trim());
  const ok = lineas.map(l => l.match(/✋ de este PR con .*\(.*?(\d{4}-\d{2}-\d{2})\)\s*$/u)).filter(Boolean).pop();
  const soloDocs = /✅ solo documentos \(\.md\)/.test(t);
  if (!fin) return { sabido:false, motivo:'el freno se cortó antes de acabar' };
  const verde = codigo === 0 && !rojos.length;
  const sinOk = rojos.some(r => /no hay «✋ Listo para publicar»|ninguno nombra este PR/.test(r));
  const noPudo = rojos.length > 0 && rojos.every(r => /^no pude\b/i.test(r));
  if (!verde && noPudo) return { sabido:false, motivo:'el freno no pudo mirar: ' + motivoFreno(rojos[0]) };
  /* Lo que para de verdad primero; lo que no pudo mirar, detrás. */
  const orden = rojos.filter(r => !/^no pude\b/i.test(r)).concat(rojos.filter(r => /^no pude\b/i.test(r)));
  return { sabido:true, verde, sinOk, soloDocs, okDesde:ok ? ok[1] : null, rojos:orden.slice(0, 5) };
}
/* Lo que dice el freno, en palabras de Jota (nada de commits, rutas ni órdenes: regla del centro, «corto y
   sencillo»). Lo que no se conoce, una frase general: el detalle está en el cambio. Pura. */
const MOTIVOS_FRENO = [
  [/no se ha compilado como en el deploy|no pude mirar si compila/i, 'falta comprobar que se monta igual que al publicar'],
  [/sello del revisor|sin el sello|sello de Fable|el sello/i, 'falta la revisión, sellada sobre lo último que se cambió'],
  [/escrito después del ✋/i, 'el revisor encontró algo después del visto bueno y está sin arreglar'],
  [/REPETIDO/, 'es un fallo que vuelve y no nombra su tarea de la causa de raíz'],
  [/no a main/i, 'va encima de otro cambio que aún no está publicado'],
  [/migraci/i, 'choca con la base de datos de otro cambio sin publicar'],
  [/pruebas va por delante/i, 'no pude mirar la base de pruebas'],
  [/Resuelve/, 'el visto bueno no dice qué arregla del tablero'],
  [/publicado con fallo/i, 'su tarea tiene un fallo publicado y el cambio no dice arreglarlo'],
  [/Mismo fallo en otros sitios/i, 'el visto bueno no dice si se miró el mismo fallo en otros sitios'],
  [/abiertos: ninguno/i, 'el visto bueno no dice que esté todo arreglado'],
  [/no pude leer/i, 'no pude leerlo entero en GitHub']
];
export function motivoFreno(r){
  const m = MOTIVOS_FRENO.find(x => x[0].test(String(r || '')));
  return m ? m[1] : 'el freno encontró algo (el detalle está en el cambio)';
}
/* Las pausas de cada producto: comentarios en TAREA_PUBLICAR con `<!-- pausa {…} -->` (fuera de bloques de código),
   de una sesión, del panel o de una persona (no de Codex). La última de cada producto manda; una con «hasta» ya
   pasado no para nada (así se quita: otra con la fecha de ayer). hoy: «AAAA-MM-DD» de Madrid. Pura. */
export function leerPausas(coms, hoy){
  const ult = {};
  (coms || []).slice().sort((a, b) => Date.parse(cuandoCom(a)) - Date.parse(cuandoCom(b))).forEach(c => {
    /* Codex nunca pone ni quita una pausa, lleve o no también la marca de sesión (R2-H7). */
    if (origen(c) === 'codex' || /<!--\s*codex\s*-->/.test(String(c && c.body || ''))) return;
    const re = /<!--\s*pausa\s+(\{[^\n]*?\})\s*-->/g; let m;
    const b = sinCodigo(c.body);
    while ((m = re.exec(b))){
      let j; try { j = JSON.parse(m[1]); } catch (_) { continue; }
      if (!j || !REPOS_PUB.some(r => r.prod === j.prod) || !diaReal(j.hasta)) continue;
      ult[j.prod] = { prod:j.prod, hasta:j.hasta, salvo:salvoPausa(j.salvo), motivo:tPub(j.motivo, 200), quien:origen(c), cuando:cuandoCom(c) || null };
    }
  });
  return Object.values(ult).filter(p => p.hasta >= hoy);
}
/* Las pausas que se quitaron o se acortaron: se enseña quién y cuándo, porque quitar una pausa abre la tanda (revisores
   de la #31, R2-H7 y R4 a R7). Arreglado caso a caso, oscilaba; ahora va por una regla, y la prueba es una tabla con
   todos los casos que salieron:
   · una pausa escrita con una fecha ya pasada (por el día de Madrid) es «quitar»: deja rastro si había habido pausa, y
     nunca lo borra (quitarla dos veces, o la segunda con otra fecha pasada, sigue diciendo quién);
   · una pausa que se escribe sin otra en vigor empieza de nuevo: borra el rastro (se puso, no se quitó);
   · una que se escribe con otra en vigor y acaba antes que la más larga de esa racha, la acorta (deja rastro); si
     alcanza o pasa a la más larga, lo borra.
   Sale cuando la pausa ya no vale, durante una semana desde que se escribió o desde que se abrió la tanda, lo último.
   Editar o borrar un comentario viejo no deja rastro aquí (LOGICA §24). Pura. */
const diaMadrid = ts => new Intl.DateTimeFormat('en-CA', { timeZone:'Europe/Madrid', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date(ts));
export function pausasQuitadas(coms, hoy){
  const vivas = new Set(leerPausas(coms, hoy).map(p => p.prod));
  const lim = Date.parse(hoy + 'T00:00:00Z') - 7 * 864e5, ult = {}, mayor = {}, q = {};
  (coms || []).slice().sort((a, b) => Date.parse(cuandoCom(a)) - Date.parse(cuandoCom(b))).forEach(c => {
    for (const p of leerPausas([c], '0000-00-00')){
      const dia = p.cuando ? diaMadrid(p.cuando) : '', l = ult[p.prod];
      if (!dia) continue;
      /* «Quitar» solo cuenta si había una pausa en vigor ese día; si no (acabó sola, o ya estaba quitada), no cambia nada:
         el rastro sigue siendo de quien la quitó primero (R8). */
      if (p.hasta < dia){ if (mayor[p.prod] && l && l.hasta >= dia) q[p.prod] = Object.assign({}, p, { como:'quito' }); }
      else if (!(l && l.hasta >= dia)){ mayor[p.prod] = p; q[p.prod] = null; }
      else if (p.hasta >= mayor[p.prod].hasta){ mayor[p.prod] = p; q[p.prod] = null; }
      /* Cada recorte nuevo (acaba antes que el anterior) es el rastro; alargarla sin llegar a la más larga lo conserva
         y solo cambia hasta cuándo (R8, R9). */
      else q[p.prod] = q[p.prod] && q[p.prod].como === 'acorto' && p.hasta >= q[p.prod].hasta ? Object.assign({}, q[p.prod], { hasta:p.hasta }) : Object.assign({}, p, { como:'acorto' });
      ult[p.prod] = p;
    }
  });
  const desde = p => Math.max(Date.parse(p.cuando), Date.parse(p.hasta + 'T00:00:00Z') + 864e5);
  return Object.values(q).filter(x => x && !vivas.has(x.prod) && desde(x) >= lim);
}
/* Qué dice el ✋ que es (la línea «Listo para publicar: …» del último comentario que la lleva, fuera de código). */
/* Solo la forma del contrato («✋ **Listo para publicar:** qué es», al principio de la línea y con los dos puntos):
   otras formas («Listo para publicar · PR #210», «… cuando Jota lo pruebe») no dicen qué es, y se usa el título
   del cambio. Del último ✋ que la tenga: { c (el comentario), texto (fuera de código y sin marcas), t (qué es) }. */
const RE_OK_TIT = /^\s*(?:[-*>]\s*)*(?:✋\uFE0F?\s*)?(?:\*\*|__)?Listo para publicar\s*(?:\*\*|__)?\s*:\s*(?:\*\*|__)?\s*(.+)$/;
function ultimoOk(coms){
  const l = (coms || []).map(c => { const texto = sinCodigo(c.body).replace(/<!--[\s\S]*?-->/g, ''); return { c, texto, x:texto.split('\n').map(y => y.match(RE_OK_TIT)).filter(Boolean).pop() }; }).filter(o => o.x);
  return l.length ? l.sort((a, b) => Date.parse(cuandoCom(a.c)) - Date.parse(cuandoCom(b.c))).pop() : null;
}
export function tituloDeOk(coms){
  const u = ultimoOk(coms);
  const v = u && u.x[1].replace(/\*\*|__/g, '').trim();
  return v ? tPub(v, 160) : null;
}
/* Qué tareas completa el cambio (Jota, 19-dic): la línea «**Resuelve:** #n «trozo» · #m entera» del mismo ✋ (la forma,
   en cierre-comun.md §G del centro; el freno la comprueba y publicado.mjs marca sus casillas al publicar). Devuelve
   { items:[{ n, trozos:[…] }] (sin trozos: la tarea entera), nada (dice «nada del tablero»), duda (alguna parte no se
   sabe leer) }, o null si el ✋ no la lleva. Pura. */
export function resuelveDeOk(coms){
  const u = ultimoOk(coms);
  const m = u && u.texto.match(/^[^\n]*?resuelve:\s*(?:\*\*|__)?\s*([^\n]*)$/im);
  if (!m) return null;
  const r = { items:[], nada:false, duda:false };
  const linea = m[1].replace(/\*\*|__/g, '').trim();
  if (!linea){ r.duda = true; return r; }
  for (const parte of linea.split(/\s[·;]\s|;/).map(x => x.trim()).filter(Boolean)){
    if (/^nada\b/i.test(parte)){ r.nada = true; continue; }
    const t = parte.match(/(?:momoia-tablero)?#(\d{1,5})\b/);
    const trozos = [...parte.matchAll(/«([^»]+)»/g)].map(f => tPub(f[1], 80)).filter(Boolean);
    const entera = /\b(entera|toda)\b/i.test(parte.replace(/«[^»]*»/g, ''));
    if (!t || (!trozos.length && !entera)){ r.duda = true; continue; }
    const ya = r.items.find(x => x.n === +t[1]);
    /* «Entera» gana a un trozo de la misma tarea (revisor R1-H8). */
    const ent = entera && !trozos.length;
    if (ya){ ya.entera = ya.entera || ent; ya.trozos = ya.entera ? [] : ya.trozos.concat(trozos); } else r.items.push({ n:+t[1], trozos:ent ? [] : trozos, entera:ent });
  }
  if (r.nada && r.items.length) r.duda = true;
  if (r.items.length > 30) r.duda = true;
  r.items = r.items.slice(0, 30).map(x => ({ n:x.n, trozos:x.trozos }));
  return r;
}
/* El OK de Jota apuntado en el cambio (19-dic): un comentario con `<!-- ok-jota -->` y su línea «commit: <sha>», que lo
   deja la sesión donde Jota dio el OK. Lo mismo que mira el freno (buscarOK de fusionar.mjs, del centro): vale si alguno
   es del último commit; si los hay y ninguno lo es, el OK era para otro código. La tarea de las 4:00 lo fusiona atado a
   ese commit entero, así que aquí también tiene que ser el entero. → { estado:'vale'|'viejo', cuando } o null. Pura. */
export function leerOkJota(coms, head){
  const h = String(head || '').toLowerCase();
  /* Como buscarOK: nunca dentro de un sello del revisor (un informe puede citar la marca), y el commit, con sus 7
     primeros o más, en mayúsculas o minúsculas (revisor R1-H6). `entero`: si es el commit entero, que es lo que pide
     la tarea de las 4:00 para fusionarlo atado a él. */
  const l = (coms || []).filter(c => { const b = String(c && c.body || ''); return /<!--\s*ok-jota\s*-->/u.test(b) && !/<!--\s*revisor:\s*modelo=/iu.test(b); })
    .map(c => ({ c, commit:((String(c.body).match(/^\s*commit:\s*([0-9a-f]{7,40})\s*$/imu) || [])[1] || '').toLowerCase() }))
    .sort((a, b) => Date.parse(cuandoCom(a.c)) - Date.parse(cuandoCom(b.c)));
  if (!l.length) return null;
  const v = l.filter(x => /^[0-9a-f]{40}$/.test(h) && x.commit && h.startsWith(x.commit)).pop();
  return v ? { estado:'vale', cuando:cuandoCom(v.c) || null, entero:v.commit === h } : { estado:'viejo', cuando:cuandoCom(l[l.length - 1].c) || null };
}
/* La etiqueta de los cambios de MomoTPV que salen solos a las 4:00 (rutinas/publicar-momotpv-4am.md del centro). */
export const ETQ_LUNA = '🌙 publicar a las 4';
/* Día y hora de Madrid de un instante (con enMadrid, más abajo): { dia:'AAAA-MM-DD', h }. */
const diaHoraMadrid = ts => { const m = enMadrid(Date.parse(ts) || +ts); return { dia:m.y + '-' + String(m.mo + 1).padStart(2, '0') + '-' + String(m.d).padStart(2, '0'), h:m.h }; };
const diaMas = (d, k) => new Date(Date.parse(d + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10);
/* ¿Tenía que haber salido ya a las 4:00? La primera madrugada después del OK: a las 7:00 de ese día (abre La Mina, y la
   tarea no empieza nada a partir de las 6:00) ya tendría que estar publicado. → el día que tocaba, o null. Pura. */
export function noSalioALas4(okCuando, ahora){
  if (!okCuando || isNaN(Date.parse(okCuando))) return null;
  const o = diaHoraMadrid(okCuando), a = diaHoraMadrid(ahora);
  const toca = o.h < 4 ? o.dia : diaMas(o.dia, 1);
  return a.dia > toca || (a.dia === toca && a.h >= 7) ? toca : null;
}
const diaEnLetra = d => (+d.slice(8)) + ' de ' + MESES_L[+d.slice(5, 7) - 1];
/* Lo que se enseña en rojo de un cambio, con la hora de ahora (revisor R1-H2): lo que dejó el vigía y, si es de MomoTPV
   y tenía tu OK, si ya tenía que haber salido a las 4:00. Si al leerlo el Mac ya había pasado la hora, no salió; si
   la hora pasó después (el Mac no ha vuelto a mirar, quizá dormía), no se sabe si salió: también en rojo, y por qué.
   leido: cuándo lo leyó el Mac; ahora: ms. Pura. */
export function avisoPub(p, prod, leido, ahora){
  const l = [];
  if (p.aviso) l.push(p.aviso);
  if (p.estado === 'programado' && prod === 'momotpv'){
    const ya = noSalioALas4(p.okCuando, leido), luego = !ya && noSalioALas4(p.okCuando, ahora);
    if (ya) l.unshift('tenía que salir a las 4:00 del ' + diaEnLetra(ya) + ' y sigue sin publicar');
    else if (luego) l.unshift('tenía que salir a las 4:00 del ' + diaEnLetra(luego) + ' y no sé si salió: el Mac no lo ha vuelto a mirar desde entonces');
  }
  return l.join('. ');
}
/* Lo que hace que algo con el OK de Jota no salga, en palabras suyas. El freno sin compilar no cuenta: la tarea de las
   4:00 lo compila antes (rutinas/publicar-momotpv-4am.md, paso 2b.4). */
const MONTAR = 'falta comprobar que se monta igual que al publicar';
function loQueLoPara(pr, o){
  const ms = [];
  if (pr.draft) ms.push('está en borrador');
  if (o.choca === true) ms.push('choca con lo ya publicado: hay que ponerlo al día');
  const f = o.freno;
  if (f && f.sabido && !f.verde) f.rojos.map(motivoFreno).filter(x => x !== MONTAR).forEach(x => { if (ms.indexOf(x) < 0) ms.push(x); });
  return ms.slice(0, 3);
}
/* Un cambio abierto → su estado, con lo que se sabe de él. pr: el de la API de GitHub (number, title, body, draft,
   head.ref, created_at, html_url). Pura. */
export function clasificarPR(pr, o){
  const ref = String(pr.head && pr.head.ref || '');
  /* La marca de las 4:00 solo es de MomoTPV: la tarea de las 4:00 no mira otros productos (revisor R1-H7). */
  const ok = o.ok || null, luna = o.prod === 'momotpv' && (pr.labels || []).some(l => (l && l.name) === ETQ_LUNA);
  const res = o.resuelve === undefined ? null : o.resuelve;
  const base = { n:pr.number, url:pr.html_url, titulo:tPub(o.tituloOk || pr.title, 160), creado:pr.created_at, borrador:!!pr.draft, listoDesde:null,
    ok:ok ? ok.estado : null, okCuando:ok && ok.cuando || null, luna, choca:o.choca === true ? true : o.choca === false ? false : null, aviso:'',
    resuelve:res ? res.items : null, resuelveNada:!!(res && res.nada), resuelveDuda:!!(res && res.duda) };
  /* Con el OK de Jota para el último commit (19-dic): ya no espera nada de él. Va lo primero, aunque su producto esté en
     pausa: la tarea de las 4:00 y el centro lo publican igual. Lo que hará que no salga, en rojo (aviso). */
  /* Lo que no salió a las 4:00 lo calcula el panel al pintarlo (avisoPub), con la hora de ahora: si el Mac durmió, la
     #951 no se escribe y el vigía no lo diría nunca (revisor R1-H2). */
  if (ok && ok.estado === 'vale'){
    const para = loQueLoPara(pr, o);
    if (luna && ok.entero === false) para.push('tu OK está apuntado sin el commit entero, y la tarea de las 4:00 lo necesita');
    /* Sin saber qué dice el freno, no se afirma que sale (revisor R1-H3): la tarea de las 4:00 no publica sin él. */
    const f = o.freno, sinFreno = !f || !f.sabido;
    const motivo = (luna ? 'sale solo a las 4:00' : o.prod === 'momotpv' ? 'tiene tu OK, pero no está programado para las 4:00: así no sale solo' : 'tiene tu OK: lo publica el centro') +
      (sinFreno && !para.length ? ' si el freno lo deja pasar, y aún no lo sé (' + (f ? f.motivo : o.sinFreno || 'el freno aún no se ha pasado') + ')' : '');
    return Object.assign(base, { estado:'programado', motivo, aviso:para.length ? (luna ? 'a las 4:00 no saldrá: ' : 'no se puede publicar: ') + para.join('; ') : '' });
  }
  /* Un OK apuntado que ya no es del último commit, o la marca de las 4:00 sin OK que valga: no saldrá, y se dice. */
  if (ok && ok.estado === 'viejo') base.aviso = 'el OK que diste era para otro código: después cambió y hace falta otro' + (luna ? ' (a las 4:00 no saldrá)' : '');
  else if (luna) base.aviso = 'lleva la marca de las 4:00, pero sin tu OK apuntado: a las 4:00 no saldrá';
  if ((ref.startsWith('claude/noche-') || ref.startsWith('claude/hazla-')) && !o.recogido) return Object.assign(base, { estado:'noche', motivo:'lo dejó el turno de noche o «Hazla ya» y nadie lo ha recogido' });
  if (/\bno (publicar|fusionar)\b/i.test(pr.title + '\n' + (pr.body || '').split('\n').slice(0, 5).join('\n'))) return Object.assign(base, { estado:'parado', motivo:'el propio cambio dice que no se publique' });
  /* «salvo» por palabras enteras: «tpv» no cuadra con «MomoTPV» ni «ión» con «impresión» (R5). */
  const pausa = (o.pausas || []).find(p => p.prod === o.prod && !p.salvo.some(s => palabraEn(norm(pr.title), norm(s))));
  if (pausa) return Object.assign(base, { estado:'pausa', motivo:'parado hasta el ' + (+pausa.hasta.slice(8)) + ' de ' + MESES_L[+pausa.hasta.slice(5, 7) - 1] + (pausa.motivo ? ': ' + pausa.motivo : '') });
  if (pr.draft) return Object.assign(base, { estado:'marcha', motivo:'en borrador' });
  const f = o.freno;
  if (!f || !f.sabido) return Object.assign(base, { estado:'nose', motivo:f ? f.motivo : (o.sinFreno || 'el freno aún no se ha pasado') });
  /* Que no choque con main (19-dic, #956: daba por listo un cambio que GitHub no puede fusionar). Si GitHub aún no lo
     ha dicho, no se sabe. */
  if (f.verde && o.choca === true) return Object.assign(base, { estado:'freno', motivo:'choca con lo ya publicado: hay que ponerlo al día' });
  if (f.verde && o.choca !== false) return Object.assign(base, { estado:'nose', motivo:o.chocaError ? 'no pude preguntar a GitHub si choca con lo ya publicado' : 'GitHub aún no me ha dicho si choca con lo ya publicado' });
  if (f.verde) return Object.assign(base, { estado:'listo', listoDesde:f.okDesde ? f.okDesde + 'T12:00:00Z' : null, frenoCuando:o.frenoCuando || null, motivo:f.soloDocs ? 'solo documentos: no necesita visto bueno' : '' });
  if (f.sinOk) return Object.assign(base, { estado:'marcha', motivo:'' });
  /* Cada cosa que lo para, una vez y en palabras de Jota (como mucho tres). */
  const ms = (o.choca === true ? ['choca con lo ya publicado: hay que ponerlo al día'] : []).concat(f.rojos.map(motivoFreno)).filter((x, k, l) => l.indexOf(x) === k).slice(0, 3);
  return Object.assign(base, { estado:'freno', motivo:ms.join('; ') || 'el freno no da verde' });
}
/* Un título en llano para Jota (19-dic: «sencillo y no técnico, para entenderlo todo rápido»): sin el commit del ✋
   («· commit abc1234»), sin números de cambio ni de tarea («(#958)», «momotpv#164», «PR #210», «#887, parte 5») y sin
   nombres de fichero entre comillas de código. Lo que queda, tal cual; si no queda nada, '—'. Pura. */
export function tituloLlano(t){
  let x = String(t || '')
    .replace(/\s*[·,;-]?\s*commit\s+[0-9a-f]{7,40}\b/gi, '')
    .replace(/`[^`]*`/g, '')
    .replace(/\s*\((?:[^()]*?#\d+[^()]*?)\)/g, '')
    .replace(/\b(?:PR|pull)\s*#\d+\b/gi, '')
    .replace(/(?:[\w.-]+\/)?[\w.-]*#\d+\b/g, '')
    .replace(/\s+([,.;:])/g, '$1').replace(/([,;:·])\s*\1+/g, '$1').replace(/\s{2,}/g, ' ')
    .replace(/^[\s,.;:·-]+|[\s,;:·-]+$/g, '').trim();
  return x || '—';
}
/* Las funciones de MomoCheck por redesplegar, de la salud (#734): su línea, o lo que no se sabe. Pura. */
/* Cuántos entrarían en la tanda, y si eso es todo lo que hay o hay cosas que no se saben (revisores de la #31: R1-H2 y
   R2-H2). Lo usan la sección y su tarjeta, para que digan lo mismo. Un «nada listo» solo si se leyó todo y el freno
   contestó en todo: si no, cifra null («—») y el motivo, o «al menos N». Pura. */
export function cuentaPublicar(e, ahora){
  if (!e) return { listos:null, cifra:null, sabido:false, nose:0, mal:[], marcha:0, espera:0, programados:null, rojos:null, motivo:'' };
  let listos = 0, nose = 0, marcha = 0, espera = 0, programados = 0, rojos = 0;
  const mal = e.repos.filter(r => r.error).map(r => r.nombre), t = ahora == null ? Date.parse(e.leido) : +ahora;
  /* Los cambios con algo en rojo (avisoPub): la baldosa y la tarjeta de la portada los cuentan (revisor R1-H1, 🔁 #953). */
  e.repos.forEach(r => r.prs.forEach(p => { if (avisoPub(p, r.prod, Date.parse(e.leido), t)) rojos++; }));
  e.repos.forEach(r => r.prs.forEach(p => { const g = GRUPO_PUB[p.estado]; if (p.estado === 'listo') listos++; else if (p.estado === 'programado') programados++; else if (g === 'marcha') marcha++; else espera++; if (p.estado === 'nose') nose++; }));
  const partes = [];
  if (nose) partes.push(nose === 1 ? 'de un cambio no sé si el freno lo deja pasar' : 'de ' + nose + ' cambios no sé si el freno los deja pasar');
  if (mal.length) partes.push((mal.length === 1 ? mal[0] + ' no se pudo leer' : mal.slice(0, -1).join(', ') + ' y ' + mal[mal.length - 1] + ' no se pudieron leer'));
  const sabido = !partes.length;
  return { listos, cifra:sabido || listos ? listos : null, sabido, nose, mal, marcha, espera, programados:mal.length && !programados ? null : programados, rojos, motivo:partes.join('; ') };
}
/* Lo que espera el OK de Jota (17-dic): cada cambio que el freno da por listo en «Por publicar» (la #951), una vez, con
   las tareas abiertas que se sabe que arregla: las que cita su título («#958») y las que lo enlazan en su «✋ Listo para
   publicar» (o.okPr: número → enlace del cambio, de leerEsperaOk). Sin lo del Mac, ningún OK y el motivo (o.motivo): la
   lista no está completa, nunca vacía callada. También el motivo si de algún cambio no se sabe (cuentaPublicar). Pura.
   o: { abiertas:Set de números, okPr:Map, motivo }. */
export function okDeLoListo(e, o){
  if (!e) return { items:[], motivo:o.motivo || 'qué cambios están listos para publicar' };
  const items = [];
  e.repos.forEach(r => r.prs.forEach(p => {
    if (p.estado !== 'listo') return;
    const ts = new Set();
    (String(p.titulo).match(/#\d{2,5}\b/g) || []).forEach(x => { const n = +x.slice(1); if (o.abiertas.has(n)) ts.add(n); });
    (o.okPr || new Map()).forEach((url, n) => { if (url === p.url && o.abiertas.has(n)) ts.add(n); });
    (p.resuelve || []).forEach(x => { if (o.abiertas.has(x.n)) ts.add(x.n); });
    items.push({ pr:{ repo:r.repo, prod:r.prod, nombre:r.nombre, n:p.n, url:p.url, titulo:p.titulo, listoDesde:p.listoDesde }, tareas:[...ts].sort((a, b) => a - b) });
  }));
  items.sort((a, b) => Date.parse(a.pr.listoDesde || 0) - Date.parse(b.pr.listoDesde || 0));
  const k = cuentaPublicar(e);
  /* Lo del Mac de hace más de dos horas (revisor R1-H7): lo de entonces sale, pero puede faltar lo de ahora. */
  const viejo = o.ahora != null && Date.parse(e.leido) < +o.ahora - 2 * 3600000;
  return { items, motivo:!k.sabido ? 'si hay más cambios listos para publicar (' + k.motivo + ')' : viejo ? 'si hay más cambios listos para publicar ahora (el Mac lo miró hace más de dos horas)' : null };
}
/* Lo fusionado y sin publicar que se sabe (del panel y de las funciones de MomoCheck): null si falta una parte, nunca
   una cifra a medias (R1-H3). */
export function fusionadosPublicar(e, fun){
  if (!e || !e.panel || e.panel.error || !fun || !fun.sabido) return null;
  return e.panel.cambios.length + (e.panel.mas || 0) + (fun.pendiente ? 1 : 0);
}
export function funcionesMomoCheck(salud){
  if (!salud) return { sabido:false, texto:'— No sé si hay funciones de MomoCheck por redesplegar: aún no he leído la salud.' };
  const l = salud.lineas.find(x => x.producto === 'momocheck' && /funciones desplegadas/i.test(x.texto));
  if (!l) return { sabido:false, texto:'— No sé si hay funciones de MomoCheck por redesplegar: la salud no lo trae' + (salud.fallos.length ? ' (' + salud.fallos[0].replace(/\.$/, '') + ').' : '.') };
  const t = l.texto.replace(/^momocheck\s*·\s*/i, '').replace(/\s*·\s*\d+(?:[.,]\d+)?\s*(?:s|ms|min)\s*$/, '');
  if (/no pude mirar/i.test(t)) return { sabido:false, texto:'— No sé si hay funciones de MomoCheck por redesplegar: ' + t.replace(/^funciones desplegadas:\s*/i, '') };
  if (l.estado === 'ok') return { sabido:true, pendiente:false, texto:t };
  return { sabido:true, pendiente:true, texto:t, cuando:salud.leido };
}

/* ---------- Informes: las tareas programadas y lo que proponen (4-dic) ----------
   Jota: «una sección en el panel donde salieran las tareas programadas, si se ejecutaron en su momento
   y qué día llegan… y que cada informe proponga cosas… y que con un simple click se hagan tareas».
   Sustituye a «Documentos». El contrato con las rutinas está en el centro:
   `claude-global/rutinas/INFORMES.md` (momoia-share/momoia). Si cambia una cosa, cambia la otra.
   - §1, la lista: RUTINAS (la misma tabla, con la hora de Madrid).
   - §2, el rastro: cada pasada deja un comentario en la tarea cerrada TAREA_INFORMES (`leerRastro`).
     Sin rastro a las dos horas de su hora, en rojo (`estadoRutinas`).
   - §3, las propuestas: un bloque `<!-- propuestas [JSON] -->` al final del cuerpo del informe
     (`leerPropuestas`). Mal escrito: ningún botón, y se dice por qué. */
export const TAREA_INFORMES = 779; /* cerrada a propósito: «🗓️ Diario de las tareas programadas» */
/* Desde cuándo dejan rastro (el contrato se subió al centro el 4-dic a las 9:23, hora de Madrid). Una pasada
   que tocaba antes no se pinta en rojo: no se sabe si corrió («—»). */
export const INFORMES_DESDE = Date.parse('2026-12-04T08:23:24Z');
/* La hora es la de Madrid. `sem`: días de la semana (0 domingo); `dia`: días del mes; `dur`: minutos que
   dura la pasada (la noche corre de 0:07 a 5:07 y deja el rastro en la de las 5; el fin de semana, del
   sábado a las 9:07 al parte del lunes a las 8:07). */
/* 18-dic (#887): solo quedan la del lunes y la del BOE. La noche, el fin de semana, mejoras, ideas, el resumen, la poda
   y el marketing se apagaron el 17-dic (#966; PROGRAMAS_Y_RUTINAS.md del centro). Con ellas aquí, la vigilancia de cada
   mañana daba rojo (las horas no cuadraban con scripts/lib/rutinas.mjs del centro) y el panel las esperaba cada día. */
export const RUTINAS = [
  { clave:'limpieza', nombre:'La rutina del lunes', cuando:'Los lunes a las 8:31', sem:[1], h:8, m:31 },
  { clave:'boe', nombre:'Vigilar el BOE', cuando:'Los lunes a las 9:05', sem:[1], h:9, m:5, nota:'Solo abre algo si hay novedades.' }
];
/* Las claves cuyo rastro sigue valiendo: las de ahora y las apagadas el 17-dic, cuyos informes ya escritos (con sus
   propuestas por contestar) siguen siendo informes. Solo las de RUTINAS se esperan (revisor R1-H5). */
const RUTINAS_APAGADAS = ['noche', 'finde', 'mejoras', 'ideas', 'resumen', 'poda', 'marketing'];
const CLAVES_RUTINA = new Set(RUTINAS.map(r => r.clave).concat(RUTINAS_APAGADAS));
const MARGEN_RASTRO = 2 * 3600e3;   /* sin rastro dos horas después de acabar: en rojo */
const ANTES_RASTRO = 15 * 60e3;     /* un rastro un poco antes de su hora (reloj, cola) cuenta */

/* La hora de Madrid, aunque el aparato esté en otra zona. */
const TZ_MADRID = 'Europe/Madrid';
let FMT_MADRID = null;
export function enMadrid(ms){
  if (!FMT_MADRID) FMT_MADRID = new Intl.DateTimeFormat('en-GB', { timeZone:TZ_MADRID, year:'numeric', month:'numeric', day:'numeric', hour:'numeric', minute:'numeric', hourCycle:'h23' });
  const p = {}; FMT_MADRID.formatToParts(new Date(ms)).forEach(x => { p[x.type] = +x.value; });
  return { y:p.year, mo:p.month - 1, d:p.day, h:p.hour % 24, mi:p.minute, sem:new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() };
}
/* Una hora de Madrid (año, mes 0-11, día, hora, minuto) en milisegundos. */
export function deMadrid(y, mo, d, h, mi){
  const quiero = Date.UTC(y, mo, d, h, mi); let g = quiero;
  for (let i = 0; i < 3; i++){ const p = enMadrid(g), es = Date.UTC(p.y, p.mo, p.d, p.h, p.mi); if (es === quiero) break; g += quiero - es; }
  return g;
}
/* Las pasadas de una rutina que empiezan entre dos momentos: [{ ini, fin }], en orden. */
export function ocurrencias(r, desde, hasta){
  const out = [], a = enMadrid(desde - 3 * 864e5), b = enMadrid(hasta + 864e5);
  const fin = Date.UTC(b.y, b.mo, b.d);
  for (let k = 0; k < 400; k++){
    const dia = new Date(Date.UTC(a.y, a.mo, a.d + k)); if (+dia > fin) break;
    const vale = r.sem ? r.sem.includes(dia.getUTCDay()) : r.dia ? r.dia.includes(dia.getUTCDate()) : false;
    if (!vale) continue;
    const ini = deMadrid(dia.getUTCFullYear(), dia.getUTCMonth(), dia.getUTCDate(), r.h, r.m);
    if (ini >= desde && ini < hasta) out.push({ ini, fin:ini + (r.dur || 0) * 60e3 });
  }
  return out;
}

/* §2 · El rastro de una pasada: un comentario de una sesión (con `<!-- claude -->`, nunca uno del panel)
   en la #779, con su clave, su estado, su tarea y una línea. Lo que no tiene esa forma no es un rastro. */
const RE_INF = /<!--\s*informe:\s*([a-z-]{1,30})\s*-->/, RE_EST = /<!--\s*estado:\s*([a-z]{1,15})\s*-->/, RE_TAR = /<!--\s*tarea:\s*(\d{1,7})\s*-->/;
export function leerRastro(c){
  if (!c || typeof c.body !== 'string' || origen(c) !== 'sesion') return null;
  const b = sinCodigo(c.body), mi = b.match(RE_INF);
  if (!mi || !CLAVES_RUTINA.has(mi[1])) return null;
  const cuando = Date.parse(c.created_at || c.createdAt || '');
  if (isNaN(cuando)) return null;
  const me = b.match(RE_EST), mt = b.match(RE_TAR);
  const linea = b.replace(/<!--[\s\S]*?-->/g, '').split('\n').map(x => x.trim()).filter(Boolean)[0] || '';
  return { clave:mi[1], estado:me && ['verde', 'amarillo', 'rojo'].includes(me[1]) ? me[1] : null, tarea:mt ? +mt[1] : null,
    linea:linea.length > 300 ? linea.slice(0, 299) + '…' : linea, cuando, id:c.id || null };
}
/* Cómo va cada rutina a una hora dada, con los rastros leídos (de cualquier orden).
   - `ultima`: la última pasada que ya tenía que haber dejado rastro (o la que está en marcha), con
     `estado`: verde | amarillo | rojo (lo dijo la rutina), `sin-estado` (dejó rastro sin decir cómo fue),
     `falta` (no dejó rastro a las dos horas: en rojo), `ahora` (le toca y aún hay margen) o `antes`
     (tocaba antes del diario: no se sabe).
   - `historia`: las seis últimas pasadas, la más nueva primero.
   - `informe`: el último rastro que nombra una tarea (lo que se abre al tocarla).
   - `siguiente`: cuándo vuelve a empezar. */
const PEOR = { rojo:3, amarillo:2, 'sin-estado':1, verde:0 };
export function estadoRutinas(rastros, ahora, desde, leido){
  desde = desde == null ? INFORMES_DESDE : desde;
  /* `leido`: cuándo se leyó el diario. Sin rastro, una pasada solo es «falta» si al leerlo ya había pasado su
     plazo; si el plazo pasó después, no se sabe todavía («sin-leer»): nunca un rojo por un diario viejo. */
  leido = leido == null ? ahora : Math.min(leido, ahora);
  const porClave = {};
  (rastros || []).filter(Boolean).forEach(x => { (porClave[x.clave] = porClave[x.clave] || []).push(x); });
  Object.values(porClave).forEach(l => l.sort((a, b) => a.cuando - b.cuando));
  return RUTINAS.map(r => {
    const mias = porClave[r.clave] || [];
    const pasadas = ocurrencias(r, ahora - 70 * 864e5, ahora + 40 * 864e5);
    const hechas = pasadas.filter(o => o.ini <= ahora), sig = pasadas.find(o => o.ini > ahora) || null;
    const historia = hechas.slice(-6).reverse().map((o, i, l) => {
      const prox = i === 0 ? (sig ? sig.ini : Infinity) : l[i - 1].ini;
      const suyos = mias.filter(x => x.cuando >= o.ini - ANTES_RASTRO && x.cuando < prox - ANTES_RASTRO);
      /* Una pasada de varios días (el fin de semana) deja un rastro por día: manda el peor. Si no, el último. */
      const ras = (r.dur || 0) > 1440 && suyos.length > 1 ? suyos.slice().sort((a, b) => (PEOR[b.estado || 'sin-estado'] - PEOR[a.estado || 'sin-estado']) || (b.cuando - a.cuando))[0] : (suyos[suyos.length - 1] || null);
      let estado;
      if (ras) estado = ras.estado || 'sin-estado';
      else if (o.ini < desde) estado = 'antes';
      else if (ahora < o.fin + MARGEN_RASTRO) estado = 'ahora';
      else if (leido < o.fin + MARGEN_RASTRO) estado = 'sin-leer';
      else estado = 'falta';
      return { ini:o.ini, fin:o.fin, estado, rastro:ras, tarde:!!ras && o.ini >= desde && ras.cuando > o.fin + MARGEN_RASTRO };
    });
    const conTarea = mias.filter(x => x.tarea > 0);
    return { clave:r.clave, nombre:r.nombre, cuando:r.cuando, nota:r.nota || null,
      siguiente:sig ? sig.ini : null, ultima:historia[0] || null, historia,
      informe:conTarea.length ? conTarea[conTarea.length - 1] : null,
      /* ¿El informe es el de la última pasada? Si la última no abrió ninguno, el que hay es de antes. */
      informeEsUltimo:!!mias.length && mias[mias.length - 1].tarea > 0,
      ultimoRastro:mias.length ? mias[mias.length - 1] : null };
  });
}
/* Lo que va mal ahora mismo: las rutinas cuya última pasada salió en rojo o no dejó rastro. */
export function rutinasEnRojo(est){
  return (est || []).filter(r => { const u = r.ultima && (r.ultima.estado === 'ahora' || r.ultima.estado === 'sin-leer') ? r.historia[1] : r.ultima; return !!u && (u.estado === 'falta' || u.estado === 'rojo'); });
}

/* §3 · Las propuestas de un informe. Devuelve null si el informe no trae bloque; { ok:true, lista } si se
   lee entero; { ok:false, motivo } si está mal escrito (entonces no se pinta NINGÚN botón: mejor ninguno que
   uno que haga otra cosa). Solo se copian los campos conocidos, comprobados uno a uno. */
export const PRODUCTOS_PROPUESTA = ['momocheck', 'momotpv', 'momodoc', 'momoia-web', 'panel', 'negocio'];
export const TIPOS_PROPUESTA = ['ley', 'seguridad', 'cliente', 'arreglo', 'mejora', 'idea', 'empuje'];
const SUGIERO = ['foco', 'cajon', 'urgente', 'no'];
/* El bloque: «<!-- propuestas» y la lista entre corchetes hasta «-->». Se busca fuera de los bloques de código
   cercados (un ejemplo no cuenta), pero el JSON se lee tal cual: quitar el código en línea (`…`) lo rompería. */
const RE_BLOQUE_PROP = /<!--\s*propuestas\s*(\[[\s\S]*?\])\s*-->/g;
const sinCercados = b => String(b || '').replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '');
export function leerPropuestas(body){
  const b = sinCercados(body);
  const bloques = [...b.matchAll(RE_BLOQUE_PROP)];
  if (!bloques.length) return /<!--\s*propuestas\b/.test(sinCodigo(body)) ? { ok:false, motivo:'el bloque de propuestas no es una lista entre corchetes o no está cerrado' } : null;
  if (bloques.length > 1) return { ok:false, motivo:'hay ' + bloques.length + ' bloques de propuestas y solo puede haber uno' };
  let j; try { j = JSON.parse(bloques[0][1]); } catch (_) { return { ok:false, motivo:'el bloque de propuestas no es JSON válido' }; }
  if (!Array.isArray(j) || !j.length) return { ok:false, motivo:'el bloque de propuestas no es una lista con algo dentro' };
  if (j.length > 30) return { ok:false, motivo:'trae ' + j.length + ' propuestas y el panel lee 30 como mucho' };
  const lista = [];
  for (let i = 0; i < j.length; i++){
    const p = j[i], k = i + 1, mal = m => ({ ok:false, motivo:'la propuesta ' + k + ' ' + m });
    if (!p || typeof p !== 'object' || Array.isArray(p)) return mal('no tiene forma de propuesta');
    if (p.n !== k) return mal('tendría que llevar «n»: ' + k + ' (van seguidas desde 1)');
    const txt = (v, max) => typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim().replace(/\s+/g, ' ') : null;
    const titulo = txt(p.titulo, 120); if (!titulo) return mal('no tiene título (o pasa de 120 letras)');
    const porque = txt(p.porque, 400); if (!porque) return mal('no dice por qué (o pasa de 400 letras)');
    if (!PRODUCTOS_PROPUESTA.includes(p.producto)) return mal('tiene un producto que no conozco');
    if (!TIPOS_PROPUESTA.includes(p.tipo)) return mal('tiene un tipo que no conozco');
    if (!['S', 'M', 'L'].includes(p.talla)) return mal('no tiene talla S, M o L');
    if (typeof p.sin_ti !== 'boolean') return mal('no dice si la puede hacer Claude sola («sin_ti»)');
    if (!SUGIERO.includes(p.sugiero)) return mal('no dice qué sugiere hacer');
    if (p.meta != null && !txt(p.meta, 160)) return mal('tiene una meta que no se lee');
    let fuente = null;
    if (p.fuente != null){
      try { const u = new URL(p.fuente); if (u.protocol !== 'https:' || String(p.fuente).length > 500) throw 0; fuente = u.href; if (/[<>\s]/.test(fuente) || u.hostname.indexOf('_') >= 0) throw 0; }
      catch (_) { return mal('tiene una fuente que no es un enlace https'); }
    }
    lista.push({ n:k, titulo, porque, producto:p.producto, tipo:p.tipo, talla:p.talla, sinTi:p.sin_ti, meta:p.meta == null ? null : txt(p.meta, 160), sugiero:p.sugiero, fuente });
  }
  return { ok:true, lista };
}
/* «Urgente» solo se ofrece para lo que la ley, la seguridad o un cliente no pueden esperar. */
export const puedeUrgente = p => ['ley', 'seguridad', 'cliente'].includes(p.tipo);
export const ACCIONES_PROPUESTA = ['foco', 'urgente', 'cajon', 'no'];

/* Las respuestas de Jota en un informe: `<!-- respuesta: n=accion -->` en comentarios de su cuenta, del panel o
   de una sesión que aplicó lo que contestó a mano (INFORMES.md §3: «con `<!-- claude -->`»). Un comentario puede
   traer varias, cada una con su `<!-- respuesta-tarea: N -->` detrás si abrió tarea. La última de cada propuesta
   manda. Las de otra persona o de Codex no cuentan. */
const RE_RESP_TODAS = /<!--\s*respuesta:\s*(\d{1,3})\s*=\s*(foco|urgente|cajon|no)\s*-->|<!--\s*respuesta-tarea:\s*(\d{1,7})\s*-->/g;
export function leerRespuestas(comentarios){
  const out = new Map();
  (comentarios || []).slice().sort((a, b) => Date.parse(a.created_at || a.createdAt) - Date.parse(b.created_at || b.createdAt)).forEach(c => {
    const o = origen(c); if (o !== 'panel' && o !== 'sesion') return;
    const autor = c.user ? c.user.login : c.author ? c.author.login : null;
    if (autor && autor !== JOTA) return;
    /* Cada `respuesta-tarea` va justo detrás de su `respuesta` de «foco» o «urgente» (INFORMES.md §3). Si en un
       comentario no va así, ninguna tarea se empareja: mejor sin enlace que con el de otra propuesta. */
    const marcas = [...sinCodigo(c.body).matchAll(RE_RESP_TODAS)], resps = [];
    let bien = true;
    marcas.forEach((m, i) => {
      const prev = marcas[i - 1], sig = marcas[i + 1];
      if (m[1]){
        const abre = m[2] === 'foco' || m[2] === 'urgente', tieneT = !!(sig && sig[3]);
        if (abre !== tieneT && (tieneT || marcas.some(x => x[3]))) bien = false;
        resps.push({ n:+m[1], r:{ accion:m[2], cuando:c.created_at || c.createdAt || null, id:c.id || null, tarea:abre && tieneT ? +sig[3] : null, sesion:o === 'sesion' } });
      } else if (!(prev && prev[1] && (prev[2] === 'foco' || prev[2] === 'urgente'))) bien = false;
    });
    resps.forEach(x => { if (!bien) x.r.tarea = null; out.set(x.n, x.r); });
  });
  return out;
}
/* Todas contestadas (una lista bien leída y una respuesta para cada una). */
export function todasContestadas(prop, resp){ return !!prop && prop.ok && prop.lista.every(p => resp.has(p.n)); }

/* Lo que escribe cada botón. */
const NOMBRE_PRODUCTO_PROP = { momocheck:'MomoCheck', momotpv:'MomoTPV', momodoc:'MomoDoc', 'momoia-web':'La web', panel:'El panel', negocio:'MomoIA' };
const ETQ_PRODUCTO_PROP = { momocheck:'momocheck', momotpv:'momotpv', momodoc:'momodoc', 'momoia-web':'negocio', panel:'negocio', negocio:'negocio' };
/* El cajón de ideas de cada producto (INFORMES.md §3). */
export const CAJON_PROPUESTA = { momocheck:696, momotpv:697, momodoc:698, 'momoia-web':699, negocio:699, panel:769 };
const enlaceTarea = n => 'https://github.com/' + REPO + '/issues/' + (+n);
/* Lo que viene de una propuesta y se escribe en el tablero, sin marcas de comentario: un «<!-- claude -->»
   en un título haría pasar la respuesta de Jota por la de una sesión. */
/* Hasta que no quede ninguna (al quitar «<!--» de «<<!--!--» se forma otra), y sin «@nombre» que avise a alguien
   en GitHub (se separa con un espacio de anchura cero). */
const limpioProp = t => { let x = String(t == null ? '' : t), y; do { y = x; x = x.replace(/<!--|-->|<!-|--!?>/g, ''); } while (x !== y); return x.replace(/@(?=[\w-])/g, '@\u200b').replace(/\s+/g, ' ').trim(); };
/* Las etiquetas de una tarea que sale de una propuesta: su urgencia, su producto, su talla y «sin ti» si lo
   es. Nada más (ni «hazla ya», ni «agente»): lo vigila guardas.mjs. */
export function etiquetasPropuesta(p, urgente){
  const l = [urgente ? ETQ.urgente : ETQ.pronto];
  const pr = ETQ_PRODUCTO_PROP[p && p.producto]; if (pr) l.push(pr);
  if (p && ['S', 'M', 'L'].includes(p.talla)) l.push('talla: ' + p.talla);
  if (p && p.sinTi === true) l.push(ETQ.sinTi);
  return l;
}
export function tituloPropuesta(p){
  const pr = NOMBRE_PRODUCTO_PROP[p.producto] || '', t = limpioProp(p.titulo);
  /* La primera letra, en minúscula solo si es una palabra normal («Avisar» → «avisar»; «BOE» y «NIF», igual). */
  const ini = /^\p{Lu}\p{Ll}/u.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
  return (pr && normMeta(t).indexOf(normMeta(pr)) !== 0 ? pr + ': ' + ini : t).slice(0, 200);
}
export function textoTareaPropuesta(p, informe, nombreRutina, urgente){
  return limpioProp(p.porque) + '\n\n' +
    'Sale del informe [#' + informe + '](' + enlaceTarea(informe) + ')' + (nombreRutina ? ' («' + limpioProp(nombreRutina) + '»)' : '') + ', propuesta ' + p.n + '.' +
    (p.meta ? '\nEmpuja la meta del foco: «' + limpioProp(p.meta) + '».' : '') +
    (p.fuente ? '\nDe dónde sale: ' + p.fuente : '') /* la fuente va tal cual: es un enlace https ya comprobado y sin «<» ni «>», así que no puede llevar marcas; con limpioProp, «/@canal» quedaba roto */ +
    '\n\n_La pasó Jota ' + (urgente ? 'como urgente' : 'al foco') + ' desde el panel._\n\n<!-- propuesta: ' + informe + '=' + p.n + ' -->';
}
export function textoCajonPropuesta(p, informe){
  return '💡 **Al cajón**, desde el informe [#' + informe + '](' + enlaceTarea(informe) + '), propuesta ' + p.n + '. Añade esta casilla a la lista de ideas:\n\n' +
    '- [ ] ' + limpioProp(p.titulo) + ' — ' + limpioProp(p.porque) + ' (informe #' + informe + ')' + (p.fuente ? ' · ' + p.fuente : '') + '\n\n<!-- al-cajon: ' + informe + '=' + p.n + ' -->';
}
const QUE_RESP = { foco:'al foco', urgente:'urgente', cajon:'al cajón', no:'no' };
export function textoRespuesta(p, accion, extra){
  const dest = accion === 'foco' || accion === 'urgente' ? ' → #' + extra : accion === 'cajon' ? ' → el cajón #' + extra : '';
  return '**Propuesta ' + p.n + '** («' + limpioProp(p.titulo) + '»): ' + QUE_RESP[accion] + dest + '.\n\n<!-- respuesta: ' + p.n + '=' + accion + ' -->' +
    (accion === 'foco' || accion === 'urgente' ? '\n<!-- respuesta-tarea: ' + (+extra) + ' -->' : '');
}
export function textoCierreInforme(prop, resp){
  return '✅ Contestadas todas las propuestas:\n\n' + prop.lista.map(p => { const r = resp.get(p.n); return '- ' + p.n + '. ' + limpioProp(p.titulo) + ': ' + (r ? QUE_RESP[r.accion] + (r.tarea ? ' (#' + r.tarea + ')' : '') : '—'); }).join('\n') +
    '\n\nLo cerró el panel al contestar la última.';
}

/* ---------- los emoticones, en iconos propios (3-dic) ----------
   Jota: los emoticones del sistema «quedan fatal». En pantalla, cada uno se cambia por un icono del
   panel en su pastilla (los mismos que «Hecho», «Falta» y «Tú» del resumen). Vale para lo que pone el
   propio panel y para lo que traen las tareas (las sesiones escriben ⚠️, 🔴, 🧭…). En el tablero no se
   toca nada: es solo cómo se pinta. Uno que no esté aquí se queda como viene (mejor eso que adivinar).
   [icono, tono]. Tono «punto-*»: el semáforo, un círculo de color sin icono. */
export const EMOJIS = {
  '✅':['hecho','ok'], '✔':['hecho','ok'], '☑':['hecho','ok'], '👍':['hecho','ok'], '🆗':['hecho','ok'],
  '⏳':['falta','falta'], '⌛':['falta','falta'], '⏰':['falta','falta'], '⏱':['falta','falta'], '🕐':['falta','falta'],
  '👉':['tu','lima'], '✋':['tu','falta'], '➡':['tu','lima'], '▶':['tu','lima'],
  '⚠':['aviso','falta'], '🚨':['aviso','rojo'], '🔥':['aviso','rojo'], '❗':['aviso','rojo'], '‼':['aviso','rojo'],
  '❌':['cruz','rojo'], '⛔':['cruz','rojo'], '🛑':['cruz','rojo'], '🚫':['cruz','rojo'], '✖':['cruz','rojo'],
  '❓':['pregunta','falta'], '❔':['pregunta','falta'], '🤔':['pregunta','falta'], 'ℹ':['info','papel'],
  '🧭':['brujula','lila'], '🤖':['ia','lila'], '✨':['ia','lila'], '🌙':['luna','lila'], '🌛':['luna','lila'],
  '🚀':['rayo','lima'], '⚡':['rayo','lima'], '🎯':['diana','lima'], '⭐':['estrella','falta'], '🌟':['estrella','falta'], '🎉':['estrella','falta'], '🏆':['estrella','falta'],
  '📋':['lista','papel'], '🔧':['herramienta','papel'], '🛠':['herramienta','papel'], '🧪':['herramienta','papel'], '🐛':['herramienta','papel'], '⚙':['ajustes','papel'],
  '🗳':['cartas','papel'], '🃏':['cartas','papel'], '📥':['bandeja','papel'], '📤':['bandeja','papel'], '📨':['correo','papel'], '📧':['correo','papel'], '✉':['correo','papel'],
  '💤':['pausa','papel'], '⏸':['pausa','papel'], '💬':['charla','papel'], '🗨':['charla','papel'], '🩺':['pulso','papel'],
  '📊':['grafica','papel'], '📈':['grafica','papel'], '📉':['grafica','papel'], '🏷':['etiqueta','papel'],
  '🗓':['cal','papel'], '📅':['cal','papel'], '📆':['cal','papel'], '📦':['caja','papel'],
  '🌅':['sol','falta'], '☀':['sol','falta'], '🌞':['sol','falta'], '🖥':['pantalla','papel'], '💻':['pantalla','papel'],
  '🔑':['llave','papel'], '🗝':['llave','papel'], '🔒':['candado','papel'], '🔐':['candado','papel'], '🔓':['candado','papel'],
  '💡':['bombilla','falta'], '📚':['libro','papel'], '📖':['libro','papel'], '📘':['libro','papel'],
  '🗒':['hoja','papel'], '📝':['hoja','papel'], '📄':['hoja','papel'], '📃':['hoja','papel'], '🧾':['hoja','papel'],
  '✏':['lapiz','papel'], '🖊':['lapiz','papel'], '👁':['ojo','papel'], '👀':['ojo','papel'],
  '📲':['movil','papel'], '📱':['movil','papel'], '🔙':['atras','papel'], '↩':['atras','papel'], '🔄':['otra-vez','papel'], '🔁':['otra-vez','papel'],
  '🎙':['micro','papel'], '🎤':['micro','papel'], '🔔':['campana','papel'], '🔍':['buscar','papel'], '🔎':['buscar','papel'],
  '🔗':['enlace','papel'], '📎':['enlace','papel'], '📌':['chincheta','papel'], '📍':['chincheta','papel'],
  '💰':['dinero','ok'], '💶':['dinero','ok'], '💸':['dinero','ok'], '💳':['dinero','ok'], '🪙':['dinero','ok'],
  '👤':['persona','papel'], '👥':['persona','papel'], '🧑':['persona','papel'], '🙋':['persona','papel'],
  '🏠':['casa','papel'], '🏢':['casa','papel'], '🏪':['casa','papel'], '📁':['carpeta','papel'], '📂':['carpeta','papel'], '🗂':['carpeta','papel'],
  '⬆':['sube','papel'], '🆕':['estrella','lima'],
  '🔴':['','punto-rojo'], '🟠':['','punto-naranja'], '🟡':['','punto-amarillo'], '🟢':['','punto-verde'],
  '🔵':['','punto-azul'], '🟣':['','punto-lila'], '⚪':['','punto-blanco'], '⚫':['','punto-negro'],
  '🟥':['','punto-rojo'], '🟧':['','punto-naranja'], '🟨':['','punto-amarillo'], '🟩':['','punto-verde'], '⬜':['','punto-blanco'], '⬛':['','punto-negro']
};
/* Un emoticón con sus modificadores (el selector U+FE0F, el tono de piel, las uniones ZWJ). */
export const RE_EMOJI = /\p{Extended_Pictographic}[\u{FE0F}\u{1F3FB}-\u{1F3FF}]*(?:‍\p{Extended_Pictographic}[\u{FE0F}\u{1F3FB}-\u{1F3FF}]*)*/gu;
/* El icono de un emoticón (por su primer carácter), o null si no hay uno propio. */
export function iconoDeEmoji(e){ const base = [...String(e || '')][0]; return base && Object.prototype.hasOwnProperty.call(EMOJIS, base) ? EMOJIS[base] : null; }
/* Un texto partido en trozos: texto suelto y emoticones con icono. Los que no tienen icono se quedan en el texto. */
export function partirEmojis(s){
  const out = []; let ultimo = 0, m; s = String(s == null ? '' : s); RE_EMOJI.lastIndex = 0;
  while ((m = RE_EMOJI.exec(s))){
    const ic = iconoDeEmoji(m[0]); if (!ic) continue;
    if (m.index > ultimo) out.push({ texto:s.slice(ultimo, m.index) });
    out.push({ emoji:m[0], icono:ic[0], tono:ic[1] }); ultimo = m.index + m[0].length;
  }
  if (ultimo < s.length) out.push({ texto:s.slice(ultimo) });
  return out;
}

/* ---------- quitar una tarea (Jota, 4-dic: «poder borrar las tareas del tablero con un botón o una
   pulsación larga») ----------
   No se borra nada: se cierra como «no se hace» (not_planned) con una nota de Jota, y «Deshacer» la
   reabre. Lo que no es de Jota no se quita: el foco, los cajones de ideas, el diario del turno de
   noche, la hoja, las tareas internas del panel y lo que Claude está haciendo en ese momento.
   Devuelve el motivo en llano, o null si se puede quitar. */
export const TAREA_NOCHE = 474; /* «Lo que hizo el turno de noche»: la escriben las rutinas */
export function motivoNoQuitar(t, internas){
  if (!t) return 'Esa tarea ya no está abierta en el tablero.';
  if (t.hecha || t.vista) return 'Ya está cerrada.';
  if (t.vuelve) return 'Es un fallo que vuelve: no se quita, se para con una prueba (lo hace la sesión de su producto).';
  if (t.tipo === 'foco') return 'La tarea del foco no se quita: la cierran las sesiones a final de mes.';
  if (t.tipo === 'ideas') return 'El cajón de ideas no se quita: se vacía.';
  if (t.tipo === 'desbloquea') return 'Es la lista de «Lo que más desbloquea»: la pone al día una sesión cada lunes.';
  if (+t.n === TAREA_NOCHE) return 'Es el diario del turno de noche: lo escriben las rutinas.';
  if (+t.n === TAREA_SEO) return 'Ahí llega cada semana el informe de Google.';
  if ((internas || []).indexOf(+t.n) >= 0 || +t.n === TAREA_INFORMES) return 'La usa el panel por dentro.';
  if (String(t.t || '').indexOf(TITULO_HOJA) === 0) return 'La hoja la cambia la sesión de los lunes.';
  if (t.enMarcha) return 'Claude está con ella ahora: espera a que acabe.';
  if (t.conFallo) return 'Es un fallo que ya está publicado: se quita sola cuando el arreglo esté publicado.';
  return null;
}
export function textoQuitar(nota){ nota = String(nota || '').trim(); return 'Quitada: no se hace' + (nota ? ': ' + nota + (/[.!?…]$/.test(nota) ? '' : '.') : '.') + ' La quitó Jota desde el panel.'; }
/* La nota de «Quitar» que dejó el panel (para borrarla al volver a abrirla). */
export function esNotaQuitar(c){ const b = String(c && c.body || ''); return /^Quitada: no se hace/.test(b) && /<!--\s*panel\s*-->\s*$/.test(b); }

/* ---------- los detalles de juego (Jota, 6-dic: «sí, hazlo así») ----------
   Premian avanzar, no hacer mucho: nada de puntos, niveles ni medallas por cantidad. Y nada inventado. */

/* El Momo de una fiesta: el producto con más tareas entre las que se dan (el de MomoIA si no hay ninguno
   de los cuatro, o si empatan dos). prodDe(n) dice el producto de una tarea, o null si no se sabe. */
export const PRODUCTOS_MOMO = ['momocheck', 'momotpv', 'momofactu', 'momodoc'];
export function productoMayor(nums, prodDe){
  const c = {};
  (nums || []).forEach(n => { const p = prodDe(n); if (PRODUCTOS_MOMO.includes(p)) c[p] = (c[p] || 0) + 1; });
  const orden = Object.keys(c).sort((a, b) => c[b] - c[a]);
  if (!orden.length || (orden[1] && c[orden[1]] === c[orden[0]])) return null;
  return orden[0];
}

/* ================= días de trabajo (Jota, 6-dic) =================
   «Solo se trabaja de lunes a viernes. Lo que hago fuera de esos días es porque quiero… Y los festivos nacionales
   también». Y el mismo día: «añade los días de Murcia». Un día de trabajo es de lunes a viernes y no es fiesta en
   toda España ni en la Región de Murcia.
   - Las fiestas salen de la resolución de cada año de la Dirección General de Trabajo en el BOE, de las filas que
     marcan las 19 columnas (17 comunidades, Ceuta y Melilla). Son las mismas que `festivosNacionales` de MomoCheck
     (src/lib/festivos.ts), y se comprobaron contra el XML del BOE el 6-dic.
   - Una fiesta NO se calcula: si el 1-nov o el 6-dic caen en domingo, cada comunidad decide si la pasa al lunes, y
     entonces no es de toda España (2026: ni el 2-nov ni el 7-dic). Un año sin su BOE no tiene fiestas aquí: el panel
     lo dice («no sé los festivos de 2028») y cuenta solo los fines de semana. Nunca se da una fiesta por supuesta.
   - Las de la Región de Murcia (`murcia`) salen de la columna «Región Murcia» de esa misma resolución: las fiestas
     que Murcia pone por su cuenta o elige en lugar de otras (San José, Jueves Santo, el Día de la Región, el lunes
     de la Constitución…). Solo las de la Región, no las de cada municipio. Un año se sabe solo si tiene las dos.
   - El BOE de cada año sale en octubre: se añade aquí a mano, comprobado contra su XML (tarea con fecha en el tablero).
   Las fechas son `Date` locales a las 0:00, como `HOY` del panel. */
export const FESTIVOS = {
  2026: { boe:'BOE-A-2025-21667', dias:{ '01-01':'Año Nuevo', '01-06':'Epifanía del Señor', '04-03':'Viernes Santo',
    '05-01':'Fiesta del Trabajo', '08-15':'Asunción de la Virgen', '10-12':'Fiesta Nacional de España',
    '12-08':'Inmaculada Concepción', '12-25':'Navidad' },
    murcia:{ '03-19':'San José', '04-02':'Jueves Santo', '06-09':'Día de la Región de Murcia',
    '12-07':'Lunes de la Constitución' } },
  2027: { boe:'BOE-A-2026-21254', dias:{ '01-01':'Año Nuevo', '01-06':'Epifanía del Señor', '03-26':'Viernes Santo',
    '05-01':'Fiesta del Trabajo', '10-12':'Fiesta Nacional de España', '11-01':'Todos los Santos',
    '12-06':'Día de la Constitución', '12-08':'Inmaculada Concepción', '12-25':'Navidad' },
    murcia:{ '03-19':'San José', '03-25':'Jueves Santo', '06-09':'Día de la Región de Murcia' } }
};
const dosC = n => (n < 10 ? '0' : '') + n;
const dia0 = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const masDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/* Si se sabe qué fiestas tiene ese año. */
export function festivosSabidos(anio){ return !!(FESTIVOS[anio] && FESTIVOS[anio].murcia); }
/* El nombre de la fiesta de ese día (de toda España o de la Región de Murcia), null si no lo es, o undefined si no se
   sabe (año sin su BOE, o sin las de Murcia). */
export function festivoDe(d){
  const f = FESTIVOS[d.getFullYear()]; if (!f || !f.murcia) return undefined;
  const k = dosC(d.getMonth() + 1) + '-' + dosC(d.getDate());
  return f.dias[k] || f.murcia[k] || null;
}
/* Por qué no se trabaja ese día: { tipo:'finde'|'festivo', nombre } o null si es de trabajo. Un año sin BOE solo
   sabe de fines de semana. */
export function diaLibre(d){
  const s = d.getDay();
  if (s === 0 || s === 6) return { tipo:'finde', nombre:s === 6 ? 'sábado' : 'domingo' };
  const f = festivoDe(d);
  return f ? { tipo:'festivo', nombre:f } : null;
}
export function esLaborable(d){ return !diaLibre(d); }
/* El primer día de trabajo desde ese día (él mismo si lo es). */
export function sigLaborable(d){
  let x = dia0(d);
  for (let i = 0; i < 20 && !esLaborable(x); i++) x = masDias(x, 1);
  return x;
}
/* Cuántos días de trabajo hay de `a` a `b`: los de (a, b] si b va después, en negativo los de (b, a] si va antes.
   De un viernes al lunes siguiente, 1; del lunes al viernes de antes, -1. */
export function laborables(a, b){
  const x = dia0(a), y = dia0(b);
  if (+x === +y) return 0;
  const sg = y > x ? 1 : -1, [ini, fin] = sg > 0 ? [x, y] : [y, x];
  let n = 0;
  for (let d = masDias(ini, 1), i = 0; d <= fin && i < 4000; d = masDias(d, 1), i++) if (esLaborable(d)) n++;
  return sg * n;
}
/* El primer día de trabajo de la semana de ese día (de lunes a domingo): el de la cita de los lunes. Si toda la
   semana es fiesta, su lunes. */
export function primerLaborableSemana(d){
  const l = masDias(dia0(d), -((d.getDay() + 6) % 7));
  for (let i = 0; i < 5; i++){ const x = masDias(l, i); if (esLaborable(x)) return x; }
  return l;
}
/* Cómo se llama el siguiente día de trabajo visto desde `d`: «mañana» o «el lunes». */
const SEM_LARGO = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
export function diaSiguienteTexto(d){
  const x = sigLaborable(masDias(dia0(d), 1));
  return +x === +masDias(dia0(d), 1) ? 'mañana' : 'el ' + SEM_LARGO[x.getDay()];
}
/* Los años entre `desde` y `hasta` (incluidos) de los que no se saben las fiestas. */
export function aniosSinFestivos(desde, hasta){
  const out = []; for (let y = desde; y <= hasta && out.length < 50; y++) if (!festivosSabidos(y)) out.push(y);
  return out;
}

/* ================= Una sola lista de lo que te toca (Jota, 9-dic, #828 D4) =================
   Jota: lo suyo le llegaba por siete sitios (la hoja del lunes, el panel, el resumen del viernes, tareas abiertas
   para que las viera, el chat…). Ahora «Te toca» es LA lista, y se calcula de las etiquetas, no de que una sesión
   se acuerde de escribirlo en otro sitio:
   - «✋ espera tu OK» (sin «✅ publicado»), con su cambio listo en «Por publicar»: dar el OK, en la sesión de su producto;
   - «🗳️ para decidir»: decidir;
   - «espera: jota»: un recado (lo que dice su «👉 Tú»);
   - «espera: cacharro»: algo que necesita un aparato;
   y, fuera de las etiquetas, las propuestas de un informe por contestar y lo que Claude te contestó (lo pone app.js:
   salen de otras lecturas). Así las rutinas no tienen que abrir tareas con «espera: jota» para sus informes.
   Puro: recibe la tarea ya leída (tareaDeIssue con su `resumen`) y no inventa nada. */
export const TIPOS_TOCA = ['decidir', 'ok', 'visita', 'recado', 'aparato', 'informe'];
export const NOMBRE_TOCA = { decidir:'Contestar', ok:'Dar tu OK para publicar', visita:'En la visita a la asesoría', recado:'Recados', aparato:'Con el móvil o un aparato', informe:'Contestar un informe' };
/* «Algún día» (17-dic, revisor R1-H1): lo que lleva más de DIAS_QUIETA días ESPERANDO A JOTA (desde que se le puso
   «espera: jota» o «para decidir», la última vez), plegado al final de «Te toca». Si no se sabe desde cuándo espera
   (aún no se ha leído), no se pliega: mejor de más arriba que escondido. Sin esa fecha en el tablero (una de
   «espera: cacharro», o una etiqueta de hace mucho), cuenta desde que se abrió. Nunca se pliega lo urgente, lo
   publicado con fallo, un fallo que vuelve, lo que se aplica solo ni lo que tiene fecha en menos de una semana.
   `i`: la tarea leída (esperaDesde, decidirDesde, created_at); `fecha`: su fecha efectiva (Date o null). Pura. */
export const DIAS_QUIETA = 30;
export function esperaDesdeDe(i){
  if (!i || (i.esperaDesde === undefined && i.decidirDesde === undefined)) return null;
  const ds = [i.decidirDesde, i.esperaDesde].filter(Boolean).map(Date.parse).filter(x => !isNaN(x));
  const d = ds.length ? Math.max(...ds) : Date.parse(i.created_at);
  return isNaN(d) ? null : d;
}
export function vaAlgunDia(t, i, hoy, fecha){
  if (!t || t.urgencia === 'urgente' || t.conFallo || t.vuelve || t.aplicaSola) return false;
  const h = +hoy;
  if (fecha && Math.round((+fecha - h) / 864e5) <= 7) return false;
  const d = esperaDesdeDe(i);
  return d != null && (h - d) / 864e5 > DIAS_QUIETA;
}
const SIN_LISTA = ['foco', 'ideas', 'desbloquea'];
/* ¿El resumen pide algo a Jota? «👉 Tú: nada…» no pide nada; sin «Tú», tampoco se sabe que pida algo. */
export function pideAlgo(r){ return !!(r && typeof r.tu === 'string' && r.tu.trim() && r.tuTipo !== 'nada'); }
/* `listo`: si tiene un cambio listo en «Por publicar» (17-dic). El OK sale de ahí, no de la etiqueta ✋, que las sesiones
   ponen y quitan a mano: un arreglo listo sin ✋ te toca, y un ✋ con el cambio parado no. */
export function queTeToca(t, listo){
  if (!t || t.hecha || t.cerrada || SIN_LISTA.includes(t.tipo)) return null;
  if (listo === true) return 'ok';
  if (t.decidir) return 'decidir';
  if (t.espera === 'jota') return 'recado';
  if (t.espera === 'cacharro') return 'aparato';
  return null;
}
/* Lo que va arriba de cada tarea, esté donde esté (Jota, 9-dic: «cuando entro, lo mismo una no tiene resumen; otra me
   dice que conteste y no hay preguntas, eso no puede ser»). Tres casos, y nada adivinado:
   - `tuyo`: te toca, y `texto` es lo que dice su «Tú» (de una sesión, tal cual).
   - `otro`: no te toca nada; `motivo` es 'contestada', 'ok-no-listo', 'espera' (con `quien`) o 'nadie'.
   - `mal`: no se explica bien (`texto`, en llano). Lo arregla una sesión; a Jota no le cuenta como suya.
   Si trae preguntas marcadas o ficha: `t.conPreguntas` (de su texto, al leerla; lo mismo en la lista, la ficha y el
   vigía, revisor 9-dic) o `cuerpo.pregunta`. Sin saberlo (undefined), no se mira. `ya`: { contestada, lunes },
   lo que el panel sabe de los comentarios: ya contestaste o la apartaste para el lunes. Que una sesión esté con ella
   («🚀 en marcha») no la quita de lo tuyo (17-dic): la lista, la barra y la campana dicen lo mismo. */
export function estadoTuyo(t, cuerpo, ya, listo){
  if (!t || t.hecha || t.cerrada || SIN_LISTA.includes(t.tipo)) return null;
  const r = t.resumen, k = queTeToca(t, listo), tu = pideAlgo(r) ? String(r.tu).trim() : null, y = ya || {};
  const e = t.etiquetas || [], pideOk = e.includes(ETQ.esperaOk) && !e.includes(ETQ.publicado);
  const preg = cuerpo && typeof cuerpo.pregunta === 'boolean' ? cuerpo.pregunta : t.conPreguntas;
  if (r === undefined) return null; /* no se ha leído su texto: no se dice nada */
  if (k && y.contestada) return { estado:'otro', motivo:'contestada' };
  if (k === 'ok') return { estado:'tuyo', texto:tu || 'dar el OK para publicar, en la sesión de su producto.' };
  if (k){
    if (!tu) return { estado:'mal', texto:r ? 'Dice que te toca, pero no dice qué tienes que hacer.' : 'Dice que te toca, pero no tiene resumen: no dice qué tienes que hacer.' };
    if (preg === false && (k === 'decidir' || r.tuTipo === 'decidir')) return { estado:'mal', texto:'Te pide que contestes, pero no trae las preguntas.' };
    return { estado:'tuyo', texto:tu };
  }
  /* Pide tu OK, pero su cambio no está listo (o no se sabe): aún no te toca. */
  if (pideOk) return { estado:'otro', motivo:'ok-no-listo' };
  if (tu) return { estado:'mal', texto:'Su resumen te pide algo, pero sus etiquetas dicen que no te toca.' };
  if (t.hazla) return { estado:'otro', motivo:'pedida' };
  if (t.espera && t.espera !== 'jota') return { estado:'otro', motivo:'espera', quien:t.espera };
  if (!r) return { estado:'mal', texto:'No tiene resumen: no se sabe qué pasa con ella.' };
  return { estado:'otro', motivo:'nadie' };
}
/* El grupo de «Te toca» de cada cosa. Lo que se hace en la visita a la asesoría va junto, para llevárselo en una
   lista (Jota, 9-dic): sale de lo que dice su «Tú», no se adivina de otra cosa. */
export function grupoToca(tipo, tu){
  if ((tipo === 'decidir' || tipo === 'recado') && /(?:^|[^\p{L}])(?:en|de)\s+(?:la|las|tu|tus|una)\s+(?:pr[oó]xima\s+)?visitas?(?![\p{L}])/iu.test(String(tu || ''))) return 'visita';
  return tipo;
}
/* Ordena lo de la lista: por tipo (en el orden de TIPOS_TOCA) y, dentro, lo que lleva fecha antes (la más cercana
   primero) y luego por número. `fecha` es un Date o null; lo que no tiene, al final de su tipo. */
/* Lo que falta saber para dar la lista por completa (revisor, 9-dic). Por el camino lento se sabe qué decisiones
   contestaste (decSabido), pero no qué recados (ultSabido): si hay recados en la lista, no está completa. Un aparato
   («espera: cacharro») no se contesta, así que no cuenta. */
export function faltaLoContestado(decSabido, ultSabido, tipos){
  if (!decSabido) return 'cuáles de tus decisiones y recados ya contestaste';
  if (!ultSabido && (tipos || []).some(k => k === 'recado')) return 'cuáles de tus recados ya contestaste';
  return null;
}
export function ordenarToca(l){
  const pos = x => { const k = TIPOS_TOCA.indexOf(x.grupo || x.tipo); return k < 0 ? TIPOS_TOCA.length : k; };
  const ord = x => typeof x.orden === 'number' ? x.orden : Infinity, dif = (x, y) => x === y ? 0 : x - y; /* Infinity - Infinity no es 0 */
  return l.slice().sort((a, b) => pos(a) - pos(b) || dif(ord(a), ord(b)) || dif(a.fecha ? +a.fecha : Infinity, b.fecha ? +b.fecha : Infinity) || (a.n || 0) - (b.n || 0));
}
/* Lo que no cuadra entre las etiquetas y el resumen (para las sesiones, no para Jota): si no cuadra, la lista se
   equivoca. Devuelve las razones, en llano y sin emoticones. Solo mira tareas de verdad (no el foco ni los cajones). */
export function noCuadra(t){
  if (!t || t.hecha || t.cerrada || SIN_LISTA.includes(t.tipo)) return [];
  const r = t.resumen, e = t.etiquetas || [], l = [];
  const ok = e.includes(ETQ.esperaOk) && !e.includes(ETQ.publicado);
  if (t.espera === 'jota' && !t.decidir && !pideAlgo(r)) l.push('Lleva «espera: jota» pero no dice qué tiene que hacer Jota: ni ficha para decidir ni «Tú» con un recado.');
  if (t.espera === 'jota' && r && r.tuTipo === 'nada') l.push('Lleva «espera: jota» y su resumen dice «Tú: nada».');
  if (t.espera !== 'jota' && t.espera !== 'cacharro' && !t.decidir && !ok && pideAlgo(r)) l.push('Su resumen le pide algo a Jota («Tú: …») pero no lleva «espera: jota», así que no sale en su lista.');
  return l;
}

/* ---------- las preguntas de una tarea, una a una (#835, 9-dic) ----------
   Jota: en las tareas con varias cosas que decidir o contestar «no queda claro dónde están las preguntas».
   Las sesiones marcan cada una (/decidir §3 bis del centro):
     <!-- pregunta 1 A-B -->
     ### ¿Qué precio ponemos al plan básico?
     Lo que hace falta saber, en dos o tres líneas.
     - **A · 30 € al mes.** Lo que pasa.
     - **B · 40 € al mes.** Lo que pasa.
     **Recomiendo A**, porque…
     <!-- /pregunta -->
   **La marca dice cómo se contesta**: con qué letras («A-B», «A-C»…) o «escribir». El panel no lo deduce de lo que
   encuentra (R7-H1, R8-H2): si lee otras letras que las que dice la marca, es un error. Van seguidas desde 1, como
   mucho 12, y una marca que no se lee tampoco se salta (R8-H1). El panel solo lee: una pregunta mal escrita es un
   error que se dice, nunca una pregunta adivinada. */
export const MAX_PREGUNTAS = 12;
const RE_PREGUNTA = /<!--\s*pregunta\s+(\d{1,2})\b([^>]*?)-->([\s\S]*?)<!--\s*\/\s*pregunta\s*-->/dgi;
const RE_OPCION = /^\s*[-*+]\s+\*\*\s*(?:Opci[oó]n\s+)?([A-H])\s*[·.:)\-–—]\s*((?:[^*\n]|\*(?!\*))*?)\s*\*\*\s*(.*)$/;
/* La letra, en mayúscula: «Recomiendo a Molina» no es la A (revisor, 9-dic, el mismo fallo que en `recomiendaFicha`). */
const RE_RECOMIENDO = /\*\*\s*[Rr]ecomiendo\s+(?:[Ll]a\s+)?([A-H])(?![\p{L}\p{N}])/u;
/* Una huella corta de la pregunta (su título y sus opciones): si una sesión la reescribe, lo contestado
   antes ya no cuenta para la nueva. */
export function huellaPregunta(titulo, opciones){
  const s = String(titulo || '').trim().toLowerCase() + '|' + (opciones || []).map(o => o.letra + ':' + String(o.nombre || '').trim().toLowerCase()).join('|');
  let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
/* Las opciones mal escritas (#835). Siete vueltas el 9-dic (R1-H3 … R7-H1) mostraron que adivinar es la raíz: ninguna
   regla separa «- D. Antonio lo pidió» de «- D. Otra opción», ni ve todas las formas de escribir una opción. Así que:
   - **Para escribir lo dice la marca** (`<!-- pregunta 2 escribir -->`): el panel nunca lo deduce de que no haya
     opciones. Sin «escribir» y sin opciones buenas, es un error. Con «escribir», sus líneas son texto, digan lo que
     digan, y una opción buena es un error.
   - **Con letras**, las buenas van A, B, C… seguidas, y cualquier otra línea que traiga una letra **posterior a la
     última** con forma de opción (al empezar la línea, empiece como empiece, o en negrita en cualquier sitio) se da
     por una opción mal escrita, y se dice cuál. Solo es texto una letra sin negrita pegada a un guion y a otra letra o
     cifra («- E-mail», «- A-1»), salvo que las buenas usen ese guion pegado («A-Sí»).
   Ante la duda se AVISA: la tarea sigue en «te toca» (contestada), el mazo no pone letras y el motivo dice la línea. */
const RE_OPCION_SUELTA = /^\s*(?:>\s*)*(?:[-*+•|]\s*|\d{1,2}[.)]\s+)?(?:\[[ xX]\]\s+)?(?:#{1,6}\s+)?(\*\*|__)?\s*\(?\s*(?:Opci[oó]n\s+)?([A-Ha-h])\s*(\*\*|__)?\s*([·.:)|–—]|-)/;
const RE_LETRA_NEGRITA = /(?:\*\*|__)\s*\(?\s*(?:Opci[oó]n\s+)?([A-H])\s*(?:\*\*|__)?\s*[·.:)\-–—]/g;
/* Las letras con forma de opción de una línea que no es una opción buena. */
function letrasSueltas(l, guion){
  const r = [], s = l.match(RE_OPCION_SUELTA);
  if (s){
    const pegado = s[4] === '-' && /[A-Ha-h]$/.test(s[0].slice(0, -1).replace(/(?:\*\*|__)$/, '')) && !/\s-$/.test(s[0]) && /^[A-Za-z0-9ÁÉÍÓÚÑáéíóúñ]/.test(l.slice(s.index + s[0].length));
    if (!pegado || s[1] || s[3] || guion) r.push(s[2].toUpperCase());
  }
  for (const m of l.matchAll(RE_LETRA_NEGRITA)) r.push(m[1]);
  return r;
}
export function leerPreguntas(body){
  const b = sinCercados(String(body == null ? '' : body).replace(/\r\n?/g, '\n'));
  /* Las marcas de ejemplo entre `comillas` no cuentan (revisor): se buscan con ese código en blanco, del mismo largo,
     y el texto se toma del de verdad. */
  const bBusca = b.replace(/`[^`\n]*`/g, x => ' '.repeat(x.length));
  const ms = [...bBusca.matchAll(RE_PREGUNTA)].map(m => { const r = [m[0], m[1], b.slice(m.indices[3][0], m.indices[3][1]), m[2].trim()]; r.index = m.index; return r; });
  if (!ms.length) return /<!--\s*\/?\s*pregunta\b/i.test(bBusca) ? { ok:false, motivo:'hay una pregunta que no se cierra' } : null;
  /* Cada apertura y cada cierre, escritos como sea, tienen que ser de una pregunta leída: si no, una con la marca mal
     escrita se saltaría sin decirlo, y contestar las demás la sacaría de «te toca» (R8-H1). */
  const aperturas = (bBusca.match(/<!--\s*pregunta\b/gi) || []).length, cierres = (bBusca.match(/<!--\s*\/\s*pregunta\b/gi) || []).length;
  if (aperturas !== ms.length || cierres !== ms.length) return { ok:false, motivo:'hay una marca de pregunta que no sé leer, o una pregunta sin cerrar' };
  if (ms.length > MAX_PREGUNTAS) return { ok:false, motivo:'trae ' + ms.length + ' preguntas y el panel lee ' + MAX_PREGUNTAS + ' como mucho' };
  const lista = [];
  for (let i = 0; i < ms.length; i++){
    const k = i + 1, mal = m => ({ ok:false, motivo:'la pregunta ' + k + ' ' + m });
    if (+ms[i][1] !== k) return mal('tendría que llevar el número ' + k + ' (van seguidas desde 1)');
    if (/<!--\s*pregunta\b/i.test(ms[i][2].replace(/`[^`\n]*`/g, ''))) return mal('no está cerrada antes de la siguiente');
    const lineas = ms[i][2].split('\n');
    let j = 0; while (j < lineas.length && !lineas[j].trim()) j++;
    const titulo = (lineas[j] || '').replace(/^\s*#{1,6}\s*/, '').replace(/^\s*(?:\*\*|__)(.*)(?:\*\*|__)\s*$/, '$1').replace(/^\s*\d{1,2}\s*[·.:)\-–—]\s*/, '').trim();
    if (!titulo || titulo.length > 200) return mal('no tiene título en su primera línea (o pasa de 200 letras)');
    const clase = ms[i][3], escribir = /^escribir$/i.test(clase), rango = clase.match(/^A\s*[-–—]\s*([B-H])$/i);
    if (!escribir && !rango) return mal(clase ? 'tiene una marca que no entiendo («' + clase.replace(/[<>]/g, '').slice(0, 30) + '»): va «A-C» o «escribir»' : 'no dice en su marca si se contesta con letras («A-C») o escribiendo («escribir»)');
    const hasta = rango ? rango[1].toUpperCase() : null, esperadas = hasta ? 'ABCDEFGH'.slice(0, 'ABCDEFGH'.indexOf(hasta) + 1).split('') : [];
    const opciones = [], contexto = [], otras = []; let recomienda = null, guion = false;
    lineas.slice(j + 1).forEach(l => {
      const o = l.match(RE_OPCION);
      if (o) { if (/^\s*[-*+]\s+(?:\*\*|__)\s*(?:Opci[oó]n\s+)?[A-H]\s*-[^\s]/.test(l)) guion = true; opciones.push({ letra:o[1].toUpperCase(), nombre:o[2].replace(/[.:]\s*$/, '').trim(), texto:o[3].trim() }); return; }
      otras.push(l);
      const r = l.match(RE_RECOMIENDO); if (r && !recomienda) recomienda = r[1].toUpperCase();
      contexto.push(l);
    });
    if (escribir){
      if (opciones.length) return mal('dice que es para escribir, pero trae opciones con letra');
    } else {
      /* Una red más, por si la marca se quedó corta: otra letra posterior con forma de opción también avisa. */
      const suelta = otras.find(l => letrasSueltas(l, guion).some(x => x > hasta));
      if (suelta) return mal('tiene una línea que parece una opción mal escrita: «' + (suelta.trim().length > 80 ? suelta.trim().slice(0, 79) + '…' : suelta.trim()) + '»');
      const leidas = opciones.map(o => o.letra).join(', ');
      if (leidas !== esperadas.join(', ')) return mal('dice en su marca que tiene las opciones A-' + hasta + ' y leo ' + (leidas ? 'solo bien escritas ' + leidas : 'ninguna bien escrita'));
      for (const o of opciones) if (!o.nombre) return mal('tiene la opción ' + o.letra + ' sin nombre');
    }
    if (recomienda && !opciones.some(o => o.letra === recomienda)) recomienda = null;
    lista.push({ n:k, titulo, contexto:contexto.join('\n').trim(), opciones, recomienda, h:huellaPregunta(titulo, opciones) });
  }
  return { ok:true, lista };
}
/* La respuesta de Jota a una pregunta: un comentario suyo (del panel o de su cuenta, sin <!-- claude --> ni
   <!-- codex -->) con <!-- respuesta-pregunta: 2=B h=… faltan=1,3 -->. «faltan» dice qué preguntas quedaban
   sin contestar al escribirla: con alguna, la tarea sigue en «te toca» (contestada). */
const RE_RESP_PREG = /<!--\s*respuesta-pregunta:\s*(\d{1,2})=([A-H]|nolose|texto)\s+h=([a-z0-9]{1,10})\s+faltan=([\d,]*)\s*-->/;
export function marcaRespuestaPregunta(k, valor, h, faltan){ return '<!-- respuesta-pregunta: ' + k + '=' + valor + ' h=' + h + ' faltan=' + (faltan || []).join(',') + ' -->'; }
export function leerRespuestaPregunta(body){
  const m = sinCodigo(body).match(RE_RESP_PREG); if (!m) return null;
  return { n:+m[1], valor:m[2], h:m[3], faltan:m[4] ? m[4].split(',').filter(Boolean).map(Number) : [] };
}
/* Lo que pone el panel a cualquier otro comentario de Jota en una tarea con preguntas (#835, R1-H1): cuáles
   quedaban sin contestar al escribirlo, leído fresco. */
const RE_ESTADO_PREG = /<!--\s*preguntas:\s*faltan=([\d,]*)\s*-->/;
export function marcaEstadoPreguntas(faltan){ return '<!-- preguntas: faltan=' + (faltan || []).join(',') + ' -->'; }
/* Las que faltaban según el comentario (su respuesta o su marca de estado); null si no lo dice. */
export function faltanDe(body){
  const r = leerRespuestaPregunta(body); if (r) return r.faltan;
  const m = sinCodigo(String(body || '')).match(RE_ESTADO_PREG);
  return m ? (m[1] ? m[1].split(',').filter(Boolean).map(Number) : []) : null;
}
/* Las que faltan, con la tarea y sus comentarios recién leídos, sin contar «sin» (la que se está contestando). */
export function preguntasQueFaltan(lista, comentarios, sin){
  const r = respuestasPreguntas(comentarios, lista);
  return (lista || []).filter(p => p.n !== sin && !r.has(p.n)).map(p => p.n);
}
export function respuestasPreguntas(comentarios, lista){
  const out = new Map(), porN = new Map((lista || []).map(p => [p.n, p]));
  (comentarios || []).slice().sort((a, b) => Date.parse(a.created_at || a.createdAt) - Date.parse(b.created_at || b.createdAt)).forEach(c => {
    const o = origen(c); if (o !== 'panel' && o !== 'persona') return;
    const autor = c.user ? c.user.login : c.author ? c.author.login : null;
    if (autor && autor !== JOTA) return;
    const r = leerRespuestaPregunta(c.body), p = r && porN.get(r.n);
    if (!p || p.h !== r.h) return;
    if (r.valor !== 'texto' && r.valor !== 'nolose' && !p.opciones.some(x => x.letra === r.valor)) return;
    out.set(r.n, { valor:r.valor, cuando:c.created_at || c.createdAt || null, id:c.id || null, texto:textoRespuestaPregunta(c.body) });
  });
  return out;
}
/* Lo que Jota escribió, sin el encabezado que pone el panel ni las marcas. */
function textoRespuestaPregunta(body){
  return String(body || '').replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*\*\*Pregunta \d{1,2}[^\n]*\n/, '').replace(/^\s*Contesto:\s*/, '').trim();
}
/* El texto del comentario que publica el panel: se lee bien en GitHub y en el correo. */
/* Quita «<!--» y «-->» hasta que no quede ninguno: de una pasada, «<<!--!--» vuelve a formar uno (revisor). */
export function sinMarcasHTML(s){ let a = String(s == null ? '' : s), b; do { b = a; a = a.replace(/<!--|-->/g, ''); } while (a !== b); return a; }
export function textoRespuestaComentario(p, total, valor, extra, faltan){
  const op = p.opciones.find(o => o.letra === valor);
  const dice = valor === 'nolose' ? '**No lo sé.**' : op ? '**' + op.letra + ' · ' + op.nombre + '.**' : '';
  const libre = sinMarcasHTML(extra).trim();
  return '**Pregunta ' + p.n + ' de ' + total + ' · ' + sinMarcasHTML(p.titulo) + '**\nContesto: ' + [dice, libre].filter(Boolean).join(' ') + '\n' + marcaRespuestaPregunta(p.n, valor, p.h, faltan);
}

/* ---------- los comentarios, en una línea (#835) ----------
   Cada comentario sale plegado con su primera frase, tal cual la escribió quien lo escribió (las sesiones la
   escriben en llano: cierre-comun.md §D). El panel no resume nada. Sin texto (solo marcas para las máquinas),
   null: no sale en la lista. */
export function primeraFrase(body){
  const crudo = String(body || '').replace(/\r\n?/g, '\n').replace(/<!--[\s\S]*?-->/g, '');
  let s = sinCercados(crudo), a;
  /* Los <details> de dentro afuera: uno dentro de otro no deja «</details>» suelto (revisor). */
  do { a = s; s = s.replace(/<details(?:(?!<details)[\s\S])*?<\/details>/gi, ' '); } while (s !== a);
  const linea = s.split('\n').map(l => l.replace(/^\s*(?:#{1,6}\s+|>\s*|[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+)*/, '').trim()).find(l => l && !/^(?:-{3,}|\*{3,}|_{3,}|\|[-:| ]+\|?)$/.test(l));
  if (!linea){
    /* Todo plegado o todo código (R1-H4): sale igual, con lo que puso quien lo escribió (el título del plegado) o
       diciendo qué es. Nunca se esconde un comentario con texto. */
    const sm = crudo.match(/<summary>([\s\S]*?)<\/summary>/i);
    if (sm && sm[1].replace(/<[^>]*>/g, '').trim()) return sm[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 220);
    if (/<details/i.test(crudo) && crudo.replace(/<[^>]*>/g, '').trim()) return '(Trae el texto plegado: ábrelo para leerlo.)';
    if (/^\s*(```|~~~)/m.test(crudo)) return '(Solo trae un bloque de código: ábrelo para verlo.)';
    return null;
  }
  /* El primer punto que acaba frase, sin contar el de «Sr.», «Dr.», «p. ej.» y los demás (revisor). */
  const RE_FIN = /[.!?…](?=\s|$)/g; let m, corte = -1;
  while ((m = RE_FIN.exec(linea))){
    const antes = linea.slice(0, m.index).split(/\s+/).pop().toLowerCase();
    if (m[0] === '.' && /^(?:sr|sra|srta|dr|dra|d|dña|etc|p|ej|pág|núm|nº|art|aprox|tel|av|avda|c)$/.test(antes)) continue;
    corte = m.index + 1; break;
  }
  let f = (corte > 0 ? linea.slice(0, corte) : linea).trim();
  /* Una negrita abierta y no cerrada en la frase cortada se cierra, para que no se vea «**». */
  if (((f.match(/\*\*/g) || []).length) % 2) f += '**';
  return f.length > 220 ? f.slice(0, 218).trimEnd() + '…' : f;
}
/* ¿Trae la tarea algo que contestar (preguntas marcadas o ficha)? undefined si no se tiene su texto. */
export function conPreguntas(body){ return typeof body === 'string' ? !!(leerPreguntas(body) || fichaDe(body)) : undefined; }

/* ---------- lo que más desbloquea, dentro de cada producto (Jota, 9-dic, #851) ----------
   «Mejor que en cada producto me ponga cuáles son las que más desbloquean y más urgentes, ordenadas.»
   Solo cuenta lo que una tarea DICE en su texto o título, con una de estas formas (nada adivinado):
   - A desbloquea B: A dice «desbloquea (a) #B»;
   - B espera a A: B dice «espera a #A», «depende de #A», «bloqueada por #A», «necesita #A» o «después de #A».
   - una cita suelta no cuenta (ver `desbloqueos`).
   Fuera de bloques de código y de lo invisible. */
const RE_REF_DESB = /desbloquea(?:\s+a)?\s+((?:#\d+(?:\s*(?:,|y|e)\s*)?)+)/giu;
const RE_PASA_A = /pasa\s+a\s+((?:#\d+(?:\s*(?:,|y|e)\s*)?)+)/giu;
const RE_REF_ESPERA = /(?:espera\s+a|depende\s+de|bloquead[ao]s?\s+por|necesita|despu[eé]s\s+de)\s+(?:la\s+)?((?:#\d+(?:\s*(?:,|y|e)\s*)?)+)/giu;
export function refsDesbloqueo(texto){
  let s = String(texto || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, ' ');
  s = s.replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, ' ').replace(/`[^`\n]*`/g, ' ');
  /* Lo que no es una tarea de este tablero, fuera antes de nada (revisor, 9-dic, medido con las abiertas):
     otro repo («momoia-share/momotpv#85»), un PR, una auditoría, un hallazgo o una idea con número, el origen
     («sale de… #n», «de #n»: es de dónde viene, no a qué espera), y lo negado («no desbloquea #5»). */
  s = s.replace(/[\w.-]+\/[\w.-]+#\d+/g, ' ')
    .replace(/(?:\bPR|\bpull|auditor[ií]a|hallazgo|idea(?:\s+[A-Z]?\d+)?|sale\s+de(?:\s+la)?|(?<!(?:despu[eé]s|depende)\s)\bde)\s+(?:de\s+|n[ºo°.]\s*)?#\d+/giu, ' ')
    .replace(/(?:\bno|\bya\s+no|\bni)\s+(?:desbloquea|espera\s+a|depende\s+de|necesita)(?:\s+a)?\s+(?:#\d+(?:\s*(?:,|y|e)\s*)?)+/giu, ' ');
  const nums = g => (g.match(/(?<![\w&])#(\d+)\b/g) || []).map(x => +x.slice(1));
  const desbloquea = new Set(), espera = new Set();
  for (const m of s.matchAll(RE_REF_DESB)) nums(m[1]).forEach(n => desbloquea.add(n));
  for (const m of s.matchAll(RE_REF_ESPERA)) nums(m[1]).forEach(n => espera.add(n));
  const pasa = new Set(); for (const m of s.matchAll(RE_PASA_A)) nums(m[1]).forEach(n => pasa.add(n));
  const cita = new Set(nums(s).filter(n => !desbloquea.has(n) && !espera.has(n) && !pasa.has(n)));
  const ord = x => [...x].sort((a, b) => a - b);
  return { desbloquea:ord(desbloquea), espera:ord(espera), cita:ord(cita) };
}
/* Para cada tarea abierta, qué otras abiertas desbloquea (de las dos direcciones). `tareas`: [{ n, refs }]. Una
   tarea sin `refs` (no se ha leído su texto) no aporta, y se sabe: `sinLeer` las cuenta. */
export function desbloqueos(tareas){
  const abiertas = new Set((tareas || []).map(t => t.n)), d = new Map();
  let sinLeer = 0;
  const pon = (a, b) => { if (a === b || !abiertas.has(a) || !abiertas.has(b)) return; if (!d.has(a)) d.set(a, new Set()); d.get(a).add(b); };
  for (const t of tareas || []){
    if (!t.refs){ sinLeer++; continue; }
    t.refs.desbloquea.forEach(b => pon(t.n, b));
    t.refs.espera.forEach(a => pon(a, t.n));
  }
  /* Las citas sueltas («#n» en el texto) NO cuentan (revisor, 9-dic, dos pasadas medidas con las 292 abiertas): «de la
     #8» era la auditoría 8, «run #229» un despliegue, «sale de #565» un origen… Cada filtro dejaba pasar otra forma
     (🔁). La raíz: una cita no dice quién espera a quién. Solo vale lo escrito con intención; el centro pide a las
     sesiones que lo escriban así (tablero #852). `t.refs.cita` se guarda para medir, no para ordenar. */
  const out = new Map(); for (const [k, v] of d) out.set(k, [...v].sort((a, b) => a - b));
  return { mapa:out, sinLeer };
}
const RANGO_URG = { urgente:0, pronto:1, 'algun-dia':3 };
/* El orden de un producto: primero lo que más desbloquea, luego la urgencia (🔴, 🟠, sin poner, 🟡), luego el número. */
export function ordenDesbloqueo(tareas, mapa, prisa){
  /* Lo que va tarde o vence ya cuenta como «pronto» aunque no lo lleve (revisor, 9-dic: si no, se hundía). */
  const k = t => (mapa.get(t.n) || []).length, u = t => Math.min(t.urgencia in RANGO_URG ? RANGO_URG[t.urgencia] : 2, prisa && prisa(t) ? 1 : 9);
  return (tareas || []).slice().sort((a, b) => k(b) - k(a) || u(a) - u(b) || a.n - b.n);
}
/* De quién depende, en llano, y para qué filtros vale. Sale de las etiquetas, nada más. */
/* `ya`: lo que el panel sabe de los comentarios, igual que para «Te toca» (`contestada`, `claude`, `mal`), para que la
   fila no diga «De: Tú» de algo que ya contestaste o que no se explica (revisor, 9-dic). */
export function dependeDe(t, nombres, ya){
  const e = t.etiquetas || [], f = [], y = ya || {};
  if (t.urgencia === 'urgente') f.push('urg');
  let quien;
  if (e.includes(ETQ.esperaOk) && !e.includes(ETQ.publicado)){ quien = 'Espera tu OK'; f.push('ok'); }
  else if (y.contestada) quien = 'Ya contestaste: espera a Claude';
  else if (t.enMarcha || y.claude || t.sinTi){ quien = 'Claude'; f.push('claude'); }
  else if (y.mal) quien = 'Sin dueño claro (no dice qué te toca)';
  else if (t.decidir){ quien = 'Tú'; f.push('decidir', 'tuya'); }
  else if (t.espera === 'jota'){ quien = 'Tú'; f.push('tuya'); }
  else if (t.espera === 'cacharro'){ quien = 'Tú, con un aparato'; f.push('tuya'); } /* como «Te toca» (revisor, 9-dic) */
  else if (t.espera){ quien = (nombres && nombres[t.espera]) || t.espera; f.push('otros'); }
  else quien = 'Sin dueño claro';
  return { quien, filtros:f };
}

/* ================= la portada de un informe (10-dic, #856) =================
   Contrato: `claude-global/rutinas/INFORMES.md` §4 del centro. Un bloque <!-- portada {JSON} --> al final
   del cuerpo: rutina, frase (≤160) y hasta 3 hallazgos (n, titulo ≤80, detalle ≤160, y como mucho una
   acción: tarea o propuesta). null si no hay; { ok:false, motivo } si está roto: el panel enseña el
   informe como antes, sin inventar nada. */
const RE_PORTADA = /<!--\s*portada\s*(\{[\s\S]*?\})\s*-->/g;
export function leerPortada(body){
  const b = sinCodigo(body), bl = [...b.matchAll(RE_PORTADA)];
  if (!bl.length) return /<!--\s*portada\b/.test(b) ? { ok:false, motivo:'la portada no está cerrada o no es un objeto' } : null;
  if (bl.length > 1) return { ok:false, motivo:'hay ' + bl.length + ' portadas y solo puede haber una' };
  /* Con acentos graves dentro, sinCodigo la habría cambiado: se dice rota, nunca una frase distinta (revisor). */
  if ((String(body).match(/<!--\s*portada[\s\S]*?-->/) || [''])[0].indexOf('`') >= 0) return { ok:false, motivo:'la portada lleva acentos graves y no puede llevarlos' };
  let j; try { j = JSON.parse(bl[0][1]); } catch (_) { return { ok:false, motivo:'la portada no es JSON válido' }; }
  if (!j || typeof j !== 'object' || Array.isArray(j)) return { ok:false, motivo:'la portada no es un objeto' };
  const txt = (v, max) => typeof v === 'string' && v.trim() && v.trim().length <= max ? v.trim().replace(/\s+/g, ' ') : null;
  const rutina = txt(j.rutina, 60); if (!rutina) return { ok:false, motivo:'la portada no dice de qué rutina es' };
  const frase = txt(j.frase, 160); if (!frase) return { ok:false, motivo:'la portada no tiene frase (o pasa de 160 letras)' };
  const hs = j.hallazgos == null ? [] : j.hallazgos;
  if (!Array.isArray(hs)) return { ok:false, motivo:'los hallazgos no son una lista' };
  if (hs.length > 3) return { ok:false, motivo:'trae ' + hs.length + ' hallazgos y son 3 como mucho' };
  const hallazgos = [];
  for (let i = 0; i < hs.length; i++){
    const h = hs[i], k = i + 1, mal = m => ({ ok:false, motivo:'el hallazgo ' + k + ' ' + m });
    if (!h || typeof h !== 'object' || Array.isArray(h)) return mal('no tiene forma de hallazgo');
    if (h.n !== k) return mal('tendría que llevar «n»: ' + k);
    const titulo = txt(h.titulo, 80); if (!titulo) return mal('no tiene título (o pasa de 80 letras)');
    const detalle = h.detalle == null || h.detalle === '' ? null : txt(h.detalle, 160);
    if (h.detalle != null && h.detalle !== '' && !detalle) return mal('tiene un detalle de más de 160 letras');
    const ok = v => v == null || (Number.isInteger(v) && v > 0);
    if (!ok(h.tarea) || !ok(h.propuesta)) return mal('tiene una tarea o una propuesta que no es un número');
    if (h.tarea != null && h.propuesta != null) return mal('tiene tarea y propuesta, y solo puede una');
    hallazgos.push({ n:k, titulo, detalle, tarea:h.tarea == null ? null : h.tarea, propuesta:h.propuesta == null ? null : h.propuesta });
  }
  return { ok:true, rutina, frase, hallazgos };
}
/* El texto sin formato, para recortarlo sin dejar asteriscos sueltos («La semana en una frase:**», #856). */
export const sinFormato = s => String(s || '').replace(/\*\*|__|\*|`/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();
