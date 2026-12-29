// Portada: las láminas pasan solas y se deslizan hacia el lado de la flecha. Mientras tanto la foto se acerca
// despacio y, al llegar, su texto sube desde abajo (esas dos animaciones están en el CSS).
import './layout.js';

const CADA = 6500; // milisegundos por lámina
const PASO = { duration: 950, easing: 'cubic-bezier(.65, 0, .2, 1)' };

const portada = document.querySelector('.portada');
const laminas = [...portada.querySelectorAll('.portada__lamina')];
const puntos = [...portada.querySelectorAll('.portada__puntos button')];
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
let actual = 0;
let reloj;
let enCurso = [];
let leyendo = false; // el cursor está sobre el texto, las flechas o los puntos

// sentido: 1 si la nueva entra por la derecha, -1 si entra por la izquierda.
function ir(nueva, sentido) {
  if (nueva === actual) return;
  enCurso.forEach((animacion) => animacion.finish()); // si se pulsa rápido, no se enciman
  const sale = laminas[actual];
  const entra = laminas[nueva];
  portada.classList.add('en-marcha'); // desde aquí el texto espera a que la foto llegue
  sale.classList.replace('activa', 'sale');
  sale.inert = true;
  entra.classList.add('activa');
  entra.inert = false;
  puntos.forEach((punto, i) => { if (i === nueva) punto.setAttribute('aria-current', 'true'); else punto.removeAttribute('aria-current'); });
  actual = nueva;
  if (quieto.matches) { sale.classList.remove('sale'); return; }
  enCurso = [
    entra.animate([{ transform: `translateX(${sentido * 100}%)` }, { transform: 'none' }], PASO),
    sale.animate([{ transform: 'none' }, { transform: `translateX(${sentido * -100}%)` }], PASO),
  ];
  enCurso[1].onfinish = () => sale.classList.remove('sale');
}

const mover = (sentido) => ir((actual + sentido + laminas.length) % laminas.length, sentido);

// Cada vez que alguien elige una lámina, la cuenta vuelve a empezar para que alcance a verla.
function contar() {
  clearInterval(reloj);
  if (quieto.matches) return;
  reloj = setInterval(() => {
    // No avanza si la pestaña está oculta, ni mientras alguien lee, va a hacer clic o usa el teclado.
    if (!document.hidden && !leyendo && !portada.querySelector(':focus-visible')) mover(1);
  }, CADA);
}

if (puntos.length) {
  portada.querySelector('.portada__controles').hidden = false;
  portada.querySelectorAll('.portada__flecha').forEach((flecha) => flecha.addEventListener('click', () => {
    mover(Number(flecha.dataset.paso));
    contar();
  }));
  puntos.forEach((punto, i) => punto.addEventListener('click', () => { ir(i, i > actual ? 1 : -1); contar(); }));
  portada.querySelectorAll('.portada__texto > *, .portada__controles button').forEach((elemento) => {
    elemento.addEventListener('pointerenter', ({ pointerType }) => { leyendo = pointerType === 'mouse'; });
    elemento.addEventListener('pointerleave', () => { leyendo = false; });
  });
  // En el celular también se pasa deslizando el dedo.
  let inicio = null;
  portada.addEventListener('touchstart', ({ touches }) => { inicio = [touches[0].clientX, touches[0].clientY]; }, { passive: true });
  portada.addEventListener('touchend', ({ changedTouches: [toque] }) => {
    if (!inicio) return;
    const x = toque.clientX - inicio[0];
    if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(toque.clientY - inicio[1]) * 1.5) { mover(x < 0 ? 1 : -1); contar(); }
    inicio = null;
  });
  contar();
}
