/* Hablar con el tablero (la API de GitHub), con la llave de Jota.
   - La llave solo sale de este aparato hacia api.github.com (la regla `connect-src` de index.html
     no deja hablar con nadie más).
   - Una lista que no se pudo traer entera es un error, nunca una lista a medias (regla 3: como
     `scripts/gh-paginas.sh` del centro). */
import { REPO, DUENO, NOMBRE_REPO, TAREA_APARATOS, TAREA_VISTOS, TAREA_SESIONES, TAREA_SALUD, TAREA_INFORMES, etiquetasApunte, etiquetasAgente, etiquetasPropuesta, consultaSemanas, consultaPedidos, consultaHojas, ETQ, publicadasDesde } from './modelo.js';

const API = 'https://api.github.com';

export class ErrorTablero extends Error {
  constructor(tipo, mensaje, estado){ super(mensaje); this.tipo = tipo; this.estado = estado; }
}

/* Solo llaves «de grano fino» (github_pat_…): las clásicas (ghp_…) abren todos los repos. */
export function llaveValida(llave){ return /^github_pat_[A-Za-z0-9_]{40,}$/.test(String(llave || '').trim()); }

export function crearTablero(llave){
  llave = String(llave || '').trim();

  async function pedir(ruta, o){
    o = o || {};
    let r;
    try {
      r = await fetch(API + ruta, {
        method:o.method || 'GET',
        cache:'no-store',
        referrerPolicy:'no-referrer',
        headers:Object.assign({
          'Accept':'application/vnd.github+json',
          'Authorization':'Bearer ' + llave,
          'X-GitHub-Api-Version':'2022-11-28'
        }, o.body ? { 'Content-Type':'application/json' } : {}),
        body:o.body ? JSON.stringify(o.body) : undefined,
        /* Una conexión colgada no deja esperando para siempre: a los 30 s es «sin conexión». */
        signal:typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined
      });
    } catch (_) {
      throw new ErrorTablero('red', 'No hay conexión con el tablero.');
    }
    if (r.status === 204) return null;
    let datos = null;
    try { datos = await r.json(); } catch (_) {}
    if (r.ok) return datos;
    const msg = (datos && datos.message) || '';
    if (r.status === 401) throw new ErrorTablero('llave', 'La llave no vale: o ha caducado o se borró en GitHub.', 401);
    if ((r.status === 403 || r.status === 429) && (r.headers.get('x-ratelimit-remaining') === '0' || /rate limit/i.test(msg)))
      throw new ErrorTablero('limite', 'GitHub pide esperar un rato: se han hecho demasiadas consultas en una hora.', r.status);
    if (r.status === 403) throw new ErrorTablero('permiso', 'La llave no deja hacer esto. Tiene que poder leer y escribir las tareas del tablero.', 403);
    if (r.status === 404) throw o.de404 ? new ErrorTablero('permiso', 'La llave no ve el tablero. Al crearla hay que elegir el repositorio «momoia-tablero».', 404)
      : new ErrorTablero('no-existe', 'Eso ya no está en el tablero (quizá se borró).', 404);
    if (r.status === 422) throw new ErrorTablero('datos', 'GitHub no aceptó el cambio (' + msg + ').', 422);
    throw new ErrorTablero('otro', 'El tablero respondió con un error (' + r.status + ').', r.status);
  }

  /* Todas las páginas, o error. Sin repetidas (si algo se mueve entre dos páginas). */
  async function todas(ruta){
    const sep = ruta.includes('?') ? '&' : '?';
    let todo = [];
    for (let p = 1; p <= 50; p++){
      const pag = await pedir(ruta + sep + 'per_page=100&page=' + p);
      if (!Array.isArray(pag)) throw new ErrorTablero('otro', 'El tablero devolvió algo que no es una lista.');
      todo = todo.concat(pag);
      if (pag.length < 100){ const vistos = new Set(); return todo.filter(i => i.id == null || (!vistos.has(i.id) && vistos.add(i.id))); }
    }
    throw new ErrorTablero('otro', 'Más de 5.000 tareas: se corta para no enseñar una lista a medias.');
  }
  const soloTareas = l => l.filter(i => !i.pull_request);
  /* Una lista entera por GraphQL, con la misma forma que la API REST (lo que usa el resto). */
  /* Con el último comentario de cada tarea: así se sabe, en cualquier aparato, qué contestó Jota
     y espera a que Claude lo lea (sale de «te toca» hasta que una sesión vuelva a escribir). */
  const Q_LISTA = 'query($o:String!,$r:String!,$e:[IssueState!],$c:String,$d:DateTime){repository(owner:$o,name:$r){issues(first:100,after:$c,states:$e,filterBy:{since:$d},orderBy:{field:CREATED_AT,direction:ASC}){pageInfo{hasNextPage endCursor} nodes{number title body state stateReason createdAt updatedAt closedAt labels(first:50){totalCount nodes{name}} comments(last:1){nodes{body createdAt author{login}}} timelineItems(itemTypes:[LABELED_EVENT],last:10){nodes{... on LabeledEvent{createdAt label{name}}}}}}}}';
  /* Las cerradas no necesitan ni el último comentario ni las etiquetas puestas: sin ellos, cada
     tanda tarda la mitad (#739). */
  const Q_CERRADAS = Q_LISTA.replace(' comments(last:1){nodes{body createdAt author{login}}} timelineItems(itemTypes:[LABELED_EVENT],last:10){nodes{... on LabeledEvent{createdAt label{name}}}}', '');
  async function porCursor(estado, desde, alLeer){
    let todo = [], c = null;
    for (let p = 0; p < 50; p++){
      const r = await pedir('/graphql', { method:'POST', body:{ query:estado === 'CLOSED' ? Q_CERRADAS : Q_LISTA, variables:{ o:DUENO, r:NOMBRE_REPO, e:[estado], c, d:desde ? desde.toISOString() : null } } });
      if (!r || r.errors || !r.data || !r.data.repository) throw new ErrorTablero('otro', 'La consulta del tablero falló.');
      const is = r.data.repository.issues;
      is.nodes.forEach(n => {
        if (n.labels.totalCount > n.labels.nodes.length) throw new ErrorTablero('otro', 'La tarea ' + n.number + ' tiene más etiquetas de las que se leen.');
        todo.push({ number:n.number, title:n.title, body:n.body, state:n.state.toLowerCase(), state_reason:n.stateReason ? String(n.stateReason).toLowerCase() : null, created_at:n.createdAt, updated_at:n.updatedAt, closed_at:n.closedAt, labels:n.labels.nodes,
          ultimo:n.comments && n.comments.nodes ? (n.comments.nodes[0] || null) : undefined,
          /* Cuándo se le puso «espera: jota» por última vez: un comentario de Jota anterior no la contesta. */
          esperaDesde:n.timelineItems && n.timelineItems.nodes ? (n.timelineItems.nodes.filter(x => x && x.label && x.label.name === 'espera: jota').map(x => x.createdAt).pop() || null) : undefined,
          /* Y cuándo pasó a «para decidir»: un comentario de Jota de antes (aunque sea del mismo día que la ficha) no la contesta. */
          decidirDesde:n.timelineItems && n.timelineItems.nodes ? (n.timelineItems.nodes.filter(x => x && x.label && x.label.name === '🗳️ para decidir').map(x => x.createdAt).pop() || null) : undefined });
      });
      if (alLeer) alLeer(todo.length);
      if (!is.pageInfo.hasNextPage) return todo;
      c = is.pageInfo.endCursor;
    }
    throw new ErrorTablero('otro', 'Más de 5.000 tareas: se corta para no enseñar una lista a medias.');
  }
  const base = '/repos/' + REPO;

  /* Lo rápido (#739, 2-dic): por cursor, GraphQL lee las abiertas en tres tandas SEGUIDAS de unos
     2,5 s (unos 8 s al abrir). Aquí van a la vez: las páginas REST y una consulta pequeña con lo que
     solo hace falta en las que esperan a Jota (su último comentario y cuándo se les puso la
     etiqueta) y cuántas abiertas hay. Si la cuenta no cuadra (la lista REST va con retraso, o algo
     cambió entre páginas), error: `abiertas` lee entonces por cursor. Nunca una lista a medias. */
  /* Además del total, lo último que se movió (abiertas y cerradas): si la lista REST va con retraso
     justo después de un cambio, se nota ahí (el revisor, 2-dic: el total solo no basta). */
  const Q_EXTRA = 'query($o:String!,$r:String!){repository(owner:$o,name:$r){total:issues(states:OPEN){totalCount} ' +
    'recientes:issues(first:30,states:OPEN,orderBy:{field:UPDATED_AT,direction:DESC}){nodes{number updatedAt}} ' +
    'cerradas:issues(first:30,states:CLOSED,orderBy:{field:UPDATED_AT,direction:DESC}){nodes{number}} ' +
    'ej:issues(first:100,states:OPEN,labels:["espera: jota"]){pageInfo{hasNextPage} nodes{...E}} ' +
    'dec:issues(first:100,states:OPEN,labels:["🗳️ para decidir"]){pageInfo{hasNextPage} nodes{...E}}}} ' +
    'fragment E on Issue{number comments(last:1){nodes{body createdAt author{login}}} timelineItems(itemTypes:[LABELED_EVENT],last:10){nodes{... on LabeledEvent{createdAt label{name}}}}}';
  const PAGINAS_A_LA_VEZ = 4;
  async function abiertasRapido(alLeer){
    const pags = [];
    for (let p = 1; p <= PAGINAS_A_LA_VEZ; p++) pags.push(pedir(base + '/issues?state=open&sort=created&direction=asc&per_page=100&page=' + p));
    const [x, ...l] = await Promise.all([pedir('/graphql', { method:'POST', body:{ query:Q_EXTRA, variables:{ o:DUENO, r:NOMBRE_REPO } } })].concat(pags));
    if (!x || x.errors || !x.data || !x.data.repository) throw new ErrorTablero('otro', 'La consulta del tablero falló.');
    const R = x.data.repository;
    if (R.ej.pageInfo.hasNextPage || R.dec.pageInfo.hasNextPage) throw new ErrorTablero('otro', 'Más de 100 tareas esperándote: se lee por el camino lento.');
    if (!l.every(Array.isArray)) throw new ErrorTablero('otro', 'El tablero devolvió algo que no es una lista.');
    let todo = l.flat();
    /* Más de 400 abiertas (hoy hay unas 270): por el camino lento, que las lee todas. */
    if (l[l.length - 1].length === 100) throw new ErrorTablero('otro', 'Demasiadas tareas para leerlas a la vez.');
    const vistos = new Set();
    todo = soloTareas(todo).filter(i => !vistos.has(i.number) && vistos.add(i.number));
    if (todo.length !== R.total.totalCount) throw new ErrorTablero('otro', 'La lista rápida no cuadra (' + todo.length + ' de ' + R.total.totalCount + ').');
    const porN = new Map(todo.map(i => [i.number, i]));
    if (R.recientes.nodes.some(n => !porN.has(n.number) || Date.parse(porN.get(n.number).updated_at) !== Date.parse(n.updatedAt))) throw new ErrorTablero('otro', 'La lista rápida va por detrás de un cambio reciente.');
    if (R.cerradas.nodes.some(n => porN.has(n.number))) throw new ErrorTablero('otro', 'La lista rápida trae abierta una tarea ya cerrada.');
    /* Las que esperan a Jota: las mismas en las dos lecturas, o su último comentario no se sabe. */
    const etq = (i, e) => (i.labels || []).some(x => (x && x.name) === e);
    const mismas = (nodos, e) => { const a = new Set(nodos.map(n => n.number)), b = todo.filter(i => etq(i, e)).map(i => i.number); return a.size === b.length && b.every(n => a.has(n)); };
    if (!mismas(R.ej.nodes, 'espera: jota') || !mismas(R.dec.nodes, '🗳️ para decidir')) throw new ErrorTablero('otro', 'Las que esperan a Jota no coinciden entre las dos lecturas.');
    const info = {};
    const desde = (n, e) => (n.timelineItems.nodes || []).filter(y => y && y.label && y.label.name === e).map(y => y.createdAt).pop() || null;
    R.ej.nodes.concat(R.dec.nodes).forEach(n => { info[n.number] = { ultimo:n.comments.nodes[0] || null, esperaDesde:desde(n, 'espera: jota'), decidirDesde:desde(n, '🗳️ para decidir') }; });
    if (alLeer) alLeer(todo.length);
    /* Las que no esperan a Jota no necesitan su último comentario: null (sabido: no hace falta). */
    return todo.map(i => Object.assign(i, { ultimo:info[i.number] ? info[i.number].ultimo : null, esperaDesde:info[i.number] ? info[i.number].esperaDesde : null, decidirDesde:info[i.number] ? info[i.number].decidirDesde : null }));
  }

  return {
    /* Comprobar la llave: una lectura pequeña. */
    comprobar:() => pedir(base + '/issues?state=open&per_page=1', { de404:true }),
    /* Las listas se leen por cursor (GraphQL): cada página sigue donde acabó la anterior aunque
       entretanto se cree o se cierre algo, y no tiene el retraso de minutos de la lista REST.
       Si GraphQL falla (por ejemplo, porque la llave no lo admite), se lee por páginas REST, sin
       repetidas; y si una lista no se pudo leer entera, error. */
    /* Por qué la última lectura fue por el camino lento (null si fue rápida): el panel lo dice en Avisos. */
    lenta:null,
    abiertas:async function(alLeer){
      try { const l = await abiertasRapido(alLeer); this.lenta = null; return l; }
      catch (e){ if (e.tipo === 'llave' || e.tipo === 'red') throw e; this.lenta = e.message || 'error'; }
      try { return await porCursor('OPEN', null, alLeer); }
      catch (e){ if (e.tipo === 'llave' || e.tipo === 'red') throw e; return soloTareas(await todas(base + '/issues?state=open&sort=created&direction=asc')); }
    },
    /* Cerradas desde una fecha: se filtra por última modificación y luego se mira cuándo se cerró. */
    cerradasDesde:async (desde) => {
      let l;
      try { l = await porCursor('CLOSED', desde); }
      catch (e){ if (e.tipo === 'llave' || e.tipo === 'red') throw e; l = soloTareas(await todas(base + '/issues?state=closed&sort=updated&direction=desc&since=' + encodeURIComponent(desde.toISOString()))); }
      return l.filter(i => i.closed_at && new Date(i.closed_at) >= desde);
    },
    tarea:n => pedir(base + '/issues/' + (+n)),
    comentarios:n => todas(base + '/issues/' + (+n) + '/comments'),
    comentar:(n, texto) => pedir(base + '/issues/' + (+n) + '/comments', { method:'POST', body:{ body:texto } }),
    borrarComentario:id => pedir(base + '/issues/comments/' + (+id), { method:'DELETE' }),
    cerrar:n => pedir(base + '/issues/' + (+n), { method:'PATCH', body:{ state:'closed', state_reason:'completed' } }),
    reabrir:n => pedir(base + '/issues/' + (+n), { method:'PATCH', body:{ state:'open' } }),
    /* «Quitar» (4-dic): cerrar como «no se hace». La nota la deja el panel aparte, para poder borrarla al deshacer. */
    cerrarNoHacer:n => pedir(base + '/issues/' + (+n), { method:'PATCH', body:{ state:'closed', state_reason:'not_planned' } }),
    cambiar:(n, campos) => {
      const b = {};
      if (campos.title != null) b.title = String(campos.title);
      if (campos.labels != null) b.labels = campos.labels.map(String);
      return pedir(base + '/issues/' + (+n), { method:'PATCH', body:b });
    },
    /* Apuntar algo en el buzón: una tarea nueva solo con `📥 buzon` (y su producto, si se elige).
       Lo comprueba también guardas.mjs: el panel no crea tareas con otras etiquetas. */
    apuntar:(titulo, texto, producto) => {
      const t = String(titulo || '').trim();
      if (!t) return Promise.reject(new ErrorTablero('datos', 'No hay nada que apuntar.'));
      return pedir(base + '/issues', { method:'POST', body:{ title:t.slice(0, 200), body:String(texto || ''), labels:etiquetasApunte(producto) } });
    },
    /* Un encargo a un agente: una tarea con `🤖 agente` (y nada más); `🚀 hazla ya` lo pone el panel después (una sola pasada de la rutina, 3-dic). */
    lanzarAgente:(titulo, texto) => pedir(base + '/issues', { method:'POST', body:{ title:String(titulo).slice(0, 200), body:String(texto || ''), labels:etiquetasAgente() } }),
    /* Una propuesta de un informe que Jota pasa al foco o como urgente (Informes, 4-dic): sus etiquetas salen
       de etiquetasPropuesta (urgencia, producto, talla y «sin ti»; nunca «hazla ya» ni «agente»). */
    proponer:(titulo, texto, propuesta, urgente) => pedir(base + '/issues', { method:'POST', body:{ title:String(titulo).slice(0, 200), body:String(texto || ''), labels:etiquetasPropuesta(propuesta, urgente) } }),
    /* «Deshacer» de lo apuntado: se cierra como «no planeada» con una nota (esta llave no puede borrar). */
    cerrarSinHacer:(n, nota) => pedir(base + '/issues/' + (+n) + '/comments', { method:'POST', body:{ body:String(nota) } })
      .then(() => pedir(base + '/issues/' + (+n), { method:'PATCH', body:{ state:'closed', state_reason:'not_planned' } })),
    /* La lista de aparatos que reciben avisos (una tarea cerrada, ver modelo.js). Es la ÚNICA tarea
       cuyo texto cambia el panel: el número va fijo aquí, no se le puede pasar otro. */
    aparatos:() => pedir(base + '/issues/' + TAREA_APARATOS),
    cambiarAparatos:texto => pedir(base + '/issues/' + TAREA_APARATOS, { method:'PATCH', body:{ body:String(texto) } }),
    /* Lo que Jota ya vio en la campana (otra tarea cerrada): la segunda y última tarea cuyo texto
       reescribe el panel, también con el número fijo. */
    /* Lo que entra y sale cada semana: todas las cuentas en una sola consulta al buscador. */
    semanas:async (semanas) => {
      const r = await pedir('/graphql', { method:'POST', body:{ query:consultaSemanas(REPO, semanas) } });
      if (!r || r.errors || !r.data) throw new ErrorTablero('otro', 'El buscador del tablero no ha contestado bien.');
      return r.data;
    },
    /* Las hojas de la semana, abiertas y cerradas, con sus comentarios (la racha de los lunes, 6-dic). Todas o
       error: si faltara una página, faltaría alguna semana. El buscador no da más de 1.000. */
    hojas:async () => {
      let l = [], cursor = null;
      for (let k = 0; k < 20; k++){
        const r = await pedir('/graphql', { method:'POST', body:{ query:consultaHojas(REPO, cursor) } });
        if (!r || r.errors || !r.data || !r.data.h) throw new ErrorTablero('otro', 'El buscador del tablero no ha contestado bien.');
        l = l.concat(r.data.h.nodes);
        if (!r.data.h.pageInfo.hasNextPage) return l;
        cursor = r.data.h.pageInfo.endCursor;
      }
      throw new ErrorTablero('otro', 'El buscador encuentra más de 1.000 tareas con «La hoja» y no puedo mirarlas todas.');
    },
    /* Lo pedido a Claude estos días: las tareas con la nota «Hazla ya» del panel y los agentes (3-dic). */
    pedidos:async (desde) => {
      const r = await pedir('/graphql', { method:'POST', body:{ query:consultaPedidos(REPO, desde) } });
      if (!r || r.errors || !r.data || !r.data.p || !r.data.a) throw new ErrorTablero('otro', 'El buscador del tablero no ha contestado bien.');
      if (r.data.p.issueCount > 50 || r.data.a.issueCount > 50) throw new ErrorTablero('otro', 'Hay más de 50 encargos estos días y solo sé leer 50.');
      return r.data.p.nodes.concat(r.data.a.nodes);
    },
    /* Lo publicado desde una fecha (5-dic, #794): las tareas que llevan «✅ publicado» y se movieron desde
       entonces, con la historia de sus etiquetas. Si la etiqueta aún no existe en el tablero, { existe:false }:
       nadie lo ha apuntado nunca, y el panel dice «—» con el motivo (nunca un 0). Más de 100, error. */
    publicadas:async (desde) => {
      const q = 'query($o:String!,$r:String!,$e:String!,$d:DateTime){repository(owner:$o,name:$r){label(name:$e){name createdAt} issues(first:100,states:[OPEN,CLOSED],labels:[$e],filterBy:{since:$d}){pageInfo{hasNextPage} nodes{number title timelineItems(itemTypes:[LABELED_EVENT],last:50){nodes{... on LabeledEvent{createdAt label{name}}}}}}}}';
      const r = await pedir('/graphql', { method:'POST', body:{ query:q, variables:{ o:DUENO, r:NOMBRE_REPO, e:ETQ.publicado, d:new Date(desde).toISOString() } } });
      if (!r || r.errors || !r.data || !r.data.repository) throw new ErrorTablero('otro', 'El tablero no ha contestado bien.');
      const rep = r.data.repository;
      if (!rep.label) return { existe:false, lista:[] };
      if (!rep.issues || rep.issues.pageInfo.hasNextPage) throw new ErrorTablero('otro', 'Más de 100 tareas con «publicado» se movieron en ese tiempo y solo sé mirar 100.');
      /* Lo de antes de crear la etiqueta no se apuntó: se dice desde cuándo se sabe (desdeEtq). */
      return { existe:true, desdeEtq:rep.label.createdAt || null, lista:publicadasDesde(rep.issues.nodes, desde) };
    },
    /* Cómo están las sesiones de IA (lo escribe el Mac; el panel solo lo lee). */
    sesiones:() => pedir(base + '/issues/' + TAREA_SESIONES),
    /* La salud de cada producto (la escribe el Mac; el panel solo la lee). */
    salud:() => pedir(base + '/issues/' + TAREA_SALUD),
    /* El diario de las tareas programadas (#779): lo escriben las rutinas; el panel solo lo lee. Entero
       desde una fecha, o error (nunca la mitad: un rastro que falta pintaría en rojo lo que sí corrió). */
    rastros:desde => todas(base + '/issues/' + TAREA_INFORMES + '/comments?since=' + encodeURIComponent(desde)),
    vistos:() => pedir(base + '/issues/' + TAREA_VISTOS),
    cambiarVistos:texto => pedir(base + '/issues/' + TAREA_VISTOS, { method:'PATCH', body:{ body:String(texto) } }),
    /* El último comentario de cada tarea con `🗳️ para decidir`, en una sola consulta. */
    ultimosDeDecisiones:async () => {
      const q = 'query($o:String!,$r:String!){repository(owner:$o,name:$r){issues(first:100,states:OPEN,labels:["🗳️ para decidir"]){pageInfo{hasNextPage} nodes{number comments(last:1){nodes{body createdAt author{login}}}}}}}';
      const r = await pedir('/graphql', { method:'POST', body:{ query:q, variables:{ o:DUENO, r:NOMBRE_REPO } } });
      if (!r || r.errors || !r.data || !r.data.repository) throw new ErrorTablero('otro', 'No se pudo saber qué decisiones están contestadas.');
      if (r.data.repository.issues.pageInfo.hasNextPage) throw new ErrorTablero('otro', 'Hay más de 100 decisiones: no se pudo saber cuáles están contestadas.');
      const out = {};
      r.data.repository.issues.nodes.forEach(x => { out[x.number] = x.comments.nodes[0] || null; });
      return out;
    }
  };
}
