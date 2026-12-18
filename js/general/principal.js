document.querySelectorAll("[data-contact]").forEach((link) => {
  link.href =
    "https://wa.me/5493416206812?text=" +
    encodeURIComponent(link.dataset.contact);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});
// Conectar: al elegir una organización se muestra su foto y sus datos.
(() => {
  const explorer = document.querySelector("#comunidad .org-explorer");
  if (!explorer) return;
  const panel = explorer.querySelector(".org-panel");
  const items = [...explorer.querySelectorAll(".org-item")];
  const $ = (s) => panel.querySelector(s);
  const mobile = window.matchMedia("(max-width: 800px)");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  const render = (item) => {
    const d = item.dataset;
    const name = item.querySelector(".org-name").textContent.trim();
    const logo = item.querySelector(".org-logo");
    const foto = $(".org-panel__foto");
    panel.classList.toggle("has-foto", !!d.foto);
    panel.classList.toggle("is-sede", item.classList.contains("org-item--sede"));
    if (d.foto) {
      foto.src = d.foto;
      foto.alt = "Espacio de " + name;
    } else {
      foto.removeAttribute("src");
      const ph = $(".org-panel__placeholder .org-logo");
      ph.className = logo.className;
      ph.querySelector("img").src = logo.querySelector("img").src;
      ph.querySelector("img").alt = "Logo de " + name;
    }
    $(".org-panel__type").textContent = item.querySelector(".org-type").textContent;
    $(".org-panel__name").textContent = name;
    const meta = (k, v) => {
      const row = $('[data-meta="' + k + '"]');
      row.hidden = !v;
      return row;
    };
    meta("barrio", d.barrio).querySelector("dd").textContent = d.barrio || "";
    const map = meta("direccion", d.direccion).querySelector("a");
    map.textContent = d.direccion ? d.direccion + ", Rosario" : "";
    if (d.direccion) map.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.direccion + ", Rosario, Santa Fe");
    meta("desde", d.desde).querySelector("dd").textContent = d.desde ? "Desde " + d.desde + " hasta hoy" : "";
    const link = $(".org-panel__link");
    link.hidden = !d.link;
    if (d.link) link.href = d.link;
    panel.setAttribute("aria-labelledby", item.id);
  };

  const place = () => {
    const active = items.find((i) => i.getAttribute("aria-selected") === "true");
    if (mobile.matches) active.closest("li").append(panel);
    else if (panel.parentElement !== explorer) explorer.prepend(panel);
  };

  const select = (item, focus, init) => {
    items.forEach((i) => {
      const on = i === item;
      i.setAttribute("aria-selected", on);
      i.tabIndex = on ? 0 : -1;
    });
    panel.classList.remove("is-in");
    render(item);
    place();
    requestAnimationFrame(() => panel.classList.add("is-in"));
    if (focus) item.focus();
    if (mobile.matches && !focus && !init) {
      item.scrollIntoView({ block: "nearest", behavior: reduce.matches ? "auto" : "smooth" });
    }
  };

  items.forEach((item, i) => {
    item.addEventListener("click", () => select(item));
    item.addEventListener("keydown", (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in keys) {
        e.preventDefault();
        select(items[(i + keys[e.key] + items.length) % items.length], true);
      }
    });
  });
  mobile.addEventListener("change", place);
  select(items.find((i) => i.getAttribute("aria-selected") === "true") || items[0], false, true);
})();

/* "Sumate": en computadora vive en la cabecera; en celular (sin cabecera) flota en la pantalla */
(() => {
  const root = document.querySelector("#pk-sumate");
  const cabecera = root && root.closest("header");
  if (!cabecera) return;
  const celular = window.matchMedia("(max-width: 800px)");
  const ubicar = () =>
    celular.matches ? document.body.appendChild(root) : cabecera.insertBefore(root, cabecera.firstChild);
  ubicar();
  celular.addEventListener("change", ubicar);
})();

/* Barra lateral: submenús (Cursos, Quiénes somos) y sección actual iluminada */
(() => {
  const barra = document.querySelector(".tech-sidebar");
  if (!barra) return;
  const celular = window.matchMedia("(max-width: 800px)");
  const grupos = [...barra.querySelectorAll(".tech-grupo")];

  const abrir = (grupo, abierto) => {
    const boton = grupo.querySelector(".tech-grupo__boton");
    const sub = grupo.querySelector(".tech-sub");
    boton.setAttribute("aria-expanded", String(abierto));
    sub.hidden = !abierto;
    grupo.classList.toggle("is-open", abierto);
    if (abierto && celular.matches) {
      barra.style.setProperty("--tech-sub-top", barra.getBoundingClientRect().bottom + "px");
    }
  };
  const cerrarTodos = (excepto) => grupos.forEach((g) => g !== excepto && abrir(g, false));

  grupos.forEach((grupo) => {
    const boton = grupo.querySelector(".tech-grupo__boton");
    boton.addEventListener("click", () => {
      const abierto = boton.getAttribute("aria-expanded") !== "true";
      cerrarTodos(grupo);
      abrir(grupo, abierto);
    });
    grupo.querySelectorAll(".tech-sub a").forEach((a) =>
      a.addEventListener("click", () => celular.matches && abrir(grupo, false))
    );
  });
  document.addEventListener("click", (e) => {
    if (celular.matches && !barra.contains(e.target)) cerrarTodos();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const abierto = grupos.find((g) => g.classList.contains("is-open"));
    if (abierto) {
      abrir(abierto, false);
      abierto.querySelector(".tech-grupo__boton").focus();
    }
  });

  // Sección actual: la última cuyo comienzo pasó el 35% de la pantalla.
  const items = [...barra.querySelectorAll("[data-seccion]")];
  const secciones = items
    .map((item) => ({ item, el: document.getElementById(item.dataset.seccion) }))
    .filter((s) => s.el);
  const subLinks = [...barra.querySelectorAll('.tech-sub a[href^="#"]:not([data-curso])')]
    .map((a) => ({ a, el: document.querySelector(a.getAttribute("href")) }))
    .filter((s) => s.el);
  let pendiente = false;
  const marcar = () => {
    pendiente = false;
    const linea = window.innerHeight * 0.35;
    const alFinal = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let actual = null;
    secciones.forEach((s) => {
      if (s.el.getBoundingClientRect().top <= linea) actual = s;
    });
    if (alFinal) actual = secciones[secciones.length - 1];
    items.forEach((i) => {
      const on = actual && i === actual.item;
      i.classList.toggle("is-active", !!on);
      if (on) i.setAttribute("aria-current", "location");
      else i.removeAttribute("aria-current");
    });
    let subActual = null;
    subLinks.forEach((s) => {
      if (s.el.offsetParent !== null && s.el.getBoundingClientRect().top <= linea) subActual = s;
    });
    subLinks.forEach((s) =>
      s.a.classList.toggle("is-active", s === subActual && actual && actual.item.dataset.seccion === "historia")
    );
  };
  const pedir = () => {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(marcar);
    }
  };
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  marcar();
})();

/* Links a un curso puntual (barra lateral y footer): bajan a Cursos y muestran ese curso */
document.querySelectorAll("[data-curso]").forEach((link) => {
  link.addEventListener("click", () => {
    const indice = Number(link.dataset.curso);
    if (typeof moverPorLaPersona === "function") moverPorLaPersona(indice);
  });
});

/* Recorrido: si todavía no está la foto de alumnos, se muestra la foto de respaldo */
document.querySelectorAll("img[data-respaldo]").forEach((img) => {
  const usarRespaldo = () => {
    img.removeEventListener("error", usarRespaldo);
    img.src = img.dataset.respaldo;
  };
  img.addEventListener("error", usarRespaldo);
  if (img.complete && img.naturalWidth === 0) usarRespaldo();
});

/* Nuestro equipo: los links a #equipo (barra lateral o dirección con #equipo) abren el desplegable */
(() => {
  const equipo = document.getElementById("equipo");
  if (!equipo) return;
  const abrirEquipo = () => {
    if (location.hash === "#equipo") equipo.open = true;
  };
  document.querySelectorAll('a[href="#equipo"]').forEach((a) =>
    a.addEventListener("click", () => {
      equipo.open = true;
    })
  );
  window.addEventListener("hashchange", abrirEquipo);
  abrirEquipo();
})();
