/* Portada: dos ventanas que se deslizan solas, con pestañas y botón de pausa */
(function () {
  var portada = document.querySelector('.pk-portada');
  if (!portada) return;
  var pista = portada.querySelector('.pk-portada__pista');
  var tabs = [].slice.call(portada.querySelectorAll('[role="tab"]'));
  var pausa = portada.querySelector('.pk-portada__pausa');
  var ventanas = [].slice.call(pista.children);
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var actual = 0;

  function marcar(i) {
    actual = i;
    tabs.forEach(function (t, n) {
      t.setAttribute('aria-selected', n === i);
      t.tabIndex = n === i ? 0 : -1;
    });
    ventanas.forEach(function (v, n) {
      v.inert = n !== i;   /* la que no se ve no recibe foco */
      v.classList.toggle('activa', n === i);
    });
    sincronizarMenu();
  }

  /* El menú lateral marca "Servicios" mientras se ve esa ventana (y "Inicio" cuando se ve la de Cursos) */
  function sincronizarMenu() {
    var servicios = document.querySelector('.tech-sidebar [data-portada="servicios"]');
    var inicio = document.querySelector('.tech-sidebar [data-seccion="inicio"]');
    var cursos = document.getElementById('cursos');
    if (!servicios || !inicio || !cursos) return;
    var arriba = cursos.getBoundingClientRect().top > window.innerHeight * 0.35;   /* mismo criterio que principal.js */
    var enServicios = arriba && actual === 1;
    servicios.classList.toggle('is-active', enServicios);
    if (enServicios) { servicios.setAttribute('aria-current', 'location'); inicio.classList.remove('is-active'); inicio.removeAttribute('aria-current'); }
    else { servicios.removeAttribute('aria-current'); if (arriba) { inicio.classList.add('is-active'); inicio.setAttribute('aria-current', 'location'); } }
  }

  function ir(i) {
    pista.scrollTo({ left: i * pista.clientWidth, behavior: quieto ? 'auto' : 'smooth' });
  }

  function pausar(si) {
    portada.classList.toggle('en-pausa', si);
    pausa.setAttribute('aria-pressed', si);
    pausa.setAttribute('aria-label', si ? 'Reanudar el deslizamiento' : 'Pausar el deslizamiento');
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { ir(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var n = (i + 1) % tabs.length;
      tabs[n].focus();
      ir(n);
    });
  });
  [].forEach.call(portada.querySelectorAll('.pk-portada__flecha'), function (f) {
    f.addEventListener('click', function () {
      ir((actual + Number(f.dataset.paso) + ventanas.length) % ventanas.length);
    });
  });
  pausa.addEventListener('click', function () {
    pausar(!portada.classList.contains('en-pausa'));
  });
  /* La barra de la pestaña marca el tiempo: cuando se llena, pasa de ventana */
  portada.addEventListener('animationend', function (e) {
    if (e.target.classList.contains('pk-portada__avance')) ir((actual + 1) % ventanas.length);
  });
  pista.addEventListener('scroll', function () {
    var i = Math.round(pista.scrollLeft / pista.clientWidth);
    if (i !== actual) marcar(i);
  }, { passive: true });
  /* principal.js actualiza el menú en el cuadro siguiente al scroll: se corrige un cuadro después */
  window.addEventListener('scroll', function () {
    requestAnimationFrame(function () { requestAnimationFrame(sincronizarMenu); });
  }, { passive: true });
  window.addEventListener('resize', function () {
    pista.scrollLeft = actual * pista.clientWidth;
  });
  /* Fuera de la vista no avanza */
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entradas) {
      portada.classList.toggle('fuera', !entradas[0].isIntersecting);
    }, { threshold: 0.35 }).observe(pista);
  }

  /* En celular no hay header: el botón de colaboración pasa a la ventana de cursos */
  var colabora = document.getElementById('pk-colabora');
  var cabecera = colabora && colabora.parentNode;
  var acciones = portada.querySelector('.pk-acciones');
  var celular = window.matchMedia('(max-width: 800px)');
  function ubicarColabora() {
    if (celular.matches) acciones.appendChild(colabora);
    else cabecera.appendChild(colabora);
  }
  if (colabora && acciones) {
    ubicarColabora();
    celular.addEventListener('change', ubicarColabora);
  }

  /* "Servicios" en la barra lateral: muestra esa ventana y la deja quieta */
  [].forEach.call(document.querySelectorAll('[data-portada="servicios"]'), function (enlace) {
    enlace.addEventListener('click', function () {
      pausar(true);
      ir(1);
    });
  });

  /* Cada curso de la lista lleva a su tarjeta en la sección Cursos.
     principal.js ya elige el curso (data-curso); acá solo se baja hasta él */
  [].forEach.call(portada.querySelectorAll('.pk-hero__list a[data-curso]'), function (enlace) {
    enlace.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      history.replaceState(null, '', '#cursos');
      if (window.pkIrCursos && window.pkIrCursos()) return;
      var tarjetas = document.getElementById('pk-slider') || document.getElementById('cursos');
      tarjetas.scrollIntoView({
        behavior: quieto ? 'auto' : 'smooth',
        block: tarjetas.getBoundingClientRect().height <= window.innerHeight - 120 ? 'center' : 'start'
      });
    });
  });

  marcar(0);
  pausar(quieto);   /* con "reducir movimiento" arranca en pausa */
})();
