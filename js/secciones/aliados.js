/* Aliados: se deslizan en bucle y cada una se ve una sola vez.
   PARA SUMAR UNA ALIADA: agregá su logo en img/comunidad/ y una línea en esta lista.
     nombre  nombre de la empresa
     logo    archivo del logo (se ve mejor en versión clara, para fondo oscuro)
     color   color de la marca (borde de la tarjeta)
     brillo  el mismo color, transparente (resplandor)
     filo    (opcional) degradado del borde inferior, para marcas de varios colores
     claro   (opcional) true = tarjeta blanca, para logos con letras oscuras
     alto    (opcional) true = logo en dos renglones, se muestra más alto */
(function () {
  var ALIADOS = [
    { nombre: "Accenture", logo: "img/comunidad/accenture-logo.svg", color: "#A100FF", brillo: "rgba(161, 0, 255, 0.32)" },
    { nombre: "Impulsa · Provincia de Santa Fe", logo: "img/comunidad/impulsa-logo.png", color: "#E0245E", brillo: "rgba(224, 36, 94, 0.32)",
      filo: "linear-gradient(90deg, #FF9500, #FF6A00, #E0245E, #5B2BD6)", claro: true },
    { nombre: "Santa Fe Capacita", logo: "img/comunidad/santafe-capacita-logo.png?v=negro2", color: "#FF6A00", brillo: "rgba(255, 106, 0, 0.3)",
      filo: "linear-gradient(90deg, #FF9500, #FF6A00, #E0245E, #5B2BD6)", claro: true, alto: true },
    { nombre: "Nueva Oportunidad", logo: "img/comunidad/nueva-oportunidad-logo.png", color: "#E0245E", brillo: "rgba(224, 36, 94, 0.32)",
      filo: "linear-gradient(90deg, #3F4A8C, #7B2D8E, #E0245E, #F28C28)", claro: true, alto: true }
  ];

  var cinta = document.getElementById("pk-aliados-cinta");
  if (!cinta || !ALIADOS.length) return;
  var VELOCIDAD = 95;   /* píxeles por segundo (más alto = más rápido) */
  cinta.className = "pk-aliados__pista";

  function fila(copia) {
    var ul = document.createElement("ul");
    ul.className = "pk-aliados__fila";
    if (copia) ul.setAttribute("aria-hidden", "true");
    ALIADOS.forEach(function (aliado) {
      var li = document.createElement("li");
      li.className = "pk-aliados__tarjeta";
      li.style.setProperty("--aliado-color", aliado.color);
      li.style.setProperty("--aliado-brillo", aliado.brillo);
      if (aliado.filo) li.style.setProperty("--aliado-filo", aliado.filo);
      if (aliado.claro) li.classList.add("pk-aliados__tarjeta--clara");
      if (aliado.alto) li.classList.add("pk-aliados__tarjeta--alta");
      var img = document.createElement("img");
      img.src = aliado.logo;
      img.alt = copia ? "" : aliado.nombre;
      li.appendChild(img);
      ul.appendChild(li);
    });
    return ul;
  }

  var anchoAnterior = 0;
  function armar() {
    var ancho = cinta.clientWidth;
    if (!ancho || ancho === anchoAnterior) return;
    anchoAnterior = ancho;
    cinta.textContent = "";
    cinta.classList.remove("pk-aliados__pista--continua");
    var primera = fila(false);
    cinta.appendChild(primera);
    var largo = primera.offsetWidth;

    if (largo >= ancho) {
      /* Muchas aliadas: dos filas iguales, una detrás de la otra */
      cinta.classList.add("pk-aliados__pista--continua");
      cinta.appendChild(fila(true));
      cinta.style.setProperty("--duracion", (primera.offsetWidth / VELOCIDAD) + "s");
      cinta.style.setProperty("--inicio", "0s");
    } else {
      var duracion = (ancho + largo) / VELOCIDAD;
      cinta.style.setProperty("--desde", ancho + "px");
      cinta.style.setProperty("--duracion", duracion + "s");
      /* Arranca desde el centro, para no mostrar la sección vacía */
      cinta.style.setProperty("--inicio", (-duracion / 2) + "s");
    }
  }

  armar();
  window.addEventListener("resize", armar);
})();
