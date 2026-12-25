// Encabezado de todas las páginas: activa el contador de la bolsa y el menú. El HTML ya viene escrito
// al publicar, así que no necesita el catálogo y funciona aunque este no cargue.
import { total } from './carrito.js';
import './analitica.js';

const contador = document.querySelector('[data-bolsa]');
const pintar = () => { contador.textContent = total(); };
addEventListener('bolsa', pintar);
addEventListener('storage', pintar); // cambios hechos en otra pestaña
pintar();

const menu = document.querySelector('#menu');
const boton = document.querySelector('.abrir-menu');
const abrir = (si) => {
  menu.classList.toggle('abierto', si);
  boton.setAttribute('aria-expanded', si);
  boton.textContent = si ? 'Cerrar' : 'Menú';
};
boton.addEventListener('click', () => {
  abrir(!menu.classList.contains('abierto'));
  // En el HTML el menú va antes que el botón: al abrirlo, el foco pasa a su primer enlace.
  if (menu.classList.contains('abierto')) menu.querySelector('a').focus();
});
// Si el foco sale del encabezado, se cierra para no tapar el contenido.
document.querySelector('.cabecera').addEventListener('focusout', ({ relatedTarget }) => {
  if (relatedTarget && !relatedTarget.closest('.cabecera') && menu.classList.contains('abierto')) abrir(false);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrir(false); boton.focus(); }
});
