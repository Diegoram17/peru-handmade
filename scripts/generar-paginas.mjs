// Arma en dist/ la web lista para publicar, a partir de data/productos.json:
// - una página por producto (/productos/<slug>/) y por categoría (/categorias/<slug>/), y todo también en inglés en /en/;
// - en cada página, el contenido ya escrito en el HTML, para que Google y WhatsApp lo lean sin ejecutar JavaScript;
// - título, descripción, vista previa al compartir y datos estructurados de cada página;
// - sitemap.xml y robots.txt.
// Uso: npm run paginas (no necesita conexión)
import { fileURLToPath } from 'node:url';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import {
  cabecera, categoriasInicio, destacados, fotoPortada, laminasPortada, ficha, listado, pie, portada, precioDesde,
  rutaCategoria, rutaProducto, soles, texto, unicos, varianteInicial,
} from '../js/vistas.js';
import { rutas, t, usarIdioma } from '../js/idioma.js';
import { localizar } from './localizar.mjs';

// Dirección pública de la web. Con un dominio propio, se cambia aquí o con la variable SITIO_URL.
const SITIO = (process.env.SITIO_URL || 'https://peru-handmade.vercel.app').replace(/\/+$/, '');
const MARCA = 'Peru Handmade';
// Google Analytics: va solo en la web publicada (no en las vistas previas ni en tu computadora).
const GA_ID = process.env.GA_ID || 'G-PT6KM7SJ58';
if (GA_ID && !/^G-[A-Z0-9]+$/.test(GA_ID)) throw new Error(`GA_ID no es un ID de Google Analytics: «${GA_ID}»`);
const ANALITICA = GA_ID && process.env.VERCEL_ENV === 'production';
const SIN_INDEXAR = ['pedido.html', 'en/bag.html', 'reclamaciones.html', '404.html']; // útiles al visitante, no en Google
// Páginas escritas a mano: las de español están en la raíz y las de inglés en en/.
const CARPETA = { es: '', en: 'en/' };
const PLANTILLA_PRODUCTO = 'plantilla-producto.html';

const raiz = new URL('../', import.meta.url);
const dist = new URL('dist/', raiz);
const leer = (ruta) => readFileSync(new URL(ruta, raiz), 'utf8');
const original = JSON.parse(leer('data/productos.json')); // con las traducciones
let lengua; // la versión que se está generando
let catalogo; // el catálogo en ese idioma
const { config } = original;
const absoluta = (ruta) => SITIO + ruta;
const desescapar = (valor) => valor.replace(/&(amp|lt|gt|quot|#39);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]);

rmSync(dist, { recursive: true, force: true });
for (const carpeta of ['css', 'js', 'fonts', 'img']) cpSync(new URL(carpeta, raiz), new URL(carpeta, dist), { recursive: true });
mkdirSync(new URL('data/', dist), { recursive: true });
mkdirSync(new URL('img/compartir/', dist), { recursive: true });

// Imagen para la vista previa al compartir: 1200 × 630, la foto centrada sobre el color de fondo de la web.
// WhatsApp recorta un cuadrado del centro, así que la foto se ve entera también ahí.
async function imagenCompartir(origen, nombre, alto = 630) {
  const foto = await sharp(fileURLToPath(new URL(origen, raiz))).resize({ height: alto }).toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#ffffff' } })
    .composite([{ input: foto, gravity: 'centre' }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(fileURLToPath(new URL(`img/compartir/${nombre}.jpg`, dist)));
  return `/img/compartir/${nombre}.jpg`;
}

const imagenMarca = await imagenCompartir('img/marca/sello.webp', 'marca', 380);
const imagenProducto = {};
for (const p of original.productos) imagenProducto[p.slug] = await imagenCompartir(`${portada(p).imagen.slice(1)}-864.webp`, p.slug);

const datosEstructurados = (objeto) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...objeto }).replace(/</g, '\\u003c')}</script>`;

const migas = (pasos) => ({
  '@type': 'BreadcrumbList',
  itemListElement: pasos.map(([nombre, ruta], i) => ({ '@type': 'ListItem', position: i + 1, name: nombre, item: absoluta(ruta) })),
});

// Analytics no usa cookies hasta que la persona las acepta en el aviso (modo de consentimiento de Google).
const etiquetaAnalitica = ANALITICA ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag() { dataLayer.push(arguments); }
    let acepta = false;
    try { acepta = localStorage.getItem('peru-handmade:cookies') === 'si'; } catch {}
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: acepta ? 'granted' : 'denied' });
    gtag('js', new Date());
    gtag('config', '${GA_ID}');
  </script>` : '';

// Cambia una parte de la plantilla. Si la plantilla cambió y ya no la encuentra, detiene la publicación.
function poner(html, patron, nuevo, archivo) {
  if (!patron.test(html)) throw new Error(`${archivo}: no se encontró ${patron}`);
  return html.replace(patron, () => nuevo);
}

const indexables = [];

function escribir(archivo, ruta, opciones) {
  const { titulo, descripcion, imagen, tipo = 'website', datos = [], extra = '', cuerpo = '', partes = [], actual, otra } = opciones;
  // Página equivalente en el otro idioma. Si no existe (reclamaciones y 404), el enlace lleva al inicio en inglés.
  const enlazada = otra ?? '/en/';
  const indexar = !SIN_INDEXAR.includes(archivo);
  let html = leer(archivo);
  html = poner(html, /<title>.*<\/title>/, `<title>${texto(titulo)}</title>`, archivo);
  html = poner(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${texto(descripcion)}">`, archivo);
  const cabeza = indexar ? [
    `<link rel="canonical" href="${absoluta(ruta)}">`,
    ...(otra ? [
      `<link rel="alternate" hreflang="${lengua}" href="${absoluta(ruta)}">`,
      `<link rel="alternate" hreflang="${lengua === 'es' ? 'en' : 'es'}" href="${absoluta(otra)}">`,
      `<link rel="alternate" hreflang="x-default" href="${absoluta(lengua === 'es' ? ruta : otra)}">`,
    ] : []),
    `<meta property="og:type" content="${tipo}">`,
    `<meta property="og:site_name" content="${MARCA}">`,
    `<meta property="og:locale" content="${lengua === 'es' ? 'es_PE' : 'en_US'}">`,
    `<meta property="og:title" content="${texto(titulo.replace(` | ${MARCA}`, ''))}">`,
    `<meta property="og:description" content="${texto(descripcion)}">`,
    `<meta property="og:url" content="${absoluta(ruta)}">`,
    `<meta property="og:image" content="${absoluta(imagen)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    extra,
    ...datos.map(datosEstructurados),
  ] : ['<meta name="robots" content="noindex">'];
  html = poner(html, /\s*<\/head>/, `\n  ${[...cabeza, etiquetaAnalitica].filter(Boolean).join('\n  ')}\n</head>`, archivo);
  html = poner(html, /<body>/, `<body data-telefono="${texto(config.whatsapp)}"${cuerpo && ` ${cuerpo}`}>`, archivo);
  html = poner(html, /<header class="cabecera"><\/header>/, `<header class="cabecera">${cabecera(catalogo, actual, enlazada)}</header>`, archivo);
  html = poner(html, /<footer class="pie"><\/footer>/, `<footer class="pie">${pie(catalogo, enlazada)}</footer>`, archivo);
  for (const [patron, nuevo] of partes) html = poner(html, patron, nuevo, archivo);

  const destino = new URL(`.${ruta.endsWith('/') ? `${ruta}index.html` : ruta}`, dist);
  mkdirSync(new URL('./', destino), { recursive: true });
  writeFileSync(destino, html);
  if (indexar) indexables.push(ruta);
}

const partesListado = (categoria) => {
  const vista = listado(catalogo, categoria);
  return [
    [/<h1>[^<]*<\/h1>\s*<p><\/p>/, `<h1>${texto(vista.titulo)}</h1>\n      <p>${texto(vista.resumen)}</p>`],
    [/(?<=<nav class="filtros__lista"[^>]*>)(?=<\/nav>)/, vista.filtros],
    [/<ul class="tarjetas seccion--pegada"><\/ul>/, `<ul class="tarjetas seccion--pegada">${vista.tarjetas}</ul>`],
  ];
};

for (lengua of ['es', 'en']) {
  const otraLengua = lengua === 'es' ? 'en' : 'es';
  usarIdioma(lengua);
  catalogo = localizar(original, lengua);
  writeFileSync(new URL(lengua === 'es' ? 'data/productos.json' : 'data/productos-en.json', dist), JSON.stringify(catalogo));

  // Páginas escritas a mano: conservan su título y descripción.
  for (const nombre of readdirSync(new URL(`./${CARPETA[lengua]}`, raiz)).filter((a) => a.endsWith('.html') && a !== PLANTILLA_PRODUCTO)) {
    const archivo = CARPETA[lengua] + nombre;
    const ruta = `/${archivo}`.replace(/index\.html$/, '');
    const html = leer(archivo);
    const equivalente = Object.values(rutas).find((r) => r[lengua] === ruta && r.es !== r.en);
    const opciones = {
      titulo: desescapar(html.match(/<title>(.*)<\/title>/)[1]),
      descripcion: desescapar(html.match(/<meta name="description" content="([^"]*)">/)[1]),
      imagen: imagenMarca,
      otra: equivalente?.[otraLengua],
    };
    if (ruta === rutas.catalogo[lengua]) {
      opciones.partes = partesListado();
      opciones.datos = [migas([[t('productos'), ruta]])];
    }
    if (ruta === rutas.inicio[lengua]) {
      opciones.partes = [
        [/<ul class="categorias"><\/ul>/, `<ul class="categorias">${categoriasInicio(catalogo)}</ul>`],
        [/<ul class="tarjetas"><\/ul>/, `<ul class="tarjetas">${destacados(catalogo)}</ul>`],
        [/<div class="portada__foto"><\/div>/, fotoPortada(catalogo)],
        [/<div class="portada__mas"><\/div>/, laminasPortada(catalogo)],
        ...(catalogo.config.titulo_portada ? [[/(?<=<div class="portada__texto">\s*<h1>)[^<]*/, texto(catalogo.config.titulo_portada)]] : []),
        ...(catalogo.config.texto_portada ? [[/(?<=<div class="portada__texto">\s*<h1>[^<]*<\/h1>\s*<p>)[^<]*/, texto(catalogo.config.texto_portada)]] : []),
      ];
      opciones.datos = [
        { '@type': 'WebSite', name: MARCA, url: absoluta(ruta), inLanguage: lengua },
        {
          '@type': 'Organization', name: MARCA, url: `${SITIO}/`, logo: absoluta('/img/marca/apple-touch-icon.png'),
          contactPoint: { '@type': 'ContactPoint', telephone: `+${config.whatsapp}`, contactType: 'customer service', availableLanguage: 'es' },
        },
      ];
    }
    escribir(archivo, ruta, opciones);
  }

  for (const categoria of catalogo.categorias) {
    const suyos = catalogo.productos.filter((p) => p.categoria === categoria.slug);
    const ruta = rutaCategoria(categoria.slug);
    escribir(rutas.catalogo[lengua].slice(1), ruta, {
      otra: rutaCategoria(categoria.slug, otraLengua),
      titulo: `${t('titulo_categoria', categoria.nombre)} | ${MARCA}`,
      descripcion: t('descripcion_categoria', categoria.descripcion, suyos.length),
      imagen: suyos.length ? imagenProducto[(suyos.find((p) => !p.destacado) ?? suyos[0]).slug] : imagenMarca,
      cuerpo: `data-categoria="${categoria.slug}"`,
      actual: categoria.slug,
      partes: partesListado(categoria),
      datos: [migas([[t('productos'), rutas.catalogo[lengua]], [categoria.nombre, ruta]])],
    });
  }

  for (const producto of catalogo.productos) {
    const { nombre, descripcion, material, origen, variantes, slug } = producto;
    const categoria = catalogo.categorias.find((c) => c.slug === producto.categoria);
    const ruta = rutaProducto(slug);
    const menor = precioDesde(producto);
    const mayor = Math.max(...variantes.map((v) => v.precio));
    const disponibilidad = `https://schema.org/${variantes.some((v) => v.disponible) ? 'InStock' : 'OutOfStock'}`;
    const hecho = [material, origen && t('hecho_en', origen)].filter(Boolean).join(', ');
    escribir(CARPETA[lengua] + PLANTILLA_PRODUCTO, ruta, {
      otra: rutaProducto(slug, otraLengua),
      titulo: `${t('titulo_producto', nombre, origen)} | ${MARCA}`,
      descripcion: [descripcion, hecho && `${hecho[0].toUpperCase()}${hecho.slice(1)}.`, t('con_pedido', `${mayor > menor ? `${t('desde')} ` : ''}${soles(menor)}`)].filter(Boolean).join(' '),
      imagen: imagenProducto[slug],
      tipo: 'product',
      extra: `<meta property="product:price:amount" content="${menor}">\n  <meta property="product:price:currency" content="PEN">`,
      cuerpo: `data-producto="${slug}"`,
      partes: [[/(?<=<main [^>]*>)(?=<\/main>)/, ficha(catalogo, producto, varianteInicial(producto))]],
      datos: [
        {
          '@type': 'Product',
          name: nombre,
          description: descripcion,
          image: unicos(variantes.map((v) => absoluta(`${v.imagen}-864.webp`))),
          brand: { '@type': 'Brand', name: MARCA },
          category: categoria.nombre,
          ...(material && { material }),
          url: absoluta(ruta),
          offers: mayor > menor
            ? { '@type': 'AggregateOffer', priceCurrency: 'PEN', lowPrice: menor, highPrice: mayor, offerCount: variantes.length, availability: disponibilidad }
            : { '@type': 'Offer', priceCurrency: 'PEN', price: menor, availability: disponibilidad, itemCondition: 'https://schema.org/NewCondition', url: absoluta(ruta) },
        },
        migas([[t('productos'), rutas.catalogo[lengua]], [categoria.nombre, rutaCategoria(categoria.slug)], [nombre, ruta]]),
      ],
    });
  }
}

writeFileSync(new URL('sitemap.xml', dist), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...indexables.map((ruta) => `  <url><loc>${absoluta(ruta)}</loc></url>`),
  '</urlset>',
  '',
].join('\n'));
writeFileSync(new URL('robots.txt', dist), `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}/sitemap.xml\n`);

console.log(`Páginas listas en dist/: ${original.productos.length} productos y ${original.categorias.length} categorías en 2 idiomas, y ${indexables.length} direcciones en el sitemap.`);
console.log(ANALITICA ? `Con Google Analytics (${GA_ID}).` : 'Sin Google Analytics: solo se agrega al publicar en Vercel, con GA_ID.');
