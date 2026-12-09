/* =========================================================
   Lectura de la hoja de Google Sheets
   Cada pestaña se convierte en una lista de filas.
   Ejemplo: una fila de "Avisos" queda como
   { "Publicar": "Sí", "Título": "...", "Tipo": "Aviso", ... }
   ========================================================= */

/* Lee una pestaña de la hoja por su nombre (por ejemplo "Avisos"). */
async function leerPestana(nombre) {
  if (!CONFIG.idHoja) return DATOS_EJEMPLO[nombre] || [];
  /* headers=1: la fila 1 siempre son los títulos (sin esto Google a veces junta la fila 1 y la 2). */
  const url = `https://docs.google.com/spreadsheets/d/${CONFIG.idHoja}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(nombre)}`;
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`No se pudo leer la pestaña ${nombre}`);
  const filas = leerCSV(await respuesta.text());
  const titulos = (filas.shift() || []).map(t => t.trim());
  return filas
    .filter(fila => fila.some(celda => celda.trim() !== ""))
    .map(fila => Object.fromEntries(titulos.map((t, i) => [t, (fila[i] || "").trim()])));
}

/* Convierte texto CSV en una tabla (respeta comas y saltos dentro de comillas). */
function leerCSV(texto) {
  const filas = []; let fila = []; let celda = ""; let entreComillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (entreComillas) {
      if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
      else if (c === '"') entreComillas = false;
      else celda += c;
    } else if (c === '"') entreComillas = true;
    else if (c === ",") { fila.push(celda); celda = ""; }
    else if (c === "\n") { fila.push(celda); filas.push(fila); fila = []; celda = ""; }
    else if (c !== "\r") celda += c;
  }
  if (celda !== "" || fila.length) { fila.push(celda); filas.push(fila); }
  return filas;
}

/* ---------- Ayudantes ---------- */

/* Evita que el texto de la hoja se interprete como código HTML. */
function escapar(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Solo deja pasar enlaces http/https/mailto (o páginas propias .html). */
function enlaceSeguro(url) {
  const u = String(url || "").trim();
  if (/^(https?:|mailto:)/i.test(u) || /^[\w-]+\.html(#.*)?$/.test(u)) return u;
  return "";
}

/* "Sí", "si", "SI", "x" → verdadero */
function esSi(valor) {
  return /^(s[ií]|x|true|1)$/i.test(String(valor || "").trim());
}

/* Convierte un enlace de Google Drive en un enlace directo a la imagen. */
function enlaceFoto(url) {
  const u = enlaceSeguro(url);
  const id = u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/);
  return id ? `https://lh3.googleusercontent.com/d/${id[1]}` : u;
}

/* Acepta fechas 2026-12-10, 10/12/2026 o 10-12-2026 (día/mes/año). */
function leerFecha(texto) {
  const t = String(texto || "").trim();
  let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = t.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1]);
  return null;
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"];
function fechaCorta(fecha) {
  return fecha ? `${fecha.getDate()} ${MESES[fecha.getMonth()]}.` : "";
}

/* Quita tildes y pasa a minúsculas, para comparar textos. */
function normalizar(texto) {
  return String(texto || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/* Crea un identificador para enlazar a un aviso: "Semana de Ingeniería" → "semana-de-ingenieria" */
function idAviso(aviso) {
  return "aviso-" + normalizar(aviso["Título"]).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

/* Muestra una franja si la página está usando datos de ejemplo. */
function avisarDatosEjemplo() {
  if (CONFIG.idHoja) return;
  const franja = document.createElement("p");
  franja.textContent = "Vista previa con datos de ejemplo: falta conectar la hoja de Google Sheets en js/configuracion.js.";
  franja.style.cssText = "margin:0;padding:10px 16px;background:#ffb703;color:#023047;font-weight:600;font-size:14px;text-align:center";
  document.body.prepend(franja);
}
document.addEventListener("DOMContentLoaded", avisarDatosEjemplo);

/* ---------- Datos de ejemplo (solo mientras no haya hoja) ---------- */
const DATOS_EJEMPLO = {
  Avisos: [
    { Publicar: "Sí", Fecha: "2026-12-03", Tipo: "Actividad", "Título": "Ejemplo: Semana de Ingeniería Civil", Resumen: "El aviso marcado como Destacado en la hoja aparece aquí, con su foto de fondo.", "Texto completo": "Este es el texto completo del aviso. Se muestra en la página de Noticias al tocar \"Leer más\".\n\nPuede tener varios párrafos.", "Foto (enlace)": "", "Más información (enlace)": "", Destacado: "Sí" },
    { Publicar: "Sí", Fecha: "2026-12-02", Tipo: "Aviso", "Título": "Ejemplo: nuevo horario de salas", Resumen: "Resumen corto de la noticia.", Destacado: "No" },
    { Publicar: "Sí", Fecha: "2026-12-01", Tipo: "Académico", "Título": "Ejemplo: fechas de matrícula", Resumen: "Resumen corto de la noticia.", Destacado: "No" },
    { Publicar: "Sí", Fecha: "2026-11-28", Tipo: "Actividad", "Título": "Ejemplo: charla de práctica profesional", Resumen: "Resumen corto de la noticia.", Destacado: "No" },
  ],
  Calendario: [
    { Publicar: "Sí", Fecha: "2027-01-20", Hora: "9:00 a. m.", Actividad: "Ejemplo: taller de software", Lugar: "Laboratorio" },
    { Publicar: "Sí", Fecha: "2026-12-10", Hora: "5:00 p. m.", Actividad: "Ejemplo: charla de práctica profesional", Lugar: "Auditorio de la EIC" },
    { Publicar: "Sí", Fecha: "2026-12-15", Hora: "12:00 m. d.", Actividad: "Ejemplo: convivio de fin de semestre", Lugar: "Plaza de Ingeniería" },
  ],
  Recursos: [
    { Orden: "1", Nombre: "Reserva de salas", "Descripción": "Reservá una sala de estudio.", Enlace: "https://misalaucr.com/login.php", "Acceso rápido": "Sí" },
    { Orden: "2", Nombre: "Banco de exámenes", "Descripción": "Exámenes por curso y semestre.", Enlace: "banco.html", "Acceso rápido": "Sí" },
    { Orden: "3", Nombre: "Sitio de la Escuela", "Descripción": "Información oficial de la EIC.", Enlace: "https://eic.ucr.ac.cr/", "Acceso rápido": "Sí" },
    { Orden: "4", Nombre: "Ofertas laborales", "Descripción": "Pasantías y empleos.", Enlace: "", "Acceso rápido": "Sí" },
    { Orden: "5", Nombre: "Mediación Virtual", "Descripción": "Aula virtual de los cursos.", Enlace: "https://mv.mediacionvirtual.ucr.ac.cr/login/index.php", "Acceso rápido": "No" },
    { Orden: "6", Nombre: "eMatrícula", "Descripción": "Matrícula de cursos.", Enlace: "https://ematricula.ucr.ac.cr/ematricula/informacionMatricula.do", "Acceso rápido": "No" },
    { Orden: "7", Nombre: "Plan de estudios", "Descripción": "Plan de la carrera.", Enlace: "", "Acceso rápido": "No" },
    { Orden: "8", Nombre: "Guía de horarios", "Descripción": "Horarios de cursos de la UCR.", Enlace: "https://guiahorarios.ucr.ac.cr/ggh/", "Acceso rápido": "No" },
    { Orden: "9", Nombre: "Oficina de Administración Financiera", "Descripción": "Pagos y trámites financieros.", Enlace: "https://oaf.ucr.ac.cr/", "Acceso rápido": "No" },
  ],
  Banco: [
    { Semestre: "II", Curso: "Química intensiva", "Código": "Q-0114", "Carpeta de Drive (enlace)": "" },
    { Semestre: "IV", Curso: "Estática", "Código": "IC-0401", "Carpeta de Drive (enlace)": "" },
    { Semestre: "V", Curso: "Mecánica del sólido I", "Código": "IC-0510", "Carpeta de Drive (enlace)": "" },
    { Semestre: "V", Curso: "Dinámica", "Código": "IC-0502", "Carpeta de Drive (enlace)": "" },
    { Semestre: "V", Curso: "Análisis numérico", "Código": "MA-1006", "Carpeta de Drive (enlace)": "" },
    { Semestre: "V", Curso: "Probabilidad y estadística", "Código": "IC-0516", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VI", Curso: "Mecánica del sólido II", "Código": "IC-0610", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VI", Curso: "Materiales de construcción", "Código": "IC-0604", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VI", Curso: "Mecánica de fluidos", "Código": "IC-0605", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VI", Curso: "Administración en ingeniería", "Código": "IC-0811", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VI", Curso: "Taller de sistemas", "Código": "IC-0607", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VII", Curso: "Análisis estructural", "Código": "IC-0701", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VII", Curso: "Mecánica de suelos", "Código": "IC-0703", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VII", Curso: "Hidráulica", "Código": "IC-0709", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VII", Curso: "Métodos constructivos", "Código": "IC-0704", "Carpeta de Drive (enlace)": "" },
    { Semestre: "VII", Curso: "Transportes", "Código": "IC-0711", "Carpeta de Drive (enlace)": "" },
  ],
  Junta: [
    { Orden: "1", Puesto: "Puesto", Nombre: "Ejemplo: Nombre Apellido", "Foto (enlace)": "", Correo: "" },
    { Orden: "2", Puesto: "Puesto", Nombre: "Ejemplo: Nombre Apellido", "Foto (enlace)": "", Correo: "" },
    { Orden: "3", Puesto: "Puesto", Nombre: "Ejemplo: Nombre Apellido", "Foto (enlace)": "", Correo: "" },
    { Orden: "4", Puesto: "Puesto", Nombre: "Ejemplo: Nombre Apellido", "Foto (enlace)": "", Correo: "" },
  ],
  Preguntas: [
    { Orden: "1", "Categoría": "Servicios de la AEIC", Pregunta: "¿Cómo reservo una sala de estudio?", Respuesta: "Entrá a Mi Sala UCR con tu cuenta institucional y elegí el espacio y el horario.", Enlace: "https://misalaucr.com/login.php" },
    { Orden: "2", "Categoría": "Banco de exámenes", Pregunta: "¿Cómo encuentro exámenes de un curso?", Respuesta: "En Banco de exámenes, buscá el curso por nombre o código y tocá Abrir carpeta.", Enlace: "banco.html" },
    { Orden: "3", "Categoría": "Banco de exámenes", Pregunta: "¿Cómo aporto exámenes al banco?", Respuesta: "Subilos a la carpeta de aportes. La AEIC los revisa y los ordena en el curso correcto.", Enlace: "" },
    { Orden: "4", "Categoría": "Contacto", Pregunta: "¿Dónde está la oficina de la AEIC?", Respuesta: "Facultad de Ingeniería, Ciudad de la Investigación. Edificio administrativo, tercer piso, frente al aula 312 (PEC).", Enlace: "" },
  ],
  "Pulpería": [
    { Producto: "Ejemplo: café", "Categoría": "Bebidas", Precio: "500", Disponible: "Sí", "Foto (enlace)": "", "Descripción": "" },
    { Producto: "Ejemplo: galletas", "Categoría": "Galletas", Precio: "400", Disponible: "Pocas", "Foto (enlace)": "", "Descripción": "" },
    { Producto: "Ejemplo: paleta", "Categoría": "Helados", Precio: "600", Disponible: "No", "Foto (enlace)": "", "Descripción": "" },
    { Producto: "Ejemplo: papas", "Categoría": "Paquetillos", Precio: "₡700", Disponible: "Sí", "Foto (enlace)": "", "Descripción": "" },
  ],
  /* Sin enlaces: la galería de ejemplo muestra los espacios de relleno. */
  "Galería": [
    { Nombre: "Ejemplo: Junta", Link: "" },
  ],
};
