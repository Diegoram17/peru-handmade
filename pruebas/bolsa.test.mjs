import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { almacen } from './preparar.mjs';
import { agregar, cambiar, leer, MAXIMO, total, vaciar } from '../js/carrito.js';

const CLAVE = 'peru-handmade:bolsa'; // si cambia, los clientes pierden la bolsa que ya tenían guardada

beforeEach(() => almacen.clear());

test('empieza vacía', () => {
  assert.deepEqual(leer(), []);
  assert.equal(total(), 0);
});

test('agregar la misma variante suma, y otra variante va aparte', () => {
  agregar('A', 1);
  agregar('A', 2);
  agregar('B', 1);
  assert.deepEqual(leer(), [{ sku: 'A', cantidad: 3 }, { sku: 'B', cantidad: 1 }]);
  assert.equal(total(), 4);
  assert.deepEqual(JSON.parse(almacen.getItem(CLAVE)), leer());
});

test('no pasa del máximo por variante', () => {
  agregar('A', MAXIMO - 1);
  agregar('A', 5);
  assert.equal(total(), MAXIMO);
});

test('con cantidad 0 se quita, y vaciar quita todo', () => {
  agregar('A', 2);
  agregar('B', 1);
  cambiar('A', 0);
  assert.deepEqual(leer(), [{ sku: 'B', cantidad: 1 }]);
  vaciar();
  assert.deepEqual(leer(), []);
});

test('ignora datos dañados en el navegador', () => {
  almacen.setItem(CLAVE, '{"mal');
  assert.deepEqual(leer(), []);
  almacen.setItem(CLAVE, JSON.stringify([null, { sku: 'A', cantidad: -1 }, { sku: 'B', cantidad: 1.5 }, { cantidad: 2 }, { sku: 'C', cantidad: 2 }]));
  assert.deepEqual(leer(), [{ sku: 'C', cantidad: 2 }]);
});

test('avisa a la página cuando cambia, y devuelve false si no se pudo guardar', () => {
  let avisos = 0;
  const contar = () => { avisos += 1; };
  addEventListener('bolsa', contar);
  assert.equal(agregar('A', 1), true);
  almacen.lleno = true;
  assert.equal(agregar('A', 1), false);
  removeEventListener('bolsa', contar);
  assert.equal(avisos, 1);
  assert.equal(total(), 1);
});
