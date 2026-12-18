/* ==========================================================================
   PÁGINAS DE CURSO · Animaciones e índice de secciones
   ========================================================================== */

(function () {
  var sinMovimiento = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  var hayObservador = "IntersectionObserver" in window;

  /* ------------------------------------------------------------------------
     1. Revelar listas con entrada escalonada
     ------------------------------------------------------------------------ */

  var listas = document.querySelectorAll(".revelar");

  if (!sinMovimiento && hayObservador) {
    listas.forEach(function (lista) {
      Array.prototype.forEach.call(lista.children, function (item, i) {
        item.style.setProperty("--retraso", i * 85 + "ms");
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Animación de entrada de cada sección
     ------------------------------------------------------------------------ */

  var bloques = document.querySelectorAll(".animar");

  if (!sinMovimiento && hayObservador) {
    document.documentElement.classList.add("js-anim");

    var observadorBloques = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("visible");
          observadorBloques.unobserve(entrada.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    bloques.forEach(function (bloque) {
      observadorBloques.observe(bloque);
    });
  }

  /* ------------------------------------------------------------------------
     3. Revelar listas cuando entran en pantalla
     ------------------------------------------------------------------------ */

  if (!sinMovimiento && hayObservador) {
    var observadorListas = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) return;
          entrada.target.classList.add("visible");
          observadorListas.unobserve(entrada.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    listas.forEach(function (lista) {
      observadorListas.observe(lista);
    });
  }

  /* ------------------------------------------------------------------------
     4. Barra de progreso e índice de secciones
     ------------------------------------------------------------------------ */

  var barra = document.querySelector(".progreso");
  var indice = document.querySelector(".indice");
  var enlaces = Array.prototype.slice.call(
    document.querySelectorAll(".indice__enlace")
  );

  if (!barra || !indice || !enlaces.length) return;

  var secciones = enlaces.map(function (enlace) {
    return document.querySelector(enlace.getAttribute("href"));
  });

  var pendiente = false;

  function actualizar() {
    pendiente = false;

    // Progreso de lectura
    var recorrido = document.documentElement.scrollHeight - window.innerHeight;
    var avance = recorrido > 0 ? window.scrollY / recorrido : 0;
    barra.style.transform = "scaleX(" + Math.min(avance, 1) + ")";

    // El índice aparece después de la portada
    indice.classList.toggle("visible", window.scrollY > 260);

    // Sección activa: la última que ya pasó el tercio superior de la pantalla
    var referencia = window.scrollY + window.innerHeight * 0.35;
    var activa = null;

    secciones.forEach(function (seccion) {
      if (!seccion) return;
      var inicio = seccion.getBoundingClientRect().top + window.scrollY;
      if (inicio <= referencia) activa = seccion;
    });

    enlaces.forEach(function (enlace, i) {
      var esActiva = secciones[i] === activa;
      enlace.classList.toggle("activo", esActiva);
      if (esActiva) {
        enlace.setAttribute("aria-current", "true");
      } else {
        enlace.removeAttribute("aria-current");
      }
    });
  }

  function pedirActualizacion() {
    if (pendiente) return;
    pendiente = true;
    window.requestAnimationFrame(actualizar);
  }

  window.addEventListener("scroll", pedirActualizacion, { passive: true });
  window.addEventListener("resize", pedirActualizacion);
  actualizar();

  /* ------------------------------------------------------------------------
     5. Título: foco de luz que sigue al cursor
     ------------------------------------------------------------------------ */

  var titulo = document.querySelector(".titulo");
  var puedeHover = window.matchMedia("(hover: hover)").matches;

  if (titulo && puedeHover && !sinMovimiento) {
    var palabras = titulo.querySelectorAll(".titulo__palabra");
    var enCurso = false;
    var ultimo = null;

    titulo.addEventListener("pointermove", function (e) {
      ultimo = e;
      if (enCurso) return;
      enCurso = true;
      window.requestAnimationFrame(function () {
        enCurso = false;
        palabras.forEach(function (p) {
          var r = p.getBoundingClientRect();
          p.style.setProperty("--mx", ultimo.clientX - r.left + "px");
          p.style.setProperty("--my", ultimo.clientY - r.top + "px");
        });
      });
    });

    titulo.addEventListener("pointerleave", function () {
      palabras.forEach(function (p) {
        p.style.removeProperty("--mx");
        p.style.removeProperty("--my");
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Números del hero: cuentan hasta su valor al cargar
     ------------------------------------------------------------------------ */

  if (!sinMovimiento) {
    document.querySelectorAll("[data-contar]").forEach(function (el) {
      var meta = parseInt(el.getAttribute("data-contar"), 10);
      var inicio = null;
      var duracion = 1100;

      function paso(t) {
        if (inicio === null) inicio = t;
        var k = Math.min((t - inicio) / duracion, 1);
        var suave = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(meta * suave);
        if (k < 1) window.requestAnimationFrame(paso);
      }

      el.textContent = "0";
      window.requestAnimationFrame(paso);
    });
  }
})();

/* Programa por etapas: se muestran los módulos de una etapa por vez. Sin
   JavaScript quedan todas a la vista. */
(function () {
  var recorrido = document.querySelector(".recorrido");
  if (!recorrido) return;

  var enlaces = [].slice.call(recorrido.querySelectorAll(".camino a"));
  var etapas = [].slice.call(recorrido.querySelectorAll(".etapa"));

  function elegir(i) {
    etapas.forEach(function (etapa, n) {
      etapa.classList.toggle("elegida", n === i);
    });
    enlaces.forEach(function (a, n) {
      if (n === i) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  /* Un enlace directo a una etapa o a un módulo abre su etapa */
  function desdeHash() {
    if (!/^#(etapa|modulo)-\d+$|^#entrega-final$/.test(location.hash)) return;
    var destino = recorrido.querySelector(location.hash);
    if (destino) elegir(etapas.indexOf(destino.closest(".etapa")));
  }

  enlaces.forEach(function (a, n) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      elegir(n);
      if (window.innerWidth <= 860) etapas[n].scrollIntoView({ block: "start" });
    });
  });
  window.addEventListener("hashchange", desdeHash);

  recorrido.classList.add("con-etapas");
  elegir(0);
  desdeHash();
})();
