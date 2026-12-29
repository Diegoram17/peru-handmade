import { defineArrayMember, defineField, defineType } from 'sanity';

const texto = (name, title, resto = {}) => defineField({ name, title, type: 'string', ...resto });
const parrafo = (name, title, resto = {}) => defineField({ name, title, type: 'text', rows: 3, ...resto });
const obligatorio = (regla) => regla.required();
const SIN_INGLES = 'Si queda vacío, la web en inglés lo muestra en español.';
const grupos = [{ name: 'espanol', title: 'Español', default: true }, { name: 'ingles', title: 'Inglés' }];
const gruposProducto = [
  { name: 'espanol', title: 'Fotos y precios', default: true },
  { name: 'detalles', title: 'Descripción' },
  { name: 'ingles', title: 'Inglés' },
];
const enFila = (name) => ({ name, title: ' ', options: { columns: 2 } });
const porOrden = [{ title: 'Orden', name: 'orden', by: [{ field: 'orden', direction: 'asc' }] }];

const enlace = (fuente) => defineField({
  name: 'slug',
  title: 'Enlace',
  type: 'slug',
  description: 'Es la dirección de la página. Si lo cambias, los enlaces ya compartidos dejan de funcionar.',
  options: { source: fuente, maxLength: 80 },
  validation: (regla) => regla.required().custom((slug) => !slug?.current || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug.current)
    || 'Usa solo minúsculas sin tilde, números y guiones'),
});

// Colores, tallas y materiales: se escriben y se traducen una sola vez, y los productos los eligen de la lista.
const lista = (name, title, conOrden, description) => defineType({
  name, title, type: 'document', description,
  orderings: conOrden ? porOrden : [],
  fields: [
    texto('nombre', 'Nombre', { validation: obligatorio }),
    texto('nombreIngles', 'Nombre en inglés', { description: name === 'talla' ? 'Las medidas (S, 7, 25 cm) no se traducen.' : SIN_INGLES }),
    ...(conOrden ? [defineField({ name: 'orden', title: 'Orden', type: 'number', description: 'Lugar en que aparece al elegir.', validation: obligatorio })] : []),
  ],
  preview: { select: { title: 'nombre', subtitle: 'nombreIngles' } },
});

const variante = defineArrayMember({
  name: 'variante',
  title: 'Presentación',
  type: 'object',
  fieldsets: [enFila('opcion'), enFila('venta')],
  fields: [
    defineField({ name: 'imagen', title: 'Foto', type: 'image', description: 'Vertical, de 3:4. Lo que sobra se recorta desde el centro.', options: { accept: 'image/jpeg,image/png,image/webp' }, validation: (regla) => regla.required().assetRequired() }),
    defineField({ name: 'color', title: 'Color', fieldset: 'opcion', type: 'reference', to: [{ type: 'color' }] }),
    defineField({ name: 'talla', title: 'Talla o medida', fieldset: 'opcion', type: 'reference', to: [{ type: 'talla' }], description: 'Si hay una sola, elige «Única».', validation: obligatorio }),
    defineField({ name: 'precio', title: 'Precio en soles', fieldset: 'venta', type: 'number', validation: (regla) => regla.required().positive() }),
    defineField({ name: 'disponible', title: 'Disponible', fieldset: 'venta', type: 'boolean', initialValue: true }),
  ],
  preview: {
    select: { color: 'color.nombre', talla: 'talla.nombre', precio: 'precio', disponible: 'disponible', media: 'imagen' },
    prepare: ({ color, talla, precio, disponible, media }) => ({
      title: [color, talla].filter(Boolean).join(', ') || 'Sin talla',
      subtitle: `S/ ${precio ?? '—'}${disponible ? '' : ', no disponible'}`,
      media,
    }),
  },
});

function revisarVariantes(variantes = []) {
  const vistas = new Set();
  const repetidas = [];
  for (const v of variantes) {
    const opcion = `${v.color?._ref} ${v.talla?._ref}`;
    if (vistas.has(opcion)) repetidas.push({ _key: v._key });
    vistas.add(opcion);
  }
  if (repetidas.length) return { message: 'Hay dos presentaciones con el mismo color y la misma talla', paths: repetidas.map((v) => [v]) };
  const sinColor = variantes.filter((v) => !v.color);
  if (sinColor.length && sinColor.length < variantes.length) return { message: 'Falta el color', paths: sinColor.map((v) => [{ _key: v._key }]) };
  return true;
}

const producto = defineType({
  name: 'producto',
  title: 'Producto',
  type: 'document',
  groups: gruposProducto,
  fields: [
    texto('nombre', 'Nombre', { group: 'espanol', validation: obligatorio }),
    defineField({ name: 'categoria', title: 'Categoría', type: 'reference', to: [{ type: 'categoria' }], group: 'espanol', validation: obligatorio }),
    defineField({ name: 'variantes', title: 'Presentaciones', type: 'array', of: [variante], group: 'espanol', options: { layout: 'grid' }, description: 'Una por cada talla y color, con su foto y su precio.', validation: (regla) => regla.required().min(1).custom(revisarVariantes) }),
    parrafo('descripcion', 'Descripción', { group: 'detalles' }),
    defineField({ name: 'material', title: 'Material', type: 'reference', to: [{ type: 'material' }], group: 'detalles' }),
    texto('origen', 'Región de origen', { group: 'detalles' }),
    texto('publico', 'Para', { group: 'detalles', options: { list: ['Mujer', 'Varón', 'Unisex'], layout: 'radio', direction: 'horizontal' } }),
    defineField({ name: 'destacado', title: 'Mostrar en la portada', type: 'boolean', group: 'espanol', initialValue: false }),
    { ...enlace('nombre'), group: 'espanol' },
    texto('nombreIngles', 'Nombre en inglés', { group: 'ingles', description: SIN_INGLES }),
    parrafo('descripcionIngles', 'Descripción en inglés', { group: 'ingles', description: SIN_INGLES }),
  ],
  preview: { select: { title: 'nombre', subtitle: 'categoria.nombre', media: 'variantes.0.imagen' } },
});

const categoria = defineType({
  name: 'categoria',
  title: 'Categoría',
  type: 'document',
  orderings: porOrden,
  groups: grupos,
  fields: [
    texto('nombre', 'Nombre', { group: 'espanol', validation: obligatorio }),
    { ...enlace('nombre'), group: 'espanol' },
    texto('descripcion', 'Descripción', { group: 'espanol' }),
    defineField({ name: 'orden', title: 'Orden en el menú', type: 'number', group: 'espanol', validation: obligatorio }),
    texto('nombreIngles', 'Nombre en inglés', { group: 'ingles', description: SIN_INGLES }),
    texto('descripcionIngles', 'Descripción en inglés', { group: 'ingles', description: SIN_INGLES }),
  ],
  preview: { select: { title: 'nombre', subtitle: 'descripcion' } },
});

const configuracion = defineType({
  name: 'configuracion',
  title: 'Portada y WhatsApp',
  type: 'document',
  groups: grupos,
  fields: [
    texto('whatsapp', 'WhatsApp', { group: 'espanol', description: 'Solo números, con el código de país: 51987654321', validation: (regla) => regla.required().regex(/^\d{8,15}$/, { name: 'solo números, con código de país' }) }),
    texto('avisoSuperior', 'Aviso superior', { group: 'espanol', description: 'Franja sobre el menú. Si queda vacío, no se muestra.' }),
    texto('tituloPortada', 'Título de la portada', { group: 'espanol', validation: obligatorio }),
    parrafo('textoPortada', 'Texto de la portada', { group: 'espanol', validation: obligatorio }),
    texto('tituloPortadaIngles', 'Título en inglés', { group: 'ingles', description: SIN_INGLES }),
    parrafo('textoPortadaIngles', 'Texto en inglés', { group: 'ingles', description: SIN_INGLES }),
  ],
  preview: { prepare: () => ({ title: 'Portada y WhatsApp' }) },
});

export const esquemas = [
  producto, categoria, configuracion,
  lista('color', 'Color', true),
  lista('talla', 'Talla o medida', true),
  lista('material', 'Material', false),
];
