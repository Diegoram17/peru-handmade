// Migración de Notion a Sanity, de un solo uso: lee las bases de Notion, descarga las fotos originales
// y deja en migracion/ el archivo que se importa a Sanity. No cambia nada en Notion.
// Uso: node --env-file=.env scripts/migrar-notion.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const token = process.env.NOTION_TOKEN?.trim();
const pagina = process.env.NOTION_PAGINA?.trim().split(/[?#]/)[0].replace(/-/g, '').match(/[0-9a-f]{32}$/i)?.[0];

function detener(errores) {
  console.error(`No se preparó la migración:\n- ${errores.join('\n- ')}`);
  process.exit(1);
}

if (!token || !pagina) detener(['falta NOTION_TOKEN o NOTION_PAGINA en .env']);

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
    if (!r.ok) detener([`Notion respondió ${r.status}: ${datos.message}`]);
    return datos;
  }
}

// Notion entrega los resultados de 100 en 100.
async function todos(pedir) {
  const lista = [];
  let cursor;
  do {
    const parte = await pedir(cursor);
    lista.push(...parte.results);
    cursor = parte.has_more ? parte.next_cursor : undefined;
  } while (cursor);
  return lista;
}

const unir = (trozos) => trozos.map((t) => t.plain_text).join('').trim();
const leerValor = {
  title: (p) => unir(p.title),
  rich_text: (p) => unir(p.rich_text),
  number: (p) => p.number,
  select: (p) => p.select?.name ?? '',
  checkbox: (p) => p.checkbox,
  files: (p) => p.files[0]?.file?.url ?? p.files[0]?.external?.url,
};

const bloques = await todos((c) => notion('GET', `blocks/${pagina}/children?page_size=100${c ? `&start_cursor=${c}` : ''}`));

const opciones = {};

// Las columnas opcionales (las de inglés) pueden faltar: la web muestra el español.
async function leerBase(nombre, columnas, opcionales = []) {
  const base = bloques.find((b) => b.type === 'child_database' && b.child_database.title === nombre);
  if (!base) detener([`no se encontró la base «${nombre}» en la página de Notion`]);
  const { properties } = await notion('GET', `databases/${base.id}`);
  const faltan = columnas.filter((col) => !leerValor[properties[col]?.type]);
  if (faltan.length) detener(faltan.map((col) => `${nombre}: falta la columna «${col}» o cambió de tipo`));
  columnas = [...columnas, ...opcionales.filter((col) => leerValor[properties[col]?.type])];
  const filas = await todos((c) => notion('POST', `databases/${base.id}/query`, { page_size: 100, start_cursor: c }));
  // Orden en que aparecen las opciones de Talla y Color en Notion.
  opciones[nombre] = Object.fromEntries(columnas.map((col) => [col, properties[col].select?.options.map((o) => o.name)]));
  return filas
    .map((f) => ({ id: f.id, ...Object.fromEntries(columnas.map((col) => [col, leerValor[f.properties[col].type](f.properties[col])])) }))
    .sort((a, b) => (a.Orden ?? Infinity) - (b.Orden ?? Infinity));
}

const filasCategorias = await leerBase('Categorías', ['Nombre', 'Slug', 'Descripción', 'Orden'], ['Nombre (inglés)', 'Descripción (inglés)']);
const filas = await leerBase('Productos', ['Nombre', 'Imagen', 'Categoría', 'Talla', 'Color', 'Precio', 'Disponible', 'Estado', 'Destacado', 'Descripción', 'Material', 'Origen', 'Público'], ['Nombre (inglés)', 'Descripción (inglés)']);
const filasConfig = await leerBase('Configuración', ['Nombre', 'WhatsApp', 'Aviso superior', 'Título de portada', 'Texto de portada'], ['Título de portada (inglés)', 'Texto de portada (inglés)']);
const hayTraducciones = bloques.some((b) => b.type === 'child_database' && b.child_database.title === 'Traducciones');
const filasTraducciones = hayTraducciones ? await leerBase('Traducciones', [], ['Español', 'Inglés']) : [];


const aSlug = (v) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const corto = (v) => createHash('sha256').update(v).digest('hex').slice(0, 12);
const limpio = (objeto) => Object.fromEntries(Object.entries(objeto).filter(([, v]) => v !== undefined && v !== '' && v !== null));
const ref = (tipo, nombre) => (nombre ? { _type: 'reference', _ref: `${tipo}-${aSlug(nombre)}` } : undefined);

const ocultas = filas.filter((f) => f.Nombre && f.Estado !== 'Publicado');
if (ocultas.length) detener([`hay ${ocultas.length} filas sin publicar en Notion; decide antes si se migran`]);
const publicadas = filas.filter((f) => f.Nombre);

const ingles = new Map(filasTraducciones.map((f) => [f['Español']?.trim().toLowerCase(), f['Inglés']]));
const enLista = (tipo, col, conOrden) => (opciones.Productos[col] ?? [...new Set(publicadas.map((f) => f[col]).filter(Boolean))].sort())
  .map((nombre, k) => limpio({ _id: `${tipo}-${aSlug(nombre)}`, _type: tipo, nombre, nombreIngles: ingles.get(nombre.toLowerCase()), orden: conOrden ? k + 1 : undefined }));

const [c] = filasConfig;
const documentos = [
  limpio({ _id: 'configuracion', _type: 'configuracion', whatsapp: c.WhatsApp, avisoSuperior: c['Aviso superior'],
    tituloPortada: c['Título de portada'], textoPortada: c['Texto de portada'],
    tituloPortadaIngles: c['Título de portada (inglés)'], textoPortadaIngles: c['Texto de portada (inglés)'] }),
  ...filasCategorias.map((f) => limpio({ _id: `categoria-${f.Slug}`, _type: 'categoria', nombre: f.Nombre, slug: { _type: 'slug', current: f.Slug },
    descripcion: f['Descripción'], orden: f.Orden, nombreIngles: f['Nombre (inglés)'], descripcionIngles: f['Descripción (inglés)'] })),
  ...enLista('color', 'Color', true), ...enLista('talla', 'Talla', true), ...enLista('material', 'Material', false),
];

const carpeta = new URL('migracion/', raiz);
mkdirSync(new URL('fotos/', carpeta), { recursive: true });
const tareas = [];
for (const [slug, propias] of Map.groupBy(publicadas, (f) => aSlug(f.Nombre))) {
  const primero = (col) => propias.map((f) => f[col]).find(Boolean);
  const lugar = (col, f) => opciones.Productos[col].indexOf(f[col]);
  propias.sort((a, b) => lugar('Talla', a) - lugar('Talla', b) || lugar('Color', a) - lugar('Color', b));
  documentos.push(limpio({
    _id: `producto-${slug}`, _type: 'producto', nombre: primero('Nombre'), slug: { _type: 'slug', current: slug },
    categoria: { _type: 'reference', _ref: `categoria-${filasCategorias.find((x) => x.Nombre === primero('Categoría')).Slug}` },
    descripcion: primero('Descripción'), material: ref('material', primero('Material')), origen: primero('Origen'), publico: primero('Público'),
    destacado: propias.some((f) => f.Destacado), nombreIngles: primero('Nombre (inglés)'), descripcionIngles: primero('Descripción (inglés)'),
    variantes: propias.map((f) => {
      const url = f.Imagen;
      const extension = new URL(url).pathname.match(/\.\w+$/)?.[0].toLowerCase() ?? '.jpg';
      const archivo = new URL(`fotos/${slug}-${aSlug(`${f.Color} ${f.Talla}`)}${extension}`, carpeta);
      tareas.push({ url, archivo });
      return limpio({ _key: corto(`${slug} ${f.Color} ${f.Talla}`), _type: 'variante', color: ref('color', f.Color), talla: ref('talla', f.Talla),
        precio: f.Precio, disponible: f.Disponible, imagen: { _type: 'image', _sanityAsset: `image@${archivo.href}` } });
    }),
  }));
}
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let tarea; (tarea = tareas.pop());) {
    const r = await fetch(tarea.url);
    if (!r.ok) detener([`${tarea.archivo.pathname}: la descarga respondió ${r.status}`]);
    writeFileSync(tarea.archivo, Buffer.from(await r.arrayBuffer()));
  }
}));

const repetidos = documentos.map((d) => d._id).filter((id, k, ids) => ids.indexOf(id) !== k);
if (repetidos.length) detener([`identificadores repetidos: ${repetidos.join(', ')}`]);
writeFileSync(new URL('catalogo.ndjson', carpeta), documentos.map((d) => JSON.stringify(d)).join('\n') + '\n');
console.log(`Listo: ${documentos.length} documentos y ${publicadas.length} fotos en migracion/`);
