// Catálogo que comparten las páginas, y las piezas de interfaz de vistas.js.
export * from './vistas.js';

export const catalogo = await fetch('/data/productos.json').then((r) => {
  if (!r.ok) throw new Error(`No se pudo leer el catálogo (${r.status})`);
  return r.json();
});
