import './layout.js';
import { catalogo, categoriasInicio, destacados } from './datos.js';

const { config } = catalogo;

if (config.titulo_portada) document.querySelector('.portada h1').textContent = config.titulo_portada;
if (config.texto_portada) document.querySelector('.portada__texto p').textContent = config.texto_portada;
document.querySelector('.categorias').innerHTML = categoriasInicio(catalogo);
document.querySelector('.tarjetas').innerHTML = destacados(catalogo);

// La portada cambia de color igual que el detalle del producto.
const foto = document.querySelector('.portada__foto img');
const muestras = document.querySelectorAll('.muestra');
muestras.forEach((m) => m.addEventListener('click', () => {
  foto.srcset = `${m.dataset.imagen}-432.webp 432w, ${m.dataset.imagen}-864.webp 864w`;
  foto.src = `${m.dataset.imagen}-864.webp`;
  foto.alt = `Poncho andino en color ${m.ariaLabel.toLowerCase()}`;
  muestras.forEach((otra) => otra.setAttribute('aria-pressed', otra === m));
}));
