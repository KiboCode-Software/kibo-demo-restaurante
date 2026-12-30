// Todo se guarda solo en este navegador. En una web real iría a un servidor.
import { ejemplos } from './datos.js';
import { aIso, sumar } from './reservas.js';
const CLAVE = 'balcon-del-yarumo';
let respaldo = null; // si el navegador no deja guardar, dura lo que dure la página
export function nuevo(hoy = aIso(new Date())) {
  const solicitudes = ejemplos.map(({ desde, noches, ...e }, i) => ({ id: i + 1, ejemplo: true, ...e, llegada: sumar(hoy, desde), salida: sumar(hoy, desde + noches) }));
  return { inicio: hoy, solicitudes, cambios: {} };
}

export function leer() {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE));
    // Pasados 20 días se empieza de cero, para que el calendario siga teniendo ejemplos.
    if (e && Array.isArray(e.solicitudes) && e.cambios && e.inicio > sumar(aIso(new Date()), -20)) return e;
  } catch { /* datos dañados o sin permiso: se empieza de cero */ }
  return respaldo ?? nuevo();
}
export function guardar(estado) {
  respaldo = estado;
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sigue en memoria */ }
}
/** Vuelve a los ejemplos y borra lo que se haya probado. */
export function reiniciar() { guardar(nuevo()); }
export const alCambiar = (fn) => addEventListener('storage', (e) => e.key === CLAVE && fn());
