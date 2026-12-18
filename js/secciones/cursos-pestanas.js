/* Sección Cursos con pestañas: se alterna entre los cursos propios y los de
   Accenture. Sin JavaScript quedan todos a la vista, uno debajo del otro. */
(function () {
  var seccion = document.getElementById("cursos");
  if (!seccion) return;
  var partes = [
    /* "Próximos cursos" se ve siempre junto a las tarjetas */
    { nombre: "Nuestros cursos", ids: ["pk-slider", "pk-proximos"] },
    { nombre: "Con Accenture", ids: ["accenture"] }
  ].map(function (p) {
    p.els = p.ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    return p;
  }).filter(function (p) { return p.els.length; });

  var barra = document.createElement("div");
  barra.className = "cursos-pestanas";
  barra.setAttribute("role", "tablist");
  barra.setAttribute("aria-label", "Secciones de Cursos");
  var actual = -1;

  function elegir(i) {
    if (i === actual) return;
    actual = i;
    partes.forEach(function (p, n) {
      p.els.forEach(function (el) {
        el.classList.toggle("cursos-oculto", n !== i);
        el.classList.toggle("cursos-panel", n === i);
      });
      p.boton.setAttribute("aria-selected", String(n === i));
    });
    /* El carrusel vuelve a medirse al quedar visible */
    window.dispatchEvent(new Event("resize"));
  }

  partes.forEach(function (p, i) {
    p.boton = document.createElement("button");
    p.boton.type = "button";
    p.boton.setAttribute("role", "tab");
    p.boton.textContent = p.nombre;
    p.boton.addEventListener("click", function () { elegir(i); });
    barra.appendChild(p.boton);
  });
  seccion.insertBefore(barra, partes[0].els[0]);

  function indiceDe(id) {
    for (var n = 0; n < partes.length; n++) if (partes[n].ids.indexOf(id) > -1) return n;
    return -1;
  }

  /* Los enlaces del menú, la portada y el pie abren la pestaña que corresponde.
     Se hace antes que los demás avisos del clic, para que el destino ya se vea */
  document.addEventListener("click", function (e) {
    var enlace = e.target.closest && e.target.closest('a[href^="#"]');
    if (!enlace) return;
    if (enlace.hasAttribute("data-curso")) return elegir(0);
    var n = indiceDe(enlace.getAttribute("href").slice(1));
    if (n > -1) elegir(n);
  }, true);
  window.addEventListener("hashchange", function () {
    var n = indiceDe(location.hash.slice(1));
    if (n > -1) elegir(n);
  });

  elegir(Math.max(0, indiceDe(location.hash.slice(1))));
})();
