/* =============================================================================
   VENTANA DE EVENTOS (fotos, videos, texto y botones)

   No tiene datos propios: lo usa prensa-eventos.js. Cada tarjeta llama a
   window.pkAbrirMedios(evento, boton, { estado, acciones }). Si el evento no
   tiene fotos ni videos, en su lugar se muestra la fecha en grande.
   Cómo cargar los medios: ver el comentario de arriba de prensa-eventos.js.

   La ventana es un <dialog> con el isotipo de Pakova (vector animado), y: flechas, miniaturas, contador, deslizar con
   el dedo, teclado (← → Esc) y videos que se pausan al cambiar de archivo.
   Estilos: visor-medios.css. Se carga antes que prensa-eventos.js.
   ========================================================================== */

(() => {
  const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cuando = (f) => { const [a, m, d] = f.split('-'); return `${d} ${MESES[Number(m) - 1]} ${a}`; };

  /* ---- Ventana ---- */
  const dlg = document.createElement('dialog');
  dlg.className = 'pk-gal__modal';
  dlg.setAttribute('aria-label', 'Galería del evento');
  dlg.innerHTML = `<div class="pk-gal__top"><span class="pk-gal__logo logo-oficial" role="img" aria-label="Pakova"></span><div class="pk-gal__tit"><span class="pk-gal__tipo"></span><strong class="pk-gal__mt"></strong><small class="pk-gal__ml"></small></div>
      <button type="button" class="pk-gal__x" aria-label="Cerrar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div>
    <div class="pk-ev__fecha pk-gal__fecha" aria-hidden="true"></div>
    <div class="pk-gal__visor" aria-roledescription="carrusel">
      <button type="button" class="pk-gal__flecha pk-gal__flecha--prev" aria-label="Anterior"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5"/></svg></button>
      <div class="pk-gal__pista"></div>
      <button type="button" class="pk-gal__flecha pk-gal__flecha--next" aria-label="Siguiente"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5"/></svg></button>
    </div>
    <div class="pk-gal__info"><p class="pk-gal__texto"></p><div class="pk-gal__acciones"></div></div>
    <div class="pk-gal__pie"><span class="pk-gal__num" aria-live="polite"></span><div class="pk-gal__mini"></div>
      <div class="pk-gal__redes"><span class="pk-gal__redes-txt">Seguinos en nuestras redes</span><span class="pk-gal__redes-iconos"></span></div></div>`;
  /* Redes: se copian los links de la cabecera (.pk-h-redes en index.html), así
     hay un solo lugar donde cambiar las direcciones */
  const redes = dlg.querySelector('.pk-gal__redes-iconos');
  document.querySelectorAll('.pk-h-redes__a').forEach((a) => {
    const c = a.cloneNode(true);
    c.className = 'pk-gal__red';
    redes.appendChild(c);
  });
  if (!redes.children.length) dlg.querySelector('.pk-gal__redes').hidden = true;
  document.body.appendChild(dlg);

  const pista = dlg.querySelector('.pk-gal__pista');
  const mini = dlg.querySelector('.pk-gal__mini');
  const num = dlg.querySelector('.pk-gal__num');
  let actual = 0, total = 0, abridor = null, scrollTimer;

  /* Al cambiar de archivo se pausan los videos; el de YouTube se recarga (única forma de frenarlo sin su API) */
  const pausar = () => {
    pista.querySelectorAll('video').forEach((v) => v.pause());
    pista.querySelectorAll('iframe').forEach((f) => { f.src = f.src; });
  };
  const ir = (n, suave = true) => {
    if (!total) return;
    actual = (n + total) % total;
    const w = pista.clientWidth;
    pista.scrollTo({ left: actual * w, behavior: suave ? 'smooth' : 'auto' });
    marcar();
  };
  const marcar = () => {
    num.textContent = `${actual + 1} / ${total}`;
    [...mini.children].forEach((b, i) => { b.classList.toggle('is-on', i === actual); b.setAttribute('aria-current', i === actual ? 'true' : 'false'); });
    pista.querySelectorAll('.pk-gal__slide').forEach((s, i) => s.setAttribute('aria-hidden', i === actual ? 'false' : 'true'));
    const el = mini.children[actual];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };

  const abrir = (e, origen, extra = {}) => {
    abridor = origen;
    /* Una nota sin galería muestra su portada, si tiene */
    const medios = e.medios || (e.portada ? [{ tipo: 'imagen', src: e.portada }] : []);
    total = medios.length;
    /* El isotipo es vector (logo-dibujo.js): se ve nítido a cualquier tamaño y su
       animación (logo.css) arranca de nuevo cada vez que se abre */
    if (typeof LOGO_PAKOVA === 'string') dlg.querySelector('.pk-gal__logo').innerHTML = LOGO_PAKOVA;
    dlg.querySelector('.pk-gal__tipo').textContent = e.tipo === 'Prensa' ? 'Prensa' : 'Nosotros';
    dlg.querySelector('.pk-gal__mt').textContent = e.titulo;
    dlg.querySelector('.pk-gal__ml').textContent = [cuando(e.fecha), e.lugar].filter(Boolean).join(' · ');
    const [, mes, dia] = e.fecha.split('-');
    dlg.querySelector('.pk-gal__fecha').innerHTML = `<b>${dia}</b><span>${MESES[Number(mes) - 1]}</span>`;
    dlg.querySelector('.pk-gal__texto').textContent = e.texto || '';
    dlg.querySelector('.pk-gal__acciones').innerHTML = extra.acciones || '';
    dlg.setAttribute('aria-label', e.titulo);
    dlg.classList.toggle('sin-medios', !total);
    pista.innerHTML = medios.map((m, k) => `<figure class="pk-gal__slide" role="group" aria-roledescription="diapositiva" aria-label="${k + 1} de ${total}">${
      m.tipo === 'youtube'
        ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(m.id)}?rel=0" title="Video de ${esc(e.titulo)}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`
      : m.tipo === 'video'
        ? `<video src="${esc(m.src)}" ${m.poster ? `poster="${esc(m.poster)}"` : ''} controls playsinline preload="metadata"></video>`
        : `<img src="${esc(m.src)}" alt="${esc(m.alt || e.titulo)}" decoding="async" />`}</figure>`).join('');
    mini.innerHTML = medios.map((m, k) => `<button type="button" aria-label="Ir al archivo ${k + 1}${m.tipo === 'video' || m.tipo === 'youtube' ? ' (video)' : ''}">${
      m.tipo === 'video' || m.tipo === 'youtube' ? (m.poster ? `<img src="${esc(m.poster)}" alt="" />` : '') + '<span class="pk-gal__play">▶</span>' : `<img src="${esc(m.src)}" alt="" />`}</button>`).join('');
    dlg.classList.toggle('es-uno', total < 2);
    document.documentElement.classList.add('pk-gal-abierta');
    dlg.showModal();
    if (total) ir(0, false);
  };
  const cerrar = () => dlg.close();

  dlg.addEventListener('close', () => {
    pausar();
    pista.innerHTML = '';
    document.documentElement.classList.remove('pk-gal-abierta');
    if (abridor) abridor.focus();
  });
  dlg.addEventListener('click', (ev) => {
    if (ev.target === dlg || ev.target.closest('.pk-gal__x')) return cerrar();
    if (ev.target.closest('.pk-gal__flecha--prev')) { pausar(); return ir(actual - 1); }
    if (ev.target.closest('.pk-gal__flecha--next')) { pausar(); return ir(actual + 1); }
    const m = ev.target.closest('.pk-gal__mini button');
    if (m) { pausar(); ir([...mini.children].indexOf(m)); }
  });
  dlg.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowLeft') { pausar(); ir(actual - 1); }
    else if (ev.key === 'ArrowRight') { pausar(); ir(actual + 1); }
  });
  /* Al deslizar con el dedo o el trackpad, se actualiza el número */
  pista.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const n = Math.round(pista.scrollLeft / (pista.clientWidth || 1));
      if (n !== actual && n >= 0 && n < total) { pausar(); actual = n; marcar(); }
    }, 90);
  }, { passive: true });
  window.addEventListener('resize', () => { if (dlg.open) ir(actual, false); });
  /* Lo usa prensa-eventos.js: window.pkAbrirMedios(evento, botónQueLoAbrió) */
  window.pkAbrirMedios = abrir;
})();
