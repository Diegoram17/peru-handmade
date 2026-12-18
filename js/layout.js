// Encabezado y pie de todas las páginas.
import { catalogo, texto } from './datos.js';
import { total } from './carrito.js';
import { enlaceWhatsapp, telefono } from './whatsapp.js';

const actual = new URLSearchParams(location.search).get('cat');
const enlaces = (marcar) => catalogo.categorias.map((c) =>
  `<a href="catalogo.html?cat=${c.slug}"${marcar && c.slug === actual ? ' aria-current="page"' : ''}>${texto(c.nombre)}</a>`);

document.querySelector('.cabecera').innerHTML = `
  <div class="contenedor cabecera__fila">
    <a class="marca" href="index.html"><img src="img/marca/sello-128.webp" width="46" height="46" alt="">Peru Handmade</a>
    <nav class="menu" id="menu" aria-label="Categorías">${enlaces(true).join('')}</nav>
    <a class="bolsa" href="pedido.html">Bolsa <span data-bolsa></span></a>
    <button class="abrir-menu" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
  </div>`;

document.querySelector('.pie').innerHTML = `
  <div class="contenedor pie__columnas">
    <div class="pie__marca"><img src="img/marca/sello.webp" width="84" height="84" alt="" loading="lazy">Peru Handmade</div>
    <div><h2>Productos</h2><ul>${enlaces(false).map((e) => `<li>${e}</li>`).join('')}</ul></div>
    <div><h2>Ayuda</h2><ul>
      <li><a href="contacto.html">Cómo comprar y contacto</a></li>
      <li><a href="${enlaceWhatsapp('Hola, tengo una consulta.')}" target="_blank" rel="noopener">WhatsApp <span style="white-space: nowrap">${telefono}</span></a></li>
    </ul></div>
    <div><h2>Legal</h2><ul>
      <li><a href="terminos.html">Términos y condiciones</a></li>
      <li><a href="privacidad.html">Privacidad</a></li>
      <li><a href="reclamaciones.html">Libro de reclamaciones</a></li>
    </ul></div>
  </div>`;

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
