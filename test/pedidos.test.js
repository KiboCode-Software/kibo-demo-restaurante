import test from 'node:test';
import assert from 'node:assert/strict';
import { mesas } from '../src/datos.js';
import { mesaValida, porPagar, puedePasar, revisar } from '../src/pedidos.js';

const id = '3f2b8c1e-0000-4000-8000-000000000001';
test('el servidor calcula el valor y descarta lo que no conoce', () => {
  const p = revisar({ id, mesa: 4, valor: 1, estado: 'pagado', platos: [{ id: 'trucha', n: 2, precio: 1 }, { id: 'trucha', n: 1 }, { id: 'raro', n: 1 }], nota: `  ${'x'.repeat(300)}` });
  assert.deepEqual(p, { id, mesa: 4, platos: [{ id: 'trucha', n: 3 }], valor: 144000, nota: 'x'.repeat(140) });
});
test('rechaza pedidos vacíos, dañados o de mesas que no existen', () => {
  const platos = [{ id: 'cafe', n: 1 }];
  for (const d of [null, 'hola', {}, { id: 'corto', mesa: 1, platos }, { id, mesa: 0, platos }, { id, mesa: mesas + 1, platos }, { id, mesa: '1', platos }, { id, mesa: 1, platos: [] }, { id, mesa: 1, platos: [{ id: 'cafe', n: -2 }, null] }, { id, mesa: 1, platos: [{ id: 'cafe', n: 1.5 }] }]) assert.equal(revisar(d), null);
  assert.deepEqual([mesaValida(1), mesaValida(NaN)], [true, false]);
});
test('un pedido avanza en orden y solo se cancela antes de servirse', () => {
  assert.deepEqual([puedePasar('nuevo', 'preparando'), puedePasar('preparando', 'servido'), puedePasar('preparando', 'cancelado')], [true, true, true]);
  assert.deepEqual([puedePasar('nuevo', 'servido'), puedePasar('servido', 'cancelado'), puedePasar('servido', undefined), puedePasar('pagado', 'nuevo')], [false, false, false, false]);
});
test('la mesa no paga lo cancelado ni lo ya pagado', () => {
  assert.equal(porPagar([{ estado: 'nuevo', valor: 5 }, { estado: 'servido', valor: 7 }, { estado: 'cancelado', valor: 11 }, { estado: 'pagado', valor: 13 }]), 12);
});
