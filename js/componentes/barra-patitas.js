/* Dibuja las "patitas" de la barra lateral. Como en el roadmap de los cursos,
   las líneas se calculan según dónde quedó cada opción.
   El tramo amarillo avanza (o retrocede) al deslizarse por la página y
   también al elegir una opción del menú. */
(function () {
  var nav = document.querySelector(".tech-sidebar nav");
  if (!nav) return;

  var NS = "http://www.w3.org/2000/svg";
  var barraLateral = nav.closest(".tech-sidebar");
  var X = 10;          /* posición del tronco */
  var ORIGEN = 3;

  function nuevo(tipo, clase, padre) {
    var e = document.createElementNS(NS, tipo);
    e.setAttribute("class", clase);
    padre.appendChild(e);
    return e;
  }

  var svg = nuevo("svg", "patitas", nav);
  svg.setAttribute("aria-hidden", "true");
  var base = nuevo("g", "capa-base", svg);
  /* El tronco amarillo es siempre el mismo elemento, así avanza sin saltos */
  var tronco = nuevo("path", "camino-activo camino-tronco", svg);
  /* Igual para el tramo del submenú de Cursos: se alarga o se acorta hasta el
     curso que se está viendo, sin volver a dibujarse desde el principio */
  var subtronco = nuevo("path", "camino-activo camino-tronco camino-subtronco", svg);
  subtronco.style.visibility = "hidden";
  /* Capas, de abajo hacia arriba: líneas, tramo amarillo, ramas amarillas y,
     al final, los aros. Así ninguna línea queda encima de un círculo. */
  var ramas = nuevo("g", "capa-ramas", svg);
  var encima = nuevo("g", "capa-activa", svg);

  /* Posición dentro del menú, sin contar los desplazamientos de las animaciones */
  function caja(el) {
    var x = 0, y = 0, e = el;
    while (e && e !== nav) {
      x += e.offsetLeft;
      y += e.offsetTop;
      e = e.offsetParent;
    }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight, cy: y + el.offsetHeight / 2 };
  }

  /* Cada línea y cada aro se crea una sola vez y después solo se mueve. Así
     las animaciones no se reinician cada vez que la barra se acomoda */
  var piezas = {};
  var usadas = {};

  function pieza(clave, tipo, padre, clase, paso) {
    var e = piezas[clave];
    if (!e) {
      e = piezas[clave] = nuevo(tipo, clase, padre);
      if (tipo === "path") e.setAttribute("pathLength", "1");
      e.style.setProperty("--paso", paso || 0);
    }
    if (e.getAttribute("class") !== clase) e.setAttribute("class", clase);
    usadas[clave] = true;
    return e;
  }

  function trazo(clave, padre, clase, d, paso) {
    pieza(clave, "path", padre, clase, paso).setAttribute("d", d);
  }

  function nodo(clave, padre, clase, x, y, r, paso) {
    var c = pieza(clave, "circle", padre, clase, paso);
    c.setAttribute("cx", x);
    c.setAttribute("cy", y);
    c.setAttribute("r", r);
  }

  function limpiar() {
    Object.keys(piezas).forEach(function (clave) {
      if (usadas[clave]) return;
      piezas[clave].remove();
      delete piezas[clave];
    });
    usadas = {};
  }

  /* Rama que sale del tronco y dobla, redondeada, hacia la opción */
  function rama(x, y, hasta, desde) {
    var r = Math.min(10, Math.max(0, y - desde), Math.max(0, hasta - x));
    return "M" + x + " " + (y - r) + " Q" + x + " " + y + " " + (x + r) + " " + y + " H" + hasta;
  }

  var punto = null;      /* opción hasta donde llega el amarillo */
  var elegida = null;    /* opción recién elegida en el menú */

  function dibujar() {
    var opciones = [].map.call(nav.querySelectorAll(":scope > a, .tech-grupo__boton"), function (el) {
      return { el: el, c: caja(el) };
    });
    if (!opciones.length || !nav.offsetWidth) return;

    var activa = -1;
    opciones.forEach(function (o, i) {
      if (o.el.classList.contains("is-active")) activa = i;
    });

    var ultima = opciones[opciones.length - 1].c.cy;
    /* Tras un clic va directo a lo elegido, sin parar en cada sección que la
       página cruza en el camino */
    punto = elegida === null ? activa : elegida;

    var largo = ultima - 10 - ORIGEN;
    trazo("tronco", base, "pata pata--tronco", "M" + X + " " + ORIGEN + " V" + (ultima - 10), 0);
    opciones.forEach(function (o, i) {
      trazo("rama" + i, base, "pata", rama(X, o.c.cy, o.c.x - 1, ORIGEN), i);
    });

    var avance = punto < 0 ? 0 : Math.max(0, opciones[punto].c.cy - 10 - ORIGEN);
    tronco.setAttribute("d", "M" + X + " " + ORIGEN + " V" + (ultima - 10));
    tronco.style.strokeDasharray = largo + " " + largo;
    tronco.style.strokeDashoffset = largo - avance;
    tronco.style.visibility = punto < 0 ? "hidden" : "visible";
    if (punto > -1) {
      var a = opciones[punto];
      /* Pieza nueva por cada parada: la rama se dibuja al llegar el tronco */
      trazo("activa" + punto, ramas, "camino-activo camino-rama", rama(X, a.c.cy, a.c.x - 1, ORIGEN), punto);
    }

    nodo("origen", encima, "nodo--recorrido", X, ORIGEN, 4.6, 0);
    opciones.forEach(function (o, i) {
      var clase = i === punto ? "nodo--activo" : i < punto ? "nodo--recorrido" : "nodo";
      var clave = i === punto ? "meta" + i : "nodo" + i;
      nodo(clave, encima, clase, o.c.x - 1, o.c.cy, i === punto ? 5.6 : 4.6, i);
    });

    /* Submenú abierto: patitas más chicas que salen de su botón */
    var subUsado = false;
    [].forEach.call(nav.querySelectorAll(".tech-grupo.is-open"), function (grupo, g) {
      var id = grupo.querySelector(".tech-sub").id || "sub" + g;
      var boton = caja(grupo.querySelector(".tech-grupo__boton"));
      var x = boton.x + 12;
      var desde = boton.y + boton.h;
      /* En Cursos, el tema marcado es el de la tarjeta que se está viendo */
      var tarjetas = [].slice.call(document.querySelectorAll("#pk-lista .pk-course"));
      var cursoActivo = -1;
      tarjetas.forEach(function (t, i) { if (t.classList.contains("pk-activa")) cursoActivo = i; });
      var esCursos = grupo.querySelector(".tech-grupo__boton").dataset.seccion === "cursos" &&
        grupo.querySelector(".tech-grupo__boton").classList.contains("is-active");
      /* Al llegar al final de Cursos (la parte de Accenture) el tramo pasa a
         violeta y ya no queda marcado el último curso */
      var bloqueAcc = document.getElementById("accenture");
      var enAccenture = !!(esCursos && bloqueAcc && !bloqueAcc.classList.contains("cursos-oculto"));
      var enlaces = [].map.call(grupo.querySelectorAll(".tech-sub a"), function (el) {
        if (el.hasAttribute("data-curso")) {
          el.classList.toggle("elegido", esCursos && !enAccenture && Number(el.dataset.curso) === cursoActivo);
        } else if (el.classList.contains("tech-sub__accenture")) {
          el.classList.toggle("elegido", enAccenture);
        }
        return { el: el, c: caja(el) };
      });
      if (!enlaces.length) return;
      var ultimoSub = enlaces[enlaces.length - 1].c.cy - 10;
      trazo(id, base, "pata pata--sub pata--tronco", "M" + x + " " + desde + " V" + ultimoSub, 0);
      var marcado = -1;
      enlaces.forEach(function (e, i) {
        if (e.el.classList.contains("elegido")) marcado = i;
      });
      if (esCursos) {
        subUsado = true;
        var largoSub = Math.max(1, ultimoSub - desde);
        subtronco.setAttribute("d", "M" + x + " " + desde + " V" + ultimoSub);
        subtronco.style.strokeDasharray = largoSub + " " + largoSub;
        if (!subtronco.dataset.listo) {
          /* Primera vez que se ve: nace vacío, sin animar desde otro valor */
          subtronco.style.transition = "none";
          subtronco.style.strokeDashoffset = largoSub;
          void subtronco.getBoundingClientRect();
          subtronco.style.transition = "";
          subtronco.dataset.listo = "1";
        }
        var avanceSub = marcado < 0 ? 0 : Math.max(0, enlaces[marcado].c.cy - 10 - desde);
        subtronco.style.strokeDashoffset = largoSub - avanceSub;
        subtronco.style.visibility = marcado < 0 ? "hidden" : "visible";
        subtronco.classList.toggle("camino-accenture", marcado > -1 && enlaces[marcado].el.classList.contains("tech-sub__accenture"));
      }
      enlaces.forEach(function (e, i) {
        var fin = e.c.x + 7;
        var elegido = e.el.classList.contains("elegido");
        var violeta = elegido && e.el.classList.contains("tech-sub__accenture");
        trazo(id + "r" + i, base, "pata pata--sub", rama(x, e.c.cy, fin, desde), i);
        /* Solo la rama es nueva en cada parada; el tronco ya está dibujado */
        if (elegido) trazo(id + "e" + i, ramas, "camino-activo camino-rama" + (violeta ? " camino-accenture" : ""), rama(x, e.c.cy, fin, desde), 0);
        nodo(id + "n" + i + (elegido ? "e" : ""), encima, elegido ? "nodo--sub nodo--activo" + (violeta ? " nodo--accenture" : "") : "nodo--sub", fin, e.c.cy, 4, i);
      });
    });

    if (!nav.querySelector(".tech-grupo.is-open .tech-sub a[data-curso]")) {
      /* Submenú de Cursos cerrado: al abrirlo vuelve a nacer desde arriba */
      subtronco.style.visibility = "hidden";
      delete subtronco.dataset.listo;
    }
    limpiar();
  }

  var pendiente = false;
  function pedir() {
    if (pendiente) return;
    pendiente = true;
    setTimeout(function () {
      pendiente = false;
      dibujar();
    }, 20);
  }

  /* Un clic en el menú lleva el amarillo a esa opción (las de un submenú,
     a la sección que lo contiene) */
  var soltar;
  function liberar() {
    clearTimeout(soltar);
    if (elegida === null) return;
    elegida = null;
    pedir();
  }
  barraLateral.addEventListener("click", function (e) {
    var el = e.target.closest("nav a, nav button");
    if (!el) return;
    var grupo = el.closest(".tech-grupo");
    if (grupo) el = grupo.querySelector(".tech-grupo__boton");
    var opciones = [].slice.call(nav.querySelectorAll(":scope > a, .tech-grupo__boton"));
    var n = opciones.indexOf(el);
    if (n < 0) return;
    elegida = n;
    pedir();
    clearTimeout(soltar);
    soltar = setTimeout(liberar, 1800);
  }, true);
  /* Si el usuario se desliza por su cuenta, vuelve a seguir la página */
  window.addEventListener("wheel", liberar, { passive: true });
  window.addEventListener("touchmove", liberar, { passive: true });

  /* Cambia la sección actual (principal.js) o se abre un submenú */
  new MutationObserver(function (cambios) {
    if (cambios.some(function (c) { return !svg.contains(c.target); })) pedir();
  }).observe(nav, { subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });

  /* Otra tarjeta de curso al frente: el punto del submenú la sigue */
  var lista = document.getElementById("pk-lista");
  if (lista) {
    new MutationObserver(pedir).observe(lista, { subtree: true, attributes: true, attributeFilter: ["class"] });
  }

  /* Cambia la pestaña de Cursos (tarjetas / Accenture): cambia el color del tramo */
  var bloqueAccenture = document.getElementById("accenture");
  if (bloqueAccenture) {
    new MutationObserver(pedir).observe(bloqueAccenture, { attributes: true, attributeFilter: ["class"] });
  }

  /* Las opciones cambian de alto y de lugar: se acomodan las líneas */
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(pedir);
    ro.observe(nav);
    [].forEach.call(nav.querySelectorAll("a, button"), function (e) { ro.observe(e, { box: "border-box" }); });
  }
  barraLateral.addEventListener("transitionend", function (e) {
    if (!svg.contains(e.target)) pedir();
  });
  window.addEventListener("resize", pedir);
  window.addEventListener("load", pedir);
  /* Al cargar, los conectores se unen paso a paso; después ya no se repite */
  svg.classList.add("entrando");
  setTimeout(function () { svg.classList.remove("entrando"); }, 2200);
  if (document.fonts) document.fonts.ready.then(pedir);
  dibujar();
})();
