// Reglas de reserva, sin tocar la pantalla: se prueban solas en test/.
import { cabanas, horario, negocio } from './datos.js';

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

export function mensaje(s) {
  const lineas = [`Hola, ${negocio}. Quiero hacer una reserva.`, ''];
  if (s.tipo === 'cabana') {
    const c = cabanas.find((x) => x.id === s.cabana);
    const n = noches(s.llegada, s.salida).length;
    lineas.push(`Cabaña: ${c.nombre}`, `Llegada: ${enPalabras(s.llegada)}`, `Salida: ${enPalabras(s.salida)}`, `Noches: ${n}`, `Personas: ${s.personas}`, `Total: ${pesos(total(c, s.llegada, s.salida))}`);
  } else lineas.push('Mesa en el restaurante', `Día: ${enPalabras(s.dia)}`, `Hora: ${s.hora}`, `Personas: ${s.personas}`);
  if (s.nota) lineas.push(`Nota: ${s.nota}`);
  lineas.push('', `A nombre de: ${s.nombre}`);
  return lineas.join('\n');
}
