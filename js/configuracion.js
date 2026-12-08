/* =========================================================
   CONFIGURACIÓN DE LA PÁGINA
   Este es el único archivo que normalmente hay que tocar.
   ========================================================= */

const CONFIG = {
  /* ID de la hoja de Google Sheets con el contenido.
     Es la parte larga de la dirección de la hoja:
     https://docs.google.com/spreadsheets/d/  ESTE_ES_EL_ID  /edit
     La hoja debe estar compartida como "Cualquier persona con el enlace: Lector".
     Mientras esté vacío, la página muestra datos de ejemplo. */
  idHoja: "11RhVr4IPlU1floWSyJcy8k6oHs9Yb1_y0hCAIjagBxg",

  correo: "aeic.fi@ucr.ac.cr",
  instagram: "https://www.instagram.com/aeic_ucr/",
  instagramUsuario: "@aeic_ucr",
  buzon: "https://forms.gle/CDkoqywQiLWQoYfbA",
  reservaSalas: "https://misalaucr.com/login.php",

  /* Carpeta de Drive donde los estudiantes suben exámenes para el banco.
     La AEIC los revisa y los pasa a la carpeta del curso. */
  aportarBanco: "https://drive.google.com/drive/folders/15jB8k8r4h1WvakuZEX2ildIMC5vYqG7T?usp=sharing",

  /* Categorías de la pulpería, en el orden en que salen los filtros.
     En la hoja, la columna "Categoría" debe decir uno de estos nombres. */
  categoriasPulperia: ["Bebidas", "Galletas", "Helados", "Paquetillos"],

  /* Textos de la página "Sobre la AEIC".
     Si se dejan vacíos, la página muestra un mensaje de "pronto". */
  quienesSomos: "Somos la Asociación de Estudiantes de Ingeniería Civil de la Universidad de Costa Rica. Nuestro propósito es acompañar a la comunidad estudiantil en su día a día: te ayudamos con información general, material de práctica y otros servicios pensados para que avancés en la carrera. Si necesitás algo, acercate a nuestra oficina o escribinos.",
  oficina: "Facultad de Ingeniería, Ciudad de la Investigación. Edificio administrativo, tercer piso, frente al aula 312 (PEC).",
};
