import { cabanas, carta } from './datos.js';
import { calendario, otroMes, primerDia } from './calendario.js';
import { cabana as dibujo, portada } from './escena.js';
import { alCambiar, guardar, leer } from './memoria.js';
import { aIso, enPalabras, estaLibre, horasDeMesa, mensaje, noches, ocupadas, pesos, sumar, total } from './reservas.js';

const $ = (id) => document.getElementById(id);
const hoy = aIso(new Date());
const ultimo = sumar(hoy, 180);
const r = { tipo: 'cabana', cabana: cabanas[0].id, llegada: '', salida: '', dia: '', mes: primerDia(hoy) };
const actual = () => cabanas.find((c) => c.id === r.cabana);

$('paisaje').innerHTML = portada();
$('platos').innerHTML = carta.map((g) => `<div class="grupo"><h3>${g.grupo}</h3><ul>${g.platos.map((p) => `<li><div><strong>${p.nombre}</strong><span>${p.detalle}</span></div><b>${pesos(p.precio)}</b></li>`).join('')}</ul></div>`).join('');
$('lista-cabanas').innerHTML = cabanas.map((c) => `<article><div class="lamina">${dibujo(c.cielo, c.nombre)}</div><div class="ficha"><h3>${c.nombre}</h3><p>${c.detalle}</p><p class="precio"><b>${pesos(c.semana)}</b> por noche<br><span>${pesos(c.finde)} viernes y sábado</span></p><p>Hasta ${c.personas} personas</p><a class="boton claro" href="#reservar" data-ir="${c.id}">Ver fechas</a></div></article>`).join('');
$('cual').innerHTML = cabanas.map((c) => `<label><input type="radio" name="cabana" value="${c.id}"><span>${c.nombre}</span></label>`).join('');

function ver(dia) {
  const fuera = dia < hoy || dia > ultimo;
  if (r.tipo === 'mesa') {
    const cerrado = !horasDeMesa(dia).length;
    const elegido = dia === r.dia;
    return { clase: `${cerrado ? 'ocupado' : ''} ${elegido ? 'punta' : ''}`, activo: !fuera && !cerrado, marcado: elegido, voz: cerrado ? 'cerrado' : 'disponible' };
  }
  const dias = ocupadas(r.cabana, leer(), hoy);
  const punta = dia === r.llegada || dia === r.salida;
  const dentro = r.salida && dia > r.llegada && dia < r.salida;
  // Un día ocupado aún sirve como salida si las noches anteriores están libres.
  const sale = r.llegada && !r.salida && estaLibre(r.llegada, dia, dias);
  const ocupado = dias.has(dia);
  return { clase: `${ocupado && !punta ? 'ocupado' : ''} ${punta ? 'punta' : ''} ${dentro ? 'dentro' : ''} ${sale && ocupado ? 'sale' : ''}`, activo: !fuera && (!ocupado || sale), marcado: punta || dentro, voz: dia === r.llegada ? 'llegada' : dia === r.salida ? 'salida' : ocupado ? (sale ? 'solo salida' : 'ocupado') : 'libre' };
}

function pintarCalendario(foco) {
  $('calendario').innerHTML = calendario(r.mes, { ver, atras: r.mes > primerDia(hoy), adelante: r.mes < primerDia(ultimo) });
  if (foco) $('calendario').querySelector(foco)?.focus({ preventScroll: true });
}
function opciones(select, lista, texto = (x) => x) {
  const antes = select.value;
  select.innerHTML = lista.map((x) => `<option value="${x}">${texto(x)}</option>`).join('');
  if (lista.map(String).includes(antes)) select.value = antes;
}
function pintar(foco) {
  const esCabana = r.tipo === 'cabana';
  document.querySelectorAll('[data-solo]').forEach((e) => { e.hidden = e.dataset.solo !== r.tipo; });
  document.querySelector(`[name=tipo][value=${r.tipo}]`).checked = true;
  document.querySelector(`[name=cabana][value=${r.cabana}]`).checked = true;
  opciones($('personas'), Array.from({ length: esCabana ? actual().personas : 12 }, (_, i) => i + 1), (n) => (n === 1 ? '1 persona' : `${n} personas`));
  opciones($('hora'), r.dia ? horasDeMesa(r.dia) : []);
  $('hora').disabled = !r.dia;
  $('leyenda').textContent = esCabana ? 'Los días tachados están ocupados.' : 'Los lunes está cerrado.';
  if (esCabana) {
    const n = r.salida ? noches(r.llegada, r.salida).length : 0;
    $('seleccion').textContent = !r.llegada ? 'Elige el día de llegada.' : !r.salida ? `Llegas el ${enPalabras(r.llegada)}. Ahora elige la salida.` : `Del ${enPalabras(r.llegada)} al ${enPalabras(r.salida)}.`;
    $('total').innerHTML = n ? `<b>${pesos(total(actual(), r.llegada, r.salida))}</b> ${n === 1 ? '1 noche' : `${n} noches`}` : '';
  } else {
    $('seleccion').textContent = r.dia ? `Mesa para el ${enPalabras(r.dia)}.` : 'Elige el día.';
    $('total').textContent = 'Sin costo';
  }
  pintarCalendario(foco);
}
function cambiar(tipo, id) {
  r.tipo = tipo;
  if (id && id !== r.cabana) Object.assign(r, { cabana: id, llegada: '', salida: '' });
  $('error').textContent = '';
  pintar();
}

$('calendario').addEventListener('click', (e) => {
  const flecha = e.target.closest('[data-mes]');
  if (flecha) { r.mes = otroMes(r.mes, Number(flecha.dataset.mes)); return pintarCalendario(`[data-mes="${flecha.dataset.mes}"]`); }
  const dia = e.target.closest('[data-dia]')?.dataset.dia;
  if (!dia) return;
  if (r.tipo === 'mesa') r.dia = dia;
  else if (r.llegada && !r.salida && estaLibre(r.llegada, dia, ocupadas(r.cabana, leer(), hoy))) r.salida = dia;
  else Object.assign(r, { llegada: ocupadas(r.cabana, leer(), hoy).has(dia) ? '' : dia, salida: '' });
  $('error').textContent = '';
  pintar(`[data-dia="${dia}"]`);
});
$('formulario').addEventListener('change', (e) => {
  if (e.target.name === 'tipo') cambiar(e.target.value);
  if (e.target.name === 'cabana') cambiar('cabana', e.target.value);
});
document.addEventListener('click', (e) => {
  const ir = e.target.closest('[data-ir]')?.dataset.ir;
  if (ir) cambiar(ir === 'mesa' ? 'mesa' : 'cabana', ir === 'mesa' ? undefined : ir);
});
$('formulario').addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = $('nombre').value.trim();
  const falta = (texto, donde) => { $('error').textContent = texto; donde?.focus(); };
  if (r.tipo === 'cabana' && !r.salida) return falta('Elige en el calendario el día de llegada y el de salida.');
  if (r.tipo === 'mesa' && !r.dia) return falta('Elige en el calendario el día de tu mesa.');
  if (!nombre) return falta('Escribe tu nombre para la reserva.', $('nombre'));
  const estado = leer();
  if (r.tipo === 'cabana' && !estaLibre(r.llegada, r.salida, ocupadas(r.cabana, estado, hoy))) {
    Object.assign(r, { llegada: '', salida: '' });
    pintar();
    return falta('Esas fechas se acaban de ocupar. Elige otras.');
  }
  const base = { id: Date.now(), estado: 'nueva', tipo: r.tipo, nombre, nota: $('nota').value.trim(), personas: Number($('personas').value) };
  const s = r.tipo === 'cabana' ? { ...base, cabana: r.cabana, llegada: r.llegada, salida: r.salida } : { ...base, dia: r.dia, hora: $('hora').value };
  estado.solicitudes.unshift(s);
  guardar(estado);
  $('mensaje').textContent = mensaje(s);
  $('listo').showModal();
  Object.assign(r, { llegada: '', salida: '', dia: '' });
  $('nota').value = '';
  pintar();
});
$('cerrar').addEventListener('click', () => $('listo').close());
alCambiar(() => pintar());
pintar();
$('personas').value = '2';
