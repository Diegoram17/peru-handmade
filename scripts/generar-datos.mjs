// Lee el catálogo de Notion, descarga las fotos nuevas y escribe data/productos.json, lo que usa la web.
// Si algo no cuadra, muestra los errores y no cambia ningún archivo.
// Uso: npm run catalogo
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const raiz = new URL('../', import.meta.url);
const token = process.env.NOTION_TOKEN?.trim();
const pagina = process.env.NOTION_PAGINA?.trim().split(/[?#]/)[0].replace(/-/g, '').match(/[0-9a-f]{32}$/i)?.[0];

function detener(errores) {
  console.error(`No se generó el catálogo:\n- ${errores.join('\n- ')}`);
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

// Inglés: lo que falta no detiene la publicación. Se muestra en español y se avisa al final.
const clave = (v) => v.trim().toLowerCase();
const traducciones = new Map(filasTraducciones.filter((f) => f['Español'] && f['Inglés']).map((f) => [clave(f['Español']), f['Inglés']]));
const sinTraducir = new Set();
const enIngles = (campos) => {
  const en = {};
  for (const [campo, espanol, ingles, donde] of campos) {
    if (!espanol) continue;
    if (ingles) en[campo] = ingles;
    else sinTraducir.add(donde);
  }
  return Object.keys(en).length ? { en } : {};
};
const comunEnIngles = (campo, valor) => [campo, valor, traducciones.get(clave(valor ?? '')), `«${valor}» (en Traducciones)`];
// Las medidas (S, 7, 25 cm) son iguales en los dos idiomas.
const esMedida = (v) => /^(XS|S|M|L|XL|\d.*)$/.test(v);

const errores = [];

// data/fotos.json recuerda de qué archivo de Notion salió cada foto, para descargar solo las que cambian.
// El enlace de Notion vence en una hora; lo que identifica al archivo es la parte anterior al «?».
const archivoFotos = new URL('data/fotos.json', raiz);
const fotosPrevias = existsSync(archivoFotos) ? JSON.parse(readFileSync(archivoFotos, 'utf8')) : {};
const fotos = {};
const pendientes = [];
const ANCHOS = [432, 864];
const rutaWeb = (foto, ancho) => new URL(`img/${foto}-${ancho}.webp`, raiz);

if (filasConfig.length !== 1) errores.push('Configuración: debe tener una sola fila');
const [c = {}] = filasConfig;
if (!/^\d{8,15}$/.test(c.WhatsApp ?? '')) errores.push('Configuración: el WhatsApp debe llevar solo números, con código de país');
const config = {
  id: c.Nombre, whatsapp: c.WhatsApp, aviso_superior: c['Aviso superior'],
  titulo_portada: c['Título de portada'], texto_portada: c['Texto de portada'],
  ...enIngles([
    ['titulo_portada', c['Título de portada'], c['Título de portada (inglés)'], 'título de portada'],
    ['texto_portada', c['Texto de portada'], c['Texto de portada (inglés)'], 'texto de portada'],
  ]),
};

const categorias = filasCategorias.map((f) => {
  if (!f.Slug || !f.Nombre) errores.push(`Categoría «${f.Nombre || f.Slug}»: falta el nombre o el slug`);
  return { slug: f.Slug, nombre: f.Nombre, descripcion: f['Descripción'], orden: f.Orden,
    ...enIngles([
      ['nombre', f.Nombre, f['Nombre (inglés)'], `categoría ${f.Nombre}`],
      ['descripcion', f['Descripción'], f['Descripción (inglés)'], `descripción de la categoría ${f.Nombre}`],
    ]) };
});

// «Torito de Pucará» → «torito-de-pucara»
const aSlug = (v) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const describir = (f) => [f.Nombre || 'Fila sin nombre', f.Color, f.Talla].filter(Boolean).join(' · ');

// Cada fila es una talla y un color. Las filas con el mismo nombre forman un producto.
const grupos = new Map();
const sinPublicar = [];
for (const f of filas) {
  if (!f.Nombre && !f.Imagen && f.Precio === null) continue; // fila vacía
  if (f.Estado !== 'Publicado') {
    sinPublicar.push(describir(f));
    continue;
  }
  const slug = aSlug(f.Nombre);
  if (!slug) {
    errores.push(`${describir(f)}: falta el nombre`);
    continue;
  }
  grupos.set(slug, [...(grupos.get(slug) ?? []), f]);
}

const posicion = (col, valor) => opciones.Productos[col].indexOf(valor);

const productos = [...grupos].map(([slug, propias]) => {
  const { Nombre: nombre } = propias[0];
  // Los datos del producto se repiten en sus filas: pueden quedar vacíos en algunas, pero no ser distintos.
  const comun = (col) => {
    const valores = [...new Set(propias.map((f) => f[col]).filter(Boolean))];
    if (valores.length > 1) errores.push(`${nombre}: «${col}» no es igual en todas sus filas`);
    return valores[0] ?? '';
  };
  const nombreCategoria = comun('Categoría');
  const categoria = categorias.find((x) => x.nombre === nombreCategoria);
  if (!nombreCategoria) errores.push(`${nombre}: falta la categoría`);
  else if (!categoria) errores.push(`${nombre}: la categoría «${nombreCategoria}» no está en la base Categorías`);

  propias.sort((a, b) => posicion('Talla', a.Talla) - posicion('Talla', b.Talla) || posicion('Color', a.Color) - posicion('Color', b.Color));
  const colores = propias.map((f) => f.Color).sort((a, b) => posicion('Color', a) - posicion('Color', b));
  const portada = propias.findLast((f) => f.Color === colores[0]); // primer color, en su talla más grande
  const varias = new Set(propias.map((f) => f.Talla)).size > 1;

  const vistas = new Set();
  const variantes = propias.map((f) => {
    const ref = describir(f);
    const opcion = aSlug([f.Color, f.Talla === 'Única' ? '' : f.Talla].join(' '));
    if (vistas.has(opcion)) errores.push(`${ref}: hay dos filas con el mismo color y la misma talla`);
    vistas.add(opcion);
    if (!f.Talla) errores.push(`${ref}: falta la talla; si hay una sola, usa «Única»`);
    if (!f.Color && colores.some(Boolean)) errores.push(`${ref}: falta el color`);
    if (!(f.Precio > 0)) errores.push(`${ref}: precio inválido`);
    const foto = `productos/${slug}/${opcion || 'principal'}`;
    if (f.Imagen) {
      fotos[foto] = createHash('sha256').update(f.Imagen.split('?')[0]).digest('hex').slice(0, 16);
      const listas = ANCHOS.every((ancho) => existsSync(rutaWeb(foto, ancho)));
      if (!listas || fotosPrevias[foto] !== fotos[foto]) pendientes.push({ ref, foto, url: f.Imagen });
    } else errores.push(`${ref}: falta la imagen`);
    return {
      sku: [slug, opcion].filter(Boolean).join('-').toUpperCase(),
      talla: f.Talla,
      color: f.Color,
      precio: f.Precio,
      disponible: f.Disponible,
      imagen: `/img/${foto}`,
      alt: [nombre, f.Color && ` en color ${f.Color.toLowerCase()}`, varias && `, tamaño ${f.Talla}`].filter(Boolean).join(''),
      portada: f === portada,
      ...enIngles([comunEnIngles('color', f.Color), ...(esMedida(f.Talla) ? [] : [comunEnIngles('talla', f.Talla)])]),
    };
  });
  // El inglés basta en una fila del producto; si hay varias distintas, vale la primera.
  const primero = (col) => propias.map((f) => f[col]).find(Boolean);
  const en = enIngles([
    ['nombre', nombre, primero('Nombre (inglés)'), `nombre de ${nombre}`],
    ['descripcion', comun('Descripción'), primero('Descripción (inglés)'), `descripción de ${nombre}`],
    comunEnIngles('publico', comun('Público')),
    comunEnIngles('material', comun('Material')),
  ]);
  return {
    slug, categoria: categoria?.slug, nombre,
    descripcion: comun('Descripción'), publico: comun('Público'), material: comun('Material'), origen: comun('Origen'),
    destacado: propias.some((f) => f.Destacado), ...en, variantes,
  };
});

// En la web salen como en Notion: por categoría y, dentro de ella, por nombre.
const lugar = (p) => categorias.findIndex((x) => x.slug === p.categoria);
productos.sort((a, b) => lugar(a) - lugar(b) || a.nombre.localeCompare(b.nombre, 'es'));

if (!productos.length) errores.push('no hay productos publicados');
if (errores.length) detener(errores);

// Primero se convierten todas y recién después se escriben: si una falla, no queda nada a medias.
const convertidas = [];
for (const { ref, foto, url } of pendientes) {
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`la descarga respondió ${r.status}`);
    const original = Buffer.from(await r.arrayBuffer());
    for (const ancho of ANCHOS) {
      // Formato vertical 3:4; lo que sobra se recorta desde el centro.
      const webp = await sharp(original).rotate().resize(ancho, (ancho * 4) / 3, { fit: 'cover' }).webp({ quality: 80 }).toBuffer();
      convertidas.push([rutaWeb(foto, ancho), webp]);
    }
  } catch (e) {
    errores.push(`${ref}: no se pudo preparar la imagen (${e.message}). Usa JPG, PNG o WebP`);
  }
}
if (errores.length) detener(errores);
for (const [ruta, webp] of convertidas) {
  mkdirSync(new URL('./', ruta), { recursive: true });
  writeFileSync(ruta, webp);
}

mkdirSync(new URL('data/', raiz), { recursive: true });
const archivoDatos = new URL('data/productos.json', raiz);
const antes = existsSync(archivoDatos) ? JSON.parse(readFileSync(archivoDatos, 'utf8')).productos.map((p) => p.slug) : [];
writeFileSync(archivoDatos, JSON.stringify({ config, categorias, productos }, null, 2) + '\n');
writeFileSync(archivoFotos, JSON.stringify(fotos, null, 2) + '\n');
console.log(`Listo: ${productos.length} productos, ${productos.flatMap((p) => p.variantes).length} variantes y ${pendientes.length} fotos actualizadas.`);
// Un nombre mal escrito crea otro producto: aquí se nota.
const nuevos = productos.filter((p) => !antes.includes(p.slug)).map((p) => p.nombre);
const retirados = antes.filter((slug) => !grupos.has(slug));
if (nuevos.length) console.log(`Productos nuevos: ${nuevos.join(', ')}`);
if (retirados.length) console.log(`Ya no aparecen: ${retirados.join(', ')}`);
if (sinPublicar.length) console.log(`Sin publicar: ${sinPublicar.join(', ')}`);
if (sinTraducir.size) console.log(`Sin traducir al inglés (se ve en español): ${[...sinTraducir].join(', ')}`);
