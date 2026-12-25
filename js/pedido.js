// Bolsa y envío del pedido. Nada se guarda fuera del navegador: el pedido sale por WhatsApp.
import './layout.js';
import { catalogo, imagen, opciones, rutaProducto, soles, texto } from './datos.js';
import { cambiar, leer, MAXIMO, vaciar } from './carrito.js';
import { mensajePedido, enlaceWhatsapp } from './whatsapp.js';
import { medir } from './analitica.js';

const main = document.querySelector('main');
const variantes = new Map(catalogo.productos.flatMap((producto) =>
  producto.variantes.map((variante) => [variante.sku, { producto, variante }])));

// Quita lo que ya no se vende desde la última visita.
const perdidas = leer().filter((i) => !variantes.get(i.sku)?.variante.disponible);
perdidas.forEach((i) => cambiar(i.sku, 0));

const piezas = () => leer()
  .filter((i) => variantes.has(i.sku))
  .map(({ sku, cantidad }) => {
    const { producto, variante } = variantes.get(sku);
    return { sku, cantidad, producto, variante, detalle: opciones(producto, variante), subtotal: cantidad * variante.precio };
  });

const fila = ({ sku, cantidad, producto, variante, detalle, subtotal }) => `
  <li class="pieza">
    <a class="pieza__foto" href="${rutaProducto(producto.slug)}?v=${sku}" tabindex="-1" aria-hidden="true">${imagen({ ...variante, alt: '' }, '112px')}</a>
    <div class="pieza__datos">
      <h2><a href="${rutaProducto(producto.slug)}?v=${sku}">${texto(producto.nombre)}</a></h2>
      ${detalle ? `<p>${texto(detalle)}</p>` : ''}
      <p>${soles(variante.precio)} c/u</p>
    </div>
    <strong class="pieza__subtotal">${soles(subtotal)}</strong>
    <div class="pieza__acciones">
      <div class="cantidad" role="group" aria-label="Cantidad de ${texto(producto.nombre)}${detalle ? `, ${texto(detalle)}` : ''}">
        <button type="button" data-sku="${sku}" data-cantidad="${cantidad - 1}" data-accion="menos" aria-label="Quitar uno"${cantidad <= 1 ? ' disabled' : ''}>−</button>
        <output>${cantidad}</output>
        <button type="button" data-sku="${sku}" data-cantidad="${cantidad + 1}" data-accion="mas" aria-label="Sumar uno"${cantidad >= MAXIMO ? ' disabled' : ''}>+</button>
      </div>
      <button class="quitar" type="button" data-sku="${sku}" data-cantidad="0" data-accion="quitar" aria-label="Eliminar ${texto(producto.nombre)}${detalle ? `, ${texto(detalle)}` : ''}">Eliminar</button>
    </div>
  </li>`;

main.innerHTML = `
  <div class="encabezado"><h1 tabindex="-1">Tu bolsa</h1><p data-resumen role="status"></p></div>
  ${perdidas.length ? '<p class="aviso">Quitamos de tu bolsa piezas que ya no están disponibles.</p>' : ''}
  <div class="vacia" hidden>
    <p>Cuando agregues una pieza, la verás aquí con su color, tamaño y precio.</p>
    <a class="boton" href="/catalogo.html">Ver productos</a>
  </div>
  <div class="pedido">
    <ul class="piezas"></ul>
    <form class="formulario">
      <p class="total"><span>Total, sin envío</span> <strong></strong></p>
      <label>Tu nombre
        <input name="nombre" autocomplete="name" maxlength="80" required></label>
      <label>Ciudad o distrito de entrega
        <input name="lugar" autocomplete="address-level2" maxlength="80" required></label>
      <label>Comentario <span>(opcional)</span>
        <textarea name="comentario" rows="3" maxlength="400"></textarea></label>
      <button class="boton">Enviar pedido por WhatsApp</button>
      <p class="nota">Se abrirá WhatsApp con tu pedido escrito. Coordinamos el pago y el envío en el chat. <a class="enlace" href="/contacto.html">Pagos, envíos y cambios</a> · <a class="enlace" href="/privacidad.html">Privacidad</a></p>
      <div class="estado" role="status"><div class="aviso" hidden></div></div>
    </form>
  </div>`;

const $ = (selector) => main.querySelector(selector);
const formulario = $('.formulario');
const enviado = $('.formulario .aviso');

function pintar() {
  const lista = piezas();
  const cantidad = lista.reduce((suma, p) => suma + p.cantidad, 0);
  $('[data-resumen]').textContent = cantidad ? `${cantidad} ${cantidad === 1 ? 'pieza' : 'piezas'}` : 'Todavía está vacía.';
  $('.vacia').hidden = cantidad > 0;
  $('.pedido').hidden = !cantidad;
  $('.piezas').innerHTML = lista.map(fila).join('');
  $('.total strong').textContent = soles(lista.reduce((suma, p) => suma + p.subtotal, 0));
}

main.addEventListener('click', ({ target }) => {
  const { sku, accion } = target.dataset;
  if (!accion) return;
  if (accion === 'vaciar') vaciar();
  else cambiar(sku, Number(target.dataset.cantidad));
  // La lista se vuelve a dibujar: devuelve el foco al mismo botón, o al título si ya no existe.
  const mismo = main.querySelector(`[data-sku="${sku}"][data-accion="${accion}"]:not(:disabled)`)
    ?? main.querySelector(`[data-sku="${sku}"]:not(:disabled)`);
  (mismo ?? $('h1')).focus();
});

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  const datos = Object.fromEntries([...new FormData(formulario)].map(([k, v]) => [k, v.trim()]));
  for (const campo of ['nombre', 'lugar']) {
    if (datos[campo]) continue;
    formulario.elements[campo].value = ''; // solo tenía espacios
    formulario.reportValidity();
    return;
  }
  const enlace = enlaceWhatsapp(mensajePedido(piezas(), datos));
  window.open(enlace, '_blank', 'noopener');
  medir('begin_checkout', piezas(), catalogo);
  enviado.innerHTML = `<p>Termina de enviar el mensaje en WhatsApp. ¿No se abrió? <a class="enlace" href="${texto(enlace)}" target="_blank" rel="noopener">Abrir WhatsApp</a></p>
    <button class="quitar" type="button" data-accion="vaciar">Ya lo envié, vaciar mi bolsa</button>`;
  enviado.hidden = false;
});

addEventListener('bolsa', () => { enviado.hidden = true; pintar(); });
addEventListener('storage', pintar);
pintar();
