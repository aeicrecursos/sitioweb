/* =========================================================
   Noticias y actividades
   - Noticias: pestaña "Avisos" (solo las que tienen Publicar = Sí),
     con filtros por tipo y "Leer más" para el texto completo.
   - Calendario: pestaña "Calendario", de hoy en adelante,
     agrupado por mes.
   ========================================================= */

const MESES_LARGOS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre"];
const FILTROS = ["Todas", "Actividad", "Aviso", "Académico"];

let AVISOS = [];
let filtroActual = "Todas";

function claseTipo(tipo) {
  const t = normalizar(tipo);
  return t.startsWith("activ") ? "etiqueta-actividad" : t.startsWith("acad") ? "etiqueta-academico" : "etiqueta-aviso";
}

/* Convierte el texto completo en párrafos (una línea en blanco = párrafo nuevo). */
function parrafos(texto) {
  return String(texto || "").split(/\n\s*\n|\n/).filter(p => p.trim()).map(p => `<p>${escapar(p)}</p>`).join("");
}

function tarjetaAviso(a) {
  const foto = enlaceFoto(a["Foto (enlace)"]);
  const fotoHtml = foto
    ? `<div class="noticia-foto" style="background-image:url('${escapar(foto)}')"></div>`
    : `<div class="noticia-foto foto-relleno"></div>`;
  const mas = enlaceSeguro(a["Más información (enlace)"]);
  const completo = a["Texto completo"]
    ? `<details class="leer-mas"><summary>Leer más</summary><div class="texto-completo">${parrafos(a["Texto completo"])}</div></details>` : "";
  return `<article class="noticia" id="${idAviso(a)}">
    ${fotoHtml}
    <div class="noticia-cuerpo">
      <span class="etiqueta ${claseTipo(a.Tipo)}">${escapar(a.Tipo || "Aviso")}</span>
      <h3>${escapar(a["Título"])}</h3>
      <p>${escapar(fechaCorta(leerFecha(a.Fecha)))}${a.Resumen ? " · " + escapar(a.Resumen) : ""}</p>
      ${completo}
      ${mas ? `<a class="enlace-mas" href="${escapar(mas)}" target="_blank" rel="noopener">Más información</a>` : ""}
    </div>
  </article>`;
}

function dibujarFiltros() {
  document.getElementById("filtros").innerHTML = FILTROS.map(f =>
    `<button type="button" class="filtro" aria-pressed="${f === filtroActual}" data-filtro="${f}">${f}</button>`
  ).join("");
}

function dibujarNoticias() {
  const lista = AVISOS.filter(a => filtroActual === "Todas" || normalizar(a.Tipo) === normalizar(filtroActual));
  document.getElementById("lista-noticias").innerHTML =
    lista.map(tarjetaAviso).join("") || '<p class="aviso-vacio">No hay publicaciones de este tipo por ahora.</p>';
}

function dibujarCalendario(calendario) {
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const proximas = calendario
    .map(a => ({ ...a, fecha: leerFecha(a.Fecha) }))
    .filter(a => esSi(a.Publicar) && a.fecha && a.fecha >= hoy)
    .sort((a, b) => a.fecha - b.fecha);

  const meses = new Map();
  proximas.forEach(a => {
    const clave = `${MESES_LARGOS[a.fecha.getMonth()]} ${a.fecha.getFullYear()}`;
    if (!meses.has(clave)) meses.set(clave, []);
    meses.get(clave).push(a);
  });

  const colores = ["color-0", "color-1", "color-2", "color-3"];
  document.getElementById("calendario-lista").innerHTML = [...meses.entries()].map(([mes, actividades]) => `
    <h3 class="mes-titulo">${mes}</h3>
    <div class="actividades">${actividades.map((a, i) => {
      const detalle = [a.Hora, a.Lugar].filter(Boolean).map(escapar).join(" · ");
      const inscripcion = enlaceSeguro(a["Inscripción (enlace)"]);
      return `<article class="actividad">
        <div class="actividad-fecha ${colores[i % 4]}"><span class="dia">${a.fecha.getDate()}</span><span class="mes">${MESES[a.fecha.getMonth()]}</span></div>
        <div>
          <h4>${escapar(a.Actividad)}</h4>
          <p>${detalle}</p>
          ${a["Descripción"] ? `<p>${escapar(a["Descripción"])}</p>` : ""}
          ${inscripcion ? `<p><a href="${escapar(inscripcion)}" target="_blank" rel="noopener">Inscribirme</a></p>` : ""}
        </div>
      </article>`;
    }).join("")}</div>`).join("") || '<p class="aviso-vacio">No hay actividades programadas por ahora.</p>';
}

async function cargarNoticias() {
  const [avisos, calendario] = await Promise.all(
    ["Avisos", "Calendario"].map(n => leerPestana(n).catch(() => []))
  );
  AVISOS = avisos
    .filter(a => esSi(a.Publicar) && a["Título"])
    .sort((a, b) => (leerFecha(b.Fecha) || 0) - (leerFecha(a.Fecha) || 0));

  dibujarFiltros();
  dibujarNoticias();
  dibujarCalendario(calendario);

  document.getElementById("filtros").addEventListener("click", e => {
    const boton = e.target.closest("[data-filtro]");
    if (!boton) return;
    filtroActual = boton.dataset.filtro;
    dibujarFiltros();
    dibujarNoticias();
  });

  /* Si se llegó con un enlace a un aviso (noticias.html#aviso-...), ir a él y abrir su texto. */
  if (location.hash) {
    const destino = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (destino) {
      destino.querySelector("details")?.setAttribute("open", "");
      destino.classList.add("resaltado");
      destino.scrollIntoView({ block: "start" });
    }
  }
}

document.addEventListener("DOMContentLoaded", cargarNoticias);
