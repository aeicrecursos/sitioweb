/* =========================================================
   Portada: aviso destacado, accesos rápidos,
   próximas actividades y últimas noticias.
   ========================================================= */

const ICONOS = {
  sala: '<path d="M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  banco: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  escuela: '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6"/>',
  empleo: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
  enlace: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
};

/* Elige un ícono según el nombre del recurso. */
function iconoPara(nombre) {
  const n = normalizar(nombre);
  const clave = n.includes("sala") ? "sala" : n.includes("examen") || n.includes("banco") ? "banco"
    : n.includes("escuela") ? "escuela" : n.includes("labor") || n.includes("empleo") ? "empleo" : "enlace";
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONOS[clave]}</svg>`;
}

/* Si el enlace está vacío, el recurso lleva a la página de Recursos. */
function enlaceRecurso(recurso) {
  return enlaceSeguro(recurso.Enlace) || (normalizar(recurso.Nombre).includes("banco") ? "banco.html" : "recursos.html");
}

function claseTipo(tipo) {
  const t = normalizar(tipo);
  return t.startsWith("activ") ? "etiqueta-actividad" : t.startsWith("acad") ? "etiqueta-academico" : "etiqueta-aviso";
}

/* Devuelve los atributos de una caja con foto (o con foto de relleno si no hay). */
function cajaFoto(clase, url) {
  const foto = enlaceFoto(url);
  return foto ? `class="${clase}" style="background-image:url('${escapar(foto)}')"` : `class="${clase} foto-relleno"`;
}

/* ---------- 1. Aviso destacado ---------- */
function dibujarDestacado(avisos) {
  const caja = document.getElementById("destacado");
  const aviso = avisos.find(a => esSi(a.Destacado)) || avisos[0];
  if (!aviso) {
    caja.innerHTML = `<div class="contenedor"><div class="portada-tarjeta">
      <h1>Asociación de Estudiantes de Ingeniería Civil</h1>
      <p>Noticias, actividades y todo lo que necesitás para tu carrera, en un solo lugar.</p>
      <a class="boton boton-amarillo" href="recursos.html">Ver recursos</a></div></div>`;
    caja.classList.add("foto-relleno");
    return;
  }
  const foto = enlaceFoto(aviso["Foto (enlace)"]);
  if (foto) caja.style.backgroundImage = `linear-gradient(rgba(2,48,71,.15), rgba(2,48,71,.35)), url('${foto}')`;
  else caja.classList.add("foto-relleno");
  const mas = enlaceSeguro(aviso["Más información (enlace)"]) || `noticias.html#${idAviso(aviso)}`;
  caja.innerHTML = `<div class="contenedor"><div class="portada-tarjeta">
    <span class="etiqueta etiqueta-destacado">Destacado</span>
    <h1>${escapar(aviso["Título"])}</h1>
    <p>${escapar(aviso.Resumen)}</p>
    <a class="boton boton-amarillo" href="${escapar(mas)}">Ver más</a></div></div>`;
}

/* ---------- 2. Accesos rápidos ---------- */
function dibujarAccesos(recursos) {
  const lista = recursos
    .filter(r => esSi(r["Acceso rápido"]))
    .sort((a, b) => (+a.Orden || 99) - (+b.Orden || 99))
    .slice(0, 4);
  document.getElementById("accesos").innerHTML = lista.map((r, i) =>
    `<a class="acceso color-${i % 4}" href="${escapar(enlaceRecurso(r))}">${iconoPara(r.Nombre)}<span>${escapar(r.Nombre)}</span></a>`
  ).join("") || '<p class="aviso-vacio">Pronto agregaremos accesos rápidos.</p>';
}

/* ---------- 3. Próximas actividades ---------- */
function dibujarActividades(calendario) {
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const proximas = calendario
    .map(a => ({ ...a, fecha: leerFecha(a.Fecha) }))
    .filter(a => esSi(a.Publicar) && a.fecha && a.fecha >= hoy)
    .sort((a, b) => a.fecha - b.fecha)
    .slice(0, 3);
  const colores = ["color-0", "color-1", "color-2"];
  document.getElementById("actividades").innerHTML = proximas.map((a, i) => {
    const detalle = [a.Hora, a.Lugar].filter(Boolean).map(escapar).join(" · ");
    const inscripcion = enlaceSeguro(a["Inscripción (enlace)"]);
    return `<article class="actividad">
      <div class="actividad-fecha ${colores[i]}"><span class="dia">${a.fecha.getDate()}</span><span class="mes">${MESES[a.fecha.getMonth()]}</span></div>
      <div><h3>${escapar(a.Actividad)}</h3><p>${detalle}${inscripcion ? ` · <a href="${escapar(inscripcion)}">Inscribirme</a>` : ""}</p></div>
    </article>`;
  }).join("") || '<p class="aviso-vacio">No hay actividades programadas por ahora.</p>';
}

/* ---------- 4. Últimas noticias ---------- */
function dibujarNoticias(avisos) {
  const destacado = avisos.find(a => esSi(a.Destacado));
  const lista = avisos.filter(a => a !== destacado).slice(0, 3);
  document.getElementById("noticias").innerHTML = lista.map(a => {
    const mas = `noticias.html#${idAviso(a)}`;
    return `<a class="noticia" href="${escapar(mas)}">
      <div ${cajaFoto("noticia-foto", a["Foto (enlace)"])}></div>
      <div class="noticia-cuerpo">
        <span class="etiqueta ${claseTipo(a.Tipo)}">${escapar(a.Tipo || "Aviso")}</span>
        <h3>${escapar(a["Título"])}</h3>
        <p>${escapar(fechaCorta(leerFecha(a.Fecha)))}${a.Resumen ? " · " + escapar(a.Resumen) : ""}</p>
      </div></a>`;
  }).join("") || '<p class="aviso-vacio">Todavía no hay noticias publicadas.</p>';
}

/* ---------- 5. Galería ---------- */
/* Muestra hasta 8 fotos de la pestaña "Galería" (Nombre, Link).
   Si hay menos de 4, completa con espacios de relleno para que no quede vacía. */
function dibujarGaleria(fotos) {
  const lista = fotos
    .map(f => ({ nombre: f.Nombre || "", url: enlaceFoto(f.Link) }))
    .filter(f => f.url)
    .slice(0, 8);
  if (!lista.length) return; /* se quedan los espacios de relleno del HTML */
  const relleno = Math.max(0, 4 - lista.length);
  document.getElementById("galeria").innerHTML =
    lista.map(f => `<img src="${escapar(f.url)}" alt="${escapar(f.nombre)}" loading="lazy" referrerpolicy="no-referrer">`).join("") +
    '<div class="foto-relleno"></div>'.repeat(relleno);
}

/* ---------- Arranque ---------- */
async function cargarPortada() {
  const [avisos, calendario, recursos, galeria] = await Promise.all(
    ["Avisos", "Calendario", "Recursos", "Galería"].map(n => leerPestana(n).catch(() => []))
  );
  const publicados = avisos
    .filter(a => esSi(a.Publicar))
    .sort((a, b) => (leerFecha(b.Fecha) || 0) - (leerFecha(a.Fecha) || 0));
  dibujarDestacado(publicados);
  dibujarAccesos(recursos);
  dibujarActividades(calendario);
  dibujarNoticias(publicados);
  dibujarGaleria(galeria);
}

document.addEventListener("DOMContentLoaded", cargarPortada);
