import './layout.js';
import { t } from './idioma.js';

// La portada cambia de color igual que el detalle del producto.
const foto = document.querySelector('.portada__foto img');
const muestras = document.querySelectorAll('.muestra');
muestras.forEach((m) => m.addEventListener('click', () => {
  foto.srcset = `${m.dataset.imagen}-432.webp 432w, ${m.dataset.imagen}-864.webp 864w`;
  foto.src = `${m.dataset.imagen}-864.webp`;
  foto.alt = t('poncho_en', m.ariaLabel.toLowerCase());
  muestras.forEach((otra) => otra.setAttribute('aria-pressed', otra === m));
}));
