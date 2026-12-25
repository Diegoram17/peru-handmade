// Deja el catálogo en un solo idioma. Lo que no está traducido queda en español, y en la versión en inglés
// se guardan también los nombres originales («es»), porque el pedido llega en español.
const sinIngles = ({ en, ...resto }) => resto;

export function localizar({ config, categorias, productos }, lengua) {
  if (lengua === 'es') {
    return {
      config: sinIngles(config),
      categorias: categorias.map(sinIngles),
      productos: productos.map((p) => ({ ...sinIngles(p), variantes: p.variantes.map(sinIngles) })),
    };
  }
  return {
    config: { ...sinIngles(config), ...config.en },
    categorias: categorias.map((c) => ({ ...sinIngles(c), ...c.en, es: { nombre: c.nombre } })),
    productos: productos.map((p) => {
      const nombre = p.en?.nombre ?? p.nombre;
      // Si dos colores o tamaños del producto se traducen igual, no se podrían elegir: quedan en español.
      const traducir = (campo) => {
        const pares = new Map(p.variantes.map((v) => [v[campo], v.en?.[campo] ?? v[campo]]));
        return new Set(pares.values()).size === pares.size ? (v) => pares.get(v[campo]) : (v) => v[campo];
      };
      const [colorDe, tallaDe] = [traducir('color'), traducir('talla')];
      const varias = new Set(p.variantes.map((v) => v.talla)).size > 1;
      return {
        ...sinIngles(p),
        ...p.en,
        es: { nombre: p.nombre },
        variantes: p.variantes.map((v) => {
          const [color, talla] = [colorDe(v), tallaDe(v)];
          return {
            ...sinIngles(v), color, talla,
            alt: [nombre, color && ` in ${color.toLowerCase()}`, varias && `, size ${talla}`].filter(Boolean).join(''),
            es: { color: v.color, talla: v.talla },
          };
        }),
      };
    }),
  };
}
