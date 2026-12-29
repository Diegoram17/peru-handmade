// HTML de las piezas de la web. No usa el navegador: lo usan las páginas y también
// scripts/generar-paginas.mjs, que escribe ese mismo HTML en cada página al publicar.

import { idioma, ruta, rutaCategoria, rutaProducto, t, tEn } from './idioma.js';
export { idioma, ruta, rutaCategoria, rutaProducto, t };

const reemplazos = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const texto = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => reemplazos[c]);

// Íconos de línea, todos con el mismo trazo. Son adorno: el nombre del control va en su texto o aria-label.
const trazos = {
  mas: '<path d="M12 6v12M6 12h12"/>',
  menos: '<path d="M6 12h12"/>',
  abajo: '<path d="M6 9l6 6 6-6"/>',
  izquierda: '<path d="M15 5l-7 7 7 7"/>',
  derecha: '<path d="M9 5l7 7-7 7"/>',
  listo: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
export const icono = (nombre) => `<svg class="icono icono--${nombre}" viewBox="0 0 24 24" aria-hidden="true">${trazos[nombre]}</svg>`;

export const soles = (monto) =>
  `S/ ${monto.toLocaleString('es-PE', { minimumFractionDigits: Number.isInteger(monto) ? 0 : 2 })}`;

export const unicos = (lista) => [...new Set(lista.filter(Boolean))];

export const portada = (producto) => producto.variantes.find((v) => v.portada) ?? producto.variantes[0];

// Nombre de la medida según sus valores: S, M, L o números son tallas; el resto, tamaños.
const usaTallas = (producto) => producto.variantes.every((v) => /^(XS|S|M|L|XL|\d+)$/.test(v.talla));
export const nombreMedida = (producto, lengua = idioma) => tEn(lengua, usaTallas(producto) ? 'talla' : 'tamano');

// "Azul, tamaño Mediana": solo lo que el cliente pudo elegir.
export function opciones(producto, variante, lengua = idioma) {
  const varia = (campo) => unicos(producto.variantes.map((v) => v[campo])).length > 1;
  return [
    varia('color') && variante.color,
    varia('talla') && `${nombreMedida(producto, lengua).toLowerCase()} ${variante.talla}`,
  ].filter(Boolean).join(', ');
}

export const precioDesde = (producto) => Math.min(...producto.variantes.map((v) => v.precio));

// Producto con sus nombres en español, para el pedido y las estadísticas. En la web en español no cambia nada.
export const enEspanol = (producto) => ({
  ...producto, ...producto.es, variantes: producto.variantes.map((v) => ({ ...v, ...v.es })),
});

export const enlaceWhatsapp = (numero, mensaje) => `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
// 51987654321 se muestra como 987 654 321
export const formatoTelefono = (numero) => numero.replace(/^51/, '').replace(/(\d{3})(?=\d)/g, '$1 ');

export const imagen = (variante, sizes, extra = '') =>
  `<img sizes="${sizes}" srcset="${variante.imagen}-432.webp 432w, ${variante.imagen}-864.webp 864w" src="${variante.imagen}-864.webp" width="864" height="1152" alt="${texto(variante.alt)}" ${extra}>`;

// Nombre con el que el navegador reconoce la misma foto en dos páginas y la lleva de una a otra.
const transicion = (slug) => `style="view-transition-name: pieza-${slug}"`;

// Nombre, región y precio de una pieza, debajo de su foto.
// titulo: h3 dentro de una sección con su propio h2; h2 si va directo bajo el título de la página.
function rotulo(producto, titulo) {
  const menor = precioDesde(producto);
  const colores = unicos(producto.variantes.map((v) => v.color)).length;
  const detalle = [producto.origen, colores > 1 && t('colores', colores)].filter(Boolean).join(', ');
  return `<${titulo}>${texto(producto.nombre)}</${titulo}>
    <p><strong>${producto.variantes.some((v) => v.precio > menor) ? `${t('desde')} ` : ''}${soles(menor)}</strong>${detalle ? `<span>${texto(detalle)}</span>` : ''}</p>`;
}

export function tarjeta(producto, titulo = 'h3') {
  const principal = portada(producto);
  const medidas = '(max-width: 56rem) 50vw, 25vw';
  return `<li><a class="tarjeta" href="${rutaProducto(producto.slug)}">
    <div class="tarjeta__foto" ${transicion(producto.slug)}>${imagen(principal, medidas, 'loading="lazy"')}</div>
    ${rotulo(producto, titulo)}
  </a></li>`;
}

// Enlace a la misma página en el otro idioma, para el pie y para el menú del celular,
// donde el selector desplegable no entra en el encabezado.
const otroIdioma = (otra, clase = '') => {
  const [codigo, nombre] = idioma === 'en' ? ['es', 'Español'] : ['en', 'English'];
  return `<a${clase && ` class="${clase}"`} href="${otra}" lang="${codigo}" hreflang="${codigo}" data-idioma>${clase && bandera(codigo)}${nombre}</a>`;
};

// Encabezado y pie, iguales en todas las páginas. «actual» marca la categoría que se está viendo
// y «otra» es la dirección de la página en el otro idioma.
const enlacesCategorias = ({ categorias }, actual) => categorias.map((c) =>
  `<a href="${rutaCategoria(c.slug)}"${c.slug === actual ? ' aria-current="page"' : ''}>${texto(c.nombre)}</a>`);

const banderas = {
  es: '<path fill="#fff" d="M0 0h24v16H0z"/><path fill="#d91023" d="M0 0h8v16H0zM16 0h8v16h-8z"/>',
  en: '<path fill="#012169" d="M0 0h24v16H0z"/><path stroke="#fff" stroke-width="3.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#c8102e" stroke-width="1.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#fff" stroke-width="5.4" d="M12 0v16M0 8h24"/><path stroke="#c8102e" stroke-width="3.2" d="M12 0v16M0 8h24"/>',
};
const bandera = (codigo) => `<svg class="bandera" viewBox="0 0 24 16" aria-hidden="true">${banderas[codigo]}</svg>`;

// Selector de idioma: es un <details>, así que se abre aunque no cargue el JavaScript.
const selectorIdioma = (otra) => {
  const nombres = { es: 'Español', en: 'English' };
  return `<details class="idiomas">
      <summary><span class="oculto">${t('idioma')}: </span>${bandera(idioma)}${nombres[idioma]}${icono('abajo')}</summary>
      <ul>${Object.entries(nombres).map(([codigo, nombre]) => `<li>${codigo === idioma
    ? `<span aria-current="true">${bandera(codigo)}${nombre}${icono('listo')}</span>`
    : `<a href="${otra}" lang="${codigo}" hreflang="${codigo}" data-idioma>${bandera(codigo)}${nombre}</a>`}</li>`).join('')}</ul>
    </details>`;
};

export const cabecera = (catalogo, actual, otra) => `
  <div class="contenedor cabecera__fila">
    <a class="marca" href="${ruta('inicio')}"><img src="/img/marca/sello-128.webp" width="46" height="46" alt="">Peru Handmade</a>
    <nav class="menu" id="menu" aria-label="${t('navegacion')}">${enlacesCategorias(catalogo, actual).join('')}${otroIdioma(otra, 'idioma idioma--menu')}</nav>
    <a class="bolsa" href="${ruta('pedido')}">${t('bolsa')} <span data-bolsa></span></a>
    ${selectorIdioma(otra)}
    <button class="abrir-menu" type="button" aria-expanded="false" aria-controls="menu">${t('menu')}</button>
  </div>`;

export const pie = (catalogo, otra) => `
  <div class="contenedor pie__columnas">
    <div class="pie__marca"><img src="/img/marca/sello.webp" width="84" height="84" alt="" loading="lazy">Peru Handmade</div>
    <div><h2>${t('productos')}</h2><ul>${enlacesCategorias(catalogo).map((e) => `<li>${e}</li>`).join('')}</ul></div>
    <div><h2>${t('ayuda')}</h2><ul>
      <li><a href="${ruta('contacto')}">${t('como_comprar')}</a></li>
      <li><a href="${enlaceWhatsapp(catalogo.config.whatsapp, t('consulta'))}" target="_blank" rel="noopener">WhatsApp <span style="white-space: nowrap">${formatoTelefono(catalogo.config.whatsapp)}</span></a></li>
      <li>${otroIdioma(otra)}</li>
    </ul></div>
    <div><h2>${t('legal')}</h2><ul>
      <li><a href="${ruta('terminos')}">${t('terminos')}</a></li>
      <li><a href="${ruta('privacidad')}">${t('privacidad')}</a></li>
      <li><a href="${ruta('reclamaciones')}">${t('reclamaciones')}</a></li>
    </ul></div>
  </div>`;

// Inicio: fotos grandes de la portada, en este orden. «alto» es la zona de la foto que se ve en pantallas anchas.
// Si una pieza se deja de vender, se salta; si no queda ninguna, se usan las destacadas.
const FOTOS_PORTADA = [
  { slug: 'retablo-ayacuchano', alto: '63%' },
  { slug: 'poncho-andino', alto: '42%' },
  { slug: 'manta-andina', alto: '52%' },
];
const piezasPortada = ({ productos }) => {
  const elegidas = FOTOS_PORTADA.map((f) => ({ ...f, producto: productos.find((p) => p.slug === f.slug) })).filter((f) => f.producto);
  return elegidas.length ? elegidas : productos.filter((p) => p.destacado).slice(0, 3).map((producto) => ({ producto, alto: '50%' }));
};
const fotoDeLamina = ({ producto, alto }, i) =>
  `<div class="portada__foto" style="--alto: ${alto}">${imagen({ ...portada(producto), alt: '' }, '100vw', i ? 'fetchpriority="low"' : 'fetchpriority="high"')}</div>`;

// La primera lámina lleva el título y el texto de la portada, que se editan en Sanity.
export const fotoPortada = (catalogo) => piezasPortada(catalogo).slice(0, 1).map(fotoDeLamina).join('') || '<div class="portada__foto"></div>';

// Las demás presentan la categoría de su pieza, con su descripción en Sanity. Al final van las flechas y los puntos.
export const laminasPortada = (catalogo) => {
  const piezas = piezasPortada(catalogo);
  if (piezas.length < 2) return '';
  return `${piezas.slice(1).map((f, i) => {
    const { slug, nombre, descripcion } = catalogo.categorias.find((c) => c.slug === f.producto.categoria);
    const detalle = t('texto_lamina', slug);
    return `<div class="portada__lamina" inert>${fotoDeLamina(f, i + 1)}<div class="portada__texto">
        <h2>${texto(descripcion.replace(/\.$/, ''))}</h2>${detalle && `
        <p>${texto(detalle)}</p>`}
        <a class="boton" href="${rutaCategoria(slug)}">${texto(t('ver_categoria', nombre.toLowerCase()))}</a>
      </div></div>`;
  }).join('')}
      <div class="portada__controles" hidden>
        <button class="portada__flecha" type="button" data-paso="-1" aria-label="${t('anterior')}">${icono('izquierda')}</button>
        <button class="portada__flecha portada__flecha--derecha" type="button" data-paso="1" aria-label="${t('siguiente')}">${icono('derecha')}</button>
        <div class="portada__puntos">${piezas.map((_, i) => `<button type="button" aria-label="${t('ir_a_foto', i + 1)}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div>
      </div>`;
};

export const destacados = ({ productos }) => productos.filter((p) => p.destacado).slice(0, 4).map((p) => tarjeta(p)).join('');

// Inicio: cada categoría es una fila con su nombre y sus primeras piezas.
export const categoriasInicio = ({ categorias, productos }) => categorias.map((c) => {
  const suyos = productos.filter((p) => p.categoria === c.slug);
  if (!suyos.length) return '';
  return `<li class="categoria">
    <div class="categoria__texto"><h3><a href="${rutaCategoria(c.slug)}">${texto(c.nombre)}</a></h3><p>${texto(c.descripcion)}</p></div>
    <ul>${suyos.slice(0, 4).map((p) => `<li><a href="${rutaProducto(p.slug)}">${imagen({ ...portada(p), alt: '' }, '(max-width: 52rem) 25vw, 15vw', 'loading="lazy"')}<span>${texto(p.nombre)}</span></a></li>`).join('')}</ul>
  </li>`;
}).join('');

// Listado: todos los productos o los de una categoría, en el orden pedido.
export function listado(catalogo, categoria, orden = '') {
  const productos = catalogo.productos.filter((p) => !categoria || p.categoria === categoria.slug);
  const sentido = { menor: 1, mayor: -1 }[orden];
  const visibles = sentido ? productos.toSorted((a, b) => sentido * (precioDesde(a) - precioDesde(b))) : productos;
  const cuenta = t('cuenta', productos.length);
  const enlace = (slug) => `${rutaCategoria(slug)}${orden ? `?orden=${orden}` : ''}`;
  return {
    titulo: categoria?.nombre ?? t('todos_productos'),
    resumen: categoria ? `${categoria.descripcion} ${cuenta}.` : t('de_regiones', cuenta),
    filtros: [{ slug: '', nombre: t('todos') }, ...catalogo.categorias].map((c) =>
      `<a href="${enlace(c.slug)}"${c.slug === (categoria?.slug ?? '') ? ' aria-current="page"' : ''}>${texto(c.nombre)}</a>`).join(''),
    tarjetas: visibles.map((p) => tarjeta(p, 'h2')).join('') || `<li>${t('categoria_vacia')}</li>`,
  };
}

// Ficha de un producto con la variante elegida. Los controles salen desactivados:
// el navegador los activa y marca las opciones cuando carga el catálogo.
export function ficha(catalogo, producto, elegida) {
  const { nombre, descripcion, material, origen, publico, categoria, variantes, slug } = producto;
  const colores = unicos(variantes.map((v) => v.color));
  const tallas = unicos(variantes.map((v) => v.talla));
  const nombreTalla = nombreMedida(producto);
  const { nombre: nombreCategoria } = catalogo.categorias.find((c) => c.slug === categoria);
  const datos = [[t('material'), material], [t('origen'), origen], [nombreTalla, tallas.length === 1 ? tallas[0] : ''], [t('para'), publico]]
    .filter(([, valor]) => valor);
  const otros = catalogo.productos.filter((p) => p.categoria === categoria && p.slug !== slug).slice(0, 4);
  const muestra = (color) => variantes.find((v) => v.color === color && v.talla === elegida.talla) ?? variantes.find((v) => v.color === color);

  return `
    <nav class="migas" aria-label="${t('ruta')}"><a href="${ruta('catalogo')}">${t('productos')}</a> / <a href="${rutaCategoria(categoria)}">${texto(nombreCategoria)}</a></nav>
    <div class="detalle">
      <div class="visor" ${transicion(slug)}>${imagen(elegida, '(max-width: 44rem) 100vw, 50vw', 'fetchpriority="high"')}</div>
      <div class="info">
        <div class="info__cabeza"><h1>${texto(nombre)}</h1><p class="precio" aria-live="polite">${soles(elegida.precio)}</p></div>
        ${colores.length > 1 ? `<fieldset class="opciones"><legend>${t('color')}: <span data-color>${texto(elegida.color)}</span></legend><div data-colores>${colores.map((color) => `
          <label class="opcion opcion--color"><input type="radio" name="color" value="${texto(color)}" disabled aria-label="${texto(color)}"><span><img src="${muestra(color).imagen}-432.webp" alt="" width="66" height="84"></span></label>`).join('')}</div></fieldset>` : ''}
        ${tallas.length > 1 ? `<fieldset class="opciones"><legend>${nombreTalla}: <span data-talla>${texto(elegida.talla)}</span></legend><div data-tallas>${tallas.map((talla) => `
          <label class="opcion opcion--talla"><input type="radio" name="talla" value="${texto(talla)}" disabled><span>${texto(talla)}</span></label>`).join('')}</div>${usaTallas(producto) ? `<a class="enlace guia" href="${ruta('contacto')}#tallas">${t('guia_tallas')}</a>` : ''}</fieldset>` : ''}
        <div class="compra">
          <div class="cantidad" role="group" aria-label="${t('cantidad')}">
            <button type="button" data-paso="-1" disabled aria-label="${t('quitar_uno')}">${icono('menos')}</button>
            <output aria-live="polite">1</output>
            <button type="button" data-paso="1" disabled aria-label="${t('sumar_uno')}">${icono('mas')}</button>
          </div>
          <button class="boton" type="button" data-agregar disabled>${t('agregar')}</button>
        </div>
        <div class="estado" role="status"><p class="aviso" hidden></p></div>
        <p>${texto(descripcion)}</p>
        <dl class="ficha">${datos.map(([d, v]) => `<div><dt>${d}</dt><dd>${texto(v)}</dd></div>`).join('')}</dl>
        <p class="nota">${t('pago_whatsapp')} <a class="enlace" data-consulta href="${enlaceWhatsapp(catalogo.config.whatsapp, t('consulta_pieza', nombre, enEspanol(producto).nombre))}" target="_blank" rel="noopener">${t('consultar_pieza')}</a></p>
      </div>
    </div>
    ${otros.length ? `<section class="seccion--pegada"><div class="titulo-seccion"><h2>${texto(t('mas_en', nombreCategoria.toLowerCase()))}</h2></div><ul class="tarjetas">${otros.map((p) => tarjeta(p)).join('')}</ul></section>` : ''}`;
}

// Variante que se muestra al abrir la ficha: la pedida, si está disponible; si no, la portada u otra disponible.
export const varianteInicial = (producto, sku) => producto.variantes.find((v) => v.sku === sku && v.disponible)
  ?? [portada(producto), ...producto.variantes].find((v) => v.disponible)
  ?? portada(producto);
