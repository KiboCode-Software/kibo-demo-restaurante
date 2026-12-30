import { cabanas } from './datos.js';
import { calendario, otroMes, primerDia } from './calendario.js';
import { alCambiar, guardar, leer, reiniciar } from './memoria.js';
import { aFecha, aIso, cuenta, enPalabras, estaLibre, noches, ocupadas, pesos, sumar, total } from './reservas.js';

const $ = (id) => document.getElementById(id);
const hoy = aIso(new Date());
const ultimo = sumar(hoy, 180);
let cual = cabanas[0].id;
let mes = primerDia(hoy);
// El nombre y la nota los escribe quien reserva: se muestran como texto, nunca como HTML.
const seguro = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

$('cual').innerHTML = cabanas.map((c) => `<label><input type="radio" name="cabana" value="${c.id}" ${c.id === cual ? 'checked' : ''}><span>${c.nombre}</span></label>`).join('');

/** Noches de reservas confirmadas: se liberan cancelando la reserva, no desde el calendario. */
const confirmadas = (estado) => new Set(estado.solicitudes.filter((s) => s.estado === 'confirmada' && s.cabana === cual).flatMap((s) => noches(s.llegada, s.salida)));

function tarjeta(s, estado) {
  const c = cabanas.find((x) => x.id === s.cabana);
  const choca = c && s.estado === 'nueva' && !estaLibre(s.llegada, s.salida, ocupadas(s.cabana, estado, hoy));
  const n = c ? noches(s.llegada, s.salida).length : 0;
  const datos = c
    ? `Cabaña ${c.nombre}, del ${enPalabras(s.llegada)} al ${enPalabras(s.salida)}.<br>${n === 1 ? '1 noche' : `${n} noches`}, ${pesos(total(c, s.llegada, s.salida))}`
    : `Mesa para el ${enPalabras(s.dia)}, ${s.hora}`;
  const pedido = cuenta(s.platos);
  const boton = (hace, texto, claro) => `<button type="button" class="boton chico ${claro ? 'claro' : ''}" data-id="${s.id}" data-hace="${hace}">${texto}</button>`;
  const acciones = s.estado === 'nueva' ? `${choca ? '' : boton('confirmada', 'Confirmar')}${boton('rechazada', 'Rechazar', true)}` : s.estado === 'confirmada' ? boton('rechazada', 'Cancelar reserva', true) : '';
  return `<article class="solicitud"><header><h3>${seguro(s.nombre)}</h3><span class="estado ${s.estado}">${s.estado[0].toUpperCase()}${s.estado.slice(1)}</span></header>
    <p>${datos}</p><p>${s.personas === 1 ? '1 persona' : `${s.personas} personas`}${s.celular ? `, <a href="tel:+57${s.celular}">${s.celular}</a>` : ''}${s.ejemplo ? ' (ejemplo)' : ''}</p>
    ${pedido.unidades ? `<ul class="comanda">${pedido.lineas.map((l) => `<li><b>${l.n}</b> ${l.nombre}</li>`).join('')}</ul><p>Cuenta estimada: ${pesos(pedido.valor)}</p>` : ''}
    ${s.nota ? `<p>Nota: ${seguro(s.nota)}</p>` : ''}${choca ? '<p class="error">Estas fechas ya están ocupadas.</p>' : ''}
    ${acciones ? `<div class="acciones">${acciones}</div>` : ''}</article>`;
}

/** Tablero: una fila por cabaña y una columna por noche. */
function tablero(estado) {
  const dias = Array.from({ length: 30 }, (_, i) => sumar(hoy, i));
  const con = (c, tipo) => new Set(estado.solicitudes.filter((s) => s.cabana === c.id && s.estado === tipo).flatMap((s) => noches(s.llegada, s.salida)));
  const filas = cabanas.map((c) => {
    const si = con(c, 'confirmada'), espera = con(c, 'nueva'), no = ocupadas(c.id, estado, hoy);
    return `<tr><th scope="row">${c.nombre}</th>${dias.map((d) => { const e = si.has(d) ? 'reservado' : no.has(d) ? 'bloqueado' : espera.has(d) ? 'pendiente' : ''; const voz = { reservado: 'confirmada', bloqueado: 'bloqueada', pendiente: 'por responder' }[e] ?? 'libre'; return `<td class="${e}" title="${enPalabras(d)}: ${voz}"><span class="oculto">${voz}</span></td>`; }).join('')}</tr>`;
  }).join('');
  $('rejilla').innerHTML = `<table><thead><tr><td></td>${dias.map((d) => `<th scope="col">${aFecha(d).getDate()}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table>`;
  const nuevas = estado.solicitudes.filter((s) => s.estado === 'nueva').length;
  const firmes = estado.solicitudes.filter((s) => s.estado === 'confirmada' && s.cabana);
  const plata = firmes.reduce((t, s) => t + total(cabanas.find((c) => c.id === s.cabana), s.llegada, s.salida), 0);
  const n = firmes.reduce((t, s) => t + noches(s.llegada, s.salida).length, 0);
  $('resumen').textContent = `${nuevas === 0 ? 'Nada por responder' : nuevas === 1 ? '1 solicitud por responder' : `${nuevas} solicitudes por responder`}. ${n === 1 ? '1 noche confirmada' : `${n} noches confirmadas`} por ${pesos(plata)}.`;
}

function pintar(foco) {
  const estado = leer();
  tablero(estado);
  $('solicitudes').innerHTML = estado.solicitudes.map((s) => tarjeta(s, estado)).join('') || '<div class="vacio"><p>Todavía no hay solicitudes. Haz una reserva en la web y aparecerá aquí.</p><a class="boton" href="/#reservar">Hacer una reserva de prueba</a></div>';
  const dias = ocupadas(cual, estado, hoy);
  const fijas = confirmadas(estado);
  $('calendario').innerHTML = calendario(mes, {
    ver: (d) => ({ clase: dias.has(d) ? 'ocupado' : '', activo: d >= hoy && d <= ultimo && !fijas.has(d), marcado: dias.has(d), voz: fijas.has(d) ? 'reservado' : dias.has(d) ? 'bloqueado' : 'libre' }),
    atras: mes > primerDia(hoy),
    adelante: mes < primerDia(ultimo),
  });
  if (foco) document.querySelector(foco)?.focus({ preventScroll: true });
}

$('solicitudes').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hace]');
  if (!b) return;
  const estado = leer();
  const s = estado.solicitudes.find((x) => String(x.id) === b.dataset.id);
  if (!s) return pintar();
  if (b.dataset.hace === 'confirmada' && s.tipo === 'cabana' && !estaLibre(s.llegada, s.salida, ocupadas(s.cabana, estado, hoy))) return pintar();
  s.estado = b.dataset.hace;
  guardar(estado);
  if (s.cabana) {
    cual = s.cabana;
    mes = primerDia(s.llegada);
    document.querySelector(`[name=cabana][value=${cual}]`).checked = true;
  }
  $('aviso').textContent = `Reserva de ${s.nombre}: ${s.estado}.`;
  pintar(`[data-id="${s.id}"]`);
});
$('calendario').addEventListener('click', (e) => {
  const f = e.target.closest('[data-mes]');
  if (f) {
    mes = otroMes(mes, Number(f.dataset.mes));
    return pintar(`[data-mes="${f.dataset.mes}"]`);
  }
  const dia = e.target.closest('[data-dia]')?.dataset.dia;
  if (!dia) return;
  const estado = leer();
  estado.cambios[`${cual}|${dia}`] = !ocupadas(cual, estado, hoy).has(dia);
  guardar(estado);
  pintar(`[data-dia="${dia}"]`);
});
$('cual').addEventListener('change', (e) => { cual = e.target.value; pintar(); });
$('reiniciar').addEventListener('click', () => {
  reiniciar();
  $('aviso').textContent = 'Se borraron las pruebas y volvieron los ejemplos.';
  pintar();
});
alCambiar(() => pintar());
pintar();
