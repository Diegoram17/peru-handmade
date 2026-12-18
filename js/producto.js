// Detalle: producto.html?p=<slug>&v=<sku>. Elegir color y tamaño busca esa variante
// y muestra su propia foto y su precio.
import './layout.js';
import { catalogo, imagen, nombreMedida, opciones, portada, soles, tarjeta, texto, unicos } from './datos.js';
import { agregar, leer, MAXIMO } from './carrito.js';
import { enlaceWhatsapp } from './whatsapp.js';

const parametros = new URLSearchParams(location.search);
const producto = catalogo.productos.find((p) => p.slug === parametros.get('p'));
const main = document.querySelector('main');

if (producto) mostrar(producto);
else {
  document.title = 'Producto no encontrado | Peru Handmade';
  main.innerHTML = `<div class="vacio"><h1>No encontramos ese producto</h1>
    <p>Puede que el enlace esté incompleto o que la pieza ya no esté a la venta.</p>
    <a class="boton" href="catalogo.html">Ver productos</a></div>`;
}

function mostrar({ nombre, descripcion, material, origen, publico, categoria, variantes, slug }) {
  const colores = unicos(variantes.map((v) => v.color));
  const tallas = unicos(variantes.map((v) => v.talla));
  const nombreTalla = nombreMedida(producto);
  const buscar = (color, talla) => variantes.find((v) => v.color === color && v.talla === talla);

  let elegida = variantes.find((v) => v.sku === parametros.get('v') && v.disponible)
    ?? [portada(producto), ...variantes].find((v) => v.disponible)
    ?? portada(producto);
  let cantidad = 1;

  const { nombre: nombreCategoria } = catalogo.categorias.find((c) => c.slug === categoria);
  const datos = [['Material', material], ['Origen', origen], [nombreTalla, tallas.length === 1 ? tallas[0] : ''], ['Para', publico]]
    .filter(([, valor]) => valor);
  const otros = catalogo.productos.filter((p) => p.categoria === categoria && p.slug !== slug).slice(0, 4);

  document.title = `${nombre} | Peru Handmade`;
  document.querySelector('meta[name=description]').content = descripcion;

  main.innerHTML = `
    <nav class="migas" aria-label="Ruta"><a href="catalogo.html">Productos</a> / <a href="catalogo.html?cat=${categoria}">${texto(nombreCategoria)}</a></nav>
    <div class="detalle">
      <div class="visor"></div>
      <div class="info">
        <div class="info__cabeza"><h1>${texto(nombre)}</h1><p class="precio" aria-live="polite"></p></div>
        ${colores.length > 1 ? '<fieldset class="opciones"><legend>Color: <span data-color></span></legend><div data-colores></div></fieldset>' : ''}
        ${tallas.length > 1 ? `<fieldset class="opciones"><legend>${nombreTalla}: <span data-talla></span></legend><div data-tallas></div>${nombreTalla === 'Talla' ? '<a class="enlace guia" href="contacto.html#tallas">Guía de tallas</a>' : ''}</fieldset>` : ''}
        <div class="compra">
          <div class="cantidad" role="group" aria-label="Cantidad">
            <button type="button" data-paso="-1" aria-label="Quitar uno">−</button>
            <output aria-live="polite">1</output>
            <button type="button" data-paso="1" aria-label="Sumar uno">+</button>
          </div>
          <button class="boton" type="button" data-agregar>Agregar a la bolsa</button>
        </div>
        <p class="aviso" role="status" hidden></p>
        <p>${texto(descripcion)}</p>
        <dl class="ficha">${datos.map(([d, v]) => `<div><dt>${d}</dt><dd>${texto(v)}</dd></div>`).join('')}</dl>
        <p class="nota">El pago y la entrega se coordinan por WhatsApp. <a class="enlace" data-consulta target="_blank" rel="noopener">Consultar por esta pieza</a></p>
      </div>
    </div>
    ${otros.length ? `<section class="seccion--pegada"><div class="titulo-seccion"><h2>Más en ${texto(nombreCategoria.toLowerCase())}</h2></div><ul class="tarjetas">${otros.map(tarjeta).join('')}</ul></section>` : ''}`;

  const $ = (selector) => main.querySelector(selector);
  const visor = $('.visor');
  const aviso = $('.aviso');

  // Los botones se crean una vez; luego solo se actualizan, para no perder el foco del teclado.
  if (colores.length > 1) {
    $('[data-colores]').innerHTML = colores.map((color) => `
      <label class="opcion opcion--color"><input type="radio" name="color" value="${texto(color)}" aria-label="${texto(color)}"><span><img alt="" width="66" height="84"></span></label>`).join('');
  }
  if (tallas.length > 1) {
    $('[data-tallas]').innerHTML = tallas.map((talla) => `
      <label class="opcion opcion--talla"><input type="radio" name="talla" value="${texto(talla)}"><span>${texto(talla)}</span></label>`).join('');
  }

  let turno = 0;
  async function cambiarFoto(variante) {
    const mio = ++turno;
    const molde = document.createElement('div');
    molde.innerHTML = imagen(variante, '(max-width: 44rem) 100vw, 50vw');
    const nueva = molde.firstElementChild;
    await nueva.decode().catch(() => {});
    if (mio !== turno) return; // ya se eligió otra opción mientras cargaba
    const anteriores = [...visor.children];
    if (anteriores.length) nueva.classList.add('entra');
    visor.append(nueva);
    setTimeout(() => anteriores.forEach((img) => img.remove()), 400);
  }

  function pintar() {
    $('.precio').textContent = soles(elegida.precio);
    if (colores.length > 1) $('[data-color]').textContent = elegida.color;
    if (tallas.length > 1) $('[data-talla]').textContent = elegida.talla;
    main.querySelectorAll('[name=color]').forEach((input) => {
      const variante = buscar(input.value, elegida.talla) ?? variantes.find((v) => v.color === input.value);
      input.checked = input.value === elegida.color;
      input.disabled = !variantes.some((v) => v.color === input.value && v.disponible);
      input.nextElementSibling.firstElementChild.src = `${variante.imagen}-432.webp`;
    });
    main.querySelectorAll('[name=talla]').forEach((input) => {
      input.checked = input.value === elegida.talla;
      input.disabled = !buscar(elegida.color, input.value)?.disponible;
    });
    $('output').textContent = cantidad;
    $('[data-paso="-1"]').disabled = cantidad <= 1;
    $('[data-paso="1"]').disabled = cantidad >= MAXIMO;
    $('[data-agregar]').disabled = !elegida.disponible;
    if (!elegida.disponible) $('[data-agregar]').textContent = 'No disponible';
    const detalle = opciones(producto, elegida);
    $('[data-consulta]').href = enlaceWhatsapp(`Hola, quisiera consultar por: ${nombre}${detalle ? ` (${detalle})` : ''}.`);
  }

  main.addEventListener('change', ({ target }) => {
    if (target.name !== 'color' && target.name !== 'talla') return;
    const color = target.name === 'color' ? target.value : elegida.color;
    const talla = target.name === 'talla' ? target.value : elegida.talla;
    const exacta = buscar(color, talla);
    elegida = exacta?.disponible ? exacta : variantes.find((v) => v.color === color && v.disponible);
    aviso.hidden = true;
    parametros.set('v', elegida.sku);
    history.replaceState(null, '', `?${parametros}`);
    pintar();
    cambiarFoto(elegida);
  });

  main.addEventListener('click', ({ target }) => {
    const paso = Number(target.dataset.paso);
    if (paso) { cantidad += paso; pintar(); }
    if (!('agregar' in target.dataset)) return;
    const habia = leer().find((i) => i.sku === elegida.sku)?.cantidad ?? 0;
    const guardado = agregar(elegida.sku, cantidad);
    const sumadas = Math.min(MAXIMO, habia + cantidad) - habia;
    let mensaje = `Agregaste ${sumadas} ${sumadas === 1 ? 'pieza' : 'piezas'} a tu bolsa.`;
    if (!sumadas) mensaje = `Ya tienes el máximo de ${MAXIMO} piezas iguales.`;
    if (!guardado) mensaje = 'No se pudo guardar la bolsa en este navegador.';
    aviso.innerHTML = `${mensaje} <a class="enlace" href="pedido.html">Ver bolsa</a>`;
    aviso.hidden = false;
    cantidad = 1;
    pintar();
  });

  pintar();
  // Al terminar la primera foto, deja listas las demás para que el cambio sea inmediato.
  cambiarFoto(elegida).then(() => variantes.forEach((v) => {
    const previa = new Image();
    previa.sizes = '(max-width: 44rem) 100vw, 50vw';
    previa.srcset = `${v.imagen}-432.webp 432w, ${v.imagen}-864.webp 864w`;
  }));
}
