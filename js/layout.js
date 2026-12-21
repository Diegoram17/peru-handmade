// Encabezado y pie de todas las páginas. Al publicar ya vienen escritos en el HTML; aquí se vuelven a dibujar
// con el catálogo actual y se activan la bolsa y el menú.
import { cabecera, catalogo, pie } from './datos.js';
import { total } from './carrito.js';
import './analitica.js';

document.querySelector('.cabecera').innerHTML = cabecera(catalogo, document.body.dataset.categoria);
document.querySelector('.pie').innerHTML = pie(catalogo);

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
boton.addEventListener('click', () => abrir(!menu.classList.contains('abierto')));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrir(false); boton.focus(); }
});
