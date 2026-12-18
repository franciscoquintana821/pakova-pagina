/* =============================================================================
   PRENSA Y EVENTOS (#prensa)  ·  js/secciones/prensa-eventos.js

   QUÉ ES
   Un carrusel de tarjetas con dos clases de contenido:

     1) NOTAS DE PRENSA  (tipo 'Prensa')
        Noticias que publicó OTRO medio sobre Pakova (diario, TV, portal).
        Etiqueta de la tarjeta: "Prensa". Al tocarla se abre la nota original
        del medio en una pestaña nueva. No abre ninguna ventana de Pakova.

     2) ACTIVIDADES DE LA ORGANIZACIÓN  (cualquier otro tipo: 'Evento',
        'Taller', 'Jornada'...)
        Novedades que Pakova genera por su cuenta. Etiqueta amarilla: "Nosotros".
        Al tocarlas se abre la VENTANA PROPIA de Pakova (js/componentes/
        visor-medios.js). Es el formato para mostrar fotos, videos y texto.

   DÓNDE ESTÁ TODO LO QUE SE EDITA (en este mismo archivo, más abajo)
     ZONA 1  Actividades de la organización  <- acá cargan lo nuevo
     ZONA 2  Notas de prensa de otros medios
   No hace falta tocar index.html ni los estilos para sumar una tarjeta.

   BOTONES DE FILTRO (se arman solos)
     · "Prensa"           las notas de prensa y las actividades CON fotos o videos
     · "Próximos eventos" las actividades SIN fotos ni videos (primero las que
                          todavía no pasaron). Si no hay ninguna, el botón no aparece.

   Pendiente del proyecto: auditoría de código (ver la nota al comienzo de index.html).
   ========================================================================== */

/* ---------------------------------------------------------------------------
   PLANILLA (opcional): para que alguien SIN conocimientos técnicos cargue los
   eventos, pegá acá el link CSV de una hoja de Google Sheets publicada en la
   web (Archivo → Compartir → Publicar en la web → Hoja → CSV). Si queda vacío,
   o si la planilla no se puede leer, se usa la lista EVENTOS de más abajo.
   Columnas (primera fila = encabezados, en este orden o cualquiera):
     tipo | fecha | cierre | titulo | lugar | texto | link | medios | portada
   · fecha: 2026-12-05 o 05/12/2026
   · medios: un link por línea (o separados por coma):
       - Google Drive (archivo compartido "cualquiera con el link") → foto
       - YouTube (watch?v=…, youtu.be/…) → video
       - archivo .mp4 / .webm directo → video; .jpg .png .webp → foto
   Ver docs/plantilla-eventos.csv para un ejemplo listo para importar.
   --------------------------------------------------------------------------- */
const PLANILLA_URL = '';

let EVENTOS = [
  /* ===========================================================================
     ZONA 1 · ACTIVIDADES DE LA ORGANIZACIÓN  (tarjeta "Nosotros")
     ===========================================================================
     SOLO para novedades que vienen DE LA PROPIA ORGANIZACIÓN: un encuentro, un
     taller, una jornada en un barrio, una entrega de certificados, etc.
     Si la noticia la publicó otro medio, NO va acá: va en la ZONA 2.

     QUÉ SE VE EN LA TARJETA (en el carrusel de la sección)
       · Etiqueta amarilla "Nosotros".
       · La foto de portada: es la primera de "medios" (o "portada", si se completa).
         Si no hay fotos, en su lugar se ve la fecha en grande.
       · La fecha, el título y el lugar.
       · Abajo dice "Ver galería" (si tiene fotos o videos) o "Ver más" (si no).

     QUÉ SE ABRE AL TOCARLA
       Una ventana (popup) de Pakova, sin salir de la página, con:
       · Arriba: la etiqueta "Nosotros" y el título.
       · Las fotos y videos, que se deslizan con flechas, con el dedo o con el
         teclado, y miniaturas abajo. (Sin "medios" se muestra la fecha grande.)
       · El texto de la actividad.
       · Botón "Abrir enlace", solo si completaste "link" (se abre en otra pestaña).
       · Botón "Agendar", solo si la fecha todavía no pasó: la guarda en Google Calendar.
       · Los íconos de las redes de Pakova. Se cierra con la X, con Esc o tocando afuera.

     PASO A PASO PARA SUMAR UNA ACTIVIDAD
       1. Copiar las fotos o videos a la carpeta  img/comunidad/  (fotos .jpg, .png,
          .webp o .avif, de unos 1200 px de ancho; videos .mp4). Antes de subir
          fotos de personas, sobre todo de menores, confirmar que hay autorización.
       2. Copiar el bloque de la plantilla que está más abajo, entre las líneas
          que dicen INICIO y FIN DE LA PLANTILLA (desde la llave { hasta la
          llave con coma },).
       3. Pegarlo justo DEBAJO de la plantilla, ya fuera del comentario.
          La plantilla original se deja como está, para la próxima vez.
       4. Cambiar los datos. El orden en la lista no importa: se ordena por fecha.
       5. Guardar y recargar la página. Revisar la tarjeta y su ventana.

     CUIDADOS
       · Cada bloque termina con una coma, menos el último de la lista.
       · Los textos van entre comillas simples '...'. Si el texto lleva un
         apóstrofe, escribirlo así: \'  (o usar comillas dobles).
       · Si algo no se ve, abrir la consola del navegador (F12): marca el error
         y la línea donde faltó una coma o una comilla.
     ========================================================================= */

  /* >>> INICIO DE LA PLANTILLA
  {
    tipo: 'Evento',            // 'Evento', 'Taller' o 'Jornada'. No usar 'Prensa' (es de la ZONA 2) ni 'Curso'
    fecha: '2027-03-20',       // AAAA-MM-DD. Ordena la tarjeta y se muestra como "20 MAR 2027"
    titulo: 'Título de la actividad',
    lugar: 'Dónde fue o dónde será',
    texto: 'Qué pasó o qué va a pasar: de qué se trata, quiénes participan, cómo sumarse.',
    link: '',                  // Opcional. Inscripción o publicación. Con link aparece el botón "Abrir enlace"
    medios: [                  // Opcional. Sin "medios", la tarjeta va a "Próximos eventos" y muestra la fecha grande
      { tipo: 'imagen', src: 'img/comunidad/NOMBRE-DE-LA-FOTO.jpg', alt: 'Qué se ve en la foto' },
      { tipo: 'imagen', src: 'img/comunidad/OTRA-FOTO.jpg', alt: 'Qué se ve en la foto' }
      // Un video propio:  { tipo: 'video', src: 'img/comunidad/NOMBRE-DEL-VIDEO.mp4', poster: 'img/comunidad/IMAGEN-DE-PORTADA.jpg' }
      // Un video de YouTube:  { tipo: 'youtube', id: 'CODIGO' }   (lo que va después de v= en la dirección)
    ]
  },
  <<< FIN DE LA PLANTILLA */

  /* ---- Pegar acá abajo las actividades de la organización ---- */


  /* ---- CURSO ABIERTO (opcional) ----
     Anuncia un curso con inscripción abierta. Va en el tercer lugar del carrusel
     y se oculta solo pasado el "cierre". Abre la página de información del curso
     (no la ventana). Para usarlo, copiar el bloque y pegarlo fuera del comentario.

  {
    tipo: 'Curso',
    fecha: '2027-01-11',       // cuándo empieza
    cierre: '2027-01-08',      // último día para inscribirse
    titulo: 'Curso de verano: nombre del curso',
    lugar: 'Oficina Pakova · Córdoba 1330',
    texto: 'De qué se trata, días, horarios y cómo inscribirse.',
    link: 'cursos/alfabetizacion-digital.html',  // alfabetizacion-digital, english-for-qa, habilidades-blandas,
                                                 // programacion-web-inicial, testing-qa-automation,
                                                 // testing-qa-manual, testing-qa-videojuegos  (+ .html)
    medios: [
      { tipo: 'imagen', src: 'img/comunidad/oficina.avif', alt: 'Oficina Pakova' }
    ]
  },
  */

  /* ===========================================================================
     ZONA 2 · NOTAS DE PRENSA DE OTROS MEDIOS  (tarjeta "Prensa")
     ===========================================================================
     Noticias que publicó un medio sobre Pakova. La tarjeta es un enlace: al
     tocarla se abre la nota original en otra pestaña (no abre la ventana de
     Pakova). Se copia un bloque, se pega con coma y se cambian los datos:
       tipo    siempre 'Prensa'
       fecha   AAAA-MM-DD de la publicación
       titulo  título de la nota   ·   lugar  nombre del medio
       texto   resumen breve   ·   link  dirección de la nota (obligatorio)
       portada dirección de la foto de la nota (opcional; si falta, se ve la fecha)
     Atención: usar fotos de otro medio requiere su permiso. */
  {
    tipo: 'Prensa',
    fecha: '2026-10-13',
    titulo: 'Coca-Cola Andina marcó presencia en los Juegos Suramericanos Santa Fe 2026 con experiencias, hidratación y una propuesta integral de sustentabilidad',
    lugar: 'Rosario3',
    texto: 'PAKOVA, asociación civil integrada por jóvenes de Villa Banana, participó de la propuesta de sustentabilidad y economía circular con juegos digitales sobre separación de residuos.',
    link: 'https://www.rosario3.com/informaciongeneral/coca-cola-andina-marco-presencia-en-los-juegos-suramericanos-santa-fe-2026-con-experiencias-hidratacion-y-una-propuesta-integral-de-sustentabilidad-20261013-0052.html',
    portada: 'https://www.rosario3.com/export/sites/rosario3/img/2026/10/13/coca_cola_en_los_juegos_1.jpg'
  },
  {
    tipo: 'Prensa',
    fecha: '2023-11-19',
    titulo: 'Santa Fe sigue marcando hitos: se incorporan nuevos talentos a la Economía del Conocimiento',
    lugar: 'Rosario3',
    texto: 'Entrega de tarjetas para comprar computadoras a quienes terminaron Argentina Programa 4.0, con un conversatorio sobre el sector IT en el Polo Tecnológico de Rosario. Participó Anselmo Valenzuela, fundador y capacitador de Pakova Testing.',
    link: 'https://www.rosario3.com/informaciongeneral/Santa-Fe-sigue-marcando-hitos-se-incorporan-nuevos-talentos-a-la-Economia-del-Conocimiento-20231118-0023.html',
    portada: 'https://www.rosario3.com/export/sites/rosario3/img/2023/11/18/whatsapp_image_2023-11-18_at_12_12_45_1.jpeg'
  },
  {
    tipo: 'Prensa',
    fecha: '2026-11-18',
    titulo: 'El Cultural Fontanarrosa convoca a un laboratorio lúdico de cultura hacker',
    lugar: 'Rosario3',
    texto: 'Glitch!, un laboratorio lúdico inspirado en las salas de escape para adolescentes y jóvenes, cuenta con la participación de Pakova Testing.',
    link: 'https://www.rosario3.com/informaciongeneral/gratis-el-cultural-fontanarrosa-convoca-a-un-laboratorio-ludico-de-cultura-hacker-20261118-0011.html',
    portada: 'https://www.rosario3.com/__export/1795004327728/sites/rosario3/img/2026/11/18/tecnologxa.jpg'
  }
];

(() => {
  const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const DIA_MS = 86400000;

  const esc = (t) =>
    String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const icono = {
    lugar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    flecha: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M10.5 5.5 15 10l-4.5 4.5"/></svg>',
    agenda: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16M12 13v4M10 15h4"/></svg>'
  };

  const hoy = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  };
  const aFecha = (iso) => {
    const [a, m, d] = iso.split('-').map(Number);
    return new Date(a, m - 1, d);
  };
  const partes = (iso) => {
    const [a, m, d] = iso.split('-').map(Number);
    return { dia: String(d).padStart(2, '0'), mes: MESES[m - 1], anio: a };
  };

  /* "Hoy", "Mañana", "Faltan 12 días" o "Realizado" / "Publicado" */
  const cuenta = (e) => {
    const dias = Math.round((aFecha(e.fecha) - hoy()) / DIA_MS);
    if (dias < 0) return e.tipo === 'Prensa' ? 'Publicado' : 'Realizado';
    if (dias === 0) return 'Hoy';
    if (dias === 1) return 'Mañana';
    return `Faltan ${dias} días`;
  };

  /* Link de Google Calendar (evento de día completo) */
  const linkAgenda = (e) => {
    const ini = e.fecha.replace(/-/g, '');
    const fin = new Date(aFecha(e.fecha).getTime() + DIA_MS);
    const finTxt = `${fin.getFullYear()}${String(fin.getMonth() + 1).padStart(2, '0')}${String(fin.getDate()).padStart(2, '0')}`;
    const p = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${e.titulo} · Pakova`,
      dates: `${ini}/${finTxt}`,
      details: e.texto || '',
      location: e.lugar || ''
    });
    return `https://calendar.google.com/calendar/render?${p}`;
  };

  /* Agenda: primero los próximos (más cercano primero), después los pasados */
  const ordenarAgenda = (lista) => {
    const t = hoy();
    const prox = lista.filter((e) => aFecha(e.fecha) >= t).sort((a, b) => a.fecha.localeCompare(b.fecha));
    const pasados = lista.filter((e) => aFecha(e.fecha) < t).sort((a, b) => b.fecha.localeCompare(a.fecha));
    return prox.concat(pasados);
  };

  /* Portada de un evento con fotos: "portada" o la primera imagen (o el póster del video) */
  const portadaDe = (e) => {
    const yt = (e.medios || []).find((x) => x.tipo === 'youtube');
    if (yt && !e.portada && e.medios[0] === yt) return `https://img.youtube.com/vi/${yt.id}/hqdefault.jpg`;
    if (e.portada) return e.portada;
    const m = e.medios.find((x) => x.tipo !== 'video') || e.medios[0];
    return m.tipo === 'video' ? m.poster || '' : m.src;
  };

  /* Nota publicada por un medio: la tarjeta es un enlace */
  const esNota = (e) => e.tipo === 'Prensa' && !!e.link;

  /* La misma tarjeta para prensa y eventos. Sin foto, la fecha ocupa su lugar */
  const tarjetaHTML = (e, i) => {
    const f = partes(e.fecha);
    const conFotos = e.medios && e.medios.length;
    const img = conFotos ? portadaDe(e) : e.portada;
    return `
      <li style="--i:${i}">
        ${esNota(e)
          ? `<a class="pk-ev__foto pk-ev__foto--nota" href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">`
          : `<button type="button" class="pk-ev__foto" data-evento="${EVENTOS.indexOf(e)}" aria-haspopup="dialog">`}
          ${img
            ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async" />`
            : `<span class="pk-ev__fecha" aria-hidden="true"><b>${f.dia}</b><span>${f.mes}</span></span>`}
          <span class="pk-ev__chip${e.tipo === 'Prensa' ? '' : ' pk-ev__chip--nosotros'}">${e.tipo === 'Prensa' ? 'Prensa' : 'Nosotros'}</span>
          <span class="pk-ev__pie">
            <time datetime="${esc(e.fecha)}">${e.tipo === 'Curso' ? 'Empieza ' : ''}${f.dia} ${f.mes} ${f.anio}</time>
            <strong>${esc(e.titulo)}</strong>
            ${e.lugar ? `<small>${esc(e.lugar)}</small>` : ''}
          </span>
          <span class="pk-ev__ver">${esNota(e) ? 'Ver nota' : conFotos ? 'Ver galería' : 'Ver más'}</span>
        ${esNota(e) ? '</a>' : '</button>'}
      </li>`;
  };

  /* Botones que muestra la ventana de cada evento */
  const accionesDe = (e) => {
    const acciones = [];
    if (e.link && e.tipo === 'Curso') {
      acciones.push(`<a class="pk-ev__btn" href="${esc(e.link)}">Ver información del curso${icono.flecha}</a>`);
    } else if (e.link) {
      acciones.push(`<a class="pk-ev__btn" href="${esc(e.link)}" target="_blank" rel="noopener noreferrer">Abrir enlace${icono.flecha}</a>`);
    }
    if (aFecha(e.fecha) >= hoy() && e.tipo !== 'Prensa') {
      acciones.push(`<a class="pk-ev__btn pk-ev__btn--linea" href="${esc(linkAgenda(e))}" target="_blank" rel="noopener noreferrer">${icono.agenda}Agendar</a>`);
    }
    return acciones.join('');
  };

  const init = () => {
    const seccion = document.getElementById('prensa');
    const mosaico = document.getElementById('pk-ev-mosaico');
    const filtros = document.getElementById('pk-prensa-filtros');
    const carrusel = document.getElementById('pk-ev-carrusel');
    const prev = document.getElementById('pk-ev-prev');
    const next = document.getElementById('pk-ev-next');
    const puntos = document.getElementById('pk-ev-puntos');
    if (!seccion || !mosaico) return;

    /* ---- Vistas (una por botón) ----
       · Prensa: notas de prensa y actividades con fotos o videos (vista inicial).
       · Próximos eventos: eventos y talleres que todavía no tienen fotos.
       Un botón no se muestra si no tiene nada para mostrar. */
    const conMedios = (e) => e.medios && e.medios.length;
    /* Los cursos no van en las listas: ocupan el lugar de "Próximamente" */
    const esCurso = (e) => e.tipo === 'Curso';
    const abierto = (e) => aFecha(e.cierre || e.fecha) >= hoy();
    const esPrensa = (e) => !esCurso(e) && (conMedios(e) || e.tipo === 'Prensa');
    const VISTAS = [
      { id: 'prensa', texto: 'Prensa', items: () => EVENTOS.filter(esPrensa) },
      { id: 'proximos', texto: 'Próximos eventos', items: () => EVENTOS.filter((e) => !esPrensa(e) && !esCurso(e)) }
    ].filter((v) => v.items().length);

    /* ---- Carrusel (el mismo en las dos vistas) ---- */
    const INTERVALO = 4500; /* cada cuánto avanza solo (ms) */
    const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fotos = () => [...mosaico.querySelectorAll('li')];
    const porVista = () => {
      const f = fotos();
      return f.length ? Math.max(1, Math.round(mosaico.clientWidth / f[0].getBoundingClientRect().width)) : 1;
    };
    const ultimo = () => Math.max(0, fotos().length - porVista());
    const actual = () => {
      let mejor = 0, dist = Infinity;
      fotos().forEach((el, i) => {
        const d = Math.abs(el.offsetLeft - mosaico.offsetLeft - mosaico.scrollLeft);
        if (d < dist) { dist = d; mejor = i; }
      });
      return mejor;
    };
    const ir = (i) => {
      const f = fotos();
      if (!f.length) return;
      const max = ultimo();
      const n = i > max ? 0 : i < 0 ? max : i; /* da la vuelta en los extremos */
      mosaico.scrollTo({ left: f[n].offsetLeft - mosaico.offsetLeft, behavior: sinMovimiento.matches ? 'auto' : 'smooth' });
    };
    const pintarPuntos = () => {
      if (!puntos) return;
      const cant = ultimo() + 1;
      carrusel.classList.toggle('is-estatico', cant <= 1);
      if (puntos.children.length !== cant) {
        puntos.innerHTML = Array.from({ length: cant }, (_, i) =>
          `<button type="button" class="pk-ev__punto" data-i="${i}" aria-label="Ir a la foto ${i + 1}"></button>`).join('');
      }
      const a = Math.min(actual(), cant - 1);
      [...puntos.children].forEach((b, i) => (i === a ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    };
    /* Avance automático: se frena con el mouse o el foco encima, mientras lo
       deslizan, con la sección fuera de pantalla o si se pidió menos movimiento */
    const estado = { encima: false, tocando: false, fuera: false };
    let timer = null;
    const reiniciar = () => {
      clearInterval(timer);
      timer = null;
      const pausado = estado.encima || estado.tocando || estado.fuera || document.hidden || sinMovimiento.matches;
      if (!pausado && ultimo() > 0) timer = setInterval(() => ir(actual() + 1), INTERVALO);
    };
    prev.addEventListener('click', () => { ir(actual() - 1); reiniciar(); });
    next.addEventListener('click', () => { ir(actual() + 1); reiniciar(); });
    puntos.addEventListener('click', (ev) => {
      const b = ev.target.closest('.pk-ev__punto');
      if (b) { ir(Number(b.dataset.i)); reiniciar(); }
    });
    mosaico.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); ir(actual() + 1); reiniciar(); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); ir(actual() - 1); reiniciar(); }
    });
    let esperaScroll = null;
    mosaico.addEventListener('scroll', () => { clearTimeout(esperaScroll); esperaScroll = setTimeout(pintarPuntos, 80); }, { passive: true });
    window.addEventListener('resize', pintarPuntos);
    carrusel.addEventListener('mouseenter', () => { estado.encima = true; reiniciar(); });
    carrusel.addEventListener('mouseleave', () => { estado.encima = false; reiniciar(); });
    carrusel.addEventListener('focusin', (ev) => { estado.encima = ev.target.matches(':focus-visible'); reiniciar(); });
    carrusel.addEventListener('focusout', () => { estado.encima = false; reiniciar(); });
    let esperaToque = null;
    mosaico.addEventListener('touchstart', () => { clearTimeout(esperaToque); estado.tocando = true; reiniciar(); }, { passive: true });
    mosaico.addEventListener('touchend', () => { esperaToque = setTimeout(() => { estado.tocando = false; reiniciar(); }, 3000); }, { passive: true });
    document.addEventListener('visibilitychange', reiniciar);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { estado.fuera = !en.isIntersecting; reiniciar(); }).observe(carrusel);
    }

    const armar = (id) => {
      const v = VISTAS.find((x) => x.id === id) || VISTAS[0];
      if (!v) {
        mosaico.innerHTML = '<li class="pk-ev__vacio">Pronto vamos a compartir novedades. ¡Seguinos en redes!</li>';
        return;
      }
      const items = v.id === 'prensa' ? v.items().sort((a, b) => b.fecha.localeCompare(a.fecha)) : ordenarAgenda(v.items());
      const tarjetas = items.map(tarjetaHTML);
      /* Cursos abiertos (tipo 'Curso'): van en el tercer lugar de Prensa, para que
         se vean sin deslizar en computadora */
      const cursos = EVENTOS.filter((e) => esCurso(e) && abierto(e)).sort((x, y) => x.fecha.localeCompare(y.fecha));
      if (v.id === 'prensa') tarjetas.splice(2, 0, ...cursos.map(tarjetaHTML));
      mosaico.innerHTML = tarjetas.join('');
      mosaico.scrollLeft = 0;
      pintarPuntos();
      reiniciar();
    };

    /* ---- Actividades propias: abren visor-medios.js (las notas son enlaces) ---- */
    mosaico.addEventListener('click', (ev) => {
      const b = ev.target.closest('button.pk-ev__foto');
      if (!b) return;
      const e = EVENTOS[Number(b.dataset.evento)];
      if (!window.pkAbrirMedios) return;
      window.pkAbrirMedios(e, b, { acciones: accionesDe(e) });
    });

    /* ---- Botones ---- */
    if (filtros && VISTAS.length > 1) {
      filtros.innerHTML = VISTAS
        .map((v, i) => `<button type="button" class="pk-prensa__filtro" data-vista="${v.id}" aria-pressed="${i === 0}">${esc(v.texto)}</button>`)
        .join('');
      filtros.addEventListener('click', (ev) => {
        const b = ev.target.closest('.pk-prensa__filtro');
        if (!b) return;
        filtros.querySelectorAll('.pk-prensa__filtro').forEach((f) => f.setAttribute('aria-pressed', String(f === b)));
        armar(b.dataset.vista);
      });
    } else if (filtros) {
      filtros.hidden = true;
    }

    armar('prensa');
  };

  /* ---- Lectura de la planilla (ver PLANILLA_URL arriba) ---- */
  const csv = (texto) => {
    const filas = [];
    let fila = [], campo = '', entre = false;
    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];
      if (entre) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') entre = false;
        else campo += c;
      } else if (c === '"') entre = true;
      else if (c === ',') { fila.push(campo); campo = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && texto[i + 1] === '\n') i++;
        fila.push(campo); campo = '';
        if (fila.some((x) => x.trim())) filas.push(fila);
        fila = [];
      } else campo += c;
    }
    fila.push(campo);
    if (fila.some((x) => x.trim())) filas.push(fila);
    return filas;
  };
  const sinTildes = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const fechaISO = (t) => {
    t = String(t || '').trim();
    let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (!m) { const d = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (d) m = [0, d[3], d[2], d[1]]; }
    if (!m) return '';
    return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
  };
  const medioDe = (url) => {
    url = url.trim();
    let m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return { tipo: 'youtube', id: m[1], poster: `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` };
    m = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]+)/);
    if (m) return { tipo: 'imagen', src: `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1600` };
    if (/^https?:\/\//i.test(url) || /^[\w./-]+$/.test(url)) {
      if (/\.(mp4|webm|ogv)(\?|$)/i.test(url)) return { tipo: 'video', src: url };
      return { tipo: 'imagen', src: url };
    }
    return null;
  };
  const leerPlanilla = async () => {
    if (!PLANILLA_URL) return null;
    try {
      const r = await fetch(PLANILLA_URL, { cache: 'no-cache' });
      if (!r.ok) return null;
      const filas = csv(await r.text());
      if (filas.length < 2) return null;
      const cols = filas[0].map(sinTildes);
      const lista = [];
      filas.slice(1).forEach((f) => {
        const dato = (n) => (f[cols.indexOf(n)] || '').trim();
        const fecha = fechaISO(dato('fecha'));
        const titulo = dato('titulo');
        if (!fecha || !titulo) return; /* una fila incompleta se ignora */
        const medios = dato('medios').split(/[\n,]+/).map(medioDe).filter(Boolean);
        const ev = { tipo: dato('tipo') || 'Evento', fecha, titulo, lugar: dato('lugar'), texto: dato('texto'), link: dato('link') };
        if (medios.length) ev.medios = medios;
        if (dato('cierre')) ev.cierre = fechaISO(dato('cierre'));
        if (dato('portada')) ev.portada = (medioDe(dato('portada')) || {}).src;
        lista.push(ev);
      });
      return lista;
    } catch (e) {
      return null; /* sin conexión o planilla mal publicada: queda la lista de respaldo */
    }
  };

  const arrancar = async () => {
    const lista = await leerPlanilla();
    if (lista) EVENTOS = lista;
    init();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
