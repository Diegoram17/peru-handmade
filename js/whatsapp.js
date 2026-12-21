import { catalogo, enlaceWhatsapp as enlace, formatoTelefono, soles } from './datos.js';

const { whatsapp } = catalogo.config;

export const enlaceWhatsapp = (mensaje) => enlace(whatsapp, mensaje);

export const telefono = formatoTelefono(whatsapp);

export function mensajePedido(piezas, { nombre, lugar, comentario }) {
  const lineas = piezas.map((p) =>
    `• ${p.cantidad} × ${p.producto.nombre}${p.detalle ? ` (${p.detalle})` : ''}: ${soles(p.subtotal)}\n   Código: ${p.sku}`);
  const total = piezas.reduce((suma, p) => suma + p.subtotal, 0);
  return [
    'Hola, quiero hacer este pedido:', '', ...lineas, '', `Total sin envío: ${soles(total)}`, '',
    `Nombre: ${nombre}`, `Entrega en: ${lugar}`, ...(comentario ? [`Comentario: ${comentario}`] : []),
  ].join('\n');
}
