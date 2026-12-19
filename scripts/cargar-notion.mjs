// Carga inicial, de un solo uso: crea las bases en la página de Notion y copia datos/*.csv.
// Se detiene si la página ya tiene bases, para no duplicar el catálogo.
// Uso: node --env-file=.env scripts/cargar-notion.mjs
import { readFileSync } from 'node:fs';

const token = process.env.NOTION_TOKEN?.trim();
const pagina = process.env.NOTION_PAGINA?.trim().split(/[?#]/)[0].replace(/-/g, '').match(/[0-9a-f]{32}$/i)?.[0];
if (!token || !pagina) {
  console.error('Falta NOTION_TOKEN o NOTION_PAGINA en .env');
  process.exit(1);
}

async function notion(metodo, ruta, cuerpo) {
  for (;;) {
    const r = await fetch(`https://api.notion.com/v1/${ruta}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
      body: cuerpo && JSON.stringify(cuerpo),
    });
    if (r.status === 429) {
      await new Promise((ok) => setTimeout(ok, 1000 * Number(r.headers.get('retry-after') ?? 1)));
      continue;
    }
    const datos = await r.json();
    if (!r.ok) throw new Error(`${metodo} ${ruta.split('/')[0]}: ${r.status} ${datos.message}`);
    return datos;
  }
}

function leerCsv(nombre) {
  const texto = readFileSync(new URL(`../datos/${nombre}.csv`, import.meta.url), 'utf8').replace(/^\uFEFF/, '');
  const filas = [];
  let fila = [], celda = '', entreComillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (entreComillas) {
      if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
      else if (c === '"') entreComillas = false;
      else celda += c;
    } else if (c === '"') entreComillas = true;
    else if (c === ',') { fila.push(celda); celda = ''; }
    else if (c === '\n') { filas.push([...fila, celda]); fila = []; celda = ''; }
    else if (c !== '\r') celda += c;
  }
  if (celda || fila.length) filas.push([...fila, celda]);
  const [columnas, ...datos] = filas;
  return datos.map((f) => Object.fromEntries(columnas.map((col, i) => [col, f[i] ?? ''])));
}

// Tipos de propiedad: cómo se define la columna y cómo se escribe cada valor.
const trozos = (v) => (v ? [{ text: { content: v } }] : []);
const titulo = { def: { title: {} }, valor: (v) => ({ title: trozos(v) }) };
const texto = { def: { rich_text: {} }, valor: (v) => ({ rich_text: trozos(v) }) };
const numero = { def: { number: {} }, valor: (v) => ({ number: v === '' ? null : Number(v) }) };
const soles = { ...numero, def: { number: { format: 'peruvian_sol' } } };
const opcion = { def: { select: {} }, valor: (v) => ({ select: v ? { name: v } : null }) };
const casilla = { def: { checkbox: {} }, valor: (v) => ({ checkbox: v === 'Sí' || v === true }) };
const relacion = (base) => ({
  def: { relation: { database_id: base, type: 'single_property', single_property: {} } },
  valor: (id) => ({ relation: [{ id }] }),
});

async function crearBase(nombre, columnas, filas, clave) {
  const base = await notion('POST', 'databases', {
    parent: { type: 'page_id', page_id: pagina },
    is_inline: true,
    title: trozos(nombre),
    properties: Object.fromEntries(Object.entries(columnas).map(([col, [tipo]]) => [col, tipo.def])),
  });
  const ids = new Map();
  for (const fila of filas) {
    const creada = await notion('POST', 'pages', {
      parent: { database_id: base.id },
      properties: Object.fromEntries(Object.entries(columnas).map(([col, [tipo, campo]]) => [col, tipo.valor(fila[campo])])),
    });
    ids.set(fila[clave], creada.id);
  }
  console.log(`${nombre}: ${ids.size} registros`);
  return { id: base.id, ids };
}

// Se leen y revisan los CSV antes de escribir nada en Notion.
const categorias = leerCsv('categorias');
const configuracion = leerCsv('configuracion');
const productos = leerCsv('productos').map((p, i) => ({ ...p, posicion: i + 1 }));
const imagenes = new Map(leerCsv('imagenes').map((i) => [i.variante_sku, i]));
const variantes = leerCsv('variantes').map((v, i) => {
  const imagen = imagenes.get(v.sku);
  if (!imagen) throw new Error(`${v.sku}: sin imagen`);
  if (!productos.some((p) => p.codigo === v.producto_codigo)) throw new Error(`${v.sku}: producto desconocido`);
  return { ...v, posicion: i + 1, archivo: imagen.archivo, alt: imagen.texto_alternativo, portada: imagen.orden === '1' };
});
for (const p of productos) {
  if (!categorias.some((c) => c.slug === p.categoria_slug)) throw new Error(`${p.codigo}: categoría desconocida`);
}

const { results: bloques } = await notion('GET', `blocks/${pagina}/children?page_size=100`);
if (bloques.some((b) => b.type === 'child_database')) {
  console.error('La página ya tiene bases de datos. No se cargó nada para no duplicar el catálogo.');
  process.exit(1);
}

const baseCategorias = await crearBase('Categorías', {
  Nombre: [titulo, 'nombre'], Slug: [texto, 'slug'], Descripción: [texto, 'descripcion'], Orden: [numero, 'orden'],
}, categorias, 'slug');

const baseProductos = await crearBase('Productos', {
  Nombre: [titulo, 'nombre'], Código: [texto, 'codigo'], Slug: [texto, 'slug'],
  Categoría: [relacion(baseCategorias.id), 'categoria'], Descripción: [texto, 'descripcion'],
  Precio: [soles, 'precio'], Público: [opcion, 'publico'], Material: [texto, 'material'], Origen: [texto, 'origen'],
  Destacado: [casilla, 'destacado'], Estado: [opcion, 'estado'], Orden: [numero, 'posicion'],
}, productos.map((p) => ({ ...p, categoria: baseCategorias.ids.get(p.categoria_slug) })), 'codigo');

await crearBase('Variantes', {
  SKU: [titulo, 'sku'], Producto: [relacion(baseProductos.id), 'producto'], Talla: [opcion, 'talla'], Color: [opcion, 'color'],
  Precio: [soles, 'precio'], Disponible: [casilla, 'disponible'], Foto: [texto, 'archivo'],
  'Descripción de foto': [texto, 'alt'], Portada: [casilla, 'portada'], Orden: [numero, 'posicion'],
}, variantes.map((v) => ({ ...v, producto: baseProductos.ids.get(v.producto_codigo) })), 'sku');

await crearBase('Configuración', {
  Nombre: [titulo, 'id'], WhatsApp: [texto, 'whatsapp'], 'Aviso superior': [texto, 'aviso_superior'],
  'Título de portada': [texto, 'titulo_portada'], 'Texto de portada': [texto, 'texto_portada'],
}, configuracion, 'id');
