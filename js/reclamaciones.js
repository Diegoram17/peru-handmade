// Arma la hoja de reclamación en el navegador. No la envía ni la guarda: la persona
// la descarga y la adjunta en WhatsApp, así su documento y domicilio no viajan en un enlace.
import './layout.js';
import { soles, texto } from './vistas.js';
import { enlaceWhatsapp } from './whatsapp.js';

const formulario = document.querySelector('.hoja-formulario');
const resultado = document.querySelector('.resultado');
const encabezado = document.querySelector('.encabezado');

const ficha = (filas) => `<dl class="ficha">${filas.filter(([, valor]) => valor)
  .map(([nombre, valor]) => `<div><dt>${nombre}</dt><dd>${texto(valor)}</dd></div>`).join('')}</dl>`;

const mostrar = (hoja) => {
  formulario.hidden = hoja;
  encabezado.hidden = hoja;
  resultado.hidden = !hoja;
  scrollTo(0, 0);
};

// El botón viene desactivado en el HTML: sin este código, el navegador enviaría los datos en la dirección de la página.
formulario.querySelector('.boton').disabled = false;
formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = Object.fromEntries([...new FormData(formulario)].map(([k, v]) => [k, v.trim()]));
  const vacio = [...formulario.elements].find((campo) => campo.required && campo.type !== 'radio' && !d[campo.name]);
  if (vacio) { // solo tenía espacios
    vacio.value = '';
    formulario.reportValidity();
    return;
  }

  const ahora = new Date();
  const dos = (n) => String(n).padStart(2, '0');
  const codigo = `PH-${ahora.getFullYear()}${dos(ahora.getMonth() + 1)}${dos(ahora.getDate())}-${dos(ahora.getHours())}${dos(ahora.getMinutes())}${dos(ahora.getSeconds())}`;

  document.querySelector('.hoja').innerHTML = `
    <h3>Hoja de reclamación</h3>
    ${ficha([['Código', codigo], ['Fecha', ahora.toLocaleDateString('es-PE', { dateStyle: 'long' })], ['Proveedor', 'Peru Handmade']])}
    <h4>1. Consumidor</h4>
    ${ficha([['Nombre', d.nombre], ['Documento', `${d.documento} ${d.numero}`], ['Domicilio', d.domicilio], ['Teléfono', d.telefono], ['Correo', d.correo], ['Apoderado', d.apoderado]])}
    <h4>2. Bien contratado</h4>
    ${ficha([['Tipo', d.bien], ['Monto reclamado', d.monto && soles(Number(d.monto))], ['Descripción', d.descripcion]])}
    <h4>3. Detalle de la reclamación</h4>
    ${ficha([['Tipo', d.tipo], ['Detalle', d.detalle], ['Pedido', d.pedido]])}
    <h4>4. Respuesta del proveedor</h4>
    ${ficha([['Fecha de respuesta', ' '], ['Acciones adoptadas', ' \n\n ']])}
    <p class="nota">Presentar esta hoja no impide acudir a otras vías ni es requisito para denunciar ante Indecopi. El proveedor debe responder en un máximo de 15 días hábiles.</p>`;
  document.querySelector('[data-enviar]').href = enlaceWhatsapp(`Hola, les envío mi hoja de reclamación ${codigo}. La adjunto en PDF.`);
  document.title = `Hoja de reclamación ${codigo}`; // nombre sugerido para el PDF
  mostrar(true);
  resultado.querySelector('h2').focus({ preventScroll: true });
});

document.querySelector('[data-imprimir]').addEventListener('click', () => print());
document.querySelector('[data-corregir]').addEventListener('click', () => {
  document.title = 'Libro de reclamaciones | Peru Handmade';
  mostrar(false);
});
