// Catálogo y piezas de interfaz que comparten varias páginas.
export const catalogo = await fetch('data/productos.json').then((r) => {
  if (!r.ok) throw new Error(`No se pudo leer el catálogo (${r.status})`);
  return r.json();
});

const reemplazos = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const texto = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => reemplazos[c]);

export const soles = (monto) =>
  `S/ ${monto.toLocaleString('es-PE', { minimumFractionDigits: Number.isInteger(monto) ? 0 : 2 })}`;

export const unicos = (lista) => [...new Set(lista.filter(Boolean))];

export const portada = (producto) => producto.variantes.find((v) => v.portada) ?? producto.variantes[0];

// Nombre de la medida según sus valores: S, M, L o números son tallas; el resto, tamaños.
export const nombreMedida = (producto) =>
  producto.variantes.every((v) => /^(XS|S|M|L|XL|\d+)$/.test(v.talla)) ? 'Talla' : 'Tamaño';

// "Azul, tamaño Mediana": solo lo que el cliente pudo elegir.
export function opciones(producto, variante) {
  const varia = (campo) => unicos(producto.variantes.map((v) => v[campo])).length > 1;
  return [
    varia('color') && variante.color,
    varia('talla') && `${nombreMedida(producto).toLowerCase()} ${variante.talla}`,
  ].filter(Boolean).join(', ');
}

export const precioDesde = (producto) => Math.min(...producto.variantes.map((v) => v.precio));

export const imagen = (variante, sizes, extra = '') =>
  `<img sizes="${sizes}" srcset="${variante.imagen}-432.webp 432w, ${variante.imagen}-864.webp 864w" src="${variante.imagen}-864.webp" width="864" height="1152" alt="${texto(variante.alt)}" ${extra}>`;

export function tarjeta(producto) {
  const menor = precioDesde(producto);
  const colores = unicos(producto.variantes.map((v) => v.color)).length;
  return `<li><a class="tarjeta" href="producto.html?p=${producto.slug}">
    <div class="tarjeta__foto">${imagen(portada(producto), '(max-width: 56rem) 50vw, 25vw', 'loading="lazy"')}</div>
    <h3>${texto(producto.nombre)}</h3>
    <p><strong>${producto.variantes.some((v) => v.precio > menor) ? 'Desde ' : ''}${soles(menor)}</strong>${colores > 1 ? `<span>${colores} colores</span>` : ''}</p>
  </a></li>`;
}
