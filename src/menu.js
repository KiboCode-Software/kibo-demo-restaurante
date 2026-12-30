// El menú que abre el código QR de cada mesa: /menu?mesa=4&sala=…
import { contador, iniciarCarta, lista, pedido, pintarPedido } from './carta.js';
import { mesas } from './datos.js';
import { enVozAlta, mesaValida, porPagar } from './pedidos.js';
import { cuenta, pesos } from './reservas.js';
import { escuchar, mandar, miCocina } from './sala.js';

const $ = (id) => document.getElementById(id);
const seguro = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const url = new URLSearchParams(location.search);
let mesa = mesaValida(Number(url.get('mesa'))) ? Number(url.get('mesa')) : 0;
async function empezar() {
  // Sin sala en la dirección (se llegó desde la web y no con el QR), los pedidos van a la cocina de este navegador.
  const sala = /^[0-9a-f]{20}$/.test(url.get('sala')) ? url.get('sala') : (await miCocina()).sala;
  let modo = 'pedir', soltar = () => {}, intento = null;

  const numeros = (nombre) => Array.from({ length: mesas }, (_, i) => `<label><input type="radio" name="${nombre}" value="${i + 1}"><span>${i + 1}</span></label>`).join('');
  $('numeros').innerHTML = numeros('mesa');
  $('numeros-2').innerHTML = numeros('otra-mesa');

  function pintar() {
    const c = cuenta(lista()), pide = modo === 'pedir';
    $('cambiar-mesa').textContent = mesa ? `Mesa ${mesa}` : 'Elegir mesa';
    $('modo-texto').textContent = pide ? 'Elige, envía y te lo llevamos. Sin descargar nada.' : 'Elige lo que quieras dejar listo y luego el día y la hora.';
    $('seguir').textContent = pide ? 'Ver pedido' : 'Elegir día';
    document.querySelectorAll('[name=mesa], [name=otra-mesa]').forEach((i) => { i.checked = Number(i.value) === mesa; });
    $('elige-mesa').hidden = Boolean(url.get('mesa')) && mesa > 0;
    $('lineas').innerHTML = c.lineas.map((l) => `<li><span>${l.nombre} <small>${pesos(l.valor)}</small></span>${contador(l)}</li>`).join('');
    $('mandar').textContent = `Enviar a la cocina, ${pesos(c.valor)}`;
    // Sin nada elegido, quien quiere reservar igual puede seguir.
    $('cuenta').hidden = pide && !c.unidades;
    if (!pide && !c.unidades) $('cuenta-texto').textContent = 'También puedes reservar sin elegir platos.';
    if (!c.unidades && $('revisar').open) $('revisar').close();
  }

  function pintarMesa(pedidos) {
    $('en-curso').hidden = !pedidos.length;
    $('mis-pedidos').innerHTML = [...pedidos].reverse().map((p) => `<li class="${p.estado}"><div class="pasos" aria-hidden="true"><i></i><i></i><i></i></div><strong>${enVozAlta[p.estado]}</strong><span>${cuenta(p.platos).lineas.map((l) => `${l.n} ${l.nombre}`).join(', ')}</span>${p.nota ? `<small>${seguro(p.nota)}</small>` : ''}</li>`).join('');
    $('mi-cuenta').innerHTML = porPagar(pedidos) ? `Van <b>${pesos(porPagar(pedidos))}</b> en la mesa ${mesa}` : '';
  }
  function sentarse(n) {
    mesa = n;
    soltar(); pintarMesa([]); $('sin-senal').hidden = true;
    if (mesa) soltar = escuchar(sala, { mesa }, { llega: pintarMesa, conexion: (hay) => { $('sin-senal').hidden = hay; } });
    pintar();
  }

  iniciarCarta(() => { intento = null; pintar(); });
  document.addEventListener('change', (e) => {
    if (e.target.name === 'modo') { modo = e.target.value; pintarPedido(); pintar(); }
    if (e.target.name === 'mesa') { sentarse(Number(e.target.value)); $('error').textContent = ''; }
  });
  $('numeros-2').addEventListener('click', (e) => { if (e.target.name === 'otra-mesa') { sentarse(Number(e.target.value)); $('mesas').close(); } });
  $('cambiar-mesa').addEventListener('click', () => $('mesas').showModal());
  $('seguir').addEventListener('click', () => {
    if (modo === 'reservar') { location.href = '/?para=mesa#reservar'; return; }
    $('error').textContent = '';
    $('revisar').showModal();
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cerrar]') || e.target.matches('dialog:not(#detalle)')) e.target.closest('dialog').close();
  });
  $('enviar').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!mesa) { $('error').textContent = 'Elige el número de tu mesa.'; $('numeros').querySelector('input').focus(); return; }
    $('mandar').disabled = true; $('error').textContent = '';
    // El mismo número en cada reintento: si el primero sí llegó, la cocina no lo recibe dos veces.
    intento ??= crypto.randomUUID();
    try {
      await mandar(sala, 'pedidos', { id: intento, mesa, platos: lista(), nota: $('nota').value });
      intento = null; pedido.clear(); $('nota').value = '';
      pintarPedido(); pintar();
      if ($('revisar').open) $('revisar').close();
      $('en-curso').scrollIntoView({ block: 'start' });
      $('en-curso').classList.remove('recien'); void $('en-curso').offsetWidth; $('en-curso').classList.add('recien');
    } catch (x) { $('error').textContent = x.message; }
    $('mandar').disabled = false;
  });
  sentarse(mesa);
}
empezar();
