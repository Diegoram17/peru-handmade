// Detalle: /productos/<slug>/?v=<sku> (en inglés, /en/products/<slug>/). Elegir color y tamaño busca esa variante
// y muestra su propia foto y su precio.
import './layout.js';
import { catalogo, enEspanol, ficha, icono, imagen, opciones, ruta, soles, t, unicos, varianteInicial } from './datos.js';
import { agregar, leer, MAXIMO } from './carrito.js';
import { enlaceWhatsapp } from './whatsapp.js';
import { medir } from './analitica.js';

const parametros = new URLSearchParams(location.search);
const producto = catalogo.productos.find((p) => p.slug === document.body.dataset.producto);
const main = document.querySelector('main');

if (producto) mostrar(producto);
else {
  document.title = t('no_encontrado_titulo');
  main.innerHTML = `<div class="vacio"><h1>${t('no_encontrado')}</h1>
    <p>${t('no_encontrado_detalle')}</p>
    <a class="boton" href="${ruta('catalogo')}">${t('ver_productos')}</a></div>`;
}

function mostrar({ nombre, variantes }) {
  const colores = unicos(variantes.map((v) => v.color));
  const tallas = unicos(variantes.map((v) => v.talla));
  const buscar = (color, talla) => variantes.find((v) => v.color === color && v.talla === talla);

  let elegida = varianteInicial(producto, parametros.get('v'));
  let cantidad = 1;
  let confirmado = 0; // reloj del botón mientras dice que la pieza se agregó

  // La página publicada ya trae la ficha con la variante inicial: solo se vuelve a dibujar si piden otra.
  if (elegida !== varianteInicial(producto) || !main.querySelector('.detalle')) main.innerHTML = ficha(catalogo, producto, elegida);

  const $ = (selector) => main.querySelector(selector);
  const visor = $('.visor');
  const aviso = $('.aviso');

  // En el celular, el precio y el botón siguen a mano cuando los de la ficha no están a la vista.
  const barra = document.createElement('div');
  barra.className = 'barra-compra';
  barra.inert = true;
  barra.innerHTML = `<p><strong data-barra-precio></strong><span data-barra-detalle></span></p>
    <button class="boton" type="button" data-agregar>${t('agregar')}</button>`;
  main.append(barra);
  new IntersectionObserver((entradas) => {
    const entera = entradas.at(-1).intersectionRatio > 0.98; // si asoma solo una parte, la barra sigue
    barra.classList.toggle('visible', !entera);
    barra.inert = entera;
  }, { threshold: [0, 0.98, 1] }).observe($('.compra'));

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
    $('[data-barra-precio]').textContent = soles(elegida.precio);
    $('[data-barra-detalle]').textContent = opciones(producto, elegida);
    main.querySelectorAll('[data-agregar]').forEach((boton) => {
      boton.disabled = !elegida.disponible;
      boton.classList.toggle('boton--listo', confirmado > 0);
      if (confirmado) boton.innerHTML = `${icono('listo')}${t('agregado')}`;
      else boton.textContent = t(elegida.disponible ? 'agregar' : 'no_disponible');
    });
    const conDetalle = (titulo, detalle) => `${titulo}${detalle ? ` (${detalle})` : ''}`;
    const original = enEspanol(producto);
    $('[data-consulta]').href = enlaceWhatsapp(t('consulta_pieza',
      conDetalle(nombre, opciones(producto, elegida)),
      conDetalle(original.nombre, opciones(original, { ...elegida, ...elegida.es }, 'es'))));
  }

  main.addEventListener('change', ({ target }) => {
    if (target.name !== 'color' && target.name !== 'talla') return;
    const color = target.name === 'color' ? target.value : elegida.color;
    const talla = target.name === 'talla' ? target.value : elegida.talla;
    const exacta = buscar(color, talla);
    elegida = exacta?.disponible ? exacta : variantes.find((v) => v.color === color && v.disponible);
    aviso.hidden = true;
    clearTimeout(confirmado);
    confirmado = 0;
    parametros.set('v', elegida.sku);
    history.replaceState(null, '', `?${parametros}`);
    pintar();
    cambiarFoto(elegida);
  });

  main.addEventListener('click', ({ target }) => {
    const paso = Number(target.dataset.paso);
    if (paso) {
      cantidad += paso;
      pintar();
      // En el límite el botón se desactiva: el foco pasa al otro para no perderse.
      if (target.disabled) $(`[data-paso="${-paso}"]`).focus();
    }
    if (!('agregar' in target.dataset)) return;
    const habia = leer().find((i) => i.sku === elegida.sku)?.cantidad ?? 0;
    const guardado = agregar(elegida.sku, cantidad);
    const sumadas = Math.min(MAXIMO, habia + cantidad) - habia;
    if (guardado && sumadas) medir('add_to_cart', [{ producto, variante: elegida, cantidad: sumadas }], catalogo);
    let mensaje = t('agregaste', sumadas);
    if (!sumadas) mensaje = t('maximo', MAXIMO);
    if (!guardado) mensaje = t('sin_guardar');
    aviso.innerHTML = `${mensaje} <a class="enlace" href="${ruta('pedido')}">${t('ver_bolsa')}</a>`;
    aviso.classList.toggle('aviso--error', !guardado);
    aviso.hidden = false;
    cantidad = 1;
    clearTimeout(confirmado);
    confirmado = guardado && sumadas ? setTimeout(() => { confirmado = 0; pintar(); }, 2200) : 0;
    pintar();
    // Si no se agregó, el motivo tiene que verse también al usar la barra del celular.
    if (!confirmado) aviso.scrollIntoView({ block: 'center' });
  });

  pintar();
  medir('view_item', [{ producto, variante: elegida }], catalogo);
  // Cuando carga la primera foto, deja listas las demás para que el cambio sea inmediato.
  visor.querySelector('img').decode().catch(() => {}).then(() => variantes.forEach((v) => {
    const previa = new Image();
    previa.sizes = '(max-width: 44rem) 100vw, 50vw';
    previa.srcset = `${v.imagen}-432.webp 432w, ${v.imagen}-864.webp 864w`;
  }));
}
