import test from 'node:test';
import assert from 'node:assert/strict';
import { cabanas, carta, recorrido } from '../src/datos.js';
import { nuevo } from '../src/memoria.js';
import { abierto, celular, estaLibre, horasDeMesa, mensaje, noches, ocupadas, pesos, sumar, total } from '../src/reservas.js';

const hoy = '2027-01-04'; // lunes
const vacio = () => ({ inicio: hoy, solicitudes: [], cambios: {} });
const neblina = cabanas[0];

test('la noche de salida no se cuenta y cruza meses', () => {
  assert.deepEqual(noches('2027-01-30', '2027-02-01'), ['2027-01-30', '2027-01-31']);
  assert.equal(sumar('2027-12-31', 1), '2028-01-01');
});
test('viernes y sábado valen más', () => {
  assert.equal(total(neblina, '2027-01-07', '2027-01-10'), neblina.semana + 2 * neblina.finde);
});
test('no deja reservar sobre una noche ocupada, pero sí salir ese día', () => {
  const dias = ocupadas('neblina', vacio(), hoy); // ocupada desde el 6
  assert.equal(estaLibre('2027-01-05', '2027-01-06', dias), true);
  assert.equal(estaLibre('2027-01-05', '2027-01-07', dias), false);
  assert.equal(estaLibre('2027-01-05', '2027-01-05', dias), false);
});
test('solo una solicitud confirmada ocupa el calendario', () => {
  const e = vacio();
  e.solicitudes.push({ tipo: 'cabana', cabana: 'neblina', llegada: '2027-01-18', salida: '2027-01-20', estado: 'nueva' });
  assert.equal(ocupadas('neblina', e, hoy).has('2027-01-18'), false);
  e.solicitudes[0].estado = 'confirmada';
  const d = ocupadas('neblina', e, hoy);
  assert.deepEqual([d.has('2027-01-19'), d.has('2027-01-20')], [true, false]);
});
test('el panel puede bloquear y liberar días', () => {
  const e = vacio();
  e.cambios = { 'neblina|2027-01-06': false, 'neblina|2027-01-25': true, 'colibri|2027-01-26': true };
  const d = ocupadas('neblina', e, hoy);
  assert.deepEqual([d.has('2027-01-06'), d.has('2027-01-25'), d.has('2027-01-26')], [false, true, false]);
});
test('los lunes no hay mesas y la última hora deja tiempo de cenar', () => {
  assert.deepEqual(horasDeMesa(hoy), []);
  assert.equal(horasDeMesa('2027-01-10').at(-1), '4:30 p. m.');
  assert.equal(horasDeMesa('2027-01-10')[0], '12:00 p. m.');
});
test('el mensaje lleva todos los datos', () => {
  const m = mensaje({ tipo: 'cabana', cabana: 'neblina', llegada: '2027-01-07', salida: '2027-01-09', personas: 2, nombre: 'Ana', nota: '' });
  assert.match(m, /Noches: 2/);
  assert.match(m, /\$430\.000/);
  assert.doesNotMatch(m, /Nota/);
  assert.equal(pesos(1190000), '$1.190.000');
});
test('acepta celulares colombianos con espacios o indicativo', () => {
  assert.equal(celular('300 555 01 23'), '3005550123');
  assert.equal(celular('+57 300-555-0123'), '3005550123');
  assert.deepEqual(['', '12345', '6045550123', '30055501234'].map(celular), ['', '', '', '']);
});
test('dice si está abierto y cuándo vuelve a abrir', () => {
  assert.deepEqual(abierto(5, 21.5), { si: true, texto: 'Abierto hasta las 10 p. m.' });
  assert.deepEqual(abierto(5, 22), { si: false, texto: 'Abrimos el sábado a las 12 m.' });
  assert.deepEqual(abierto(3, 9), { si: false, texto: 'Hoy abrimos a las 12 m.' });
  assert.deepEqual(abierto(0, 19), { si: false, texto: 'Abrimos el martes a las 12 m.' });
});
test('los ejemplos no se pisan entre sí ni con los días ocupados', () => {
  const { solicitudes } = nuevo(hoy);
  for (const s of solicitudes) {
    const otras = { inicio: hoy, cambios: {}, solicitudes: solicitudes.filter((x) => x !== s) };
    assert.equal(estaLibre(s.llegada, s.salida, ocupadas(s.cabana, otras, hoy)), true, s.nombre);
    assert.ok(s.personas <= cabanas.find((c) => c.id === s.cabana).personas);
  }
});
test('las fotos y los destinos que nombran los datos existen', async () => {
  const { existsSync } = await import('node:fs');
  const hay = (n) => existsSync(new URL(`../src/fotos/${n}.webp`, import.meta.url)) && existsSync(new URL(`../src/fotos/${n}-m.webp`, import.meta.url));
  carta.flatMap((g) => g.platos).filter((p) => p.foto).forEach((p) => assert.ok(hay(p.foto), p.foto));
  cabanas.forEach((c) => c.fotos.forEach((_, i) => assert.ok(hay(`${c.id}-${i + 1}`), c.id)));
  recorrido.filter((r) => r.ir && r.ir !== 'mesa').forEach((r) => assert.ok(cabanas.some((c) => c.id === r.ir), r.ir));
});
