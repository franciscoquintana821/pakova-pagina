// Recorrido: carrusel de imágenes. Numera las paradas, arma los puntitos,
// mueve con flechas / teclado / dedo y avanza solo (se frena al pasar el
// mouse, al tocarlo o si la persona pidió menos movimiento).
(() => {
  const INTERVALO = 6000;

  const init = () => {
    const section = document.querySelector("#recorrido");
    if (!section) return;
    const carrusel = section.querySelector(".rc-carrusel");
    const line = section.querySelector(".rc-line");
    if (!carrusel || !line) return;
    const stops = [...line.querySelectorAll(".rc-stop")];
    if (!stops.length) return;
    const paradas = stops.filter((s) => s.classList.contains("rc-parada"));
    const atras = carrusel.querySelector(".rc-flecha--prev");
    const adelante = carrusel.querySelector(".rc-flecha--next");
    const puntos = section.querySelector(".rc-puntos");
    const cuenta = section.querySelector(".rc-cuenta");
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Número de cada parada.
    paradas.forEach((p, i) => {
      const num = p.querySelector(".rc-num");
      if (num) num.textContent = String(i + 1).padStart(2, "0");
    });

    // Cada diapositiva se anuncia como tal.
    stops.forEach((s, i) => {
      const nombre = s.querySelector(".rc-name")?.textContent.trim() || "";
      s.setAttribute("role", "group");
      s.setAttribute("aria-roledescription", "diapositiva");
      s.setAttribute("aria-label", `${i + 1} de ${stops.length}: ${nombre}`);
    });

    // Puntitos.
    const botones = stops.map((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "rc-punto";
      const nombre = s.querySelector(".rc-name")?.textContent.trim() || "";
      b.setAttribute("aria-label", `Ir a ${nombre}`);
      b.addEventListener("click", () => {
        parar();
        ir(i);
      });
      puntos?.appendChild(b);
      return b;
    });

    // Las fotos se piden todas juntas cuando la sección se acerca a la pantalla.
    const precargar = () =>
      line.querySelectorAll('img[loading="lazy"]').forEach((img) => (img.loading = "eager"));
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            precargar();
            io.disconnect();
          }
        },
        { rootMargin: "400px 0px" }
      );
      io.observe(section);
    } else {
      precargar();
    }

    let actual = -1;
    const pos = (i) => stops[i].offsetLeft - stops[0].offsetLeft;
    const marcar = () => {
      const x = line.scrollLeft;
      let n = 0;
      stops.forEach((_, i) => {
        if (Math.abs(pos(i) - x) < Math.abs(pos(n) - x)) n = i;
      });
      if (n === actual) return;
      actual = n;
      stops.forEach((s, i) => {
        s.classList.toggle("is-actual", i === n);
        s.setAttribute("aria-hidden", String(i !== n));
      });
      botones.forEach((b, i) => b.setAttribute("aria-current", String(i === n)));
      if (cuenta) {
        cuenta.innerHTML = `<b>${String(n + 1).padStart(2, "0")}</b> / ${String(stops.length).padStart(2, "0")}`;
      }
      if (atras) atras.disabled = n === 0;
      if (adelante) adelante.disabled = n === stops.length - 1;
    };
    const ir = (i) => {
      const n = (i + stops.length) % stops.length;
      line.scrollTo({ left: pos(n), behavior: quieto.matches ? "auto" : "smooth" });
    };

    atras?.addEventListener("click", () => {
      parar();
      ir(Math.max(0, actual - 1));
    });
    adelante?.addEventListener("click", () => {
      parar();
      ir(Math.min(stops.length - 1, actual + 1));
    });
    carrusel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        parar();
        ir(Math.max(0, actual - 1));
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        parar();
        ir(Math.min(stops.length - 1, actual + 1));
      }
    });

    let queued = false;
    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        marcar();
      });
    };
    line.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", () => {
      // Al cambiar el ancho, la diapositiva actual queda en su lugar.
      const n = Math.max(0, actual);
      line.scrollTo({ left: pos(n), behavior: "auto" });
      queue();
    });

    // Avance automático: solo mientras se ve y nadie lo está usando.
    let timer = null;
    let detenido = false; // la persona tomó el control
    let visible = false;
    let encima = false;
    const parar = () => {
      detenido = true;
      clearInterval(timer);
      timer = null;
    };
    const revisar = () => {
      const corre = !detenido && visible && !encima && !quieto.matches && !document.hidden;
      if (corre && !timer) timer = setInterval(() => ir(actual + 1), INTERVALO);
      if (!corre && timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    carrusel.addEventListener("mouseenter", () => {
      encima = true;
      revisar();
    });
    carrusel.addEventListener("mouseleave", () => {
      encima = false;
      revisar();
    });
    carrusel.addEventListener("focusin", () => {
      encima = true;
      revisar();
    });
    carrusel.addEventListener("focusout", () => {
      encima = false;
      revisar();
    });
    line.addEventListener("pointerdown", parar, { passive: true });
    line.addEventListener("touchstart", parar, { passive: true });
    line.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) parar();
    }, { passive: true });
    document.addEventListener("visibilitychange", revisar);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => {
          visible = entries[0].isIntersecting;
          revisar();
        },
        { threshold: 0.5 }
      ).observe(carrusel);
    }

    carrusel.classList.add("is-listo");
    marcar();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
