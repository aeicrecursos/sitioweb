/* =========================================================
   Preguntas frecuentes
   Lee la pestaña "Preguntas" de la hoja:
   Orden, Categoría, Pregunta, Respuesta, Enlace (opcional)
   ========================================================= */

let PREGUNTAS = [];

/* Convierte la respuesta en párrafos (cada salto de línea = párrafo nuevo). */
function parrafosRespuesta(texto) {
  return String(texto || "").split(/\n+/).filter(p => p.trim()).map(p => `<p>${escapar(p)}</p>`).join("");
}

function dibujarPreguntas(busqueda = "") {
  const q = normalizar(busqueda);
  const lista = PREGUNTAS.filter(p => !q || normalizar(`${p.Pregunta} ${p.Respuesta} ${p["Categoría"]}`).includes(q));

  /* Agrupar por categoría, respetando el orden de la hoja */
  const grupos = new Map();
  lista.forEach(p => {
    const cat = p["Categoría"] || "General";
    if (!grupos.has(cat)) grupos.set(cat, []);
    grupos.get(cat).push(p);
  });

  document.getElementById("lista-preguntas").innerHTML = [...grupos.entries()].map(([cat, preguntas]) => `
    <h2 class="faq-categoria">${escapar(cat)}</h2>
    <div class="faq-grupo">${preguntas.map(p => {
      const enlace = enlaceSeguro(p.Enlace);
      return `<details class="faq"${q ? " open" : ""}>
        <summary>${escapar(p.Pregunta)}</summary>
        <div class="faq-respuesta">${parrafosRespuesta(p.Respuesta)}
          ${enlace ? `<a class="enlace-mas" href="${escapar(enlace)}" target="_blank" rel="noopener">Ir al enlace</a>` : ""}
        </div>
      </details>`;
    }).join("")}</div>`).join("");

  document.getElementById("sin-preguntas").hidden = lista.length > 0 || PREGUNTAS.length === 0;
}

async function cargarPreguntas() {
  const caja = document.getElementById("lista-preguntas");
  try {
    PREGUNTAS = (await leerPestana("Preguntas"))
      .filter(p => p.Pregunta && p.Respuesta)
      .sort((a, b) => (+a.Orden || 999) - (+b.Orden || 999));
  } catch (e) { PREGUNTAS = []; }

  if (!PREGUNTAS.length) {
    caja.innerHTML = '<p class="aviso-vacio">Pronto publicaremos las preguntas frecuentes. Mientras tanto, escribinos por el buzón de sugerencias o por Instagram.</p>';
    return;
  }
  dibujarPreguntas();
  document.getElementById("buscar-pregunta").addEventListener("input", e => dibujarPreguntas(e.target.value));
}

document.addEventListener("DOMContentLoaded", cargarPreguntas);
