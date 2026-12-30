// Reglas de los pedidos a la mesa. Las usan el celular, la cocina y el servidor; se prueban en test/.
import { mesas } from './datos.js';
import { cuenta } from './reservas.js';

/** Orden en que avanza un pedido. `cancelado` puede ocurrir antes de servirse. */
export const siguiente = { nuevo: 'preparando', preparando: 'servido' };
export const puedePasar = (de, a) => (Boolean(a) && siguiente[de] === a) || (a === 'cancelado' && de in siguiente);
export const enVozAlta = { nuevo: 'Enviado a la cocina', preparando: 'En preparación', servido: 'Servido', cancelado: 'Cancelado, consulta con el mesero' };

export const mesaValida = (n) => Number.isInteger(n) && n >= 1 && n <= mesas;

/** Revisa lo que manda un celular y devuelve solo lo que sirve, o null. Nunca se confía en los precios que lleguen. */
export function revisar(d) {
  if (!d || typeof d !== 'object' || !/^[0-9a-f-]{36}$/.test(d.id) || !mesaValida(d.mesa) || !Array.isArray(d.platos) || d.platos.length > 30) return null;
  const juntos = new Map();
  for (const p of d.platos) if (Number.isInteger(p?.n) && p.n > 0) juntos.set(p.id, Math.min(20, (juntos.get(p.id) ?? 0) + p.n));
  const c = cuenta([...juntos].map(([id, n]) => ({ id, n })));
  if (!c.unidades) return null;
  return { id: d.id, mesa: d.mesa, platos: c.lineas.map(({ id, n }) => ({ id, n })), valor: c.valor, nota: String(d.nota ?? '').trim().slice(0, 140) };
}

/** Lo que se cobra en una mesa: todo lo que no se canceló ni se pagó. */
export const porPagar = (pedidos) => pedidos.filter((p) => !['cancelado', 'pagado'].includes(p.estado)).reduce((t, p) => t + p.valor, 0);
