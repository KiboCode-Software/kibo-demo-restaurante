import { aFecha, aIso } from './reservas.js';
const DIAS = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
export const primerDia = (iso) => `${iso.slice(0, 7)}-01`;
export const otroMes = (mes, n) => {
  const d = aFecha(mes);
  d.setMonth(d.getMonth() + n);
  return aIso(d);
};

/** Dibuja un mes. `ver(dia)` dice clases, si se puede tocar y qué lee un lector de pantalla. */
export function calendario(mes, { ver, atras, adelante }) {
  const d = aFecha(mes);
  const titulo = d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
  const vacios = (d.getDay() + 6) % 7;
  let celdas = '<span></span>'.repeat(vacios);
  while (aIso(d).slice(0, 7) === mes.slice(0, 7)) {
    const dia = aIso(d);
    const { clase, activo, voz, marcado } = ver(dia);
    celdas += `<button type="button" class="dia ${clase}" data-dia="${dia}" aria-label="${d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}, ${voz}" aria-pressed="${Boolean(marcado)}" ${activo ? '' : 'disabled'}>${d.getDate()}</button>`;
    d.setDate(d.getDate() + 1);
  }
  return `<div class="mes-cabeza"><button type="button" class="flecha" data-mes="-1" aria-label="Mes anterior" ${atras ? '' : 'disabled'}>←</button><strong aria-live="polite">${titulo}</strong><button type="button" class="flecha" data-mes="1" aria-label="Mes siguiente" ${adelante ? '' : 'disabled'}>→</button></div><div class="semana" aria-hidden="true">${DIAS.map((x) => `<span>${x}</span>`).join('')}</div><div class="dias">${celdas}</div>`;
}
