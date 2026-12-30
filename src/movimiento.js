// Todo el movimiento de la página. Sin este archivo la web se lee igual.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { foto } from './fotos.js';

const $ = (s, d = document) => d.querySelector(s);
const $$ = (s, d = document) => [...d.querySelectorAll(s)];

export function animar() {
  gsap.registerPlugin(ScrollTrigger);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis;
  if (!quieto) {
    lenis = new Lenis({ lerp: 0.12, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add('con-movimiento');
  }
  const ir = (y) => (lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo(0, y));
  for (const d of $$('dialog')) new MutationObserver(() => (d.open ? lenis?.stop() : lenis?.start())).observe(d, { attributes: true, attributeFilter: ['open'] });

  cabeza();
  recorrido3d(ir, quieto);
  platos();
  if (quieto) return;

  const mm = gsap.matchMedia();
  const ancho = '(min-width: 861px)';
  const guia = (trigger, extra) => ({ trigger, start: 'top top', end: 'bottom bottom', scrub: true, ...extra });

  // Portada: al cargar suben los planos; al bajar, cada uno va a su velocidad.
  const vh = (n) => () => (innerHeight * n) / 100;
  if (scrollY < innerHeight / 2) {
    gsap.timeline({ defaults: { ease: 'power3.out', duration: 1.7 } })
      .from('.t1', { yPercent: 60, opacity: 0 }, 0.25)
      .from('.t2', { yPercent: 62, opacity: 0 }, 0.1)
      .from('.velo', { opacity: 0, duration: 2.6 }, 0)
      .from('.portada-pie > *', { y: 40, opacity: 0, stagger: 0.12, duration: 1.1 }, 0.7)
      .from('.cabeza', { yPercent: -100, opacity: 0, duration: 1, clearProps: 'all' }, 0.6);
  }
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: guia('.portada', { invalidateOnRefresh: true }) })
    .to('.c0', { y: vh(-5) }, 0).to('.titular', { y: vh(15) }, 0).to('.c1', { y: vh(-13) }, 0).to('.v1', { y: vh(-22), opacity: 0.6 }, 0)
    .to('.c2', { y: vh(-32) }, 0).to('.v2', { y: vh(-46) }, 0).to('.c3', { y: vh(-88) }, 0)
    .to('.portada-pie', { y: vh(-26), opacity: 0, duration: 0.3 }, 0);
  if (matchMedia('(hover: hover)').matches) {
    const mover = $$('.cordillera .capa').map((c, i) => gsap.quickTo(c, 'x', { duration: 1.2, ease: 'power3' }));
    $('.portada').addEventListener('pointermove', (e) => mover.forEach((f, i) => f((e.clientX / innerWidth - 0.5) * -[6, 14, 26, 46][i])));
  }

  // La frase se enciende palabra por palabra.
  const frase = $('#frase');
  frase.innerHTML = frase.textContent.split(' ').map((p) => `<span>${p}</span>`).join(' ');
  gsap.fromTo('#frase span', { opacity: 0.16 }, { opacity: 1, stagger: 0.06, ease: 'none', scrollTrigger: { trigger: '.yarumo', start: 'top 62%', end: 'bottom 72%', scrub: true } });

  // Mirador: la cámara sale por el balcón.
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: guia('.mirador') })
    .fromTo('.marco', { scale: 1 }, { scale: 4.2, ease: 'power2.in', duration: 0.75 }, 0)
    .fromTo('.vista', { scale: 1.02, yPercent: 0 }, { scale: 1.2, duration: 1 }, 0)
    .fromTo('.v3', { xPercent: -6 }, { xPercent: 10, duration: 1 }, 0)
    .fromTo('.mirador-texto > *', { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.18, ease: 'power2.out' }, 0.62)
    .set({}, {}, 1);

  // Entradas cortas de títulos y renglones.
  for (const e of $$('.carta-lista h2, .carta-lista .entrada, .grupo, .cabanas-titulo > *, .reservar-lado > *, .reservar form, .llegar > div')) {
    gsap.from(e, { y: 46, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%', once: true } });
  }

  // Cabañas: cada una tapa a la anterior, que se aleja.
  mm.add(ancho, () => {
    const casas = $$('.casa');
    casas.forEach((c, i) => {
      gsap.from($('.grande img', c), { scale: 1.18, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true } });
      if (casas[i + 1]) gsap.to($('.casa-dentro', c), { scale: 0.9, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: casas[i + 1], start: 'top bottom', end: 'top top', scrub: true } });
    });
    // Planes: el desplazamiento vertical mueve la tira de lado.
    const tira = $('#tira'), largo = () => tira.scrollWidth - innerWidth;
    const lado = gsap.to(tira, { x: () => -largo(), ease: 'none', scrollTrigger: guia('.planes', { invalidateOnRefresh: true }) });
    for (const f of $$('.plan-foto img')) gsap.fromTo(f, { xPercent: -9 }, { xPercent: 9, ease: 'none', scrollTrigger: { trigger: f.parentElement, containerAnimation: lado, start: 'left right', end: 'right left', scrub: true } });
  });

  // Inclinación en 3D de la foto del plato y de la boleta.
  if (matchMedia('(hover: hover)').matches) {
    for (const [zona, pieza] of [['.carta', '#plato'], ['.reservar', '#boleta']]) {
      gsap.set(pieza, { transformPerspective: 1100 });
      const rx = gsap.quickTo(pieza, 'rotationX', { duration: 0.9, ease: 'power3' }), ry = gsap.quickTo(pieza, 'rotationY', { duration: 0.9, ease: 'power3' });
      $(zona).addEventListener('pointermove', (e) => { const c = $(pieza).getBoundingClientRect(); ry(gsap.utils.clamp(-13, 13, (e.clientX - c.left - c.width / 2) / 48)); rx(gsap.utils.clamp(-10, 10, (e.clientY - c.top - c.height / 2) / -48)); });
      $(zona).addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  }
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

/** El encabezado se esconde al bajar y vuelve al subir. */
function cabeza() {
  const c = $('#cabeza');
  let antes = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - antes) < 6) return;
    c.classList.toggle('fuera', y > antes && y > 300);
    c.classList.toggle('llena', y > innerHeight * 0.7);
    antes = y;
  }, { passive: true });
  c.addEventListener('focusin', () => c.classList.remove('fuera'));
}

/** La foto grande sigue al plato que se señala o que va pasando por el centro. */
function platos() {
  const ver = (n) => {
    const antes = $('#plato .activo'), nueva = $(`#plato [data-plato="${n}"]`);
    if (antes === nueva) return;
    $$('#plato .previa').forEach((f) => f.classList.remove('previa'));
    antes?.classList.replace('activo', 'previa'); nueva.classList.add('activo');
    $$('#platos li').forEach((l) => l.classList.toggle('visto', l.dataset.ver === n));
  };
  for (const l of $$('#platos [data-ver]')) {
    l.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && ver(l.dataset.ver));
    new IntersectionObserver(([e]) => e.isIntersecting && ver(l.dataset.ver), { rootMargin: '-46% 0px -46% 0px' }).observe(l);
  }
}

/** Maqueta 3D: el desplazamiento avanza el día y mueve la cámara. */
function recorrido3d(ir, quieto) {
  const zona = $('.tour'), lienzo = $('#finca'), paradas = $$('#paradas article'), botones = $$('#horas button'), etiquetas = $$('#etiquetas button');
  const cielos = ['.alba', '.dia', '.tarde', '.noche'].map((s) => $(s, zona));
  const fin = paradas.length - 1;
  // Se detiene un rato en cada parada: media vuelta quieto, media en camino.
  const avance = () => {
    const c = zona.getBoundingClientRect(), t = gsap.utils.clamp(0, 1, -c.top / (c.height - innerHeight)) * fin, i = Math.floor(t);
    return Math.min(i + gsap.utils.clamp(0, 1, (t - i - 0.22) / 0.56), fin);
  };
  let finca, activa = 0, visible = false, p = 0, ultima = -1;
  const pintar = (seg, ms = 16) => {
    const meta = quieto ? Math.round(avance()) : avance();
    p = quieto ? meta : p + (meta - p) * (1 - Math.exp(-ms / 105)); // según el tiempo, no los cuadros: igual en equipos lentos
    if (Math.abs(meta - p) < 0.0004) p = meta;
    if (p !== ultima) {
      finca?.fijar(p); ultima = p;
      const peso = [1 - p, 1 - Math.abs(p - 1.5) / 1.5 + 0.5, 1 - Math.abs(p - 3), p - 3].map((n) => gsap.utils.clamp(0, 1, n));
      cielos.forEach((c, i) => { c.style.opacity = i ? peso[i] : 1; });
      const n = Math.round(p);
      if (n !== activa) {
        paradas[activa].classList.remove('activa'); botones[activa].removeAttribute('aria-current');
        paradas[n].classList.add('activa'); botones[n].setAttribute('aria-current', 'step'); activa = n;
        $$('#respaldo img').forEach((f, i) => f.classList.toggle('activa', i === n));
      }
      zona.classList.toggle('es-noche', p > 3.45); zona.classList.toggle('general', p < 0.3 || p > fin - 0.3);
    }
    if (!finca) return;
    finca.dibujar(seg);
    if (zona.classList.contains('general')) for (const b of etiquetas) { const [x0, y] = finca.enPantalla(b.dataset.lugar), m = b.offsetWidth / 2 + 8, x = gsap.utils.clamp(m, innerWidth - m, x0); b.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; }
  };
  const ciclo = (t, ms) => { if (visible && !document.hidden) pintar(t, Math.min(ms, 300)); };
  gsap.ticker.add(ciclo);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(zona);

  // La parte 3D pesa: se pide cuando falta poco para llegar.
  new IntersectionObserver(async ([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    try {
      const { crearFinca } = await import('./finca3d.js');
      finca = crearFinca(lienzo, { movil: innerWidth < 861 });
      ultima = -1; pintar(0); zona.classList.add('lista');
      new ResizeObserver(() => { finca.medir(); ultima = -1; }).observe(lienzo);
    } catch { // sin WebGL, el recorrido se cuenta con fotos
      finca = undefined;
      $('#respaldo').innerHTML = ['vista', 'costilla', 'neblina-1', 'colibri-1', 'guadual-1', 'fogata'].map((n, i) => foto(n, '', { ancho: n === 'vista' ? 2200 : n === 'costilla' ? 1200 : 2000, alto: 1336, clase: i === activa ? 'activa' : '' })).join('');
    }
  }, { rootMargin: '1600px 0px' }).observe(zona);

  const saltar = (e) => {
    const n = e.target.closest('[data-hora]')?.dataset.hora;
    if (n === undefined) return;
    ir(zona.offsetTop + ((zona.offsetHeight - innerHeight) * n) / fin);
  };
  $('#horas').addEventListener('click', saltar); $('#etiquetas').addEventListener('click', saltar);

  let x0 = null;
  const escena = $('.escena', zona);
  escena.addEventListener('pointerdown', (e) => { if (!e.target.closest('a, button')) { x0 = e.clientX; zona.classList.add('girando'); } });
  addEventListener('pointermove', (e) => {
    if (x0 !== null) { finca?.girar((x0 - e.clientX) * 0.005); x0 = e.clientX; } else if (visible && e.pointerType === 'mouse' && !quieto) finca?.raton(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5);
  });
  for (const f of ['pointerup', 'pointercancel']) addEventListener(f, () => { if (x0 === null) return; x0 = null; zona.classList.remove('girando'); finca?.soltar(); });
}
