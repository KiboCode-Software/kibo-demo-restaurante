// Une los celulares de las mesas con la pantalla de la cocina. Solo atiende /api: el resto son archivos fijos.
import { DurableObject } from 'cloudflare:workers';
import { mesaValida, puedePasar, revisar } from '../src/pedidos.js';

const DIA = 24 * 60 * 60 * 1000;
const responder = (datos, status = 200) => Response.json(datos, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' } });
/** El nombre de la sala sale de la llave de la cocina, así que tenerlo (va en el QR) no permite deducirla. */
async function esLaLlave(llave, sala) {
  if (!/^[0-9a-f]{32}$/.test(llave ?? '')) return false;
  const huella = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(llave));
  return [...new Uint8Array(huella)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 20) === sala;
}

export default {
  async fetch(pide, env) {
    const url = new URL(pide.url);
    const [, sala] = url.pathname.match(/^\/api\/sala\/([0-9a-f]{20})(?:\/|$)/) ?? [];
    if (!sala) return new Response('No encontrado', { status: 404 });
    // Solo desde esta misma web, y con un tope por conexión.
    if (URL.parse(pide.headers.get('Origin') ?? '')?.host !== url.host) return responder({ error: 'Origen no permitido' }, 403);
    const { success } = await env.LIMITE.limit({ key: pide.headers.get('CF-Connecting-IP') ?? 'local' });
    if (!success) return responder({ error: 'Demasiados intentos. Espera un minuto.' }, 429);
    return env.SALAS.get(env.SALAS.idFromName(sala)).fetch(pide);
  },
};

/** Una sala por restaurante. Guarda sus pedidos y avisa a cada pantalla cuando algo cambia. */
export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(pide) {
    const [, , , sala, tipo, cual] = new URL(pide.url).pathname.split('/');
    if (pide.headers.get('Upgrade') === 'websocket') {
      if (this.ctx.getWebSockets().length >= 100) return responder({ error: 'Sala llena' }, 503);
      const { 0: afuera, 1: adentro } = new WebSocketPair();
      this.ctx.acceptWebSocket(adentro);
      adentro.serializeAttachment({ sala });
      return new Response(null, { status: 101, webSocket: afuera });
    }
    if (pide.method !== 'POST') return responder({ error: 'Método no permitido' }, 405);
    const texto = await pide.text();
    if (texto.length > 4000) return responder({ error: 'Pedido demasiado grande' }, 413);
    let datos;
    try { datos = JSON.parse(texto); } catch { return responder({ error: 'Datos dañados' }, 400); }
    if (tipo === 'pedidos' && !cual) return this.recibir(datos);
    // De aquí en adelante, solo la cocina.
    if (!await esLaLlave(pide.headers.get('X-Llave'), sala)) return responder({ error: 'Solo la cocina puede hacer esto' }, 403);
    const pedidos = await this.pedidos();
    if (tipo === 'pedidos') {
      const p = pedidos.find((x) => x.id === cual);
      if (!p) return responder({ error: 'Ese pedido ya no existe' }, 404);
      if (p.estado !== datos?.estado) {
        if (!puedePasar(p.estado, datos?.estado)) return responder({ error: 'El pedido ya cambió' }, 409);
        p.estado = datos.estado;
        await this.guardar(pedidos);
      }
      return responder(p);
    }
    if (tipo === 'pagada') {
      pedidos.forEach((p) => { if (p.mesa === Number(cual) && ['servido', 'cancelado'].includes(p.estado)) p.estado = 'pagado'; });
      await this.guardar(pedidos);
      return responder({ bien: true });
    }
    return responder({ error: 'No encontrado' }, 404);
  }

  async recibir(datos) {
    const p = revisar(datos);
    if (!p) return responder({ error: 'Revisa la mesa y los platos.' }, 400);
    let pedidos = await this.pedidos();
    // Si la señal falló y el celular lo mandó dos veces, cuenta una sola.
    const antes = pedidos.find((x) => x.id === p.id);
    if (antes) return responder(antes);
    if (pedidos.length >= 150) pedidos = pedidos.filter((x) => x.estado !== 'pagado');
    if (pedidos.length >= 150) return responder({ error: 'La cocina está llena. Llama al mesero.' }, 429);
    const nuevo = { ...p, estado: 'nuevo', hora: Date.now() };
    pedidos.push(nuevo);
    await this.guardar(pedidos);
    return responder(nuevo, 201);
  }

  async pedidos() { return (await this.ctx.storage.get('pedidos')) ?? []; }
  async guardar(pedidos) {
    await this.ctx.storage.put('pedidos', pedidos);
    await this.ctx.storage.setAlarm(Date.now() + DIA); // un día sin uso y se borra todo
    for (const s of this.ctx.getWebSockets()) this.contar(s, pedidos);
  }
  async alarm() { await this.ctx.storage.deleteAll(); }

  /** Cada mesa ve solo lo suyo; la cocina ve todo. */
  contar(s, pedidos) {
    const { cocina, mesa } = s.deserializeAttachment() ?? {};
    const suyos = cocina ? pedidos : mesa ? pedidos.filter((p) => p.mesa === mesa) : null;
    if (suyos) try { s.send(JSON.stringify(suyos.filter((p) => p.estado !== 'pagado'))); } catch { /* ya se había ido */ }
  }
  async webSocketMessage(s, texto) {
    if (typeof texto !== 'string' || texto.length > 200) return s.close(1009, 'Mensaje no válido');
    const { sala } = s.deserializeAttachment();
    let d;
    try { d = JSON.parse(texto); } catch { return s.close(1007, 'Mensaje no válido'); }
    if (d?.llave && await esLaLlave(d.llave, sala)) s.serializeAttachment({ sala, cocina: true });
    else if (mesaValida(d?.mesa)) s.serializeAttachment({ sala, mesa: d.mesa });
    else return s.close(1008, 'No autorizado');
    this.contar(s, await this.pedidos());
  }
  webSocketClose(s) { try { s.close(); } catch { /* ya estaba cerrado */ } }
}
