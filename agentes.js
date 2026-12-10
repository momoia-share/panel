/* Los agentes que Jota lanza desde el panel (2-dic). Para añadir uno, se añade aquí una entrada:
     id        corto, en minúsculas (va en la marca <!-- agente:id --> de la tarea)
     nombre    lo que lee Jota en el botón
     que       una línea: para qué sirve
     pide      si hace falta que Jota diga algo antes (la pregunta), o null
     puede     qué puede tocar: 'leer' (solo mira y cuenta), 'proponer' (propone y Jota confirma)
               o 'redactar' (deja un texto escrito para que Jota lo revise y lo mande él)
     orden     lo que tiene que hacer la sesión que lo recoja (va en la tarea, en español)
   El panel crea una tarea con `🚀 hazla ya` y `🤖 agente`; la rutina «Hazla ya» la recoge, deja el
   resultado como comentario y la cierra. Ninguno manda nada a nadie ni cambia nada sin el OK de
   Jota: eso lo dice también la tarea. */
export const AGENTES = [
  { id:'como-esta', nombre:'¿Cómo está todo?', que:'Webs, errores y clientes, con un semáforo por producto.', pide:null, puede:'leer',
    orden:'Corre `scripts/comprobar.mjs`, `scripts/salud.mjs` y `scripts/clientes.mjs` del centro (o lo que puedas de ellos desde donde estés) y da un semáforo 🟢🟡🔴 por producto (MomoCheck, MomoTPV, MomoFactu, MomoDoc, MomoIA) con lo que está mal y desde cuándo. Lo que no puedas mirar, «—» y el motivo.' },
  { id:'foco-hoy', nombre:'¿Qué hago hoy para el foco?', que:'Las tres cosas de hoy que más empujan el foco del mes.', pide:null, puede:'leer',
    orden:'Lee la tarea del foco del mes (`🎯 foco`) y sus tareas, y di las tres cosas que Jota puede hacer HOY que más lo empujan, con cuánto le llevan y por qué esas.' },
  { id:'visita', nombre:'Prepárame la visita', que:'La hoja para ir a ver a un bar o a un despacho.', pide:'¿A quién vas a ver?', puede:'redactar',
    orden:'Prepara la hoja de la visita con las skills `material-venta` y `escuchar-clientes`: quién es, qué le puede servir, qué preguntarle, qué pegas puede poner y qué contestar. Una página.' },
  { id:'ordena', nombre:'Ordena el tablero', que:'Juntar repetidas, aparcar lo viejo y decir qué sobra.', pide:null, puede:'proponer',
    orden:'Mira el tablero y propón: qué tareas son la misma (para juntarlas), cuáles llevan más de un mes sin moverse (para aparcarlas) y cuáles sobran. NO cierres ni cambies nada: deja la lista y Jota confirma.' },
  { id:'fuera', nombre:'¿Qué ha cambiado fuera?', que:'BOE, Verifactu y la competencia: solo lo que nos afecte.', pide:null, puede:'leer',
    orden:'Mira lo nuevo del BOE (`scripts/boe.mjs`), de Verifactu y de la competencia (carpeta `competencia/` del centro) y cuenta solo lo que afecte a nuestros productos o clientes, con el enlace a la fuente.' },
  { id:'escribele', nombre:'Escríbele por mí', que:'Deja redactado el correo o el WhatsApp; lo mandas tú.', pide:'¿A quién y qué le quieres decir?', puede:'redactar',
    orden:'Redacta el mensaje (correo o WhatsApp, lo que encaje) en el tono de Jota, corto y claro. NUNCA lo envíes: déjalo escrito en el comentario para que Jota lo revise y lo mande él.' },
  { id:'resumen-doc', nombre:'Resúmeme este documento', que:'Un informe o una auditoría en cinco líneas, con lo que te toca.', pide:'¿Qué documento? (nombre o enlace)', puede:'leer',
    orden:'Busca ese documento (en el centro o en los repos de producto) y resúmelo en cinco líneas, con lo que le toca hacer a Jota al final. Si no lo encuentras, dilo.' },
  { id:'gasto', nombre:'¿Cuánto llevamos gastado?', que:'El gasto del mes en IA y servicios, y si vamos camino de pasarnos.', pide:null, puede:'leer',
    orden:'Cuenta el gasto del mes en IA (Anthropic) y servicios (Supabase, alojamiento, dominios) y si al ritmo de ahora nos pasamos. Lo que no puedas leer, «—» y el motivo (tarea #165). No uses ni enseñes ninguna clave.' },
  { id:'clientes-zona', nombre:'Busca clientes en la zona', que:'Bares y despachos de Águilas a Lorca, con dirección y web.', pide:'¿Qué buscas? (bares, despachos…)', puede:'leer',
    orden:'Busca, solo en fuentes públicas, negocios de ese tipo entre Águilas y Lorca: nombre, dirección y web. Nada de datos personales de particulares. Una lista corta, la que más encaje con nuestros productos primero.' },
  { id:'lunes', nombre:'Prepárame el lunes', que:'La hoja de la semana, hecha antes de la cita.', pide:null, puede:'redactar',
    orden:'Haz la hoja de la semana como dice `/decidir lunes` (§8.8 de la skill `decidir`), lista para la cita del lunes.' }
];
export const PUEDE = { leer:'Solo mira y te lo cuenta', proponer:'Propone; tú confirmas', redactar:'Lo deja escrito; tú lo revisas y lo mandas' };
/* El que contesta una pregunta sobre un informe (10-dic, #856). No sale en la lista de agentes: lo lanza el
   botón «Preguntar a Claude» de cada informe, con <!-- informe-tarea: N --> en su texto (hazla-ya.md §3). */
export const AGENTE_PREGUNTA = { id:'pregunta-informe', nombre:'Pregunta sobre un informe', que:'Te contesta lo que quieras saber de un informe.', pide:'¿Qué quieres saber de este informe?', puede:'leer',
  orden:'Lee el informe (la tarea que dice `informe-tarea` al final de este texto), sus comentarios y lo que cita, y contesta la pregunta de Jota en cinco líneas, en llano, con lo que puede hacer él si le toca algo. Lo que no se sepa desde aquí, «—» y quién lo sabe.' };
