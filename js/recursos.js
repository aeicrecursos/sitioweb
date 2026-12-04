/* =========================================================
   Recursos: todos los enlaces útiles (pestaña "Recursos").
   Los que tienen "Acceso rápido = Sí" salen arriba, como
   servicios de la AEIC; el resto, como trámites y plataformas.
   ========================================================= */

const FLECHA = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M8 7h9v9"/></svg>';

function tarjetaRecurso(r, clase) {
  let enlace = enlaceSeguro(r.Enlace);
  if (!enlace && normalizar(r.Nombre).includes("banco")) enlace = "banco.html";
  const textos = `<div><p class="recurso-nombre">${escapar(r.Nombre)}</p>${r["Descripción"] ? `<p class="recurso-desc">${escapar(r["Descripción"])}</p>` : ""}</div>`;
  if (!enlace) return `<li><div class="recurso recurso-pronto">${textos}<span>Próximamente</span></div></li>`;
  const externo = /^https?:/i.test(enlace) ? ' target="_blank" rel="noopener"' : "";
  return `<li><a class="recurso ${clase}" href="${escapar(enlace)}"${externo}>${textos}${FLECHA}</a></li>`;
}

async function cargarRecursos() {
  let recursos = [];
  try { recursos = await leerPestana("Recursos"); } catch (e) { /* se muestra el mensaje de abajo */ }
  recursos = recursos.filter(r => r.Nombre).sort((a, b) => (+a.Orden || 99) - (+b.Orden || 99));

  const aeic = recursos.filter(r => esSi(r["Acceso rápido"]));
  const otros = recursos.filter(r => !esSi(r["Acceso rápido"]));

  document.getElementById("recursos-aeic").innerHTML =
    aeic.map((r, i) => tarjetaRecurso(r, `color-${i % 4}`)).join("") || '<li class="aviso-vacio">Pronto agregaremos enlaces.</li>';
  document.getElementById("recursos-ucr").innerHTML =
    otros.map(r => tarjetaRecurso(r, "recurso-suave")).join("") || '<li class="aviso-vacio">Pronto agregaremos enlaces.</li>';
}

document.addEventListener("DOMContentLoaded", cargarRecursos);
