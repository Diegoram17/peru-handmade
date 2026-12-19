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
  relation: (p) => p.relation[0]?.id,
  files: (p) => p.files[0]?.file?.url ?? p.files[0]?.external?.url,
};

const bloques = await todos((c) => notion('GET', `blocks/${pagina}/children?page_size=100${c ? `&start_cursor=${c}` : ''}`));

async function leerBase(nombre, columnas) {
  const base = bloques.find((b) => b.type === 'child_database' && b.child_database.title === nombre);
  if (!base) detener([`no se encontró la base «${nombre}» en la página de Notion`]);
  const { properties } = await notion('GET', `databases/${base.id}`);
  const faltan = columnas.filter((col) => !leerValor[properties[col]?.type]);
  if (faltan.length) detener(faltan.map((col) => `${nombre}: falta la columna «${col}» o cambió de tipo`));
  const filas = await todos((c) => notion('POST', `databases/${base.id}/query`, { page_size: 100, start_cursor: c }));
  return filas
    .map((f) => ({ id: f.id, ...Object.fromEntries(columnas.map((col) => [col, leerValor[f.properties[col].type](f.properties[col])])) }))
    .sort((a, b) => (a.Orden ?? Infinity) - (b.Orden ?? Infinity));
}

const filasCategorias = await leerBase('Categorías', ['Nombre', 'Slug', 'Descripción', 'Orden']);
const filasProductos = await leerBase('Productos', ['Nombre', 'Código', 'Slug', 'Categoría', 'Descripción', 'Precio', 'Público', 'Material', 'Origen', 'Destacado', 'Estado', 'Orden']);
const filasVariantes = await leerBase('Variantes', ['SKU', 'Producto', 'Talla', 'Color', 'Precio', 'Disponible', 'Imagen', 'Foto', 'Descripción de foto', 'Portada', 'Orden']);
const filasConfig = await leerBase('Configuración', ['Nombre', 'WhatsApp', 'Aviso superior', 'Título de portada', 'Texto de portada']);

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
};

const categorias = filasCategorias.map((f) => {
  if (!f.Slug || !f.Nombre) errores.push(`Categoría «${f.Nombre || f.Slug}»: falta el nombre o el slug`);
  return { slug: f.Slug, nombre: f.Nombre, descripcion: f['Descripción'], orden: f.Orden };
});

const slugs = new Set();
const productos = filasProductos
  .filter((p) => p.Estado === 'Publicado')
  .map((p) => {
    const ref = p['Código'] || p.Nombre || 'Producto sin nombre';
    const categoria = filasCategorias.find((f) => f.id === p['Categoría']);
    if (!p['Código'] || !p.Nombre || !p.Slug) errores.push(`${ref}: falta el código, el nombre o el slug`);
    if (p.Slug && slugs.has(p.Slug)) errores.push(`${ref}: el slug «${p.Slug}» está repetido`);
    slugs.add(p.Slug);
    if (!categoria) errores.push(`${ref}: sin categoría`);
    if (!(p.Precio > 0)) errores.push(`${ref}: precio inválido`);
    const propias = filasVariantes
      .filter((v) => v.Producto === p.id)
      .map((v) => {
        const sku = v.SKU || `${ref} (variante sin SKU)`;
        if (!v.SKU) errores.push(`${sku}: falta el SKU`);
        if (v.Precio !== null && !(v.Precio > 0)) errores.push(`${sku}: precio inválido`);
        // Foto es la ruta dentro de img/; si está vacía, se arma con el slug y el SKU.
        const foto = v.Foto || `productos/${p.Slug}/${v.SKU.toLowerCase()}`;
        if (!/^productos(\/[a-z0-9-]+)+$/.test(foto)) errores.push(`${sku}: la ruta de foto «${foto}» solo puede llevar minúsculas, números y guiones`);
        else if (foto in fotos) errores.push(`${sku}: otra variante ya usa la ruta de foto «${foto}»`);
        const listas = ANCHOS.every((ancho) => existsSync(rutaWeb(foto, ancho)));
        if (v.Imagen) {
          fotos[foto] = createHash('sha256').update(v.Imagen.split('?')[0]).digest('hex').slice(0, 16);
          if (!listas || fotosPrevias[foto] !== fotos[foto]) pendientes.push({ sku, foto, url: v.Imagen });
        } else {
          fotos[foto] = null;
          if (!listas) errores.push(`${sku}: sin imagen`);
        }
        return {
          sku: v.SKU,
          talla: v.Talla,
          color: v.Color,
          precio: v.Precio ?? p.Precio,
          disponible: v.Disponible,
          imagen: `img/${foto}`,
          alt: v['Descripción de foto'] || p.Nombre,
          portada: v.Portada,
        };
      });
    if (!propias.length) errores.push(`${ref}: sin variantes`);
    else if (propias.filter((v) => v.portada).length !== 1) errores.push(`${ref}: debe tener una sola variante marcada como portada`);
    return {
      codigo: p['Código'], slug: p.Slug, categoria: categoria?.Slug, nombre: p.Nombre,
      descripcion: p['Descripción'], publico: p['Público'], material: p.Material, origen: p.Origen,
      destacado: p.Destacado, variantes: propias,
    };
  });

if (!productos.length) errores.push('no hay productos publicados');
if (errores.length) detener(errores);

// Primero se convierten todas y recién después se escriben: si una falla, no queda nada a medias.
const convertidas = [];
for (const { sku, foto, url } of pendientes) {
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
    errores.push(`${sku}: no se pudo preparar la imagen (${e.message}). Usa JPG, PNG o WebP`);
  }
}
if (errores.length) detener(errores);
for (const [ruta, webp] of convertidas) {
  mkdirSync(new URL('./', ruta), { recursive: true });
  writeFileSync(ruta, webp);
}

mkdirSync(new URL('data/', raiz), { recursive: true });
writeFileSync(new URL('data/productos.json', raiz), JSON.stringify({ config, categorias, productos }, null, 2) + '\n');
writeFileSync(archivoFotos, JSON.stringify(fotos, null, 2) + '\n');
console.log(`Listo: ${productos.length} productos, ${productos.flatMap((p) => p.variantes).length} variantes y ${pendientes.length} fotos actualizadas.`);
