/* =========================================================
   Banco de exámenes
   Lee la pestaña "Banco" de la hoja (Semestre, Curso, Código,
   Carpeta de Drive) y arma la lista por semestre con buscador.
   ========================================================= */

const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const ORDINALES = ["primer", "segundo", "tercer", "cuarto", "quinto", "sexto", "setimo", "octavo", "noveno", "decimo"];

/* Convierte "IV", "4", "Cuarto semestre"... en el número 4 (para ordenar). */
function numeroSemestre(texto) {
  const t = normalizar(texto).replace("semestre", "").trim();
  if (/^\d+$/.test(t)) return +t;
  const r = ROMANOS.indexOf(t.toUpperCase());
  if (r >= 0) return r + 1;
  const o = ORDINALES.findIndex(x => t.startsWith(x) || t.startsWith(x.replace("setimo", "septimo")));
  return o >= 0 ? o + 1 : 99;
}

function nombreSemestre(n, original) {
  return n >= 1 && n <= 10 ? `${ROMANOS[n - 1]} semestre` : (original || "Otros cursos");
}

let CURSOS = [];

function tarjetaCurso(c) {
  const enlace = enlaceSeguro(c["Carpeta de Drive (enlace)"]);
  const boton = enlace
    ? `<a class="boton boton-amarillo" href="${escapar(enlace)}" target="_blank" rel="noopener">Abrir carpeta</a>`
    : `<span class="curso-pronto">Próximamente</span>`;
  return `<li class="curso">
    <div><p class="curso-nombre">${escapar(c.Curso)}</p><p class="curso-codigo">${escapar(c["Código"])}</p></div>
    ${boton}
  </li>`;
}

function dibujarBanco(busqueda = "") {
  const caja = document.getElementById("semestres");
  const q = normalizar(busqueda);
  const filtrados = CURSOS.filter(c => !q || normalizar(`${c.Curso} ${c["Código"]}`).includes(q));

  /* Agrupar por semestre */
  const grupos = new Map();
  filtrados.forEach(c => {
    const n = numeroSemestre(c.Semestre);
    if (!grupos.has(n)) grupos.set(n, { nombre: nombreSemestre(n, c.Semestre), cursos: [] });
    grupos.get(n).cursos.push(c);
  });
  const ordenados = [...grupos.entries()].sort((a, b) => a[0] - b[0]);

  caja.innerHTML = ordenados.map(([, g]) => `
    <details class="semestre"${q ? " open" : ""}>
      <summary><span>${escapar(g.nombre)}</span><span class="semestre-cuenta">${g.cursos.length} ${g.cursos.length === 1 ? "curso" : "cursos"}</span></summary>
      <ul class="cursos">${g.cursos.map(tarjetaCurso).join("")}</ul>
    </details>`).join("");

  document.getElementById("sin-resultados").hidden = filtrados.length > 0 || CURSOS.length === 0;
  document.getElementById("resultado-busqueda").textContent =
    q ? `${filtrados.length} ${filtrados.length === 1 ? "curso encontrado" : "cursos encontrados"}` : "";
}

async function cargarBanco() {
  document.getElementById("aportar-banco").href = CONFIG.aportarBanco;
  const caja = document.getElementById("semestres");
  try {
    CURSOS = (await leerPestana("Banco")).filter(c => c.Curso);
  } catch (e) {
    caja.innerHTML = '<p class="aviso-vacio">No pudimos cargar el banco en este momento. Intentá de nuevo más tarde.</p>';
    return;
  }
  if (!CURSOS.length) {
    caja.innerHTML = '<p class="aviso-vacio">Todavía no hay cursos en el banco.</p>';
    return;
  }
  dibujarBanco();
  document.getElementById("buscar").addEventListener("input", e => dibujarBanco(e.target.value));
}

document.addEventListener("DOMContentLoaded", cargarBanco);
