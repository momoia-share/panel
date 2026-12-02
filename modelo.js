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
  ideas:'💡 ideas', foco:'🎯 foco', buzon:'📥 buzon'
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
    compartido:l.includes(ETQ.compartido),
    talla:talla ? talla.replace(/^talla:\s*/, '') : null,
    tipo:l.includes(ETQ.ideas) ? 'ideas' : l.includes(ETQ.foco) ? 'foco' : /^Comprobar/i.test(resto) ? 'comprobar' : 'tarea',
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
export function parseFecha(s, hoy){
  if (!s) return null;
  hoy = sinHora(hoy);
  const x = String(s).trim().toLowerCase();
  const im = MESES_L.indexOf(x);
  if (im >= 0){ const y0 = anioNatural(im, 15, hoy); return { d:new Date(y0, im + 1, 0), sinDia:true, mes:im, y:y0 }; }
  const m = x.match(/^(\d{1,2})-([a-z]{3})[a-z]*(?:-(\d{4}))?$/);
  if (!m) return null;
  const mi = MESES.indexOf(m[2]); if (mi < 0) return null;
  const dia = +m[1]; if (dia < 1 || dia > 31) return null;
  const y = m[3] ? +m[3] : anioNatural(mi, dia, hoy);
  const d = new Date(y, mi, dia);
  if (d.getMonth() !== mi) return null; /* «31-feb» no es una fecha */
  return { d, sinDia:false };
}
/* Lo contrario: una fecha como se escribe en el título. Sin año si se entiende sin él. */
export function fmtCorta(d, hoy){
  const natural = anioNatural(d.getMonth(), d.getDate(), sinHora(hoy)) === d.getFullYear();
  return d.getDate() + '-' + MESES[d.getMonth()] + (natural ? '' : '-' + d.getFullYear());
}
/* El título con la fecha nueva: cambia la que había o la pone delante. */
export function tituloConFecha(titulo, d, hoy){
  const { fecha, resto } = partirTitulo(titulo);
  const base = fecha && !parseFecha(fecha, hoy) ? titulo.trim() : resto; /* «[algo]» que no es fecha se respeta */
  return '[' + fmtCorta(d, hoy) + '] ' + base;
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
  return { mes:mes ? mes.charAt(0).toUpperCase() + mes.slice(1).toLowerCase() : null, n:issue.number, metas };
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
  const s = new Set();
  const re = /(?:^|\n)\s*(?:[-*]\s+|#+\s+)?\*\*(?:Opción\s+)?([A-E])\b/g; let r;
  while ((r = re.exec(String(ficha || '')))) s.add(r[1]);
  const l = Array.from(s).sort();
  return l.length >= 2 ? l : [];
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
export function contestada(ultimo, desde){
  if (!ultimo) return false;
  const o = origen(ultimo);
  if (o !== 'persona' && o !== 'panel') return false;
  const autor = ultimo.author ? ultimo.author.login : ultimo.user ? ultimo.user.login : null;
  if (autor && autor !== JOTA) return false;
  const cuando = ultimo.createdAt || ultimo.created_at;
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
export function enLinea(txt){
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
  s = s.replace(/(^|[^\w&\u0000])#(\d{1,5})\b/g, (m, pre, n) => {
    trozos.push('<a href="' + URL_TABLERO + n + '" target="_blank" rel="noopener noreferrer" data-ref="' + n + '">#' + n + '</a>'); return pre + '\u0000' + (trozos.length - 1) + '\u0000';
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>').replace(/(^|[^_\w])_([^_\s][^_]*?)_(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  /* Una sola pasada: el texto de un enlace ya se soltó al hacerlo (suelta); lo que quede dentro
     de un trozo no se vuelve a expandir. */
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => trozos[+i]);
}
export function md(texto){
  const lineas = String(texto || '').replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
  const out = [];
  let i = 0, parrafo = [];
  function cerrarP(){ if (parrafo.length){ out.push('<p>' + parrafo.map(enLinea).join('<br>') + '</p>'); parrafo = []; } }
  while (i < lineas.length){
    const l = lineas[i];
    if (/^\s*```/.test(l)){
      cerrarP(); const cod = []; i++;
      while (i < lineas.length && !/^\s*```/.test(lineas[i])) cod.push(lineas[i++]);
      i++; out.push('<pre><code>' + esc(cod.join('\n')) + '</code></pre>'); continue;
    }
    if (!l.trim()){ cerrarP(); i++; continue; }
    const h = l.match(/^(#{1,6})\s+(.*)$/);
    if (h){ cerrarP(); const nv = Math.min(6, h[1].length + 2); out.push('<h' + nv + '>' + enLinea(h[2].replace(/\s#+$/, '')) + '</h' + nv + '>'); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)){ cerrarP(); out.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(l)){
      cerrarP(); const q = [];
      while (i < lineas.length && /^\s*>/.test(lineas[i])) q.push(lineas[i++].replace(/^\s*>\s?/, ''));
      out.push('<blockquote>' + md(q.join('\n')) + '</blockquote>'); continue;
    }
    if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lineas.length && /^\s*\|?\s*:?-{2,}/.test(lineas[i + 1])){
      cerrarP();
      const celdas = x => x.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => enLinea(c.trim()));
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
      out.push(lista(items, 0, items.length));
      continue;
    }
    parrafo.push(l); i++;
  }
  cerrarP();
  return out.join('');
}
function lista(items, a, b){
  if (a >= b) return '';
  const base = items[a].sangria, tag = items[a].num ? 'ol' : 'ul';
  let html = '<' + tag + '>', k = a;
  while (k < b){
    const it = items[k]; let j = k + 1;
    while (j < b && items[j].sangria > base) j++;
    const cb = it.txt.match(/^\[( |x|X)\]\s+(.*)$/);
    const cuerpo = cb ? '<span class="md-casilla' + (cb[1] !== ' ' ? ' marcada' : '') + '" aria-label="' + (cb[1] !== ' ' ? 'hecho' : 'por hacer') + '">' + (cb[1] !== ' ' ? '✓' : '') + '</span> ' + enLinea(cb[2]) : enLinea(it.txt);
    html += '<li' + (cb ? ' class="md-tarea"' : '') + '>' + cuerpo + lista(items, k + 1, j) + '</li>';
    k = j;
  }
  return html + '</' + tag + '>';
}
