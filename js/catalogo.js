// Listado: catalogo.html?cat=<categoría>&orden=<menor|mayor>
import './layout.js';
import { catalogo, precioDesde, tarjeta, texto } from './datos.js';

const parametros = new URLSearchParams(location.search);
const categoria = catalogo.categorias.find((c) => c.slug === parametros.get('cat'));
const productos = catalogo.productos.filter((p) => !categoria || p.categoria === categoria.slug);

const orden = document.querySelector('.orden select');
const lista = document.querySelector('.tarjetas');
const filtros = document.querySelector('.filtros__lista');

const cuenta = `${productos.length} ${productos.length === 1 ? 'producto' : 'productos'}`;
document.querySelector('.encabezado h1').textContent = categoria?.nombre ?? 'Todos los productos';
document.querySelector('.encabezado p').textContent = categoria ? `${categoria.descripcion} ${cuenta}.` : `${cuenta} de distintas regiones del Perú.`;
if (categoria) document.title = `${categoria.nombre} | Peru Handmade`;

const enlace = (cat) => {
  const destino = new URLSearchParams();
  if (cat) destino.set('cat', cat);
  if (orden.value) destino.set('orden', orden.value);
  return `catalogo.html${destino.size ? `?${destino}` : ''}`;
};

function pintar() {
  const sentido = { menor: 1, mayor: -1 }[orden.value];
  const visibles = sentido ? productos.toSorted((a, b) => sentido * (precioDesde(a) - precioDesde(b))) : productos;
  lista.innerHTML = visibles.map(tarjeta).join('') || '<li>Pronto habrá piezas en esta categoría.</li>';
  filtros.innerHTML = [{ slug: '', nombre: 'Todos' }, ...catalogo.categorias].map((c) =>
    `<a href="${enlace(c.slug)}"${c.slug === (categoria?.slug ?? '') ? ' aria-current="page"' : ''}>${texto(c.nombre)}</a>`).join('');
}

orden.value = ['menor', 'mayor'].includes(parametros.get('orden')) ? parametros.get('orden') : '';
orden.addEventListener('change', () => {
  history.replaceState(null, '', enlace(categoria?.slug));
  pintar();
});
pintar();
