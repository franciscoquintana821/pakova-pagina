# Análisis del código de Pakova

Auditoría de `index.html`, las 7 páginas de `cursos/`, los 29 archivos CSS y los 17 archivos JS.
Fecha: diciembre de 2026. El análisis se hizo primero **sin tocar el código**; después se aplicó la
**Fase 1 de limpieza** (código muerto y duplicados exactos, ver "Fase 1: qué se hizo y cómo se verificó").
Quedan pendientes las fases 2 a 4.

- Resultado completo, línea por línea: [`auditoria-resultado.txt`](auditoria-resultado.txt)
- Para repetir la auditoría en cualquier momento (solo lectura, solo Python estándar):
  `python3 docs/herramientas/auditar_codigo.py`

## Resumen en números

| Qué | Antes de la limpieza | Ahora (fin de la fase 1) |
|---|---|---|
| Reglas CSS | 3.749 (536 KB) | 3.502 (507 KB) |
| Reglas CSS que **no pueden aplicarse a nada** | **208** (225 al quitar el HTML muerto) | **0** |
| Grupos de reglas CSS idénticas repetidas (fuera de los cursos) | 22 | **0** |
| CSS de las páginas de curso (`css/cursos/`) | 310 KB (57 % del CSS) | 297 KB (**sigue casi igual: es la fase 2**) |
| Reglas de esos CSS idénticas en las 7 páginas | 302 de 401 (75 %) | sin cambios |
| Declaraciones con `!important` | 589 de 11.612 | 536 de 10.868 |
| `index.html` | 74 KB | 69 KB |
| Funciones o variables de JS que nadie usa | 0 | 0 |
| Clases del HTML sin ninguna regla CSS | 8 | 1 (`rc-parada`, que usa el JS y se queda) |
| Imágenes o fuentes sin uso | 2 | 0 |
| Rutas a archivos que no existen | 7 | 7 (sin cambios a propósito: ver A3) |

**Lectura general:** el JavaScript está limpio. Lo que más pesa y más confunde está en el **CSS**: tiene
capas de "parches" que se pisan entre sí, y las 7 páginas de curso repiten casi la misma hoja de estilos.
También quedan restos de cosas que ya se quitaron de la portada (el menú del header, la barra
`.intent-nav`, el menú de "Sumate", etc.).

## Cómo leer cada hallazgo

- **Riesgo bajo**: se borra algo que no se ve ni se usa. Se verifica con la herramienta y mirando la página.
- **Riesgo medio**: hay que comparar capturas antes y después, porque el orden de las reglas importa.
- Antes de borrar cualquier clase, **buscar su nombre en todo el proyecto**: varias se arman desde JS
  (`cursos.js`, `prensa-eventos.js`, `visor-medios.js`, `barra-patitas.js`).

---

## A. Alto impacto

### A1. Las 7 hojas de estilo de los cursos son casi la misma (riesgo medio)

`css/cursos/*.css` pesan 297 KB (310 KB antes de la fase 1) y el 75 % de sus reglas es idéntico en los 7 archivos.

| Archivo | Reglas propias (solo en ese curso) |
|---|---|
| alfabetizacion-digital, english-for-qa, testing-qa-automation, testing-qa-manual | **0** |
| programacion-web-inicial | 3 |
| testing-qa-videojuegos | 1 |
| habilidades-blandas | 83 |

- Las 4 primeras no tienen ninguna regla exclusiva: todo lo que escriben también está en otros cursos. Entre sí difieren
  en unas pocas reglas compartidas solo por algunos cursos y en comentarios u orden.
- `habilidades-blandas.css` es distinto a propósito (su página tiene otro diseño). Arrastraba **94 reglas
  muertas** (el CSS de un temario que su página no tiene): se eliminaron en la fase 1.
- Las mismas 17 animaciones (`@keyframes`) y el mismo `:root` de variables están copiados 7 veces.

**Cómo corregirlo:** un `css/cursos/curso.css` común (~45 KB) y un archivo corto por curso solo para lo
propio (hoy, prácticamente solo Habilidades Blandas). Ahorro estimado: **~250 KB** por página de curso.

**Cuidado:** que las reglas sean las mismas no garantiza que el orden lo sea, y el orden decide qué
regla gana. Verificar con capturas de las 7 páginas en 360, 768 y 1366 px, antes y después.

### A2. Código que nunca se ve (riesgo bajo) · ✅ HECHO en la fase 1

Todo esto está en la página pero **siempre oculto** con `display: none`:

| Resto | Dónde está | Por qué sobra |
|---|---|---|
| `<nav id="nav">` y `<button class="menu">` del header | `index.html` (dentro de `<header>`) | Ocultos con `!important` en `principal.css` y `barra-lateral.css`; el menú real es la barra lateral |
| Barra `.intent-nav` ("Quiero aprender", "Quiero colaborar", "Somos una organización", "Contactar") | script en línea de `index.html` (líneas ~59-70) + reglas en `base.css`, `ajustes.css` y `principal.css` | El script la crea y el CSS la oculta siempre |
| SVG de puntos `.pk-hero__dots` (2,8 KB) | `index.html` | Oculto por `portada-compacta.css` y `celular.css` |
| Selector `.pk-sumate__menu.is-open` | `js/general/celular.js` (línea ~10) | El menú desplegable de "Sumate" ya no existe |

**CSS sin HTML (clases huérfanas):**

- Del header que quitamos: `.wordmark`, `.wordmark__logo`.
- Del menú de "Sumate" que ya no existe: `.pk-sumate__item`, `__item-icon`, `__item-text`, `__badge` y sus variantes.
- Botones viejos del inicio: `.pk-hero__actions`, `.pk-hero__btn--empeza`.
- Punto que late: `.tech-pulse`.
- Sección "Historia" anterior: `.pk-historia` y 7 clases más.
- Ticket de prensa anterior: `.pk-prensa__cuenta`, `__ejemplo`, `__proximo`, `__sello`, `__talon`, `__tipo`.
- Sueltas, de versiones muy viejas: `.feature-card`, `.next-card`, `.course-meta`, `.tag`, `.dark`, `.yellow`,
  `.text-link`, `.light-mode`, `.pk-aliados__antetitulo`.
- Dónde están: `principal.css` (71 reglas muertas), `habilidades-blandas.css` (94), y el resto (43 reglas) repartido
  en 15 archivos (lista exacta con línea en `auditoria-resultado.txt`, sección 2).

**Clases del HTML sin ninguna regla CSS (8):** `org-logo--cover`, `pk-f__courses`,
`pk-h-redes__a--facebook`, `--instagram`, `--linkedin`, `rc-origen`, `rc-when`, y `rc-parada`.
`rc-parada` **se queda**: la usa `recorrido.js` para contar las paradas. Las otras 7 se pueden sacar del HTML.

### A3. Bloques idénticos repetidos (riesgo bajo) · ✅ HECHO en la fase 1, salvo las fuentes

| Qué se repite | Dónde |
|---|---|
| 9 reglas de `.pk-wa-float` (botón de WhatsApp) | `componentes/whatsapp.css` y `general/principal.css` |
| 7 reglas: `header`, `footer`, `.eyebrow`, `.faq summary` y otras 3 de texto | `general/base.css` y `general/principal.css` (idénticas; `base.css` repite a `principal.css`) |
| `*` y `html, body` dos veces | dentro de `principal.css` |
| El bloque `:hover` del menú en celular | dos veces en `barra-lateral.css` |
| `.patitas circle.nodo--sub` | dos veces en `barra-patitas.css` |
| `@media (max-width:800px) { :root … }` | `ajustes.css` y `principal.css` |
| La misma regla del banner de la portada | dos veces en `portada.css` |
| El manejo de fotos que faltan (`img[data-respaldo]`) | `js/secciones/recorrido.js` **y** `js/general/principal.js` (hacen lo mismo) |
| 6 `@font-face` (las mismas 6 fuentes) | `cursos.css` + los 7 CSS de curso (48 bloques en total) |

**Fuentes (esto NO se tocó, a propósito):**

- `ajustes.css` importa **Inter** desde Google y declara **Graphik** con tres archivos que no existen.
  No es código muerto: es la tipografía de la sección de Accenture. Graphik es paga y está reservada por
  si Accenture manda los archivos; Inter es el reemplazo que hoy se ve. Para dejar de depender de Google
  habría que descargar Inter y guardarla en `fonts/`.
- `index.html` también pide Bebas Neue, Montserrat y Poppins a Google Fonts con un `<link>`, aunque las
  mismas fuentes están en `fonts/`. Quitarlo es probablemente seguro, pero hay que confirmarlo mirando la
  página **con internet**, con y sin ese `<link>`. Queda como tarea de la fase 3.
- Los mismos 6 `@font-face` siguen copiados en `cursos.css` y los 7 CSS de curso (se resuelve con la fase 2).

### A4. Datos copiados a mano en muchos lugares

Si cambia uno de estos datos hay que cambiarlo en todas partes:

| Dato | Veces | Archivos |
|---|---|---|
| Número de WhatsApp `5493416206812` | 16 | 10 (index, las 7 páginas de curso, `cursos.js`, `portada.js`) |
| Formulario de preinscripción | 15 | 8 (las 7 páginas de curso, 2 veces cada una, y `cursos.js`) |
| Instagram, Facebook, LinkedIn | 2–3 cada uno | `index.html` (header y pie) |

**Idea:** una sola constante (el JS ya tiene `CONFIG` en `cursos.js`) o, para las páginas de curso, un
atributo `data-` leído por un script compartido. Para el WhatsApp de las páginas de curso hace falta
un cambio en cada una (son 7 archivos).

---

## B. Capas de parches en el CSS (riesgo medio)

El CSS de la portada se fue construyendo por capas: cada ronda de cambios agregó una hoja que
**pisa a las anteriores**. Hoy `index.html` carga 21 hojas y el orden decide el resultado.

- **589 `!important`** de 11.612 declaraciones. Los que más: `principal.css` (123), `barra-lateral.css` (80),
  `ajustes.css` (75), `portada.css` (59), `barra-patitas.css` (49), `portada-compacta.css` (37).
- Selectores definidos muchas veces en archivos distintos: `body .tech-sidebar` (14 reglas en 3 archivos),
  `header` (11 reglas en 3), `footer` (7 en 3), `body` (13 en 5) y `:root` (15 reglas en **7** archivos).
- **Nombres que no dicen qué hay adentro:**
  - `ajustes.css`: "cambios post-presentación" (tipografía, barra lateral, Quiénes somos, Accenture…).
  - `marca.css`: dice en su primera línea "va último a propósito", pero hoy se carga novena de 21.
  - `celular.css` y `portada-compacta.css`: parches transversales.
  - `principal.css`: la hoja original, con mucho ya reemplazado.
- Hay buenos módulos que sí se entienden solos: `secciones/*`, `componentes/*`.

**Cómo corregirlo (de a poco):** pasar las reglas de `ajustes.css`, `base.css`, `portada-compacta.css` y
`celular.css` al archivo del componente o sección al que pertenecen, y recién entonces quitar los
`!important` que quedaron sin motivo. Ir de a un archivo, con capturas antes y después.

## C. HTML

- `index.html` pesa 74 KB. Tres bloques están escritos a mano repitiendo el mismo molde: **14 integrantes
  del equipo**, **8 paradas del Recorrido** y **7 + 7 enlaces a cursos** (inicio y pie).
  Las secciones Cursos y Prensa ya se generan desde una lista en JS; el equipo y el Recorrido podrían hacer lo
  mismo para que agregar una persona sea cargar una línea de datos. Es una mejora de mantenimiento, no un error.
- 18 atributos `style=""` en `index.html`: son números para las animaciones (`--i`, `--n`). Está bien.
- Las 7 páginas de curso comparten 41 líneas largas idénticas (cabecera, pie, íconos): normal en páginas
  estáticas sin plantillas.

## D. JavaScript

- **0 funciones o variables sin usar.** Todos los ids que se buscan existen.
- Un gancho muerto: `.pk-sumate__menu.is-open` en `celular.js` (ver A2).
- Un bloque duplicado: `img[data-respaldo]` en `recorrido.js` y `principal.js` (ver A3).
- **Dependencias entre archivos** (conviene saberlas antes de reordenar los `<script>`):
  - `cursos.js` define `moverPorLaPersona()`, que usa `principal.js`.
  - `cursos-posicion.js` expone `window.pkIrCursos`, que usan `barra-lateral.js` y `portada.js`.
  - `visor-medios.js` expone `window.pkAbrirMedios`, que usa `prensa-eventos.js` al hacer clic.
  - Las páginas de curso cargan solo: `logo-dibujo.js`, `logo.js`, `curso.js` y `roadmap.js`.

## E. Archivos de imagen y fuentes

- Sin uso: `img/proximo-java.svg` y `img/proximo-python.svg`. Ya se movieron fuera del proyecto
  (los que se usan son los de `img/cursos/`).
- El HTML pide 4 fotos que no existen: `alumnos_antartida`, `alumnos_empalme_norte`, `alumnos_san_martin`
  y `alumnos_creciendo` (`.avif`). La página no se rompe: usa la foto del frente del lugar como respaldo
  (`data-respaldo`). Cuando estén las fotos reales, se copian a `img/comunidad/` y se ven solas.
- `img/pakova-logo.png` pesa **453 KB** y se muestra a unos 340 px como máximo. Se puede reducir bastante
  sin que se note (en `img/cursos/pakova-logo.png` ya hay otra versión de 42 KB para las páginas de curso).
- Pendiente de revisar antes de publicar (no es un tema de código): las notas de prensa usan fotos de
  Rosario3 enlazadas directamente, sin permiso de uso, y algunas fotos muestran personas, sobre todo menores.

---

## Plan sugerido, en orden

| Fase | Qué | Riesgo | Estado |
|---|---|---|---|
| **1** | Borrar el código muerto (A2) y los duplicados exactos (A3); sacar el gancho de `celular.js` y el bloque repetido de `recorrido.js` | Bajo | ✅ **Hecha** |
| **2** | Unificar el CSS de los cursos (A1) | Medio | Pendiente |
| **3** | Ordenar las capas del CSS de la portada (B): mover cada regla a su archivo, renombrar, quitar `!important`; decidir lo de Google Fonts | Medio | Pendiente |
| **4** | Datos repetidos (A4) y bloques escritos a mano (C) | Bajo | Pendiente |

Cómo verificar cada fase: correr `auditar_codigo.py`, sacar capturas de la portada y de las 7 páginas de curso
en varios anchos antes y después, y probar las interacciones (ver el siguiente apartado).

## Fase 1: qué se hizo y cómo se verificó

**Se quitó:**

- `index.html`: el botón "Menú" y el `<nav id="nav">` del header, el script en línea que creaba `.intent-nav`,
  el SVG `pk-hero__dots` y 7 nombres de clase sin ninguna regla CSS (`org-logo--cover`, `pk-f__courses`,
  `pk-h-redes__a--*`, `rc-origen`, `rc-when`).
- `js/general/principal.js`: 20 líneas que manejaban ese botón "Menú" (si se hubiera borrado solo el HTML, el
  script se habría roto, porque buscaba esos elementos).
- `js/general/celular.js`: el gancho `.pk-sumate__menu.is-open`.
- `js/secciones/recorrido.js`: el bloque de `data-respaldo`, que repetía el de `principal.js`.
- **CSS: 225 reglas que no se aplicaban a nada** y **22 reglas repetidas** (se conserva siempre la última copia,
  que es la que ya ganaba, así que el resultado no cambia), 3 `@keyframes` sin uso y los comentarios que
  describían código ya borrado.
- Las reglas de `.pk-wa-float` (WhatsApp) ya no están copiadas en `principal.css`: la portada ahora carga
  `componentes/whatsapp.css`, igual que las páginas de curso.

**Se subió el número de versión (`?v=fase1`)** de los archivos modificados, para que los navegadores no
usen la copia vieja.

**Cómo se verificó:**

1. Copia de respaldo previa del proyecto completo.
2. Capturas de página completa **antes y después**: la portada en 10 vistas (3 anchos, ventana de Servicios,
   tarjetas de cursos, menú lateral abierto, equipo abierto) y las 7 páginas de curso en 2 anchos.
   Resultado: mismos tamaños de página y ninguna diferencia de diseño. Las únicas diferencias de píxeles
   son tres tipos de variación de la propia prueba: logos pequeños que se dibujan a destiempo, contadores
   animados ("22 clases…") y el suavizado de bordes del texto. Se comprobó que el código **original**
   también las produce al repetir la captura.
3. Las 8 páginas, en computadora y celular: sin errores de scripts y sin desbordes.
4. Interacciones: pestañas y flechas de la portada, pausa, "Servicios" del menú, clic en un curso de la
   lista (activa su tarjeta), menú lateral, equipo (14 personas), Prensa (3 notas), enlaces de "Sumate" y
   "Colaborá", fotos de respaldo del Recorrido.
5. `auditar_codigo.py`: 0 reglas muertas, 0 reglas repetidas.

**Lo que sigue igual a propósito:** `rc-parada` (la usa el JS), las fuentes Inter/Graphik, el `<link>` de
Google Fonts y los 4 archivos `alumnos_*.avif` que faltan (el sitio usa la foto del lugar mientras tanto).

## Orden de archivos (primera ronda, sin tocar el código)

- Se movieron **fuera del proyecto**, a `../Pakova-version-anterior/` (no se borró nada):
  las carpetas `equipo-pakova/` y `recorrido-pakova/` (ya integradas en la página), una copia vieja
  `Pagina-web.zip`, y las 2 imágenes sin uso.
- Se reescribió `README.md` con el mapa de carpetas, el papel de cada archivo y dónde se cambia cada cosa.
- Se actualizó la nota que abre `index.html` (hablaba de una auditoría "pendiente").
- Se corrigieron dos comentarios que nombraban archivos que ya no existen (`cambios.css`, `app.js`).
- Se agregó la herramienta `docs/herramientas/auditar_codigo.py` y el resultado completo.

## Limitaciones de esta auditoría

- Es un análisis estático: no ejecuta la página. Una clase que el JS arma por pedazos puede figurar como
  huérfana (la herramienta las marca como "posible dinámica"). Ninguna de las reglas muertas listadas aquí
  usa ese patrón, pero conviene buscar el nombre antes de borrar.
- "Regla muerta" significa que **no existe en este momento** una clase o id con ese nombre en el HTML o
  el JS. Si más adelante se vuelve a usar, hay que volver a escribirla.
