/* Pone el isotipo de Pakova en vector, para que se anime como en pakova.org
   (los tiempos están en logo.css). Usa el dibujo de logo-dibujo.js. */
(function () {
  if (typeof LOGO_PAKOVA !== "string") return;

  document.querySelectorAll("[data-logo-pakova]").forEach(function (lugar) {
    if (lugar.tagName === "IMG") {
      var caja = document.createElement("span");
      caja.className = lugar.className + " logo-oficial";
      ["data-nodo", "width"].forEach(function (a) {
        if (lugar.hasAttribute(a)) caja.setAttribute(a, lugar.getAttribute(a));
      });
      if (lugar.alt) {
        caja.setAttribute("role", "img");
        caja.setAttribute("aria-label", lugar.alt);
      }
      lugar.replaceWith(caja);
      lugar = caja;
    }
    lugar.classList.add("logo-oficial");
    lugar.innerHTML = LOGO_PAKOVA;
  });
})();
