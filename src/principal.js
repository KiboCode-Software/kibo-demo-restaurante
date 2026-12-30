import { cabanas, carta, planes, platos, recorrido, servidos } from './datos.js';
import { calendario, otroMes, primerDia } from './calendario.js';
import { foto } from './fotos.js';
import { alCambiar, guardar, leer } from './memoria.js';
import { animar } from './movimiento.js';
import { abierto, aIso, celular, cuenta, enPalabras, estaLibre, horasDeMesa, mensaje, noches, ocupadas, pesos, sumar, total } from './reservas.js';

const $ = (id) => document.getElementById(id);
const hoy = aIso(new Date());
const ultimo = sumar(hoy, 180);
const r = { tipo: 'cabana', cabana: cabanas[0].id, llegada: '', salida: '', dia: '', mes: primerDia(hoy) };
const actual = () => cabanas.find((c) => c.id === r.cabana);

// Contenido que sale de datos.js
const plato = (id) => platos.find((p) => p.id === id);
const fotoDe = (p, sizes, alt = '') => foto(p.id, alt, p.apaisada ? { ancho: 1600, alto: 960, sizes } : { ancho: 1200, alto: 1500, sizes });
const mas = (p, clase, texto = '') => `<button type="button" class="${clase}" data-pedir="${p.id}" aria-label="Agregar ${p.nombre}"><span>${texto}</span></button>`;
$('rueda').innerHTML = servidos.map((id, i) => `<div class="puesto" data-i="${i}"><i></i>${foto(`mesa-${id}`, '', { ancho: 1040, alto: 1040, sizes: '(max-width: 860px) 84vw, 68vh' })}</div>`).join('');
$('servidos').innerHTML = servidos.map(plato).map((p) => `<article><h3>${p.nombre}</h3><p>${p.cuento}</p><p class="vale">${pesos(p.precio)}</p>${mas(p, 'boton', 'Agregar a mi mesa')}</article>`).join('');
$('platos').innerHTML = carta.map((g, i) => `<section class="grupo" data-grupo="${i}"><h3>${g.grupo}</h3><ul>${g.platos.map((p) => `<li class="${p.apaisada ? 'apaisada' : ''}" ${p.carne ? 'data-carne' : ''}>
  <button type="button" class="ver-plato" data-plato="${p.id}" aria-haspopup="dialog"><span class="plato-foto">${fotoDe(p, p.apaisada ? '(max-width: 860px) 110px, 50vw' : '(max-width: 860px) 110px, 26vw')}</span><span class="plato-texto"><strong>${p.nombre}</strong><span>${p.detalle}</span><b>${pesos(p.precio)}</b></span></button>${mas(p, 'mas')}</li>`).join('')}</ul></section>`).join('');
$('filtros').querySelector('fieldset').insertAdjacentHTML('beforeend', ['Todo', ...carta.map((g) => g.grupo)].map((g, i) => `<label><input type="radio" name="grupo" value="${i - 1}" ${i ? '' : 'checked'}><span>${g}</span></label>`).join(''));
$('paradas').innerHTML = recorrido.map((p, i) => `<article class="${i ? '' : 'activa'}" data-parada="${i}"><p class="reloj">${p.hora}</p><h2>${p.nombre}</h2><p>${p.texto}</p>${p.ir ? `<a class="boton" href="#reservar" data-ir="${p.ir}">${p.boton}</a>` : ''}</article>`).join('');
$('horas').innerHTML = recorrido.map((p, i) => `<button type="button" data-hora="${i}" ${i ? '' : 'aria-current="step"'}><span>${p.nombre}</span><i></i></button>`).join('');
$('etiquetas').innerHTML = recorrido.map((p, i) => (p.lugar ? `<button type="button" data-hora="${i}" data-lugar="${p.lugar}">${p.nombre}</button>` : '')).join('');
$('lista-cabanas').innerHTML = cabanas.map((c) => `<article class="casa ${c.id}"><div class="casa-dentro">
  <div class="casa-fotos" data-cabana="${c.id}">${c.fotos.map((alt, i) => `<button type="button" class="${i ? 'chica' : 'grande'}" data-foto="${i}" ${i ? `aria-label="Ampliar: ${alt}"` : `tabindex="-1" aria-label="${alt}"`}>${foto(`${c.id}-${i + 1}`, alt, i ? { ancho: 1300, alto: 1300, sizes: '(max-width: 860px) 60vw, 45vw' } : { ancho: 2000, alto: 1336, sizes: '(max-width: 860px) 100vw, 62vw' })}</button>`).join('')}</div>
  <div class="ficha"><h3>${c.nombre}</h3><p>${c.detalle}</p><ul>${c.servicios.map((s) => `<li>${s}</li>`).join('')}</ul>
  <p class="precio"><b>${pesos(c.semana)}</b> por noche<br><span>${pesos(c.finde)} viernes y sábado. Hasta ${c.personas} personas.</span></p><a class="boton" href="#reservar" data-ir="${c.id}">Ver fechas</a></div></div></article>`).join('');
$('tira').insertAdjacentHTML('beforeend', planes.map((p) => `<article class="plan"><div class="plan-foto">${foto(p.foto, p.alt, ['ave', 'cosecha'].includes(p.foto) ? { ancho: 1300, alto: 1700, sizes: '(max-width: 860px) 80vw, 40vw' } : { ancho: 2000, alto: 1336, sizes: '(max-width: 860px) 80vw, 50vw' })}</div><h3>${p.nombre}</h3><p>${p.texto}</p><p class="dato">${p.dato}</p></article>`).join(''));
$('cual').innerHTML = cabanas.map((c) => `<label><input type="radio" name="cabana" value="${c.id}"><span>${c.nombre} <small>${c.personas} pers.</small></span></label>`).join('');
$('boleta-foto').innerHTML = [...cabanas.map((c) => [c.id, `${c.id}-1`]), ['mesa', 'costilla']].map(([id, n]) => foto(n, '', { ancho: id === 'mesa' ? 1200 : 2000, alto: id === 'mesa' ? 1500 : 1336, sizes: '460px', clase: `de-${id}` })).join('');

// La hora de Colombia, esté donde esté quien visita.
const [dia, h, m] = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Bogota', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).filter((p) => p.type !== 'literal').map((p) => p.value);
const ahora = abierto(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(dia), Number(h) + Number(m) / 60);
$('estado-hoy').textContent = ahora.texto;
$('estado-hoy').classList.toggle('si', ahora.si);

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

// Lo que se va eligiendo en la carta. Dura lo que dure la visita y viaja con la reserva de mesa.
const pedido = new Map();
const lista = () => [...pedido].map(([id, n]) => ({ id, n }));
const contador = ({ id, n, nombre }) => `<span class="contador"><button type="button" data-pedir="${id}" data-n="-1" aria-label="Quitar ${nombre}">−</button><b>${n}</b><button type="button" data-pedir="${id}" aria-label="Agregar ${nombre}">+</button></span>`;
function pintarPedido() {
  const c = cuenta(lista());
  $('cuenta').hidden = !c.unidades;
  $('cuenta-texto').innerHTML = `<b>${c.unidades} en tu mesa</b> ${pesos(c.valor)}`;
  for (const b of document.querySelectorAll('.mas, .servidos .boton')) {
    const n = pedido.get(b.dataset.pedir) ?? 0;
    b.classList.toggle('puesta', n > 0);
    b.firstElementChild.textContent = b.matches('.mas') ? n || '' : n ? `En tu mesa: ${n}. Agregar otro` : 'Agregar a mi mesa';
    b.setAttribute('aria-label', `Agregar ${plato(b.dataset.pedir).nombre}${n ? `. Llevas ${n}` : ''}`);
  }
}

let enFicha = null;
function pintarDetalle() {
  const p = plato(enFicha), n = pedido.get(p.id) ?? 0, va = plato(p.va);
  $('detalle-pedir').innerHTML = n ? `${contador({ id: p.id, n, nombre: p.nombre })}<span>en tu mesa</span>` : `<button type="button" class="boton" data-pedir="${p.id}">Agregar a mi mesa</button>`;
  $('detalle-va').innerHTML = `${fotoDe(va, '80px')}<span><small>Va bien con</small> ${va.nombre}</span>`;
}
function abrirDetalle(id, desde) {
  const p = plato(id);
  const mostrar = () => {
    enFicha = id;
    $('detalle').innerHTML = `<button type="button" class="cerrar" data-cierra aria-label="Cerrar">✕</button><div class="detalle-foto">${fotoDe(p, '(max-width: 860px) 100vw, 480px')}</div>
      <div class="detalle-texto"><h2 id="detalle-nombre">${p.nombre}</h2><p>${p.detalle}.</p><p>${p.cuento}</p><p class="contiene">${p.contiene.length ? `Contiene ${new Intl.ListFormat('es').format(p.contiene)}.` : 'Sin alérgenos frecuentes entre sus ingredientes.'}</p>
      <p class="vale">${pesos(p.precio)}</p><div class="detalle-pedir" id="detalle-pedir"></div><button type="button" class="va" id="detalle-va" data-plato="${p.va}"></button></div>`;
    pintarDetalle();
    if (!$('detalle').open) $('detalle').showModal();
    $('detalle').scrollTop = 0;
  };
  const img = desde?.querySelector('.plato-foto img');
  if (!img || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return mostrar();
  // La foto de la tarjeta crece hasta ser la de la ficha.
  img.style.viewTransitionName = 'foto-plato';
  document.startViewTransition(() => { img.style.viewTransitionName = ''; mostrar(); $('detalle').querySelector('.detalle-foto img').style.viewTransitionName = 'foto-plato'; })
    .finished.finally(() => { const f = $('detalle').querySelector('.detalle-foto img'); if (f) f.style.viewTransitionName = ''; });
}

function filtrar() {
  const datos = new FormData($('filtros')), cual = Number(datos.get('grupo')), verde = datos.has('verde');
  for (const g of document.querySelectorAll('.grupo')) {
    for (const l of g.querySelectorAll('li')) l.hidden = verde && 'carne' in l.dataset;
    g.hidden = (cual >= 0 && Number(g.dataset.grupo) !== cual) || !g.querySelector('li:not([hidden])');
  }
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
  document.querySelectorAll('#boleta-foto img').forEach((i) => i.classList.toggle('activa', i.classList.contains(`de-${esCabana ? r.cabana : 'mesa'}`)));
  $('boleta-nombre').textContent = esCabana ? `Cabaña ${actual().nombre}` : 'Mesa en el balcón';
  $('leyenda').textContent = esCabana ? 'Los días tachados están ocupados.' : 'Los lunes está cerrado.';
  if (esCabana) {
    const n = r.salida ? noches(r.llegada, r.salida).length : 0;
    $('seleccion').textContent = !r.llegada ? 'Elige el día de llegada.' : !r.salida ? `Llegas el ${enPalabras(r.llegada)}. Ahora elige la salida.` : `Del ${enPalabras(r.llegada)} al ${enPalabras(r.salida)}.`;
    $('total').innerHTML = n ? `<b>${pesos(total(actual(), r.llegada, r.salida))}</b> ${n === 1 ? '1 noche' : `${n} noches`}` : `<b>${pesos(actual().semana)}</b> por noche entre semana`;
  } else {
    $('seleccion').textContent = r.dia ? `Mesa para el ${enPalabras(r.dia)}.` : 'Elige el día.';
    const c = cuenta(lista());
    $('total').innerHTML = c.unidades ? `<b>${pesos(c.valor)}</b> de cuenta estimada. Se paga en el restaurante.` : 'Reservar no tiene costo. Si quieres, <a href="#carta">elige los platos</a> desde ya.';
  }
  $('comanda').innerHTML = esCabana ? '' : cuenta(lista()).lineas.map((l) => `<li><span>${l.nombre}</span>${contador(l)}</li>`).join('');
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
  const b = e.target.closest('[data-pedir]');
  if (b) {
    const id = b.dataset.pedir, n = Math.min(20, (pedido.get(id) ?? 0) + Number(b.dataset.n ?? 1)), donde = b.closest('#comanda, #detalle');
    if (n > 0) pedido.set(id, n); else pedido.delete(id);
    pintarPedido();
    if (donde) {
      if ($('detalle').open) pintarDetalle();
      pintar();
      (donde.querySelector(`[data-pedir="${id}"]${b.dataset.n ? '[data-n]' : ':not([data-n])'}`) ?? donde.querySelector(`[data-pedir="${id}"]`))?.focus({ preventScroll: true });
    } else pintar();
  }
  const p = e.target.closest('[data-plato]');
  if (p) abrirDetalle(p.dataset.plato, p);
  if (e.target.closest('[data-cierra]') || e.target === $('detalle')) $('detalle').close();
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
  const cel = celular($('celular').value);
  if (!cel) return falta('Escribe un celular de 10 dígitos para confirmarte por WhatsApp.', $('celular'));
  const estado = leer();
  if (r.tipo === 'cabana' && !estaLibre(r.llegada, r.salida, ocupadas(r.cabana, estado, hoy))) {
    Object.assign(r, { llegada: '', salida: '' });
    pintar();
    return falta('Esas fechas se acaban de ocupar. Elige otras.');
  }
  const base = { id: Date.now(), estado: 'nueva', tipo: r.tipo, nombre, celular: cel, nota: $('nota').value.trim(), personas: Number($('personas').value) };
  const s = r.tipo === 'cabana' ? { ...base, cabana: r.cabana, llegada: r.llegada, salida: r.salida } : { ...base, dia: r.dia, hora: $('hora').value, platos: lista() };
  estado.solicitudes.unshift(s);
  guardar(estado);
  $('mensaje').textContent = mensaje(s);
  $('listo').showModal();
  Object.assign(r, { llegada: '', salida: '', dia: '' });
  $('nota').value = '';
  if (s.tipo === 'mesa') { pedido.clear(); pintarPedido(); }
  pintar();
});
$('cerrar').addEventListener('click', () => $('listo').close());
$('filtros').addEventListener('change', () => {
  filtrar();
  // Si ya se había bajado, se vuelve al comienzo de la lista filtrada.
  const y = $('platos').getBoundingClientRect().top - $('filtros').offsetHeight - 24;
  if (y < 0) scrollBy(0, y);
});
$('filtros').addEventListener('submit', (e) => e.preventDefault());
alCambiar(() => pintar());
pintar();
$('personas').value = '2';

// Cambiar la foto grande de una cabaña por la que se toca
$('lista-cabanas').addEventListener('click', (e) => {
  const b = e.target.closest('.chica');
  if (!b) return;
  const grande = b.parentElement.querySelector('.grande');
  const a = grande.firstElementChild, c = b.firstElementChild;
  const cambiar = () => { b.append(a); grande.append(c); b.setAttribute('aria-label', `Ampliar: ${a.alt}`); grande.setAttribute('aria-label', c.alt); };
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    a.style.viewTransitionName = 'foto-a'; c.style.viewTransitionName = 'foto-c';
    document.startViewTransition(cambiar).finished.finally(() => { a.style.viewTransitionName = c.style.viewTransitionName = ''; });
  } else cambiar();
});
$('abre-menu').addEventListener('click', () => $('menu').showModal());
$('menu').addEventListener('click', (e) => { if (e.target.closest('a, button')) $('menu').close(); });

animar();
