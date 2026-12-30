// Pantalla del personal: los pedidos de las mesas entran en vivo y avanzan con un toque.
import qrcode from 'qrcode-generator';
import { mesas } from './datos.js';
import { porPagar, siguiente } from './pedidos.js';
import { cuenta, pesos } from './reservas.js';
import { escuchar, mandar, miCocina } from './sala.js';

const $ = (id) => document.getElementById(id);
const seguro = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
async function empezar() {
  const { llave, sala } = await miCocina();
  const enlace = (n) => `${location.origin}/menu?mesa=${n}&sala=${sala}`;

  function qr(texto) {
    const q = qrcode(0, 'M');
    q.addData(texto); q.make();
    const n = q.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges" role="img" aria-label="Código QR"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path d="${d}"/></svg>`;
  }
  $('qr-prueba').innerHTML = qr(enlace(1));
  $('abrir-menu').href = enlace(1);
  $('hojas').innerHTML = $('hojas-papel').innerHTML = Array.from({ length: mesas }, (_, i) => `<article class="hoja"><p>Balcón del Yarumo</p>${qr(enlace(i + 1))}<h3>Mesa ${i + 1}</h3><p>Escanea para ver la carta y pedir</p></article>`).join('');

  let pedidos = [], vistos = null, audio;
  const minutos = (p) => { const m = Math.max(0, Math.floor((Date.now() - p.hora) / 60000)); return m < 1 ? 'ahora' : `hace ${m} min`; };
  const lineas = (p) => `<ul class="comanda">${cuenta(p.platos).lineas.map((l) => `<li><b>${l.n}</b> ${l.nombre}</li>`).join('')}</ul>${p.nota ? `<p class="nota">${seguro(p.nota)}</p>` : ''}`;
  const tarjeta = (p) => `<article class="ticket ${vistos && !vistos.has(p.id) ? 'recien' : ''}"><header><h3>Mesa ${p.mesa}</h3><time class="${Date.now() - p.hora > 15 * 60000 ? 'tarde' : ''}">${minutos(p)}</time></header>${lineas(p)}
    <div class="acciones"><button type="button" class="boton chico" data-id="${p.id}" data-a="${siguiente[p.estado]}">${p.estado === 'nuevo' ? 'Empezar' : 'Servido'}</button><button type="button" class="boton claro chico" data-id="${p.id}" data-a="cancelado">Cancelar</button></div></article>`;

  function pintar() {
    const de = (e) => pedidos.filter((p) => p.estado === e);
    const porCobrar = [...new Set(pedidos.filter((p) => ['servido', 'cancelado'].includes(p.estado)).map((p) => p.mesa))].sort((a, b) => a - b);
    $('invitacion').hidden = pedidos.length > 0; $('columnas').hidden = !pedidos.length;
    for (const e of ['nuevo', 'preparando']) { $(e).innerHTML = de(e).map(tarjeta).join('') || '<p class="nada">Nada por ahora.</p>'; $(`n-${e}`).textContent = de(e).length || ''; }
    $('n-cobrar').textContent = porCobrar.length || '';
    $('cobrar').innerHTML = porCobrar.map((n) => {
      const servidos = pedidos.filter((p) => p.mesa === n && p.estado === 'servido'), falta = pedidos.some((p) => p.mesa === n && p.estado in siguiente);
      return `<article class="ticket"><header><h3>Mesa ${n}</h3><strong>${servidos.length ? pesos(porPagar(servidos)) : 'Cancelado'}</strong></header>${servidos.map(lineas).join('')}${falta ? '<p class="espera">Aún tiene platos en la cocina.</p>' : `<div class="acciones"><button type="button" class="boton chico" data-cobrada="${n}">${servidos.length ? 'Mesa pagada' : 'Cerrar mesa'}</button></div>`}</article>`;
    }).join('') || '<p class="nada">Nada por ahora.</p>';
    document.title = `${de('nuevo').length ? `(${de('nuevo').length}) ` : ''}Cocina · Balcón del Yarumo`;
  }
  function llega(lista) {
    pedidos = lista.sort((a, b) => a.hora - b.hora);
    const nuevos = vistos ? pedidos.filter((p) => p.estado === 'nuevo' && !vistos.has(p.id)) : [];
    pintar();
    vistos = new Set([...(vistos ?? []), ...pedidos.map((p) => p.id)]);
    if (!nuevos.length) return;
    $('aviso').textContent = `Pedido nuevo de la mesa ${nuevos.at(-1).mesa}.`;
    timbre();
  }
  function timbre() {
    if (!audio) return;
    [880, 1174.7].forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.17;
      o.frequency.value = f; o.connect(g).connect(audio.destination);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.start(t); o.stop(t + 0.55);
    });
  }
  $('sonido').addEventListener('click', () => {
    if (audio) { audio.close(); audio = undefined; } else { audio = new AudioContext(); timbre(); }
    $('sonido').textContent = audio ? 'Sonido activo' : 'Activar sonido';
    $('sonido').setAttribute('aria-pressed', String(Boolean(audio)));
  });
  $('columnas').addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    b.disabled = true; $('error').textContent = '';
    try {
      if (b.dataset.cobrada) await mandar(sala, `pagada/${b.dataset.cobrada}`, {}, llave);
      else await mandar(sala, `pedidos/${b.dataset.id}`, { estado: b.dataset.a }, llave);
    } catch (x) { $('error').textContent = x.message; b.disabled = false; }
  });
  $('ver-qr').addEventListener('click', () => $('codigos').showModal());
  $('imprimir').addEventListener('click', () => print());
  $('codigos').addEventListener('click', (e) => { if (e.target.closest('[data-cerrar]') || e.target === $('codigos')) $('codigos').close(); });

  escuchar(sala, { llave }, { llega, conexion: (hay) => { $('senal').textContent = hay ? 'En vivo' : 'Sin conexión'; $('senal').classList.toggle('si', hay); } });
  setInterval(() => { if (pedidos.length && !$('columnas').contains(document.activeElement)) pintar(); }, 30000);
}
empezar();
