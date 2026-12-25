import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chompa, plato } from './preparar.mjs';
import { enlaceWhatsapp, mensajePedido } from '../js/whatsapp.js';
import { formatoTelefono, opciones } from '../js/vistas.js';

const pieza = (producto, variante, cantidad) => ({
  sku: variante.sku, cantidad, producto, variante, detalle: opciones(producto, variante), subtotal: cantidad * variante.precio,
});
const piezas = [pieza(chompa, chompa.variantes[1], 2), pieza(plato, plato.variantes[0], 1)];

test('el mensaje lleva piezas, códigos, total y datos de entrega', () => {
  assert.equal(mensajePedido(piezas, { nombre: 'Ana', lugar: 'Cusco', comentario: 'Es un regalo' }), `Hola, quiero hacer este pedido:

• 2 × Chompa (Rojo, talla M): S/ 221
   Código: CHOMPA-ROJO-M
• 1 × Plato: S/ 95
   Código: PLATO

Total sin envío: S/ 316

Nombre: Ana
Entrega en: Cusco
Comentario: Es un regalo`);
});

test('sin comentario, el mensaje no lleva esa línea', () => {
  assert.doesNotMatch(mensajePedido(piezas, { nombre: 'Ana', lugar: 'Cusco', comentario: '' }), /Comentario/);
});

test('el enlace va al número de la tienda y conserva tildes, saltos de línea y símbolos', () => {
  const mensaje = 'Señal & más: 100% lana\n¿Envían a Áncash? #1';
  const enlace = new URL(enlaceWhatsapp(mensaje));
  assert.equal(enlace.origin + enlace.pathname, 'https://wa.me/51987654321');
  assert.equal(enlace.searchParams.get('text'), mensaje);
});

test('el teléfono se muestra sin el código del país', () => {
  assert.equal(formatoTelefono('51987654321'), '987 654 321');
});

test('el formulario de reclamaciones nace desactivado, para que sus datos no terminen en la URL', () => {
  const html = readFileSync(new URL('../reclamaciones.html', import.meta.url), 'utf8');
  assert.match(html, /<button class="boton" disabled>Preparar mi hoja<\/button>/);
});
