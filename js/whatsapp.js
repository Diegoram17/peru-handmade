import { enlaceWhatsapp as enlace, soles } from './vistas.js';

// El número viene escrito en cada página al publicar: así WhatsApp funciona aunque el catálogo no cargue.
export const enlaceWhatsapp = (mensaje) => enlace(document.body.dataset.telefono, mensaje);

export function mensajePedido(piezas, { nombre, lugar, comentario }) {
  const lineas = piezas.map((p) =>
    `• ${p.cantidad} × ${p.producto.nombre}${p.detalle ? ` (${p.detalle})` : ''}: ${soles(p.subtotal)}\n   Código: ${p.sku}`);
  const total = piezas.reduce((suma, p) => suma + p.subtotal, 0);
  return [
    'Hola, quiero hacer este pedido:', '', ...lineas, '', `Total sin envío: ${soles(total)}`, '',
    `Nombre: ${nombre}`, `Entrega en: ${lugar}`, ...(comentario ? [`Comentario: ${comentario}`] : []),
  ].join('\n');
}
