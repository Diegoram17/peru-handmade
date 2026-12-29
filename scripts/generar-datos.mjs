// Lee el catálogo de Sanity, descarga las fotos nuevas y escribe data/productos.json, lo que usa la web.
// Si algo no cuadra, muestra los errores y no cambia ningún archivo.
// Uso: npm run catalogo
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { dataset, projectId } from '../panel/proyecto.js';
import { armarCatalogo, CONSULTA } from './armar-catalogo.mjs';

const raiz = new URL('../', import.meta.url);
const ANCHOS = [432, 864];
const rutaWeb = (foto, ancho) => new URL(`img/${foto}-${ancho}.webp`, raiz);

function detener(errores) {
  console.error(`No se generó el catálogo:\n- ${errores.join('\n- ')}`);
  process.exit(1);
}

// Se consulta api.sanity.io y no la copia rápida (apicdn), que puede tardar en mostrar lo recién publicado.
async function leerSanity() {
  const url = `https://${projectId}.api.sanity.io/v2026-12-01/data/query/${dataset}?perspective=published&query=${encodeURIComponent(CONSULTA)}`;
  const r = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`respondió ${r.status}: ${datos.error?.description ?? datos.message ?? 'sin detalle'}`);
  return datos.result;
}

const crudo = await leerSanity().catch((e) => detener([`no se pudo leer Sanity (${e.message})`]));
const { catalogo, fotos: usadas, errores, sinTraducir } = armarCatalogo(crudo);
if (errores.length) detener(errores);

// data/fotos.json recuerda de qué imagen de Sanity salió cada foto, para descargar solo las que cambian.
const archivoFotos = new URL('data/fotos.json', raiz);
const fotosPrevias = existsSync(archivoFotos) ? JSON.parse(readFileSync(archivoFotos, 'utf8')) : {};
const pendientes = usadas.filter(({ foto, id }) => fotosPrevias[foto] !== id || !ANCHOS.every((ancho) => existsSync(rutaWeb(foto, ancho))));

// image-<código>-<ancho>x<alto>-<formato> → dirección del archivo original
const direccion = (id) => `https://cdn.sanity.io/images/${projectId}/${dataset}/${id.replace(/^image-/, '').replace(/-(\w+)$/, '.$1')}`;

// Primero se convierten todas y recién después se escriben: si una falla, no queda nada a medias.
const convertidas = [];
for (const { ref, foto, id } of pendientes) {
  try {
    const r = await fetch(direccion(id));
    if (!r.ok) throw new Error(`la descarga respondió ${r.status}`);
    const original = Buffer.from(await r.arrayBuffer());
    for (const ancho of ANCHOS) {
      // Formato vertical 3:4; lo que sobra se recorta desde el centro.
      const webp = await sharp(original).rotate().resize(ancho, (ancho * 4) / 3, { fit: 'cover' }).webp({ quality: 80 }).toBuffer();
      convertidas.push([rutaWeb(foto, ancho), webp]);
    }
  } catch (e) {
    errores.push(`${ref}: no se pudo preparar la foto (${e.message}). Usa JPG, PNG o WebP`);
  }
}
if (errores.length) detener(errores);
for (const [ruta, webp] of convertidas) {
  mkdirSync(new URL('./', ruta), { recursive: true });
  writeFileSync(ruta, webp);
}

const { productos } = catalogo;
mkdirSync(new URL('data/', raiz), { recursive: true });
const archivoDatos = new URL('data/productos.json', raiz);
const antes = existsSync(archivoDatos) ? JSON.parse(readFileSync(archivoDatos, 'utf8')).productos : [];
writeFileSync(archivoDatos, JSON.stringify(catalogo, null, 2) + '\n');
writeFileSync(archivoFotos, JSON.stringify(Object.fromEntries(usadas.map(({ foto, id }) => [foto, id])), null, 2) + '\n');
console.log(`Listo: ${productos.length} productos, ${productos.flatMap((p) => p.variantes).length} variantes y ${pendientes.length} fotos actualizadas.`);
const faltanEn = (lista, otra) => lista.filter((p) => !otra.some((q) => q.slug === p.slug)).map((p) => p.nombre);
const [nuevos, retirados] = [faltanEn(productos, antes), faltanEn(antes, productos)];
if (nuevos.length) console.log(`Productos nuevos: ${nuevos.join(', ')}`);
if (retirados.length) console.log(`Ya no aparecen: ${retirados.join(', ')}`);
if (sinTraducir.length) console.log(`Sin traducir al inglés (se ve en español): ${sinTraducir.join(', ')}`);
