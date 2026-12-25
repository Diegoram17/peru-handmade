import { enEspanol, enlaceWhatsapp as enlace, idioma, opciones, soles } from './vistas.js';

// El número viene escrito en cada página al publicar: así WhatsApp funciona aunque el catálogo no cargue.
export const enlaceWhatsapp = (mensaje) => enlace(document.body.dataset.telefono, mensaje);

// El pedido se escribe siempre en español, aunque el cliente use la web en inglés.
export function mensajePedido(piezas, { nombre, lugar, comentario }) {
  const lineas = piezas.map((p) => {
    const producto = enEspanol(p.producto);
    const detalle = opciones(producto, { ...p.variante, ...p.variante.es }, 'es');
    return `• ${p.cantidad} × ${producto.nombre}${detalle ? ` (${detalle})` : ''}: ${soles(p.subtotal)}\n   Código: ${p.sku}`;
  });
  const total = piezas.reduce((suma, p) => suma + p.subtotal, 0);
  return [
    'Hola, quiero hacer este pedido:', '', ...lineas, '', `Total sin envío: ${soles(total)}`, '',
    `Nombre: ${nombre}`, `Entrega en: ${lugar}`, ...(comentario ? [`Comentario: ${comentario}`] : []),
    ...(idioma === 'en' ? ['', 'El cliente usa la web en inglés.'] : []),
  ].join('\n');
}
