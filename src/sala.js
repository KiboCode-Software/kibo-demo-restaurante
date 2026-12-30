// Conexión en vivo entre el celular de la mesa y la cocina.
const CLAVE = 'balcon-del-yarumo-cocina';
let respaldo = '';
const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');

/** La cocina de este navegador: su llave se queda aquí y el QR solo lleva `sala`, que sale de ella. */
export async function miCocina() {
  let llave = respaldo;
  try { llave = localStorage.getItem(CLAVE) ?? llave; } catch { /* sin permiso para guardar */ }
  if (!/^[0-9a-f]{32}$/.test(llave)) {
    llave = respaldo = hex(crypto.getRandomValues(new Uint8Array(16)));
    try { localStorage.setItem(CLAVE, llave); } catch { /* dura lo que dure la página */ }
  }
  const huella = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(llave));
  return { llave, sala: hex(new Uint8Array(huella)).slice(0, 20) };
}

export async function mandar(sala, ruta, datos, llave) {
  let r;
  try {
    r = await fetch(`/api/sala/${sala}/${ruta}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(llave && { 'X-Llave': llave }) }, body: JSON.stringify(datos), signal: AbortSignal.timeout?.(12000) });
  } catch { throw new Error('No hay conexión. Revisa la señal e intenta de nuevo.'); }
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw new Error(d?.error ?? 'No se pudo enviar. Intenta de nuevo.');
  return d;
}

/** Escucha los pedidos y vuelve a conectarse solo si se cae la señal. `saludo` es { mesa } o { llave }. */
export function escuchar(sala, saludo, { llega, conexion = () => {} }) {
  let s, intento = 0, espera, fin = false, vivo = 0;
  const abrir = () => {
    clearTimeout(espera);
    const este = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/sala/${sala}`);
    s = este;
    este.onopen = () => { vivo = Date.now(); este.send(JSON.stringify(saludo)); };
    este.onmessage = (e) => {
      vivo = Date.now();
      if (e.data === 'pong') return;
      intento = 0; conexion(true); llega(JSON.parse(e.data));
    };
    este.onclose = () => {
      if (fin || s !== este) return;
      conexion(false);
      espera = setTimeout(abrir, Math.min(15000, 800 * 2 ** intento++) * (0.7 + Math.random() * 0.6));
    };
  };
  const latido = setInterval(() => {
    if (s.readyState !== 1) return;
    if (Date.now() - vivo > 60000) { const viejo = s; s = null; viejo.close(); conexion(false); return abrir(); }
    s.send('ping');
  }, 25000);
  const volver = () => { if (!document.hidden && s.readyState > 1) { intento = 0; abrir(); } };
  document.addEventListener('visibilitychange', volver);
  addEventListener('online', volver);
  abrir();
  return () => { fin = true; clearInterval(latido); clearTimeout(espera); document.removeEventListener('visibilitychange', volver); removeEventListener('online', volver); s.close(); };
}
