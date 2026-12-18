/* Barra lateral: lleva a cada parte de la página y muestra el avance de lectura.
   Los submenús y la sección iluminada siguen en principal.js. */
(function () {
  var barra = document.querySelector(".tech-sidebar");
  if (!barra) return;
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");

  function ir(destino, centrar) {
    /* "Inicio" lleva al tope real de la página (así se ve también la cabecera) */
    if (destino.id === "inicio") {
      window.scrollTo({ top: 0, behavior: quieto.matches ? "auto" : "smooth" });
      return;
    }
    /* Cursos y cada curso: cursos-posicion.js deja el abanico a la vista */
    if (destino.id === "cursos" || destino.id === "pk-slider") {
      clearTimeout(ir.ajuste);
      if (window.pkIrCursos && window.pkIrCursos()) return;
    }

    var opciones = {
      behavior: quieto.matches ? "auto" : "smooth",
      /* Si el destino es más alto que la pantalla, centrarlo cortaría su parte de arriba */
      block: centrar && destino.getBoundingClientRect().height <= window.innerHeight - 120 ? "center" : "start"
    };
    destino.scrollIntoView(opciones);
    /* Las imágenes que cargan en el camino pueden correr la página:
       al terminar se corrige la posición. */
    clearTimeout(ir.ajuste);
    ir.ajuste = setTimeout(function () {
      destino.scrollIntoView(opciones);
    }, 900);
  }
  ["wheel", "touchstart", "keydown"].forEach(function (evento) {
    window.addEventListener(evento, function () { clearTimeout(ir.ajuste); }, { passive: true });
  });

  /* "Cursos" y "Quiénes somos": además de abrir su submenú, van a la sección */
  barra.querySelectorAll(".tech-grupo__boton").forEach(function (boton) {
    boton.addEventListener("click", function () {
      if (boton.getAttribute("aria-expanded") !== "true") return;
      if (window.matchMedia("(max-width: 800px)").matches) return;
      var seccion = document.getElementById(boton.dataset.seccion);
      if (!seccion) return;
      history.replaceState(null, "", "#" + seccion.id);
      ir(seccion);
    });
  });

  barra.querySelectorAll('a[href^="#"]').forEach(function (enlace) {
    enlace.addEventListener("click", function (e) {
      var id = enlace.getAttribute("href").slice(1);
      /* Un curso puntual: se centra el carrusel, donde queda su tarjeta */
      var esCurso = enlace.hasAttribute("data-curso");
      var destino = document.getElementById(esCurso ? "pk-slider" : id);
      if (!destino) return;
      e.preventDefault();
      history.replaceState(null, "", "#" + id);
      if (destino.tagName === "DETAILS") destino.open = true;
      ir(destino, esCurso);
    });
  });

  var progreso = document.createElement("div");
  progreso.className = "barra-progreso";
  progreso.setAttribute("aria-hidden", "true");
  document.body.appendChild(progreso);
  function avance() {
    var total = document.documentElement.scrollHeight - window.innerHeight;
    progreso.style.transform = "scaleX(" + (total > 0 ? window.scrollY / total : 0) + ")";
  }
  window.addEventListener("scroll", avance, { passive: true });
  window.addEventListener("resize", avance);

  var celular = window.matchMedia("(max-width: 800px)");
  var raiz = document.documentElement.style;
  var grupos = [].slice.call(barra.querySelectorAll(".tech-grupo"));

  /* Botón "Menú" para celular */
  var boton = document.createElement("button");
  boton.type = "button";
  boton.className = "barra-boton";
  boton.setAttribute("aria-expanded", "false");
  boton.textContent = "\u2630 Menú";
  barra.insertBefore(boton, barra.querySelector("nav"));

  function menu(abierto) {
    barra.classList.toggle("abierta", abierto);
    boton.setAttribute("aria-expanded", String(abierto));
    boton.textContent = abierto ? "\u2715 Cerrar" : "\u2630 Menú";
  }
  boton.addEventListener("click", function () {
    menu(!barra.classList.contains("abierta"));
  });

  function cerrarSubmenus() {
    grupos.forEach(function (grupo) {
      grupo.classList.remove("is-open");
      grupo.querySelector(".tech-grupo__boton").setAttribute("aria-expanded", "false");
      grupo.querySelector(".tech-sub").hidden = true;
    });
  }

  /* La opción elegida de un submenú queda marcada. En celular además se
     cierra el menú; en computadora el submenú sigue a la vista */
  barra.querySelectorAll("nav a").forEach(function (enlace) {
    enlace.addEventListener("click", function () {
      barra.querySelectorAll(".tech-sub a").forEach(function (a) {
        a.classList.toggle("elegido", a === enlace);
      });
      /* En computadora, al elegir una opción que no es del submenú abierto,
         el submenú se cierra */
      if (!celular.matches && enlace.closest(".tech-sub")) return;
      cerrarSubmenus();
      menu(false);
    });
  });
  var logo = barra.querySelector(".tech-mark");
  if (logo) logo.addEventListener("click", cerrarSubmenus);
  document.addEventListener("click", function (e) {
    if (!celular.matches || barra.contains(e.target)) return;
    cerrarSubmenus();
    menu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") menu(false);
  });
  /* Solo al pasar de celular a computadora (o al revés): en los teléfonos
     "resize" salta al esconderse la barra del navegador */
  celular.addEventListener("change", function () {
    cerrarSubmenus();
    menu(false);
  });

  /* En celular, deja libre el alto de la barra cerrada al llegar a una sección */
  function alto() {
    if (!barra.classList.contains("abierta")) raiz.setProperty("--barra-alto", barra.offsetHeight + "px");
  }
  window.addEventListener("resize", alto);
  window.addEventListener("load", alto);
  alto();
  avance();
})();
