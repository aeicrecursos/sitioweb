/* =========================================================
   Partes que se repiten en todas las páginas:
   encabezado, menú y pie de página.
   Se escriben UNA vez aquí y cada página las reutiliza.
   ========================================================= */

const PAGINAS = [
  { id: "inicio", nombre: "Inicio", archivo: "index.html" },
  { id: "noticias", nombre: "Noticias y actividades", archivo: "noticias.html" },
  { id: "banco", nombre: "Banco de exámenes", archivo: "banco.html" },
  { id: "recursos", nombre: "Recursos", archivo: "recursos.html" },
  { id: "pulperia", nombre: "Pulpería", archivo: "pulperia.html" },
  { id: "sobre", nombre: "Sobre la AEIC", archivo: "sobre.html" },
  /* soloCelular: no se muestra en el menú de computadora (para que no se llene),
     pero sí en el menú del celular y en el pie de página. */
  { id: "preguntas", nombre: "Preguntas frecuentes", archivo: "preguntas.html", soloCelular: true },
];

const ICONO_MENU = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
const ICONO_CERRAR = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function enlacesMenu(paginaActual, escritorio = false) {
  return PAGINAS.filter(p => !(escritorio && p.soloCelular)).map(p =>
    `<a href="${p.archivo}"${p.id === paginaActual ? ' aria-current="page"' : ""}>${p.nombre}</a>`
  ).join("");
}

function dibujarEncabezado(paginaActual) {
  const logo = `<a class="logo-caja" href="index.html"><img src="img/logo-horizontal.jpg" alt="AEIC, ir al inicio" width="135" height="48"></a>`;
  document.getElementById("encabezado").innerHTML = `
    <header class="encabezado">
      <div class="contenedor">
        ${logo}
        <nav class="menu-escritorio" aria-label="Menú principal">${enlacesMenu(paginaActual, true)}
          <a class="boton boton-amarillo" href="${CONFIG.reservaSalas}">Reservar sala</a>
        </nav>
        <button class="boton-menu" id="abrir-menu" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu-celular">${ICONO_MENU}</button>
      </div>
    </header>
    <div class="menu-celular" id="menu-celular" hidden>
      <div class="fila-superior">
        ${logo}
        <button class="boton-menu" id="cerrar-menu" aria-label="Cerrar menú">${ICONO_CERRAR}</button>
      </div>
      <nav aria-label="Menú principal">${enlacesMenu(paginaActual)}</nav>
      <div class="acciones">
        <a class="boton boton-amarillo" href="${CONFIG.reservaSalas}">Reservar sala de estudio</a>
        <a class="boton boton-borde" href="${CONFIG.buzon}">Buzón de sugerencias</a>
        <a class="instagram" href="${CONFIG.instagram}">Instagram ${CONFIG.instagramUsuario}</a>
      </div>
    </div>`;

  const menu = document.getElementById("menu-celular");
  const abrir = document.getElementById("abrir-menu");
  const cerrar = document.getElementById("cerrar-menu");
  abrir.addEventListener("click", () => {
    menu.hidden = false; abrir.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden"; cerrar.focus();
  });
  const cerrarMenu = () => {
    menu.hidden = true; abrir.setAttribute("aria-expanded", "false");
    document.body.style.overflow = ""; abrir.focus();
  };
  cerrar.addEventListener("click", cerrarMenu);
  menu.addEventListener("keydown", e => { if (e.key === "Escape") cerrarMenu(); });
}

function dibujarPie() {
  document.getElementById("pie").innerHTML = `
    <footer class="pie">
      <div class="contenedor">
        <img src="img/logo-circular.jpg" alt="Logo circular de la AEIC" width="88" height="88">
        <div class="datos">
          <p class="nombre">Asociación de Estudiantes de Ingeniería Civil · UCR</p>
          <a class="correo" href="mailto:${CONFIG.correo}">${CONFIG.correo}</a>
          <p class="pie-enlaces"><a href="preguntas.html">Preguntas frecuentes</a> · <a href="${CONFIG.buzon}">Buzón de sugerencias</a></p>
        </div>
        <a class="boton boton-amarillo" href="${CONFIG.instagram}">Instagram ${CONFIG.instagramUsuario}</a>
      </div>
    </footer>`;
}

document.addEventListener("DOMContentLoaded", () => {
  const pagina = document.body.dataset.pagina;
  dibujarEncabezado(pagina);
  dibujarPie();
});
