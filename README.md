# Página web de la AEIC

Sitio de la Asociación de Estudiantes de Ingeniería Civil de la UCR.

## Cómo se actualiza el contenido

Noticias, calendario, recursos, junta directiva y banco de exámenes se editan en la **hoja de Google Sheets** de la AEIC. La página lee la hoja sola: no hace falta tocar código.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Portada |
| `noticias.html`, `banco.html`, `recursos.html`, `pulperia.html`, `sobre.html`, `preguntas.html` | Las demás secciones |
| `css/estilos.css` | Colores, letras y diseño. Los colores oficiales están al inicio. |
| `js/configuracion.js` | **El único archivo que normalmente hay que tocar**: ID de la hoja, correo, Instagram, buzón, texto de "Quiénes somos" y oficina. |
| `js/componentes.js` | Menú, encabezado y pie de página (iguales en todas las páginas). |
| `js/datos.js` | Lee la hoja de Google Sheets. |
| `js/inicio.js` | Arma la portada con los datos de la hoja. |
| `js/banco.js`, `js/recursos.js`, `js/sobre.js`, `js/noticias.js`, `js/pulperia.js`, `js/preguntas.js` | Arman cada sección con los datos de la hoja. |
| `img/` | Logos y favicon. |

## Fotos de la galería

En la pestaña **Galería** de la hoja: columna **Nombre** (descripción de la foto) y **Link** (enlace de la foto en Google Drive). Cada foto debe estar compartida como **Cualquier persona con el enlace › Lector**. La portada muestra hasta 8 fotos.

## Conectar la hoja

1. En Google Sheets: **Compartir › Cualquier persona con el enlace › Lector**.
2. Copiar el ID de la hoja (la parte entre `/d/` y `/edit` en la dirección).
3. Pegarlo en `js/configuracion.js`, en `idHoja`.

Mientras `idHoja` esté vacío, la página muestra datos de ejemplo con una franja amarilla de aviso.

## Publicación

La página se publica gratis con GitHub Pages (Settings › Pages › rama `main`, carpeta raíz).
