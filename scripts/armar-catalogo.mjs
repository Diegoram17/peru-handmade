// Convierte lo que responde Sanity en el catálogo que usa la web (data/productos.json) y revisa que esté completo.
// No lee ni escribe nada: así se puede probar con un catálogo de ejemplo.

// Solo llega lo publicado: la consulta se hace sin clave, y Sanity no muestra los borradores.
export const CONSULTA = `{
  "config": *[_type == "configuracion"],
  "categorias": *[_type == "categoria"] | order(orden asc),
  "productos": *[_type == "producto"]{
    ..., "slug": slug.current, "categoria": categoria->slug.current, material->{nombre, nombreIngles},
    variantes[]{ precio, disponible, color->{nombre, nombreIngles, orden}, talla->{nombre, nombreIngles, orden}, "foto": imagen.asset._ref }
  }
}`;

const PUBLICO = { Mujer: 'Women', 'Varón': 'Men', Unisex: 'Unisex' };
// Las medidas (S, 7, 25 cm) son iguales en los dos idiomas.
const esMedida = (v) => /^(XS|S|M|L|XL|\d.*)$/.test(v);
// «Rojo y negro» → «rojo-y-negro»
const aSlug = (v) => v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const limpiar = (v) => (v ?? '').trim();

export function armarCatalogo(crudo) {
  const errores = [];
  const sinTraducir = new Set();
  const fotos = []; // { ref, foto, id }: qué imagen de Sanity corresponde a cada foto de la web

  // Inglés: lo que falta no detiene la publicación. Se muestra en español y se avisa al final.
  const enIngles = (campos) => {
    const en = {};
    for (const [campo, espanol, ingles, donde] of campos) {
      if (!espanol) continue;
      if (limpiar(ingles)) en[campo] = limpiar(ingles);
      else sinTraducir.add(donde);
    }
    return Object.keys(en).length ? { en } : {};
  };

  if (crudo.config.length !== 1) errores.push('Portada y WhatsApp: falta publicarla');
  const [c = {}] = crudo.config;
  if (!/^\d{8,15}$/.test(c.whatsapp ?? '')) errores.push('Portada y WhatsApp: el número debe llevar solo números, con código de país');
  const [titulo_portada, texto_portada] = [limpiar(c.tituloPortada), limpiar(c.textoPortada)];
  const config = {
    id: 'principal', whatsapp: c.whatsapp, aviso_superior: limpiar(c.avisoSuperior), titulo_portada, texto_portada,
    ...enIngles([
      ['titulo_portada', titulo_portada, c.tituloPortadaIngles, 'título de portada'],
      ['texto_portada', texto_portada, c.textoPortadaIngles, 'texto de portada'],
    ]),
  };

  const categorias = crudo.categorias.map((f) => {
    const [slug, nombre, descripcion] = [f.slug?.current, limpiar(f.nombre), limpiar(f.descripcion)];
    if (!slug || !nombre) errores.push(`Categoría «${nombre || slug || 'sin nombre'}»: falta el nombre o el enlace`);
    return { slug, nombre, descripcion, orden: f.orden,
      ...enIngles([
        ['nombre', nombre, f.nombreIngles, `categoría ${nombre}`],
        ['descripcion', descripcion, f.descripcionIngles, `descripción de la categoría ${nombre}`],
      ]) };
  });

  const enlaces = new Set();
  const productos = crudo.productos.map((p) => {
    const nombre = limpiar(p.nombre);
    const { slug } = p;
    const quien = nombre || slug || 'Producto sin nombre';
    if (!nombre) errores.push(`${quien}: falta el nombre`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? '')) errores.push(`${quien}: falta el enlace o tiene caracteres que no van`);
    else if (enlaces.has(slug)) errores.push(`${quien}: otro producto ya usa el enlace «${slug}»`);
    enlaces.add(slug);
    if (!categorias.some((x) => x.slug && x.slug === p.categoria)) errores.push(`${quien}: falta la categoría o no está publicada`);
    if (!p.variantes?.length) errores.push(`${quien}: no tiene ninguna presentación`);

    const orden = (campo) => (a, b) => (a[campo]?.orden ?? -1) - (b[campo]?.orden ?? -1);
    const propias = [...(p.variantes ?? [])].sort((a, b) => orden('talla')(a, b) || orden('color')(a, b));
    const primerColor = [...propias].sort(orden('color'))[0]?.color?.nombre;
    const portada = propias.findLast((v) => v.color?.nombre === primerColor); // primer color, en su talla más grande
    const varias = new Set(propias.map((v) => v.talla?.nombre)).size > 1;
    const conColor = propias.some((v) => v.color);

    const vistas = new Set();
    const variantes = propias.map((v) => {
      const [color, talla] = [limpiar(v.color?.nombre), limpiar(v.talla?.nombre)];
      const ref = [quien, color, talla].filter(Boolean).join(' · ');
      const opcion = aSlug([color, talla === 'Única' ? '' : talla].join(' '));
      if (vistas.has(opcion)) errores.push(`${ref}: está repetida, con el mismo color y la misma talla`);
      vistas.add(opcion);
      if (!talla) errores.push(`${ref}: falta la talla; si hay una sola, usa «Única»`);
      if (!color && conColor) errores.push(`${ref}: falta el color`);
      if (!(v.precio > 0)) errores.push(`${ref}: precio inválido`);
      const foto = `productos/${slug}/${opcion || 'principal'}`;
      if (v.foto) fotos.push({ ref, foto, id: v.foto });
      else errores.push(`${ref}: falta la foto`);
      return {
        sku: [slug, opcion].filter(Boolean).join('-').toUpperCase(),
        talla, color, precio: v.precio, disponible: Boolean(v.disponible),
        imagen: `/img/${foto}`,
        alt: [nombre, color && ` en color ${color.toLowerCase()}`, varias && `, tamaño ${talla}`].filter(Boolean).join(''),
        portada: v === portada,
        ...enIngles([
          ['color', color, v.color?.nombreIngles, `color ${color}`],
          ...(esMedida(talla) ? [] : [['talla', talla, v.talla?.nombreIngles, `talla ${talla}`]]),
        ]),
      };
    });

    const [descripcion, publico, material] = [limpiar(p.descripcion), limpiar(p.publico), limpiar(p.material?.nombre)];
    return {
      slug, categoria: p.categoria, nombre, descripcion, publico, material, origen: limpiar(p.origen),
      destacado: Boolean(p.destacado),
      ...enIngles([
        ['nombre', nombre, p.nombreIngles, `nombre de ${nombre}`],
        ['descripcion', descripcion, p.descripcionIngles, `descripción de ${nombre}`],
        ['publico', publico, PUBLICO[publico], `público ${publico}`],
        ['material', material, p.material?.nombreIngles, `material ${material}`],
      ]),
      variantes,
    };
  });

  // En la web salen por categoría y, dentro de ella, por nombre.
  const lugar = (p) => categorias.findIndex((x) => x.slug === p.categoria);
  productos.sort((a, b) => lugar(a) - lugar(b) || a.nombre.localeCompare(b.nombre, 'es'));
  if (!productos.length) errores.push('no hay productos publicados');

  return { catalogo: { config, categorias, productos }, fotos, errores, sinTraducir: [...sinTraducir] };
}
