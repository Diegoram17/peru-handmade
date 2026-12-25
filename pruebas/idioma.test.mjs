import { afterEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { catalogo, chompa, plato } from './preparar.mjs';
import { claves, rutas, usarIdioma } from '../js/idioma.js';
import { ficha, listado, opciones, tarjeta } from '../js/vistas.js';
import { mensajePedido } from '../js/whatsapp.js';
import { localizar } from '../scripts/localizar.mjs';

const colores = { Rojo: 'Red', Azul: 'Blue' };
const traducida = {
  ...chompa,
  en: { nombre: 'Sweater', descripcion: 'Handmade.' },
  variantes: chompa.variantes.map((v) => ({ ...v, en: { color: colores[v.color] } })),
};
const original = { ...catalogo, productos: [traducida, plato] }; // el plato no está traducido
const ingles = localizar(original, 'en');

afterEach(() => usarIdioma('es'));

test('los dos idiomas tienen los mismos textos', () => {
  assert.deepEqual(claves('en').toSorted(), claves('es').toSorted());
});

test('la versión en español no cambia ni lleva las traducciones', () => {
  assert.deepEqual(localizar(original, 'es').productos, [chompa, plato]);
});

test('en inglés se ven las traducciones y las direcciones en inglés', () => {
  usarIdioma('en');
  const [sweater] = ingles.productos;
  assert.match(tarjeta(sweater), /href="\/en\/products\/chompa\/"[\s\S]*Sweater[\s\S]*From S\/ 110\.50/);
  assert.equal(opciones(sweater, sweater.variantes[0]), 'Red, size S');
  assert.equal(sweater.variantes[0].alt, 'Sweater in red, size S');
  assert.match(ficha(ingles, sweater, sweater.variantes[0]), /Add to bag/);
  assert.equal(listado(ingles).titulo, 'All products');
});

test('lo que no está traducido se ve en español', () => {
  assert.equal(ingles.productos[1].nombre, 'Plato');
  assert.equal(ingles.categorias[0].nombre, 'Ropa');
});

test('si dos colores se traducen igual, quedan en español para poder elegirlos', () => {
  const variantes = chompa.variantes.map((v) => ({ ...v, en: { color: 'Red' } }));
  const { productos: [p] } = localizar({ ...catalogo, productos: [{ ...chompa, variantes }] }, 'en');
  assert.deepEqual(p.variantes.map((v) => v.color), ['Rojo', 'Rojo', 'Azul']);
});

test('un pedido hecho en inglés llega en español', () => {
  usarIdioma('en');
  const [producto] = ingles.productos;
  const mensaje = mensajePedido([{ sku: 'CHOMPA-ROJO-S', cantidad: 1, producto, variante: producto.variantes[0], subtotal: 120 }], { nombre: 'Ann', lugar: 'Lima' });
  assert.match(mensaje, /1 × Chompa \(Rojo, talla S\): S\/ 120\n {3}Código: CHOMPA-ROJO-S/);
  assert.match(mensaje, /El cliente usa la web en inglés/);
  assert.doesNotMatch(mensaje, /Sweater|Red|size/);
});

test('cada página en inglés existe, y ninguna enlaza por error a una en español', () => {
  const carpeta = new URL('../en/', import.meta.url);
  const archivos = readdirSync(carpeta);
  for (const { es, en } of Object.values(rutas)) {
    if (es !== en) assert.ok(archivos.includes(en === '/en/' ? 'index.html' : en.replace('/en/', '')), en);
  }
  for (const archivo of archivos) {
    const html = readFileSync(new URL(archivo, carpeta), 'utf8');
    assert.match(html, /<html lang="en">/, archivo);
    const enEspanol = [...html.matchAll(/<a [^>]*href="(\/(?!en\/)[^"]*)"[^>]*>/g)].filter(([enlace]) => !enlace.includes('hreflang="es"'));
    assert.deepEqual(enEspanol.map(([, ruta]) => ruta), [], archivo);
  }
});
