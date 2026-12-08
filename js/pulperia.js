/* =========================================================
   Pulpería de la AEIC: catálogo de productos
   Lee la pestaña "Pulpería" de la hoja:
   Producto, Categoría, Precio, Disponible, Foto (enlace), Descripción
   Disponible acepta: Sí, No, Pocas (pocas unidades)
   ========================================================= */

let PRODUCTOS = [];
let categoriaActual = "Todo";

/* "500" o "₡500" o "500 colones" → "₡500" */
function precioBonito(valor) {
  const numero = String(valor || "").replace(/[^\d]/g, "");
  return numero ? "₡" + Number(numero).toLocaleString("es-CR") : escapar(valor);
}

function estadoProducto(valor) {
  const v = normalizar(valor);
  if (v.startsWith("poca") || v.startsWith("ultim")) return { clase: "estado-pocas", texto: "Pocas unidades" };
  if (esSi(v) || v.startsWith("disp")) return { clase: "estado-si", texto: "Disponible" };
  return { clase: "estado-no", texto: "Agotado" };
}

function tarjetaProducto(p) {
  const estado = estadoProducto(p.Disponible);
  const foto = enlaceFoto(p["Foto (enlace)"]);
  const imagen = foto
    ? `<div class="producto-foto" style="background-image:url('${escapar(foto)}')"></div>`
    : `<div class="producto-foto producto-sin-foto" aria-hidden="true">${escapar((p.Producto || "?")[0].toUpperCase())}</div>`;
  return `<article class="producto${estado.clase === "estado-no" ? " agotado" : ""}">
    ${imagen}
    <div class="producto-cuerpo">
      <span class="estado ${estado.clase}">${estado.texto}</span>
      <h3>${escapar(p.Producto)}</h3>
      ${p["Descripción"] ? `<p>${escapar(p["Descripción"])}</p>` : ""}
      <p class="producto-precio">${precioBonito(p.Precio)}</p>
    </div>
  </article>`;
}

function dibujarCategorias() {
  /* Primero las categorías fijas de configuracion.js; después cualquier otra que aparezca en la hoja. */
  const fijas = CONFIG.categoriasPulperia || [];
  const extra = PRODUCTOS.map(p => p["Categoría"]).filter(c => c && !fijas.some(f => normalizar(f) === normalizar(c)));
  const categorias = ["Todo", ...new Set([...fijas, ...extra])];
  document.getElementById("categorias").innerHTML = categorias.map(c =>
    `<button type="button" class="filtro" aria-pressed="${c === categoriaActual}" data-categoria="${escapar(c)}">${escapar(c)}</button>`
  ).join("");
}

function dibujarProductos() {
  const soloDisponibles = document.getElementById("solo-disponibles").checked;
  const lista = PRODUCTOS
    .filter(p => categoriaActual === "Todo" || normalizar(p["Categoría"]) === normalizar(categoriaActual))
    .filter(p => !soloDisponibles || estadoProducto(p.Disponible).clase !== "estado-no");
  document.getElementById("productos").innerHTML =
    lista.map(tarjetaProducto).join("") || '<p class="aviso-vacio">Por ahora no hay productos en esta categoría.</p>';
}

async function cargarPulperia() {
  try {
    PRODUCTOS = (await leerPestana("Pulpería")).filter(p => p.Producto);
  } catch (e) { PRODUCTOS = []; }

  if (!PRODUCTOS.length) {
    document.getElementById("productos").innerHTML = '<p class="aviso-vacio">Pronto publicaremos el catálogo de la pulpería.</p>';
    return;
  }
  dibujarCategorias();
  dibujarProductos();

  document.getElementById("categorias").addEventListener("click", e => {
    const boton = e.target.closest("[data-categoria]");
    if (!boton) return;
    categoriaActual = boton.dataset.categoria;
    dibujarCategorias();
    dibujarProductos();
  });
  document.getElementById("solo-disponibles").addEventListener("change", dibujarProductos);
}

document.addEventListener("DOMContentLoaded", cargarPulperia);
