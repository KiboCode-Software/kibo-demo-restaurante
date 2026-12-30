// La carta con sus filtros, la ficha de cada plato y lo que se va eligiendo. La usan la web y el menú del QR.
import { carta, platos } from './datos.js';
import { foto } from './fotos.js';
import { cuenta, pesos } from './reservas.js';

const $ = (id) => document.getElementById(id);
const CLAVE = 'balcon-del-yarumo-pedido';
/** Lo elegido: id del plato y cantidad. Dura lo que dure la pestaña y pasa de una página a otra. */
export const pedido = new Map();
try { for (const [id, n] of JSON.parse(sessionStorage.getItem(CLAVE)) ?? []) if (platos.some((p) => p.id === id) && n > 0) pedido.set(id, n); } catch { /* vacío o dañado */ }

export const plato = (id) => platos.find((p) => p.id === id);
const fotoDe = (p, sizes, alt = '') => foto(p.id, alt, p.apaisada ? { ancho: 1600, alto: 960, sizes } : { ancho: 1200, alto: 1500, sizes });
export const mas = (p, clase, texto = '') => `<button type="button" class="${clase}" data-pedir="${p.id}" aria-label="Agregar ${p.nombre}"><span>${texto}</span></button>`;

export const lista = () => [...pedido].map(([id, n]) => ({ id, n }));
export const contador = ({ id, n, nombre }) => `<span class="contador"><button type="button" data-pedir="${id}" data-n="-1" aria-label="Quitar ${nombre}">−</button><b>${n}</b><button type="button" data-pedir="${id}" aria-label="Agregar ${nombre}">+</button></span>`;
export function pintarPedido() {
  try { sessionStorage.setItem(CLAVE, JSON.stringify([...pedido])); } catch { /* sigue en memoria */ }
  const c = cuenta(lista());
  $('cuenta').hidden = !c.unidades;
  $('cuenta-texto').innerHTML = `<b>${c.unidades}<span> en tu pedido</span></b> ${pesos(c.valor)}`;
  for (const b of document.querySelectorAll('.mas, .servidos .boton')) {
    const n = pedido.get(b.dataset.pedir) ?? 0;
    b.classList.toggle('puesta', n > 0);
    b.firstElementChild.textContent = b.matches('.mas') ? n || '' : n ? `En tu pedido: ${n}. Agregar otro` : 'Agregar al pedido';
    b.setAttribute('aria-label', `Agregar ${plato(b.dataset.pedir).nombre}${n ? `. Llevas ${n}` : ''}`);
  }
}

let enFicha = null;
function pintarDetalle() {
  const p = plato(enFicha), n = pedido.get(p.id) ?? 0, va = plato(p.va);
  $('detalle-pedir').innerHTML = n ? `${contador({ id: p.id, n, nombre: p.nombre })}<span>en tu pedido</span>` : `<button type="button" class="boton" data-pedir="${p.id}">Agregar al pedido</button>`;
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

/** Dibuja la carta y atiende los toques. `alCambiar` se llama cada vez que cambia el pedido. */
export function iniciarCarta(alCambiar) {
  $('platos').innerHTML = carta.map((g, i) => `<section class="grupo" data-grupo="${i}"><h3>${g.grupo}</h3><ul>${g.platos.map((p) => `<li class="${p.apaisada ? 'apaisada' : ''}" ${p.carne ? 'data-carne' : ''}>
    <button type="button" class="ver-plato" data-plato="${p.id}" aria-haspopup="dialog"><span class="plato-foto">${fotoDe(p, p.apaisada ? '(max-width: 860px) 110px, 50vw' : '(max-width: 860px) 110px, 26vw')}</span><span class="plato-texto"><strong>${p.nombre}</strong><span>${p.detalle}</span><b>${pesos(p.precio)}</b></span></button>${mas(p, 'mas')}</li>`).join('')}</ul></section>`).join('');
  $('filtros').querySelector('fieldset').insertAdjacentHTML('beforeend', ['Todo', ...carta.map((g) => g.grupo)].map((g, i) => `<label><input type="radio" name="grupo" value="${i - 1}" ${i ? '' : 'checked'}><span>${g}</span></label>`).join(''));

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pedir]');
    if (b) {
      const id = b.dataset.pedir, n = Math.min(20, (pedido.get(id) ?? 0) + Number(b.dataset.n ?? 1)), donde = b.closest('#comanda, #detalle, #lineas');
      if (n > 0) pedido.set(id, n); else pedido.delete(id);
      pintarPedido();
      if (donde) {
        if ($('detalle').open) pintarDetalle();
        alCambiar();
        (donde.querySelector(`[data-pedir="${id}"]${b.dataset.n ? '[data-n]' : ':not([data-n])'}`) ?? donde.querySelector(`[data-pedir="${id}"]`))?.focus({ preventScroll: true });
      } else alCambiar();
    }
    const p = e.target.closest('[data-plato]');
    if (p) abrirDetalle(p.dataset.plato, p);
    if (e.target.closest('[data-cierra]') || e.target === $('detalle')) $('detalle').close();
  });
  $('filtros').addEventListener('change', () => {
    filtrar();
    // Si ya se había bajado, se vuelve al comienzo de la lista filtrada.
    const y = $('platos').getBoundingClientRect().top - $('filtros').offsetHeight - 24;
    if (y < 0) scrollBy(0, y);
  });
  $('filtros').addEventListener('submit', (e) => e.preventDefault());
  pintarPedido();
}
