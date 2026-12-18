# Pakova · sitio web

Sitio de la Asociación Civil Pakova (Rosario): capacitaciones gratuitas en tecnología.
Es un sitio **estático**: HTML, CSS y JavaScript, sin instalación ni compilación.

**Para verlo:** abrir `index.html` con el navegador.
**Para publicarlo:** subir el contenido de la carpeta (no el `.zip`) a un servicio de sitios estáticos
(por ejemplo GitHub Pages).

> Antes de tocar código, leer `docs/ANALISIS-DEL-CODIGO.md`: explica qué sobra, qué se repite y en qué orden
> conviene ordenarlo.

## Carpetas

```
index.html              Portada (toda la página en un solo archivo)
cursos/                 Una página por curso (7)
css/
  general/              Base de la portada y ajustes transversales
  componentes/          Piezas que se reutilizan (barra lateral, logo, pie, visor de fotos, WhatsApp)
  secciones/            Un archivo por sección de la portada
  cursos/               Estilos de las páginas de curso
js/
  general/              Comportamiento común de la portada
  componentes/          Barra lateral, logo animado, visor de fotos
  secciones/            Un archivo por sección de la portada
  cursos/               Scripts de las páginas de curso
img/                    Logos (en la raíz), comunidad/ (fotos y logos de aliados), equipo/, cursos/
fonts/                  Montserrat, Bebas Neue y Poppins (WOFF2)
docs/                   Análisis del código, resultado de la auditoría, herramientas y plantilla CSV
```

## ¿Dónde se cambia cada cosa?

| Quiero cambiar… | Archivo |
|---|---|
| Un curso: nombre, resumen, horas, temario de la tarjeta | `js/secciones/cursos.js` (lista `CURSOS`) |
| La lista de cursos del inicio, del menú lateral y del pie | `index.html` (cada enlace lleva `data-curso="N"`: el número del curso dentro de `CURSOS`) |
| El texto de una página de curso | `cursos/<curso>.html` |
| Noticias, eventos y notas de prensa | `js/secciones/prensa-eventos.js` (tiene una plantilla comentada, paso a paso) |
| El equipo | `index.html`, bloque `<details class="pk-equipo">` (un `<li>` por persona) |
| El Recorrido por los barrios | `index.html`, sección `#recorrido` (un `<li class="rc-stop">` por parada) |
| Logos de los aliados | `js/secciones/aliados.js`, con los archivos en `img/comunidad/` |
| La portada: ventanas Cursos y Servicios, botones | `index.html` (`#inicio`), `css/secciones/portada.css`, `js/secciones/portada.js` |
| Botones del header ("Sumate", "Colaborá") | `index.html`, dentro de `<header>` |
| Número de WhatsApp | Escrito a mano en `index.html`, en las 7 páginas de curso, en `cursos.js` y en `portada.js` |
| Formularios (preinscripción, voluntariado, servicios) | `index.html`, las 7 páginas de curso y `cursos.js` (`CONFIG.preinscripcion`) |
| Fotos o videos de una actividad | Copiarlos a `img/comunidad/` y enlazarlos desde `prensa-eventos.js` |

Los datos que están repetidos a mano (WhatsApp, formularios) figuran en el análisis, sección A4.

## Cómo se carga la portada

`index.html` carga **22 hojas de estilo**. **El orden importa:** las últimas pisan a las anteriores, y por
eso hay muchos `!important`. No reordenar sin probar.

| # | Archivo (dentro de `css/`) | Qué hace |
|---|---|---|
| 1 | `general/principal.css` | Hoja original: variables, hero, secciones, pie. Mucho ya fue reemplazado más abajo |
| 2 | `componentes/whatsapp.css` | Botón flotante de WhatsApp |
| 3 | `general/base.css` | Estilos que antes estaban dentro de `index.html` (header, pie, textos) |
| 4 | `componentes/pie.css` | Pie de página |
| 5 | `secciones/comunidad.css` | Sección Comunidad (organizaciones aliadas) |
| 6 | `secciones/recorrido.css` | Carrusel del Recorrido |
| 7 | `secciones/cursos.css` | Sección Cursos: abanico de tarjetas y próximos cursos |
| 8 | `general/ajustes.css` | "Cambios post-presentación": tipografía, barra lateral, Quiénes somos, Accenture |
| 9 | `secciones/equipo.css` | Nuestro equipo |
| 10 | `general/marca.css` | Colores y tipografías de marca |
| 11 | `secciones/cursos-tipografia.css` | Mantiene las tipografías propias de la sección Cursos |
| 12 | `componentes/barra-lateral.css` | Barra lateral de navegación |
| 13 | `componentes/logo.css` | Logo animado |
| 14 | `general/portada-compacta.css` | Inicio en una sola pantalla |
| 15 | `componentes/barra-patitas.css` | Líneas y nodos de la barra lateral |
| 16 | `general/celular.css` | Ajustes para celular (hasta 800 px) |
| 17 | `general/tipografia.css` | Asignación final de tipografías |
| 18 | `secciones/accenture.css` | Cursos con Accenture |
| 19 | `secciones/aliados.css` | Carrusel de logos de aliados |
| 20 | `secciones/prensa-eventos.css` | Prensa y Eventos |
| 21 | `componentes/visor-medios.css` | Ventana (popup) de fotos y videos |
| 22 | `secciones/portada.css` | Portada: ventanas deslizables, botones, header, accesos |

**Scripts** (todos al final del `<body>`, en este orden): `secciones/recorrido.js`, `componentes/logo-dibujo.js`,
`secciones/cursos.js`, `secciones/prensa-eventos.js`, `componentes/visor-medios.js`, `general/principal.js`,
`componentes/barra-lateral.js`, `componentes/logo.js`, `secciones/cursos-pestanas.js`,
`componentes/barra-patitas.js`, `general/celular.js`, `secciones/accenture.js`, `secciones/aliados.js`,
`secciones/cursos-posicion.js`, `secciones/portada.js`.

Dependencias entre scripts: `cursos.js` define `moverPorLaPersona()` (lo usa `principal.js`),
`cursos-posicion.js` expone `window.pkIrCursos` (lo usan `barra-lateral.js` y `portada.js`) y
`visor-medios.js` expone `window.pkAbrirMedios` (lo usa `prensa-eventos.js`).

### Páginas de curso

Cada `cursos/<curso>.html` carga 4 hojas de estilo (`css/cursos/<curso>.css`, `componentes/logo.css`,
`general/tipografia.css` y `componentes/whatsapp.css`) y 4 scripts (`componentes/logo-dibujo.js`,
`componentes/logo.js`, `cursos/curso.js` y `cursos/roadmap.js`). `roadmap.js` dibuja las líneas del mapa de
aprendizaje.

## Convenciones

- Prefijos de clases: `pk-` (componentes de la portada), `rc-` (Recorrido), `tech-` (barra lateral),
  `pk-ev__` (Prensa y Eventos), `pk-equipo__` (equipo), `pk-gal__` (ventana de fotos).
- Al cambiar un `.css` o `.js`, subir el número de `?v=...` en el `<link>` o `<script>` de `index.html`,
  para que los navegadores no usen la versión vieja.
- Antes de borrar una clase, buscarla en **todo** el proyecto: muchas se arman desde JS.

## Auditoría del código

```
python3 docs/herramientas/auditar_codigo.py
```

Solo lee: informa archivos sin uso, reglas CSS que no se aplican a nada, clases sin estilo, bloques
repetidos y funciones sin usar. Hace falta Python 3 y nada más.

## Pendientes conocidos

- Las notas de prensa usan fotos de Rosario3 enlazadas directamente, sin permiso de uso.
- Faltan 4 fotos de alumnos para el Recorrido (`img/comunidad/alumnos_*.avif`): mientras tanto se muestra
  la foto del lugar.
- Revisar los permisos de las fotos de personas, sobre todo de menores, antes de publicar.
- `docs/plantilla-eventos.csv` es un ejemplo para la planilla opcional de eventos (`PLANILLA_URL` en
  `prensa-eventos.js`) y trae filas de muestra.
