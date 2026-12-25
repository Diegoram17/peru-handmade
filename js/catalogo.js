// Listado: /catalogo.html (todos) o /categorias/<slug>/, y sus versiones en /en/, con ?orden=<menor|mayor>.
import './layout.js';
import { catalogo, listado } from './datos.js';

const parametros = new URLSearchParams(location.search);
const categoria = catalogo.categorias.find((c) => c.slug === document.body.dataset.categoria);
const orden = document.querySelector('.orden select');

function pintar() {
  const vista = listado(catalogo, categoria, orden.value);
  document.querySelector('.encabezado h1').textContent = vista.titulo;
  document.querySelector('.encabezado p').textContent = vista.resumen;
  document.querySelector('.filtros__lista').innerHTML = vista.filtros;
  document.querySelector('.tarjetas').innerHTML = vista.tarjetas;
}

orden.value = ['menor', 'mayor'].includes(parametros.get('orden')) ? parametros.get('orden') : '';
orden.disabled = false; // en el HTML viene desactivado hasta que carga el catálogo
orden.addEventListener('change', () => {
  history.replaceState(null, '', orden.value ? `?orden=${orden.value}` : location.pathname);
  pintar();
});
pintar();
