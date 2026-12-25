import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogo, chompa, manta, plato } from './preparar.mjs';
import { ficha, listado, opciones, precioDesde, soles, tarjeta, varianteInicial } from '../js/vistas.js';

const orden = (html) => [...html.matchAll(/href="\/productos\/([^/]+)\//g)].map(([, slug]) => slug);

test('los precios se muestran en soles, con céntimos solo si los hay', () => {
  assert.equal(soles(280), 'S/ 280');
  assert.equal(soles(110.5), 'S/ 110.50');
  assert.equal(soles(1234), 'S/ 1,234');
});

test('la tarjeta dice «Desde» solo si las variantes tienen precios distintos', () => {
  assert.equal(precioDesde(chompa), 110.5);
  assert.match(tarjeta(chompa), /Desde S\/ 110\.50/);
  assert.match(tarjeta(plato), /<strong>S\/ 95<\/strong>/);
});

test('el catálogo se ordena por precio en los dos sentidos', () => {
  assert.deepEqual(orden(listado(catalogo).tarjetas), ['chompa', 'manta', 'plato']);
  assert.deepEqual(orden(listado(catalogo, undefined, 'menor').tarjetas), ['manta', 'plato', 'chompa']);
  assert.deepEqual(orden(listado(catalogo, undefined, 'mayor').tarjetas), ['chompa', 'plato', 'manta']);
});

test('una categoría muestra solo sus productos, y avisa si está vacía', () => {
  const [, hogar, joyeria] = catalogo.categorias;
  assert.deepEqual(orden(listado(catalogo, hogar).tarjetas), ['manta', 'plato']);
  assert.match(listado(catalogo, joyeria).tarjetas, /Pronto habrá piezas/);
});

test('la ficha abre con la variante pedida, o con la portada si no se puede vender', () => {
  assert.equal(varianteInicial(chompa, 'CHOMPA-ROJO-S').precio, 120);
  assert.equal(varianteInicial(chompa, 'CHOMPA-AZUL-S').sku, 'CHOMPA-ROJO-M'); // no disponible
  assert.equal(varianteInicial(chompa, 'NO-EXISTE').sku, 'CHOMPA-ROJO-M');
  assert.match(ficha(catalogo, chompa, varianteInicial(chompa)), /class="precio"[^>]*>S\/ 110\.50</);
});

test('las opciones nombran solo lo que se pudo elegir', () => {
  assert.equal(opciones(chompa, chompa.variantes[0]), 'Rojo, talla S');
  assert.equal(opciones(manta, manta.variantes[1]), 'tamaño Grande');
  assert.equal(opciones(plato, plato.variantes[0]), '');
});

test('los textos de Notion no se interpretan como HTML', () => {
  assert.match(tarjeta(manta), /Manta &lt;andina&gt; &amp; &quot;fina&quot;/);
});
