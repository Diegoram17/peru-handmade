// Google Analytics: eventos de tienda en línea y aviso de cookies.
// Si la página no trae la etiqueta de Google (en tu computadora o en una vista previa), nada de esto hace algo.
import { enEspanol, opciones, ruta, t } from './vistas.js';

const CLAVE = 'peru-handmade:cookies';
const activa = typeof window.gtag === 'function';

const categoriaDe = (categorias, producto) => {
  const c = categorias.find(({ slug }) => slug === producto.categoria);
  return c?.es?.nombre ?? c?.nombre;
};

// Una pieza en el formato de Google, con nombres en español para que los dos idiomas sumen en el mismo informe: con esto arma el informe de productos vistos, agregados y pedidos.
const articulo = (categorias, producto, variante, cantidad = 1) => ({
  item_id: variante.sku,
  item_name: enEspanol(producto).nombre,
  item_category: categoriaDe(categorias, producto),
  item_variant: opciones(enEspanol(producto), { ...variante, ...variante.es }, 'es') || undefined,
  price: variante.precio,
  quantity: cantidad,
});

// evento: view_item, add_to_cart o begin_checkout. piezas: [{ producto, variante, cantidad }]
export function medir(evento, piezas, { categorias }) {
  if (!activa || !piezas.length) return;
  const items = piezas.map((p) => articulo(categorias, p.producto, p.variante, p.cantidad));
  window.gtag('event', evento, {
    currency: 'PEN',
    value: items.reduce((suma, i) => suma + i.price * i.quantity, 0),
    items,
  });
}

function decidir(acepta) {
  try { localStorage.setItem(CLAVE, acepta ? 'si' : 'no'); } catch {}
  window.gtag('consent', 'update', { analytics_storage: acepta ? 'granted' : 'denied' });
  document.querySelector('.cookies')?.remove();
}

// volver: elemento que recibe el foco al decidir. Sin él, pasa al contenido de la página.
function mostrarAviso(volver) {
  if (document.querySelector('.cookies')) return;
  const aviso = document.createElement('div');
  aviso.className = 'cookies';
  aviso.setAttribute('role', 'region');
  aviso.setAttribute('aria-label', t('cookies_etiqueta'));
  aviso.innerHTML = `
    <p>${t('cookies')} <a class="enlace" href="${ruta('privacidad')}#cookies">${t('mas_informacion')}</a></p>
    <div class="cookies__botones">
      <button class="boton boton--claro" type="button" data-cookies="no">${t('rechazar')}</button>
      <button class="boton" type="button" data-cookies="si">${t('aceptar')}</button>
    </div>`;
  aviso.addEventListener('click', ({ target }) => {
    if (!target.dataset.cookies) return;
    decidir(target.dataset.cookies === 'si');
    const destino = volver ?? document.querySelector('main');
    if (!volver) destino.tabIndex = -1;
    destino.focus({ preventScroll: true });
  });
  // Va al inicio para que con teclado o lector de pantalla se encuentre primero, aunque se vea abajo.
  document.querySelector('.saltar').after(aviso);
  if (volver) aviso.querySelector('button').focus();
}

if (activa) {
  let decidido = true;
  try { decidido = localStorage.getItem(CLAVE) !== null; } catch {}
  if (!decidido) mostrarAviso();
  // En Privacidad, un botón permite cambiar la elección.
  document.querySelector('[data-cambiar-cookies]')?.addEventListener('click', ({ currentTarget }) => mostrarAviso(currentTarget));
} else {
  document.querySelector('[data-cambiar-cookies]')?.closest('p')?.remove();
}
