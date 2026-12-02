/* Los documentos, informes y reglas de MomoIA, leídos de sus repositorios con una SEGUNDA llave de
   Jota (dueño `momoia-share`, solo «Contents: leer»). La del tablero no sirve: una llave de grano fino
   solo abre los repos de UN dueño, y el tablero es de jotamoreno87.
   - El catálogo: el INDICE.md del centro (lo regenera `scripts/indice.mjs`: los documentos de los
     repos de producto) más los .md del propio centro, leídos de su árbol de git.
   - Cada documento se lee al abrirlo. Nada se copia ni se guarda en el aparato salvo la llave.
   - Solo se habla con api.github.com (la regla connect-src de index.html). */
const API = 'https://api.github.com';
export const ORG = 'momoia-share';
export const REPOS_DOCS = ['momoia', 'momocheck', 'momotpv', 'momodoc', 'momoia-web'];

export function llaveDocsValida(l){ return /^github_pat_[A-Za-z0-9_]{40,}$/.test(String(l || '').trim()); }

/* Una fila del índice: «| [`ruta`](../repo/ruta) | Título | 2026-11-19 |». Pura. */
/* Devuelve la lista y lo que el propio índice dice que hay, para cotejarlo (nada se pierde callado). */
export function leerIndice(md){
  const out = [], descartadas = [];
  const t = String(md || '');
  const total = +((t.match(/>\s*(\d+)\s+documentos/) || [])[1] || 0) || null;
  const generado = (t.match(/Generado por[^\n]*?el\s+(\d{4}-\d{2}-\d{2})/) || [])[1] || null;
  t.split('\n').forEach(l => {
    if (!/^\|\s*\[`/.test(l)) return;
    const m = l.match(/^\|\s*\[`([^`]+)`\]\(\.\.\/([a-z0-9-]+)\/([^)]+)\)\s*\|\s*(.*?)\s*\|\s*([^|]*?)\s*\|\s*$/);
    if (!m || !REPOS_DOCS.includes(m[2]) || !rutaValida(m[3])){ descartadas.push(l.slice(0, 120)); return; }
    out.push({ repo:m[2], ruta:m[3], titulo:(m[4].replace(/\\\|/g, '|').slice(0, 200) || m[1]), fecha:/^\d{4}-\d{2}-\d{2}$/.test(m[5]) ? m[5] : null });
  });
  out.total = total; out.generado = generado; out.descartadas = descartadas;
  return out;
}
/* Una ruta de documento: letras (con tildes), números y . _ - ( ) + , espacios; ni «..» ni «.» ni vacíos. */
export function rutaValida(r){ return /^[\p{L}\p{N}._ ()+,-]+(\/[\p{L}\p{N}._ ()+,-]+)*\.md$/iu.test(String(r || '')) && !String(r).split('/').some(p => p === '..' || p === '.' || p === ''); }
/* De qué tipo es un documento, para agruparlo: reglas, informes, decisiones y el resto. */
export function tipoDoc(d){
  const r = d.ruta.toLowerCase();
  if (/(^|\/)claude\.md$|^claude-global\/|\.claude\/rules\/|(^|\/)agents\.md$|skill\.md$/.test(r)) return 'reglas';
  if (/informes?\/|auditor|turno-noche\/|retro/.test(r)) return 'informes';
  return 'docs';
}

export function crearDocs(llave){
  llave = String(llave || '').trim();
  async function pedir(ruta, crudo){
    let r;
    try {
      r = await fetch(API + ruta, { cache:'no-store', referrerPolicy:'no-referrer',
        headers:{ 'Accept':crudo ? 'application/vnd.github.raw' : 'application/vnd.github+json', 'Authorization':'Bearer ' + llave, 'X-GitHub-Api-Version':'2022-11-28' },
        signal:typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined });
    } catch (_) { const e = new Error('No hay conexión con GitHub.'); e.tipo = 'red'; throw e; }
    if (r.ok){
      try { return crudo ? await r.text() : await r.json(); }
      catch (_) { const e = new Error('Se cortó la lectura (¿conexión lenta?).'); e.tipo = 'red'; throw e; }
    }
    const limite = r.headers.get('x-ratelimit-remaining') === '0';
    const e = new Error(r.status === 401 ? 'La llave de los documentos no vale: o ha caducado o se borró.' :
      limite ? 'GitHub pide esperar un rato: se han hecho demasiadas consultas en una hora.' :
      r.status === 403 ? 'La llave de los documentos no deja leer esto (¿falta aprobarla en la organización, o no tiene ese repositorio?).' :
      r.status === 404 ? 'Ese documento ya no está (o la llave no ve ese repositorio).' : 'GitHub respondió con un error (' + r.status + ').');
    e.tipo = r.status === 401 ? 'llave' : 'otro'; e.estado = r.status; throw e;
  }
  return {
    /* Que abra los cinco y NADA más (GitHub no deja prefijar los repositorios: Jota los elige). */
    comprobar:async () => {
      const faltan = [];
      for (const r of REPOS_DOCS){ try { await pedir('/repos/' + ORG + '/' + r); } catch (e){ if (e.tipo === 'llave' || e.tipo === 'red') throw e; faltan.push(r); } }
      if (faltan.length === REPOS_DOCS.length){ const e = new Error('Esa llave no abre los repositorios de MomoIA. ¿Es la del tablero? Hay que crear la de los documentos con el botón de arriba.'); e.tipo = 'otro'; throw e; }
      let demas = false;
      try { await pedir('/repos/' + ORG + '/momoia-panel'); demas = true; } catch (e){ if (e.tipo === 'red') throw e; }
      if (demas){ const e = new Error('Esa llave abre más repositorios de los cinco (por ejemplo, el del panel). Créala otra vez eligiendo «Only select repositories» con solo los cinco.'); e.tipo = 'otro'; throw e; }
      return { faltan };
    },
    indice:async () => leerIndice(await pedir('/repos/' + ORG + '/momoia/contents/INDICE.md', true)),
    /* Los .md del centro (el índice no los lleva): su árbol de git en main. */
    delCentro:async () => {
      const t = await pedir('/repos/' + ORG + '/momoia/git/trees/main?recursive=1');
      if (!t || !Array.isArray(t.tree)) throw new Error('No he podido leer la lista de documentos del centro.');
      if (t.truncated) throw new Error('La lista de documentos del centro es demasiado larga y GitHub la corta: no la enseño a medias.');
      return t.tree.filter(x => x.type === 'blob' && /\.md$/i.test(x.path) && rutaValida(x.path) && !/node_modules|(^|\/)\./.test(x.path.replace(/^\.claude\//, 'claude/')))
        .map(x => ({ repo:'momoia', ruta:x.path, titulo:x.path.split('/').pop().replace(/\.md$/i, '').replace(/[_-]+/g, ' '), fecha:null }));
    },
    leer:(repo, ruta) => {
      if (!REPOS_DOCS.includes(repo) || !rutaValida(ruta)) return Promise.reject(new Error('Esa dirección de documento no vale.'));
      return pedir('/repos/' + ORG + '/' + repo + '/contents/' + ruta.split('/').map(encodeURIComponent).join('/'), true);
    }
  };
}
