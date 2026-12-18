/* La pestaña de Accenture aclara que es para después de terminar un curso */
(function () {
  var pestanas = document.querySelectorAll("#cursos .cursos-pestanas button");
  var boton = pestanas[1];
  if (boton) {
    boton.classList.add("tab-egreso");
    boton.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l10-5 10 5-10 5zM6 11.5V17c3 2.5 9 2.5 12 0v-5.5M22 9v6"/></svg>' +
      "<span>Cursos con Accenture<small>Accedés cuando finalizás un curso de Pakova</small></span>";
  }
  /* Conectores de Pakova entre un paso y el siguiente */
  var pasos = document.querySelectorAll(".pk-acc__pasos li");
  [].forEach.call(pasos, function (paso, i) {
    if (i === pasos.length - 1) return;
    var pata = document.createElement("span");
    pata.className = "paso__pata";
    pata.setAttribute("aria-hidden", "true");
    pata.style.setProperty("--t", 0.35 + i * 0.5 + "s");
    pata.innerHTML = '<svg viewBox="0 0 62 16"><line x1="14" y1="8" x2="48" y2="8" pathLength="1"/>' +
      '<circle cx="8" cy="8" r="6"/><circle cx="54" cy="8" r="6"/></svg>';
    paso.appendChild(pata);
  });

  /* "Ver nuestros cursos" vuelve a la primera pestaña */
  var volver = document.querySelector(".pk-acc__pasos a");
  if (volver && pestanas[0]) {
    volver.addEventListener("click", function (e) {
      e.preventDefault();
      pestanas[0].click();
    });
  }
})();
