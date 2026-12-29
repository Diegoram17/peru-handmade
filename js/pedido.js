// Bolsa y envío del pedido. Nada se guarda fuera del navegador: el pedido sale por WhatsApp.
import './layout.js';
import { catalogo, icono, imagen, opciones, ruta, rutaProducto, soles, t, texto } from './datos.js';
import { agregar, cambiar, leer, MAXIMO, vaciar } from './carrito.js';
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
      <p>${soles(variante.precio)} ${t('cada_uno')}</p>
    </div>
    <strong class="pieza__subtotal">${soles(subtotal)}</strong>
    <div class="pieza__acciones">
      <div class="cantidad" role="group" aria-label="${texto(t('cantidad_de', `${producto.nombre}${detalle ? `, ${detalle}` : ''}`))}">
        <button type="button" data-sku="${sku}" data-cantidad="${cantidad - 1}" data-accion="menos" aria-label="${t('quitar_uno')}"${cantidad <= 1 ? ' disabled' : ''}>${icono('menos')}</button>
        <output>${cantidad}</output>
        <button type="button" data-sku="${sku}" data-cantidad="${cantidad + 1}" data-accion="mas" aria-label="${t('sumar_uno')}"${cantidad >= MAXIMO ? ' disabled' : ''}>${icono('mas')}</button>
      </div>
      <button class="quitar" type="button" data-sku="${sku}" data-cantidad="0" data-accion="quitar" aria-label="${t('eliminar')} ${texto(producto.nombre)}${detalle ? `, ${texto(detalle)}` : ''}">${t('eliminar')}</button>
    </div>
  </li>`;

main.innerHTML = `
  <div class="encabezado"><h1 tabindex="-1">${t('tu_bolsa')}</h1><p data-resumen role="status"></p></div>
  ${perdidas.length ? `<p class="aviso">${t('bolsa_perdidas')}</p>` : ''}
  <div class="estado" role="status"><p class="aviso aviso--deshacer" data-quitada hidden></p></div>
  <div class="vacia" hidden>
    <p>${t('bolsa_vacia_detalle')}</p>
    <a class="boton" href="${ruta('catalogo')}">${t('ver_productos')}</a>
  </div>
  <div class="pedido">
    <ul class="piezas"></ul>
    <form class="formulario">
      <p class="total"><span>${t('total')}</span> <strong></strong></p>
      <label>${t('tu_nombre')}
        <input name="nombre" autocomplete="name" maxlength="80" required></label>
      <label>${t('entrega')}
        <input name="lugar" autocomplete="address-level2" maxlength="80" required></label>
      <label>${t('comentario')} <span>${t('opcional')}</span>
        <textarea name="comentario" rows="3" maxlength="400"></textarea></label>
      <button class="boton">${t('enviar_pedido')}</button>
      <p class="nota">${t('nota_pedido')} <a class="enlace" href="${ruta('contacto')}">${t('pagos_envios')}</a> · <a class="enlace" href="${ruta('privacidad')}">${t('privacidad')}</a></p>
      <div class="estado" role="status"><div class="aviso" hidden></div></div>
    </form>
  </div>`;

const $ = (selector) => main.querySelector(selector);
const formulario = $('.formulario');
const enviado = $('.formulario .aviso');
const quitada = $('[data-quitada]');

function pintar() {
  const lista = piezas();
  const cantidad = lista.reduce((suma, p) => suma + p.cantidad, 0);
  $('[data-resumen]').textContent = cantidad ? t('piezas', cantidad) : t('bolsa_vacia');
  $('.vacia').hidden = cantidad > 0;
  $('.pedido').hidden = !cantidad;
  $('.piezas').innerHTML = lista.map(fila).join('');
  $('.total strong').textContent = soles(lista.reduce((suma, p) => suma + p.subtotal, 0));
}

main.addEventListener('click', ({ target }) => {
  const { sku, accion } = target.dataset;
  if (!accion) return;
  if (accion === 'deshacer') {
    agregar(sku, Number(target.dataset.cantidad));
    quitada.hidden = true;
    main.querySelector(`[data-sku="${sku}"][data-accion="quitar"]`)?.focus();
    return;
  }
  quitada.hidden = true;
  if (accion === 'quitar') {
    // Quitar es inmediato, pero se puede deshacer: el foco pasa a ese botón.
    const pieza = piezas().find((p) => p.sku === sku);
    if (!pieza || !cambiar(sku, 0)) return;
    quitada.innerHTML = `<span>${texto(t('quitaste', pieza.producto.nombre))}</span>
      <button class="quitar" type="button" data-sku="${sku}" data-cantidad="${pieza.cantidad}" data-accion="deshacer">${t('deshacer')}</button>`;
    quitada.hidden = false;
    quitada.querySelector('button').focus();
    return;
  }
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
  enviado.innerHTML = `<p>${t('termina_envio')} <a class="enlace" href="${texto(enlace)}" target="_blank" rel="noopener">${t('abrir_whatsapp')}</a></p>
    <button class="quitar" type="button" data-accion="vaciar">${t('ya_envie')}</button>`;
  enviado.hidden = false;
});

addEventListener('bolsa', () => { enviado.hidden = true; pintar(); });
addEventListener('storage', pintar);
pintar();
