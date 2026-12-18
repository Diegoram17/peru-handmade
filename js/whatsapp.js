import { catalogo, soles } from './datos.js';

const { whatsapp } = catalogo.config;

export const enlaceWhatsapp = (mensaje) => `https://wa.me/${whatsapp}?text=${encodeURIComponent(mensaje)}`;

// 51987654321 se muestra como 987 654 321
export const telefono = whatsapp.replace(/^51/, '').replace(/(\d{3})(?=\d)/g, '$1 ');

export function mensajePedido(piezas, { nombre, lugar, comentario }) {
  const lineas = piezas.map((p) =>
    `• ${p.cantidad} × ${p.producto.nombre}${p.detalle ? ` (${p.detalle})` : ''}: ${soles(p.subtotal)}\n   Código: ${p.sku}`);
  const total = piezas.reduce((suma, p) => suma + p.subtotal, 0);
  return [
    'Hola, quiero hacer este pedido:', '', ...lineas, '', `Total sin envío: ${soles(total)}`, '',
    `Nombre: ${nombre}`, `Entrega en: ${lugar}`, ...(comentario ? [`Comentario: ${comentario}`] : []),
  ].join('\n');
}
