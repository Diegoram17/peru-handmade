// Lee el catálogo de datos/*.csv y escribe data/productos.json, lo único que usa la web.
// Más adelante, Notion o Sanity reemplazan solo la lectura: la forma del JSON no cambia.
// Uso: node scripts/generar-datos.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);

function leerCsv(nombre) {
  const texto = readFileSync(new URL(`datos/${nombre}.csv`, raiz), 'utf8').replace(/^\uFEFF/, '');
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

const si = (valor) => valor === 'Sí';
const errores = [];

const [config] = leerCsv('configuracion');
const imagenes = new Map(leerCsv('imagenes').map((i) => [i.variante_sku, i]));
const variantes = leerCsv('variantes');
const categorias = leerCsv('categorias')
  .map((c) => ({ ...c, orden: Number(c.orden) }))
  .sort((a, b) => a.orden - b.orden);

const productos = leerCsv('productos')
  .filter((p) => p.estado === 'Publicado')
  .map((p) => {
    if (!categorias.some((c) => c.slug === p.categoria_slug)) errores.push(`${p.codigo}: categoría desconocida`);
    const precio = Number(p.precio);
    if (!(precio > 0)) errores.push(`${p.codigo}: precio inválido`);
    const propias = variantes
      .filter((v) => v.producto_codigo === p.codigo)
      .map((v) => {
        const imagen = imagenes.get(v.sku);
        if (!imagen) errores.push(`${v.sku}: sin imagen`);
        else for (const ancho of [432, 864]) {
          if (!existsSync(new URL(`img/${imagen.archivo}-${ancho}.webp`, raiz))) errores.push(`${v.sku}: falta img/${imagen.archivo}-${ancho}.webp`);
        }
        return {
          sku: v.sku,
          talla: v.talla,
          color: v.color,
          precio: v.precio ? Number(v.precio) : precio,
          disponible: si(v.disponible),
          imagen: `img/${imagen?.archivo}`,
          alt: imagen?.texto_alternativo ?? p.nombre,
          portada: imagen?.orden === '1',
        };
      });
    if (!propias.length) errores.push(`${p.codigo}: sin variantes`);
    return {
      codigo: p.codigo, slug: p.slug, categoria: p.categoria_slug, nombre: p.nombre,
      descripcion: p.descripcion, publico: p.publico, material: p.material, origen: p.origen,
      destacado: si(p.destacado), variantes: propias,
    };
  });

if (errores.length) {
  console.error(`No se generó el catálogo:\n- ${errores.join('\n- ')}`);
  process.exit(1);
}

mkdirSync(new URL('data/', raiz), { recursive: true });
writeFileSync(new URL('data/productos.json', raiz), JSON.stringify({ config, categorias, productos }, null, 2) + '\n');
console.log(`Listo: ${productos.length} productos y ${productos.flatMap((p) => p.variantes).length} variantes.`);
