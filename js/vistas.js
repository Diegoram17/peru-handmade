// HTML de las piezas de la web. No usa el navegador: lo usan las páginas y también
// scripts/generar-paginas.mjs, que escribe ese mismo HTML en cada página al publicar.

import { idioma, ruta, rutaCategoria, rutaProducto, t, tEn } from './idioma.js';
export { idioma, ruta, rutaCategoria, rutaProducto, t };

const reemplazos = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const texto = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => reemplazos[c]);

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

// titulo: h3 dentro de una sección con su propio h2; h2 si va directo bajo el título de la página.
export function tarjeta(producto, titulo = 'h3') {
  const menor = precioDesde(producto);
  const colores = unicos(producto.variantes.map((v) => v.color)).length;
  return `<li><a class="tarjeta" href="${rutaProducto(producto.slug)}">
    <div class="tarjeta__foto">${imagen(portada(producto), '(max-width: 56rem) 50vw, 25vw', 'loading="lazy"')}</div>
    <${titulo}>${texto(producto.nombre)}</${titulo}>
    <p><strong>${producto.variantes.some((v) => v.precio > menor) ? `${t('desde')} ` : ''}${soles(menor)}</strong>${colores > 1 ? `<span>${t('colores', colores)}</span>` : ''}</p>
  </a></li>`;
}

// Enlace a la misma página en el otro idioma. En el encabezado es un botón junto a la bolsa;
// en el celular no entra ahí y se muestra dentro del menú.
const otroIdioma = (otra, clase = '') => {
  const [codigo, nombre] = idioma === 'en' ? ['es', 'Español'] : ['en', 'English'];
  return `<a${clase && ` class="${clase}"`} href="${otra}" lang="${codigo}" hreflang="${codigo}" data-idioma>${nombre}</a>`;
};

// Encabezado y pie, iguales en todas las páginas. «actual» marca la categoría que se está viendo
// y «otra» es la dirección de la página en el otro idioma.
const enlacesCategorias = ({ categorias }, actual) => categorias.map((c) =>
  `<a href="${rutaCategoria(c.slug)}"${c.slug === actual ? ' aria-current="page"' : ''}>${texto(c.nombre)}</a>`);

export const cabecera = (catalogo, actual, otra) => `
  <div class="contenedor cabecera__fila">
    <a class="marca" href="${ruta('inicio')}"><img src="/img/marca/sello-128.webp" width="46" height="46" alt="">Peru Handmade</a>
    <nav class="menu" id="menu" aria-label="${t('navegacion')}">${enlacesCategorias(catalogo, actual).join('')}${otroIdioma(otra, 'idioma idioma--menu')}</nav>
    <a class="bolsa" href="${ruta('pedido')}">${t('bolsa')} <span data-bolsa></span></a>
    ${otroIdioma(otra, 'idioma')}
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

// Inicio: cada categoría usa la foto de su primera pieza no destacada, para no repetir las de abajo.
export const categoriasInicio = ({ categorias, productos }) => categorias.map((c) => {
  const suyos = productos.filter((p) => p.categoria === c.slug);
  if (!suyos.length) return '';
  const muestra = suyos.find((p) => !p.destacado) ?? suyos[0];
  return `<li><a class="categoria" href="${rutaCategoria(c.slug)}">
    <div class="categoria__foto">${imagen({ ...portada(muestra), alt: '' }, '(max-width: 56rem) 50vw, 20vw', 'loading="lazy"')}</div>
    <strong>${texto(c.nombre)}</strong><span>${t('cuenta', suyos.length)}</span>
  </a></li>`;
}).join('');

export const destacados = ({ productos }) => productos.filter((p) => p.destacado).slice(0, 4).map((p) => tarjeta(p)).join('');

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
      <div class="visor">${imagen(elegida, '(max-width: 44rem) 100vw, 50vw', 'fetchpriority="high"')}</div>
      <div class="info">
        <div class="info__cabeza"><h1>${texto(nombre)}</h1><p class="precio" aria-live="polite">${soles(elegida.precio)}</p></div>
        ${colores.length > 1 ? `<fieldset class="opciones"><legend>${t('color')}: <span data-color>${texto(elegida.color)}</span></legend><div data-colores>${colores.map((color) => `
          <label class="opcion opcion--color"><input type="radio" name="color" value="${texto(color)}" disabled aria-label="${texto(color)}"><span><img src="${muestra(color).imagen}-432.webp" alt="" width="66" height="84"></span></label>`).join('')}</div></fieldset>` : ''}
        ${tallas.length > 1 ? `<fieldset class="opciones"><legend>${nombreTalla}: <span data-talla>${texto(elegida.talla)}</span></legend><div data-tallas>${tallas.map((talla) => `
          <label class="opcion opcion--talla"><input type="radio" name="talla" value="${texto(talla)}" disabled><span>${texto(talla)}</span></label>`).join('')}</div>${usaTallas(producto) ? `<a class="enlace guia" href="${ruta('contacto')}#tallas">${t('guia_tallas')}</a>` : ''}</fieldset>` : ''}
        <div class="compra">
          <div class="cantidad" role="group" aria-label="${t('cantidad')}">
            <button type="button" data-paso="-1" disabled aria-label="${t('quitar_uno')}">−</button>
            <output aria-live="polite">1</output>
            <button type="button" data-paso="1" disabled aria-label="${t('sumar_uno')}">+</button>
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
