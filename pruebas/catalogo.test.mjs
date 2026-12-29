// Lo que llega de Sanity se convierte bien, y un catálogo incompleto no se publica.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { armarCatalogo } from '../scripts/armar-catalogo.mjs';

const color = (nombre, orden, nombreIngles) => ({ nombre, orden, nombreIngles });
const [negro, rojo] = [color('Negro', 1, 'Black'), color('Rojo', 2)];
const [s, l] = [{ nombre: 'S', orden: 1 }, { nombre: 'L', orden: 2 }];
const ejemplo = () => ({
  config: [{ whatsapp: '51900000000', tituloPortada: 'Título', textoPortada: 'Texto' }],
  categorias: [{ slug: { current: 'ropa' }, nombre: 'Ropa', orden: 1 }],
  productos: [{
    slug: 'torito-de-pucara', nombre: 'Torito de Pucará', categoria: 'ropa', publico: 'Varón',
    variantes: [
      { color: rojo, talla: l, precio: 20, disponible: true, foto: 'image-a-1x1-jpg' },
      { color: negro, talla: l, precio: 20, disponible: true, foto: 'image-b-1x1-jpg' },
      { color: negro, talla: s, precio: 10, foto: 'image-c-1x1-jpg' },
    ],
  }],
});
const con = (cambiar) => {
  const crudo = ejemplo();
  cambiar(crudo.productos[0], crudo);
  return armarCatalogo(crudo).errores.join('\n');
};

test('las presentaciones salen por talla y color, con su código, su foto y la portada', () => {
  const { catalogo, errores, fotos } = armarCatalogo(ejemplo());
  assert.deepEqual(errores, []);
  const { variantes } = catalogo.productos[0];
  assert.deepEqual(variantes.map((v) => v.sku), ['TORITO-DE-PUCARA-NEGRO-S', 'TORITO-DE-PUCARA-NEGRO-L', 'TORITO-DE-PUCARA-ROJO-L']);
  assert.deepEqual(variantes.map((v) => v.portada), [false, true, false]);
  assert.equal(variantes[0].disponible, false);
  assert.equal(variantes[0].alt, 'Torito de Pucará en color negro, tamaño S');
  assert.deepEqual(fotos[0], { ref: 'Torito de Pucará · Negro · S', foto: 'productos/torito-de-pucara/negro-s', id: 'image-c-1x1-jpg' });
});

test('lo que falta traducir se avisa, pero no detiene la publicación', () => {
  const { catalogo, errores, sinTraducir } = armarCatalogo(ejemplo());
  assert.deepEqual(errores, []);
  assert.deepEqual(catalogo.productos[0].en, { publico: 'Men' });
  assert.deepEqual(catalogo.productos[0].variantes[0].en, { color: 'Black' });
  assert.ok(sinTraducir.includes('color Rojo'));
  assert.ok(!sinTraducir.some((x) => x.startsWith('talla')));
});

test('un catálogo incompleto se detiene y dice qué corregir', () => {
  assert.match(con((p) => { p.variantes[0].precio = 0; }), /Rojo · L: precio inválido/);
  assert.match(con((p) => { p.variantes[0].foto = null; }), /falta la foto/);
  assert.match(con((p) => { p.variantes[0].talla = null; }), /falta la talla/);
  assert.match(con((p) => { p.variantes[0].color = null; }), /falta el color/);
  assert.match(con((p) => { p.variantes[0].color = negro; }), /está repetida/);
  assert.match(con((p) => { p.variantes = null; }), /ninguna presentación/);
  assert.match(con((p) => { p.categoria = null; }), /falta la categoría/);
  assert.match(con((p) => { p.slug = 'Con Espacio'; }), /falta el enlace/);
  assert.match(con((p, c) => { c.productos.push({ ...p, nombre: 'Otro' }); }), /ya usa el enlace/);
  assert.match(con((p, c) => { c.config = []; }), /falta publicarla/);
  assert.match(con((p, c) => { c.productos = []; }), /no hay productos publicados/);
});
