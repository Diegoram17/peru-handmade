// Encabezado de todas las páginas: activa el contador de la bolsa y el menú. El HTML ya viene escrito
// al publicar, así que no necesita el catálogo y funciona aunque este no cargue.
import { total } from './carrito.js';
import { t } from './idioma.js';
import './analitica.js';

const contador = document.querySelector('[data-bolsa]');
const pintar = () => { contador.textContent = total(); };
addEventListener('bolsa', () => {
  pintar();
  // Reinicia la animación aunque se agreguen piezas seguidas.
  contador.classList.remove('cambia');
  void contador.offsetWidth;
  contador.classList.add('cambia');
});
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
// Un toque fuera del menú también lo cierra.
addEventListener('click', ({ target }) => {
  if (menu.classList.contains('abierto') && !target.closest('.cabecera')) abrir(false);
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.classList.contains('abierto')) { abrir(false); boton.focus(); }
});

// Al cambiar de idioma se conserva la variante elegida, el orden del catálogo o la sección.
document.querySelectorAll('[data-idioma]').forEach((enlace) => enlace.addEventListener('click', () => {
  enlace.href = new URL(enlace.href).pathname + location.search + location.hash;
}));

// Selector de idioma: se cierra con un clic fuera, con Escape o al salir con el teclado.
const idiomas = document.querySelector('.idiomas');
addEventListener('click', ({ target }) => { if (!idiomas.contains(target)) idiomas.open = false; });
idiomas.addEventListener('focusout', ({ relatedTarget }) => { if (relatedTarget && !idiomas.contains(relatedTarget)) idiomas.open = false; });
idiomas.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape' && idiomas.open) { idiomas.open = false; idiomas.querySelector('summary').focus(); }
});

// Aparición de las piezas. Lo que se ve al abrir la página lo anima el CSS; aquí se prepara lo que queda más abajo,
// hasta el pie, para que suba y aparezca al llegar a él. Sin JavaScript o con menos movimiento, todo se ve normal.
const APARECEN = '.encabezado > *, .filtros > *, .titulo-seccion, .tarjetas > li, .categoria, .categoria li, .comprar__rejilla > div, .pasos > li, .info > :not(.compra), .tema, .hoja-formulario fieldset, .pie__columnas > *';
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observador = new IntersectionObserver((entradas) => {
    entradas.filter((e) => e.isIntersecting).forEach(({ target }, i) => {
      observador.unobserve(target);
      target.style.setProperty('--retraso', `${Math.min(i, 7) * 90}ms`);
      target.classList.add('visible');
      // Al terminar se quitan las clases para no estorbar al efecto del cursor.
      setTimeout(() => { target.classList.remove('revelar', 'visible'); target.style.removeProperty('--retraso'); }, 2100);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll(APARECEN).forEach((elemento) => {
    if (elemento.getBoundingClientRect().top < innerHeight * 0.92) return;
    elemento.classList.add('revelar');
    observador.observe(elemento);
  });
}
// Pasada la entrada, lo que se vuelva a dibujar (la bolsa, el orden del catálogo) ya no se anima.
setTimeout(() => document.documentElement.classList.add('entro'), 1500);
