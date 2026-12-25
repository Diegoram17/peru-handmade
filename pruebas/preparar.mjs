// Lo mínimo del navegador que usan los módulos, y un catálogo de ejemplo.
// No se usa data/productos.json: así las pruebas no fallan cuando cambian los precios en Notion.
const guardado = new Map();
export const almacen = {
  lleno: false, // true simula un navegador que no deja guardar
  getItem: (clave) => guardado.get(clave) ?? null,
  setItem(clave, valor) {
    if (this.lleno) throw new Error('Sin espacio');
    guardado.set(clave, String(valor));
  },
  clear() { guardado.clear(); this.lleno = false; },
};
Object.defineProperty(globalThis, 'localStorage', { value: almacen, configurable: true });

const eventos = new EventTarget();
globalThis.addEventListener = eventos.addEventListener.bind(eventos);
globalThis.removeEventListener = eventos.removeEventListener.bind(eventos);
globalThis.dispatchEvent = eventos.dispatchEvent.bind(eventos);
globalThis.document = { body: { dataset: { telefono: '51987654321' } } };

const variante = (sku, color, talla, precio, extra) =>
  ({ sku, color, talla, precio, disponible: true, imagen: `/img/${sku}`, alt: sku, ...extra });

export const chompa = {
  slug: 'chompa', nombre: 'Chompa', categoria: 'ropa', descripcion: 'Tejida a mano.',
  variantes: [
    variante('CHOMPA-ROJO-S', 'Rojo', 'S', 120),
    variante('CHOMPA-ROJO-M', 'Rojo', 'M', 110.5, { portada: true }),
    variante('CHOMPA-AZUL-S', 'Azul', 'S', 130, { disponible: false }),
  ],
};
export const manta = {
  slug: 'manta', nombre: 'Manta <andina> & "fina"', categoria: 'hogar', descripcion: 'De telar.',
  variantes: [variante('MANTA-CHICA', 'Gris', 'Pequeña', 90), variante('MANTA-GRANDE', 'Gris', 'Grande', 180)],
};
export const plato = {
  slug: 'plato', nombre: 'Plato', categoria: 'hogar', descripcion: 'De barro.',
  variantes: [variante('PLATO', 'Negro', 'Única', 95)],
};
export const catalogo = {
  config: { whatsapp: '51987654321' },
  categorias: [
    { slug: 'ropa', nombre: 'Ropa', descripcion: 'Prendas.' },
    { slug: 'hogar', nombre: 'Hogar', descripcion: 'Para la casa.' },
    { slug: 'joyeria', nombre: 'Joyería', descripcion: 'Para llevar.' },
  ],
  productos: [chompa, manta, plato],
};
