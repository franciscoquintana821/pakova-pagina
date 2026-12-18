/* Ajustes para celular: botones flotantes, pestañas de Quiénes somos y
   carrusel del Recorrido. */
(function () {
  var celular = window.matchMedia("(max-width: 800px)");
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Botones flotantes: se apartan mientras se desliza ---------- */
  var vuelve;
  window.addEventListener("scroll", function () {
    if (!celular.matches) return;
    document.documentElement.classList.add("deslizando");
    clearTimeout(vuelve);
    vuelve = setTimeout(function () {
      document.documentElement.classList.remove("deslizando");
    }, 700);
  }, { passive: true });

  /* ---------- Quiénes somos con pestañas ---------- */
  var historia = document.getElementById("historia");
  if (historia) {
    var partes = [
      { nombre: "Historia", sel: [".pk-qs__head", ".pk-qs__hitos", ".pk-qs__nombre"], ids: ["historia"] },
      { nombre: "Misión y visión", sel: [".pk-qs__cards"], ids: ["mision", "vision"] },
      { nombre: "Equipo", sel: ["#equipo"], ids: ["equipo"] }
    ];
    var barra = document.createElement("div");
    barra.className = "cursos-pestanas qs-pestanas";
    barra.setAttribute("role", "tablist");
    barra.setAttribute("aria-label", "Quiénes somos");

    var elegir = function (i) {
      partes.forEach(function (p, n) {
        p.els.forEach(function (el) { el.classList.toggle("qs-oculto", n !== i); });
        p.boton.setAttribute("aria-selected", String(n === i));
      });
      if (celular.matches && partes[i].ids[0] === "equipo") document.getElementById("equipo").open = true;
    };

    partes.forEach(function (p, i) {
      p.els = p.sel.map(function (s) { return historia.querySelector(s); }).filter(Boolean);
      p.boton = document.createElement("button");
      p.boton.type = "button";
      p.boton.setAttribute("role", "tab");
      p.boton.textContent = p.nombre;
      p.boton.addEventListener("click", function () { elegir(i); });
      barra.appendChild(p.boton);
    });
    var primero = partes[0].els[0];
    primero.parentNode.insertBefore(barra, primero);

    var indiceDe = function (id) {
      for (var n = 0; n < partes.length; n++) if (partes[n].ids.indexOf(id) > -1) return n;
      return -1;
    };
    /* Los enlaces del menú abren su pestaña antes de desplazarse */
    document.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest('a[href^="#"], .tech-grupo__boton[data-seccion="historia"]');
      if (!el) return;
      var n = indiceDe(el.getAttribute("href") ? el.getAttribute("href").slice(1) : "historia");
      if (n > -1) elegir(n);
    }, true);
    elegir(Math.max(0, indiceDe(location.hash.slice(1))));
  }

})();
