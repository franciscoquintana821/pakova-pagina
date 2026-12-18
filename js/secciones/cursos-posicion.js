/* Al ir a Cursos (menú, portada o pie), la página se ubica para que el abanico
   quede a la vista sin tener que bajar. No cambia el diseño: solo el punto
   donde se detiene la página. Solo en computadora. */
(function () {
  var seccion = document.getElementById("cursos");
  var grilla = document.getElementById("pk-lista");
  if (!seccion || !grilla) return;
  var ancho = window.matchMedia("(min-width: 801px)");
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ajuste;

  function destino() {
    var tarjeta = grilla.querySelector(".pk-course.pk-activa") || grilla.querySelector(".pk-course");
    var pestanas = seccion.querySelector(".cursos-pestanas");
    if (!tarjeta || !pestanas) return null;
    var arriba = seccion.getBoundingClientRect().top + window.scrollY;
    var g = grilla.getBoundingClientRect().top + window.scrollY;
    var enAbanico = getComputedStyle(grilla).overflowY === "visible";
    /* En el abanico la tarjeta del frente se dibuja 32 px más arriba */
    var fondo = g + (tarjeta.offsetParent === grilla ? tarjeta.offsetTop : 0) +
      tarjeta.offsetHeight - (enAbanico ? 32 : 0);
    var alto = window.innerHeight;
    /* Si entra con el título de la sección, se muestra desde el principio */
    if (fondo - arriba + 8 <= alto) return arriba;
    /* Si no, desde las pestañas; y como mínimo, la tarjeta completa */
    var y = pestanas.getBoundingClientRect().top + window.scrollY - 4;
    return Math.max(y, fondo + 8 - alto);
  }

  function ir() {
    var y = destino();
    if (y === null) return;
    var opciones = { top: y, behavior: quieto.matches ? "auto" : "smooth" };
    window.scrollTo(opciones);
    /* Las imágenes que cargan en el camino pueden correr la página */
    clearTimeout(ajuste);
    ajuste = setTimeout(function () {
      opciones.top = destino();
      window.scrollTo(opciones);
    }, 900);
  }
  ["wheel", "touchstart", "keydown"].forEach(function (evento) {
    window.addEventListener(evento, function () { clearTimeout(ajuste); }, { passive: true });
  });
  /* Al usar otro enlace, se abandona el ajuste pendiente */
  document.addEventListener("click", function () { clearTimeout(ajuste); }, true);

  /* barra-lateral.js lo usa para "Cursos" y para cada curso del submenú */
  window.pkIrCursos = function () {
    /* Si estaba abierta la pestaña de Accenture, se vuelve a las tarjetas */
    var primera = seccion.querySelector(".cursos-pestanas button");
    if (primera && primera.getAttribute("aria-selected") !== "true") primera.click();
    if (!ancho.matches) return false;
    setTimeout(ir, 0);
    return true;
  };

  /* Enlaces a Cursos de la portada y del pie */
  document.addEventListener("click", function (e) {
    var enlace = e.target.closest('a[href="#cursos"]');
    if (!enlace || enlace.closest(".tech-sidebar") || enlace.closest(".pk-acc__pasos")) return;
    if (window.pkIrCursos()) e.preventDefault();
  });

  if (location.hash === "#cursos") window.addEventListener("load", function () { window.pkIrCursos(); });
})();
