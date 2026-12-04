/* =========================================================
   Sobre la AEIC: quiénes somos, junta directiva y contacto.
   La junta sale de la pestaña "Junta" de la hoja.
   Los textos fijos están en js/configuracion.js.
   ========================================================= */

const COLORES_BORDE = ["var(--amarillo)", "var(--azul)", "var(--celeste)", "var(--marino)"];

function iniciales(nombre) {
  return String(nombre || "").replace(/^ejemplo:\s*/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map(p => p[0]).join("").toUpperCase();
}

function tarjetaMiembro(m, i) {
  const foto = enlaceFoto(m["Foto (enlace)"]);
  const borde = COLORES_BORDE[i % 4];
  const imagen = foto
    ? `<img class="miembro-foto" src="${escapar(foto)}" alt="" loading="lazy" style="border-color:${borde}">`
    : `<div class="miembro-foto miembro-iniciales" aria-hidden="true" style="border-color:${borde}">${escapar(iniciales(m.Nombre))}</div>`;
  const correo = m.Correo && /^[^\s@]+@[^\s@]+$/.test(m.Correo)
    ? `<a class="miembro-correo" href="mailto:${escapar(m.Correo)}">${escapar(m.Correo)}</a>` : "";
  return `<li class="miembro">${imagen}<p class="miembro-nombre">${escapar(m.Nombre)}</p><p class="miembro-puesto">${escapar(m.Puesto)}</p>${correo}</li>`;
}

async function cargarSobre() {
  /* Textos fijos */
  document.getElementById("quienes-somos").textContent =
    CONFIG.quienesSomos || "Somos la asociación que representa al estudiantado de Ingeniería Civil de la UCR. Muy pronto contaremos más sobre lo que hacemos.";
  if (CONFIG.oficina) {
    document.getElementById("oficina").textContent = CONFIG.oficina;
    document.getElementById("caja-oficina").hidden = false;
  }

  /* Junta directiva */
  let junta = [];
  try { junta = await leerPestana("Junta"); } catch (e) { /* se muestra el mensaje de abajo */ }
  junta = junta.filter(m => m.Nombre).sort((a, b) => (+a.Orden || 99) - (+b.Orden || 99));
  document.getElementById("junta").innerHTML =
    junta.map(tarjetaMiembro).join("") || '<li class="aviso-vacio">Pronto publicaremos la junta directiva.</li>';
}

document.addEventListener("DOMContentLoaded", cargarSobre);
