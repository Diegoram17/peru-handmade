import './layout.js';
import { catalogo, imagen, portada, tarjeta, texto } from './datos.js';

const { categorias, productos, config } = catalogo;

if (config.titulo_portada) document.querySelector('.portada h1').textContent = config.titulo_portada;
if (config.texto_portada) document.querySelector('.portada__texto p').textContent = config.texto_portada;

// Cada categoría usa la foto de su primera pieza no destacada, para no repetir las de abajo.
document.querySelector('.categorias').innerHTML = categorias.map((c) => {
  const suyos = productos.filter((p) => p.categoria === c.slug);
  if (!suyos.length) return '';
  const muestra = suyos.find((p) => !p.destacado) ?? suyos[0];
  return `<li><a class="categoria" href="catalogo.html?cat=${c.slug}">
    <div class="categoria__foto">${imagen({ ...portada(muestra), alt: '' }, '(max-width: 56rem) 50vw, 20vw', 'loading="lazy"')}</div>
    <strong>${texto(c.nombre)}</strong><span>${suyos.length} ${suyos.length === 1 ? 'producto' : 'productos'}</span>
  </a></li>`;
}).join('');

document.querySelector('.tarjetas').innerHTML = productos.filter((p) => p.destacado).slice(0, 4).map(tarjeta).join('');

// La portada cambia de color igual que el detalle del producto.
const foto = document.querySelector('.portada__foto img');
const muestras = document.querySelectorAll('.muestra');
muestras.forEach((m) => m.addEventListener('click', () => {
  foto.srcset = `${m.dataset.imagen}-432.webp 432w, ${m.dataset.imagen}-864.webp 864w`;
  foto.src = `${m.dataset.imagen}-864.webp`;
  foto.alt = `Poncho andino en color ${m.ariaLabel.toLowerCase()}`;
  muestras.forEach((otra) => otra.setAttribute('aria-pressed', otra === m));
}));
