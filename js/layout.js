// Encabezado de todas las páginas: activa el contador de la bolsa y el menú. El HTML ya viene escrito
// al publicar, así que no necesita el catálogo y funciona aunque este no cargue.
import { total } from './carrito.js';
import { t } from './idioma.js';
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
  boton.textContent = t(si ? 'cerrar' : 'menu');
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

// Al cambiar de idioma se conserva la variante elegida, el orden del catálogo o la sección.
document.querySelectorAll('[data-idioma]').forEach((enlace) => enlace.addEventListener('click', () => {
  enlace.href = new URL(enlace.href).pathname + location.search + location.hash;
}));
