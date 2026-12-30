// Reglas de reserva, sin tocar la pantalla: se prueban solas en test/.
import { cabanas, horario, negocio, platos } from './datos.js';

const dos = (n) => String(n).padStart(2, '0');
export const aIso = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
// Mediodía: así un cambio de hora nunca mueve el día.
export const aFecha = (iso) => new Date(`${iso}T12:00:00`);
export const sumar = (iso, dias) => {
  const d = aFecha(iso);
  d.setDate(d.getDate() + dias);
  return aIso(d);
};
export const pesos = (n) => `$${String(n).replace(/\B(?=(\d{3})+$)/g, '.')}`;
export const enPalabras = (iso) =>
  aFecha(iso).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

/** Noches entre la llegada y la salida. El día de salida no cuenta. */
export function noches(llegada, salida) {
  const lista = [];
  for (let d = llegada; d < salida; d = sumar(d, 1)) lista.push(d);
  return lista;
}

export function ocupadas(id, estado, hoy) {
  const cabana = cabanas.find((c) => c.id === id);
  const dias = new Set(cabana.ocupadas.map((n) => sumar(estado.inicio ?? hoy, n)));
  for (const [clave, bloqueado] of Object.entries(estado.cambios)) {
    const [cual, dia] = clave.split('|');
    if (cual === id) bloqueado ? dias.add(dia) : dias.delete(dia);
  }
  for (const s of estado.solicitudes) {
    if (s.tipo === 'cabana' && s.cabana === id && s.estado === 'confirmada') noches(s.llegada, s.salida).forEach((n) => dias.add(n));
  }
  return dias;
}

export const estaLibre = (llegada, salida, dias) => salida > llegada && noches(llegada, salida).every((n) => !dias.has(n));

/** Viernes y sábado se cobran a precio de fin de semana. */
export const total = (cabana, llegada, salida) =>
  noches(llegada, salida).reduce((t, n) => t + ([5, 6].includes(aFecha(n).getDay()) ? cabana.finde : cabana.semana), 0);

/** Horas de llegada para una mesa: cada media hora, hasta hora y media antes del cierre. */
export function horasDeMesa(iso) {
  const abre = horario[aFecha(iso).getDay()];
  if (!abre) return [];
  const lista = [];
  for (let m = abre[0] * 60; m <= abre[1] * 60 - 90; m += 30) {
    const h = Math.floor(m / 60);
    lista.push(`${h > 12 ? h - 12 : h}:${dos(m % 60)} ${h >= 12 ? 'p. m.' : 'a. m.'}`);
  }
  return lista;
}

/** Celular colombiano: diez dígitos que empiezan por 3, con o sin 57. Devuelve '' si no sirve. */
export function celular(texto) {
  const n = String(texto).replace(/\D/g, '').replace(/^57(?=3\d{9}$)/, '');
  return /^3\d{9}$/.test(n) ? n : '';
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hora = (h) => (h === 12 ? '12 m.' : h > 12 ? `${h - 12} p. m.` : `${h} a. m.`);
/** ¿Está abierto el restaurante? `dia` es 0 (domingo) a 6; `h` lleva los minutos como decimal. */
export function abierto(dia, h) {
  const hoy = horario[dia];
  if (hoy && h >= hoy[0] && h < hoy[1]) return { si: true, texto: `Abierto hasta las ${hora(hoy[1])}` };
  if (hoy && h < hoy[0]) return { si: false, texto: `Hoy abrimos a las ${hora(hoy[0])}` };
  let n = 1;
  while (!horario[(dia + n) % 7]) n += 1;
  return { si: false, texto: `Abrimos el ${DIAS[(dia + n) % 7]} a las ${hora(horario[(dia + n) % 7][0])}` };
}

/** Suma y nombra lo pedido: `pedido` es una lista de { id, n }. Lo que ya no esté en la carta se ignora. */
export function cuenta(pedido = []) {
  const lineas = pedido.flatMap(({ id, n }) => { const p = platos.find((x) => x.id === id); return p && n > 0 ? [{ id, n, nombre: p.nombre, valor: p.precio * n }] : []; });
  return { lineas, unidades: lineas.reduce((t, l) => t + l.n, 0), valor: lineas.reduce((t, l) => t + l.valor, 0) };
}

export function mensaje(s) {
  const lineas = [`Hola, ${negocio}. Quiero hacer una reserva.`, ''];
  if (s.tipo === 'cabana') {
    const c = cabanas.find((x) => x.id === s.cabana);
    const n = noches(s.llegada, s.salida).length;
    lineas.push(`Cabaña: ${c.nombre}`, `Llegada: ${enPalabras(s.llegada)}`, `Salida: ${enPalabras(s.salida)}`, `Noches: ${n}`, `Personas: ${s.personas}`, `Total: ${pesos(total(c, s.llegada, s.salida))}`);
  } else lineas.push('Mesa en el restaurante', `Día: ${enPalabras(s.dia)}`, `Hora: ${s.hora}`, `Personas: ${s.personas}`);
  if (s.nota) lineas.push(`Nota: ${s.nota}`);
  const pedido = cuenta(s.platos);
  if (pedido.unidades) lineas.push('', 'Para ir preparando:', ...pedido.lineas.map((l) => `${l.n} x ${l.nombre}`), `Cuenta estimada: ${pesos(pedido.valor)}`);
  lineas.push('', `A nombre de: ${s.nombre}`);
  if (s.celular) lineas.push(`Celular: ${s.celular}`);
  return lineas.join('\n');
}
