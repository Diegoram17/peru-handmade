// Listado: /catalogo.html (todos) o /categorias/<slug>/, y sus versiones en /en/, con ?orden=<menor|mayor>.
import './layout.js';
import { catalogo, listado } from './datos.js';

const parametros = new URLSearchParams(location.search);
const categoria = catalogo.categorias.find((c) => c.slug === document.body.dataset.categoria);
const orden = document.querySelector('.orden select');

// La página publicada ya trae las tarjetas: solo se cambian de lugar, así las fotos no se vuelven a cargar.
function pintar() {
  const vista = listado(catalogo, categoria, orden.value);
  document.querySelector('.filtros__lista').innerHTML = vista.filtros;
  const lista = document.querySelector('.tarjetas');
  const actuales = new Map([...lista.children].map((li) => [li.querySelector('a')?.pathname, li]));
  const molde = document.createElement('ul');
  molde.innerHTML = vista.tarjetas;
  lista.querySelectorAll('.revelar').forEach((li) => li.classList.remove('revelar')); // al ordenar se ven todas
  lista.replaceChildren(...[...molde.children].map((li) => actuales.get(li.querySelector('a')?.pathname) ?? li));
}

orden.value = ['menor', 'mayor'].includes(parametros.get('orden')) ? parametros.get('orden') : '';
orden.disabled = false; // en el HTML viene desactivado hasta que carga el catálogo
orden.addEventListener('change', () => {
  history.replaceState(null, '', orden.value ? `?orden=${orden.value}` : location.pathname);
  // Las tarjetas se deslizan a su nuevo lugar, si el navegador puede y la persona no pidió menos movimiento.
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(pintar);
  else pintar();
});
if (orden.value) pintar();
