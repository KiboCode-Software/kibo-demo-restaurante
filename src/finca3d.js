// La finca como maqueta de arquitecto: láminas apiladas siguiendo las curvas de nivel.
// Todo se construye con código, sin modelos externos. Se carga solo cuando hace falta.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { contours } from 'd3-contour';

const PASO = 0.4; // grosor de cada lámina
const ANCHO = 46;
const FONDO = 34;
const mezcla = THREE.MathUtils.lerp;
const suave = THREE.MathUtils.smoothstep;

export const LUGARES = {
  entrada: [-17, 4.5, 3.4],
  restaurante: [-7, 2.5, 4.4],
  neblina: [4.5, -3.5, 5.6],
  colibri: [12.5, 1.2, 4],
  guadual: [-2, -9.5, 7.6],
};

// Azar con semilla: la finca sale igual en cada visita.
let semilla = 11;
const azar = () => { semilla = (semilla * 16807) % 2147483647; return (semilla - 1) / 2147483646; };

const rio = (x) => 9.5 + 2.4 * Math.sin(x * 0.19 + 0.5) + 0.9 * Math.sin(x * 0.47);
function altura(x, z) {
  const d = rio(x) - z;
  let h = d > 0 ? 0.7 + 6.4 * (1 - Math.exp(-((d / 10.5) ** 1.35))) : 0.7 + 1.5 * (1 - Math.exp(-((-d / 5) ** 1.4)));
  h += 2.9 * Math.exp(-(((x + 12) / 7) ** 2 + ((z + 13) / 6) ** 2)) + 3.6 * Math.exp(-(((x - 15) / 6.5) ** 2 + ((z + 13) / 6) ** 2));
  h += (0.55 * Math.sin(x * 0.42 + z * 0.3) + 0.4 * Math.sin(x * 0.81 - z * 0.62 + 2)) * suave(Math.abs(d), 1, 6);
  for (const [sx, sz, nivel] of Object.values(LUGARES)) {
    const r = Math.hypot(x - sx, z - sz);
    h = mezcla(nivel - PASO * 0.5, h, suave(r, 3.1, 5.8));
  }
  return Math.max(h, 0.2);
}
export const cima = (x, z) => (Math.floor(altura(x, z) / PASO) + 1) * PASO;

function terreno() {
  const nx = 150, nz = 112;
  const valores = new Float64Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) valores[j * nx + i] = altura(((i + 0.5) / nx - 0.5) * ANCHO, ((j + 0.5) / nz - 0.5) * FONDO);
  const niveles = Array.from({ length: 28 }, (_, i) => i * PASO);
  const bajo = new THREE.Color('#2f5148'), medio = new THREE.Color('#6f9071'), alto = new THREE.Color('#c9d2b4'), canto = new THREE.Color('#d9b88a');
  const piezas = [];
  const pto = ([a, b]) => new THREE.Vector2((a / nx - 0.5) * ANCHO, -(b / nz - 0.5) * FONDO);
  contours().size([nx, nz]).thresholds(niveles)(valores).forEach((capa, i) => {
    for (const poligono of capa.coordinates) {
      const forma = new THREE.Shape(poligono[0].map(pto));
      forma.holes = poligono.slice(1).map((anillo) => new THREE.Path(anillo.map(pto)));
      const g = new THREE.ExtrudeGeometry(forma, { depth: PASO, bevelEnabled: false, curveSegments: 1 });
      g.rotateX(-Math.PI / 2).translate(0, i * PASO, 0);
      const t = i / 20;
      const c = t < 0.5 ? bajo.clone().lerp(medio, t * 2) : medio.clone().lerp(alto, Math.min((t - 0.5) * 2, 1));
      const lado = c.clone().lerp(canto, i % 2 ? 0.5 : 0.36);
      const n = g.attributes.normal, color = new Float32Array(n.count * 3);
      for (let v = 0; v < n.count; v++) (n.getY(v) > 0.5 ? c : lado).toArray(color, v * 3);
      g.setAttribute('color', new THREE.BufferAttribute(color, 3));
      piezas.push(g);
    }
  });
  const malla = new THREE.Mesh(mergeGeometries(piezas), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
  malla.castShadow = malla.receiveShadow = true;
  return malla;
}

function tablas(base, linea, repetir = 5) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 8; i++) {
    x.fillStyle = `rgba(0,0,0,${0.03 + (i % 3) * 0.045})`; x.fillRect(i * 16, 0, 16, 128);
    x.fillStyle = linea; x.fillRect(i * 16, 0, 1.6, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repetir / 5, repetir / 5);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function halo(color) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${color},1)`); g.addColorStop(0.3, `rgba(${color},.42)`); g.addColorStop(1, `rgba(${color},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function crearFinca(lienzo, { movil }) {
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.5 : 1.75));
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  render.shadowMap.autoUpdate = false;
  render.toneMapping = THREE.ACESFilmicToneMapping;

  const escena = new THREE.Scene();
  escena.fog = new THREE.Fog('#ffffff', 40, 95);
  const camara = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
  const sol = new THREE.DirectionalLight('#fff', 3);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(movil ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -27, right: 27, top: 22, bottom: -22, near: 1, far: 110 });
  sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05;
  const cielo = new THREE.HemisphereLight('#fff', '#234', 1);
  escena.add(sol, cielo, terreno());

  const m = {
    madera: new THREE.MeshStandardMaterial({ map: tablas('#b9793f', 'rgba(60,28,8,.55)', 8), roughness: 0.8 }),
    oscura: new THREE.MeshStandardMaterial({ color: '#5a3520', roughness: 0.9 }),
    techo: new THREE.MeshStandardMaterial({ map: tablas('#33443f', 'rgba(0,0,0,.5)', 8), roughness: 0.7 }),
    teja: new THREE.MeshStandardMaterial({ map: tablas('#a5482a', 'rgba(60,14,4,.6)', 10), roughness: 0.85 }),
    cal: new THREE.MeshStandardMaterial({ color: '#efe6d3', roughness: 0.95 }),
    vidrio: new THREE.MeshStandardMaterial({ color: '#33505a', emissive: '#ffb14a', emissiveIntensity: 0, roughness: 0.2 }),
    foco: new THREE.MeshStandardMaterial({ color: '#fff2cc', emissive: '#ffc35a', emissiveIntensity: 0 }),
    piedra: new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: 1 }),
    tela: new THREE.MeshStandardMaterial({ color: '#f2b33d', roughness: 1, side: THREE.DoubleSide }),
    agua: new THREE.MeshStandardMaterial({ color: '#6fa3a0', roughness: 0.12, metalness: 0.25 }),
  };
  const caja = (g, mat, w, h, d, x, y, z, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    o.position.set(x, y, z); o.rotation.set(0, ry, rz);
    o.castShadow = o.receiveShadow = true; g.add(o); return o;
  };
  /** Prisma de sección libre, para techos a dos aguas. */
  const prisma = (g, mat, puntos, largo, y = 0, z = 0) => {
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(puntos.map(([a, b]) => new THREE.Vector2(a, b))), { depth: largo, bevelEnabled: false }), mat);
    o.position.set(0, y, z - largo / 2); o.castShadow = o.receiveShadow = true; g.add(o); return o;
  };
  const lugar = (id, giro) => {
    const g = new THREE.Group(); const [x, z] = LUGARES[id];
    g.position.set(x, cima(x, z), z); g.rotation.y = giro; escena.add(g); return g;
  };
  const brillo = halo('255,190,95');
  const halos = [];
  const encender = (g, x, y, z, tam, fuerza = 0.8) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brillo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
    s.position.set(x, y, z); s.scale.setScalar(tam); s.userData.fuerza = fuerza; g.add(s); halos.push(s); return s;
  };
  const lamparas = [];
  const lampara = (g, x, y, z, fuerza, alcance) => {
    const l = new THREE.PointLight('#ffb35c', 0, alcance, 1.6); l.position.set(x, y, z); l.userData.fuerza = fuerza; g.add(l); lamparas.push(l); return l;
  };
  const terraza = (g, w, d, x, z, alto = 0.42) => {
    caja(g, m.madera, w, 0.09, d, x, alto, z);
    for (const a of [-1, 0, 1]) for (const b of [-1, 1]) caja(g, m.oscura, 0.1, alto + 1.4, 0.1, x + a * (w / 2 - 0.12), alto / 2 - 0.7, z + b * (d / 2 - 0.12));
  };
  const baranda = (g, w, x, y, z, ry = 0) => {
    const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = ry; g.add(b);
    caja(b, m.oscura, w, 0.05, 0.06, 0, 0.42, 0);
    const n = Math.round(w / 0.24);
    for (let i = 0; i <= n; i++) caja(b, m.oscura, 0.035, 0.42, 0.035, -w / 2 + (w / n) * i, 0.2, 0);
  };

  // Restaurante: corredor de teja y balcón volado sobre el valle.
  {
    const g = lugar('restaurante', 0.12);
    terraza(g, 6.6, 4.6, 0, 0.5);
    caja(g, m.cal, 5.2, 1.25, 1.9, -0.4, 1.08, -0.7);
    for (const x of [-2.3, -1.1, 0.1, 1.3]) caja(g, m.vidrio, 0.78, 0.8, 0.05, x, 1.06, 0.27);
    prisma(g, m.teja, [[-1.75, 0], [0, 1.05], [1.75, 0], [1.75, 0.12], [0, 1.19], [-1.75, 0.12]].map(([a, b]) => [a, b]), 6.1, 1.7).rotation.y = Math.PI / 2;
    g.children.at(-1).position.set(-3.45, 1.66, -0.55);
    for (const x of [-3, -1.4, 0.3, 2]) caja(g, m.oscura, 0.09, 1.3, 0.09, x, 1.08, 1);
    baranda(g, 6.6, 0, 0.45, 2.78); baranda(g, 3.2, 3.28, 0.45, 1.2, Math.PI / 2); baranda(g, 1.8, -3.28, 0.45, 1.9, Math.PI / 2);
    for (const x of [-2.2, -0.6, 1, 2.5]) {
      caja(g, m.madera, 0.62, 0.05, 0.62, x, 0.86, 1.85); caja(g, m.oscura, 0.07, 0.4, 0.07, x, 0.66, 1.85);
      for (const s of [-1, 1]) { caja(g, m.tela, 0.26, 0.05, 0.3, x + s * 0.5, 0.67, 1.85); caja(g, m.tela, 0.04, 0.32, 0.3, x + s * 0.63, 0.82, 1.85); }
      encender(g, x, 1, 1.85, 0.7, 0.55);
    }
    for (const x of [-3.2, 3.2]) caja(g, m.oscura, 0.07, 1.9, 0.07, x, 1.4, 2.7);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, x = mezcla(-3.2, 3.2, t), y = 2.3 - 0.5 * Math.sin(Math.PI * t);
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), m.foco); o.position.set(x, y, 2.7); g.add(o);
      if (i % 2) encender(g, x, y, 2.7, 0.5, 0.75);
    }
    lampara(g, 0, 1.9, 1.7, 16, 9);
  }
  // Neblina: tipo A.
  {
    const g = lugar('neblina', 0.35);
    terraza(g, 2.7, 3.6, 0, 0.5);
    prisma(g, m.techo, [[-1.42, 0], [0, 2.75], [1.42, 0], [1.24, 0], [0, 2.44], [-1.24, 0]], 2.5, 0.44);
    prisma(g, m.madera, [[-1.22, 0], [0, 2.4], [1.22, 0]], 2.1, 0.46, -0.08);
    prisma(g, m.vidrio, [[-0.92, 0], [0, 1.85], [0.92, 0]], 0.04, 0.5, 1);
    caja(g, m.oscura, 0.05, 1.9, 0.06, 0, 1.44, 1.04); caja(g, m.oscura, 1.25, 0.05, 0.06, 0, 1.24, 1.04);
    baranda(g, 2.7, 0, 0.46, 2.26);
    encender(g, 0, 1.2, 1.5, 3.2, 0.5); lampara(g, 0, 1.3, 1.9, 9, 6);
  }
  // Colibrí: dos aguas, con hamaca en el corredor.
  {
    const g = lugar('colibri', 0.55);
    terraza(g, 3.9, 3.5, 0, 0.45);
    caja(g, m.madera, 3.2, 1.35, 1.9, 0, 1.12, -0.3);
    for (const x of [-1, 1]) caja(g, m.vidrio, 0.8, 0.72, 0.05, x, 1.15, 0.67);
    caja(g, m.oscura, 0.5, 1, 0.05, 0, 0.96, 0.67);
    prisma(g, m.techo, [[-2.1, -0.1], [0, 1.15], [2.1, -0.1], [2.1, 0.06], [0, 1.31], [-2.1, 0.06]], 3.6, 1.76, 0.3);
    prisma(g, m.madera, [[-1.6, 0], [0, 0.98], [1.6, 0]], 1.9, 1.78, -0.3);
    for (const x of [-1.8, 1.8]) caja(g, m.oscura, 0.08, 1.35, 0.08, x, 1.1, 1.95);
    const hamaca = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.75, 1.45, 1.75), new THREE.Vector3(-0.9, 0.55, 1.75), new THREE.Vector3(0, 1.45, 1.75)), 16, 0.12, 6), m.tela);
    hamaca.castShadow = true; g.add(hamaca); caja(g, m.oscura, 0.08, 1.35, 0.08, 0.05, 1.1, 1.75);
    baranda(g, 1.6, 1.05, 0.45, 2.16);
    encender(g, 0, 1.2, 1.3, 3.2, 0.5); lampara(g, 0, 1.5, 1.5, 9, 6);
  }
  // Guadual: la grande, con chimenea y fogata.
  let fuego;
  {
    const g = lugar('guadual', 0.05);
    terraza(g, 5.2, 3.3, -0.4, 0.2);
    caja(g, m.madera, 4.4, 1.35, 2.1, -0.4, 1.12, -0.35);
    for (const x of [-2, -0.95, 0.9]) caja(g, m.vidrio, 0.72, 0.72, 0.05, x, 1.18, 0.72);
    caja(g, m.oscura, 0.5, 1, 0.05, 0, 0.98, 0.72);
    const t = prisma(g, m.teja, [[-1.7, -0.05], [0, 1.15], [1.7, -0.05], [1.7, 0.1], [0, 1.3], [-1.7, 0.1]], 5.1, 1.78); t.rotation.y = Math.PI / 2; t.position.set(-2.95, 1.78, -0.2);
    const h = prisma(g, m.madera, [[-1.05, 0], [0, 0.78], [1.05, 0]], 4.3, 1.78); h.rotation.y = Math.PI / 2; h.position.set(-2.55, 1.78, -0.35);
    caja(g, m.piedra, 0.42, 2.1, 0.42, -2.3, 2.3, -0.6);
    baranda(g, 5.2, -0.4, 0.45, 1.82);
    const fx = 2.8, fz = 2.4;
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; caja(g, m.piedra, 0.16, 0.14, 0.14, fx + Math.cos(a) * 0.34, 0.07, fz + Math.sin(a) * 0.34, a); }
    caja(g, m.oscura, 0.5, 0.07, 0.07, fx, 0.1, fz, 0.6); caja(g, m.oscura, 0.5, 0.07, 0.07, fx, 0.13, fz, -0.7);
    for (const a of [0.6, 2.2, 4]) caja(g, m.madera, 0.75, 0.16, 0.2, fx + Math.cos(a) * 1, 0.08, fz + Math.sin(a) * 0.85, Math.PI / 2 - a);
    fuego = { luz: lampara(g, fx, 0.7, fz, 20, 9), halo: encender(g, fx, 0.38, fz, 1.9, 1), llama: encender(g, fx, 0.3, fz, 0.75, 1) };
    encender(g, -0.4, 1.3, 1.2, 3.4, 0.45); lampara(g, -0.4, 1.5, 1.5, 8, 6);
  }
  // Entrada: portón y parqueadero de piedra.
  {
    const g = lugar('entrada', 0.7);
    for (const x of [-0.9, 0.9]) caja(g, m.oscura, 0.16, 1.7, 0.16, x, 0.85, 0);
    prisma(g, m.teja, [[-0.5, 0], [0, 0.32], [0.5, 0]], 2.5, 1.7).rotation.y = Math.PI / 2; g.children.at(-1).position.set(-1.25, 1.7, 0);
    for (const x of [-0.9, 0.9]) encender(g, x, 1.4, 0.15, 0.9, 0.7);
  }

  // Río y sendero.
  {
    const forma = [];
    const n = 80;
    for (let i = 0; i <= n; i++) { const x = mezcla(-ANCHO / 2 + 0.2, ANCHO / 2 - 0.2, i / n); forma.push([x, rio(x)]); }
    const s = new THREE.Shape([...forma.map(([x, z]) => new THREE.Vector2(x, -z + 0.75)), ...forma.reverse().map(([x, z]) => new THREE.Vector2(x, -z - 0.75))]);
    const agua = new THREE.Mesh(new THREE.ShapeGeometry(s), m.agua);
    agua.rotation.x = -Math.PI / 2; agua.position.y = PASO * 2 + 0.13; agua.receiveShadow = true; escena.add(agua);
    const P = (id, dx, dz) => new THREE.Vector3(LUGARES[id][0] + dx, 0, LUGARES[id][1] + dz);
    const pasos = [];
    for (const lista of [
      [P('entrada', 1, 0.5), new THREE.Vector3(-13, 0, 3.6), P('restaurante', -3.8, 0.6)],
      [P('restaurante', 3.9, -0.6), new THREE.Vector3(-0.5, 0, -0.4), P('neblina', -1.6, 1.8)],
      [P('neblina', 2, 1.4), new THREE.Vector3(8.8, 0, -0.6), P('colibri', -2.4, 0.4)],
      [new THREE.Vector3(-0.5, 0, -0.4), new THREE.Vector3(-1.2, 0, -4), P('guadual', 0.6, 2.6)],
    ]) {
      const c = new THREE.CatmullRomCurve3(lista); const k = Math.round(c.getLength() / 0.42);
      for (let i = 0; i <= k; i++) pasos.push(c.getPointAt(i / k));
    }
    const losa = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 8), m.piedra, pasos.length);
    const M = new THREE.Matrix4();
    pasos.forEach((p, i) => losa.setMatrixAt(i, M.makeScale(1, 1, 0.75 + azar() * 0.4).setPosition(p.x + (azar() - 0.5) * 0.1, cima(p.x, p.z) + 0.02, p.z)));
    losa.receiveShadow = true; escena.add(losa);
    pasos.filter((_, i) => i % 7 === 3).forEach((p) => encender(escena, p.x + 0.25, cima(p.x, p.z) + 0.16, p.z, 0.55, 0.6));
  }

  // Monte: bolitas con alfiler, como en las maquetas, y yarumos plateados.
  {
    const libre = (x, z, r) => Object.values(LUGARES).every(([a, b]) => Math.hypot(x - a, z - b) > r) && Math.abs(z - rio(x)) > 1.4;
    const arboles = [], yarumos = [];
    for (let i = 0; i < 5200 && arboles.length < (movil ? 560 : 900); i++) {
      const x = (azar() - 0.5) * (ANCHO - 1.6), z = (azar() - 0.5) * (FONDO - 1.6);
      const bosque = Math.sin(x * 0.55 + 1) * Math.cos(z * 0.6) + 0.5 * Math.sin(x * 1.3 - z * 0.9);
      if (libre(x, z, 4) && bosque > azar() * 1.1 - 0.35) arboles.push([x, z, 0.24 + azar() ** 2 * 0.36]);
    }
    for (let i = 0; i < 900 && yarumos.length < 44; i++) {
      const x = (azar() - 0.5) * (ANCHO - 4), z = (azar() - 0.5) * (FONDO - 5);
      if (libre(x, z, 3.7) && yarumos.every(([a, b]) => Math.hypot(a - x, b - z) > 2.4)) yarumos.push([x, z, 0.8 + azar() * 0.5]);
    }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color();
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ roughness: 1 }), arboles.length);
    const palo = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.04, 1, 5), m.oscura, arboles.length);
    arboles.forEach(([x, z, r], i) => {
      const y = cima(x, z), t = r * 0.8;
      copa.setMatrixAt(i, M.compose(v.set(x, y + t + r * 0.75, z), q.identity(), e.set(r, r * (0.95 + azar() * 0.35), r)));
      copa.setColorAt(i, c.set('#3f6f50').lerp(new THREE.Color(azar() > 0.82 ? '#b7b25a' : '#1f4a3e'), azar() * 0.85));
      palo.setMatrixAt(i, M.compose(v.set(x, y + t / 2, z), q, e.set(1, t * 1.2, 1)));
    });
    // Hoja de yarumo: abanico de lóbulos.
    const lobulos = [];
    for (let k = 0; k < 9; k++) {
      const l = new THREE.SphereGeometry(0.15, 6, 4); l.scale(0.62, 0.16, 1.9).translate(0, 0, 0.27).rotateX(0.34).rotateY((k / 9) * Math.PI * 2); lobulos.push(l);
    }
    const ramas = [[0, 1.62, 0, 1], [0.42, 1.36, 0.1, 0.82], [-0.34, 1.26, 0.26, 0.78], [-0.06, 1.2, -0.42, 0.74]];
    const hojas = new THREE.InstancedMesh(mergeGeometries(lobulos), new THREE.MeshStandardMaterial({ color: '#e3e9dc', roughness: 0.65 }), yarumos.length * ramas.length);
    const tronco = new THREE.InstancedMesh(mergeGeometries([
      new THREE.CylinderGeometry(0.035, 0.055, 1.62, 6).translate(0, 0.81, 0),
      ...ramas.slice(1).map(([x, y, z]) => { const a = new THREE.Vector3(0, y - 0.42, 0), b = new THREE.Vector3(x, y, z); return new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.024, 5).deleteAttribute('uv'); }),
    ].map((g) => g.deleteAttribute('uv'))), new THREE.MeshStandardMaterial({ color: '#cfc9b6', roughness: 1 }), yarumos.length);
    const giro = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0);
    yarumos.forEach(([x, z, s], i) => {
      const y = cima(x, z); giro.setFromAxisAngle(eje, azar() * 6.28);
      tronco.setMatrixAt(i, M.compose(v.set(x, y, z), giro, e.setScalar(s)));
      ramas.forEach(([a, b, d, k], j) => { const o = new THREE.Vector3(a, b, d).multiplyScalar(s).applyQuaternion(giro); hojas.setMatrixAt(i * ramas.length + j, M.compose(v.set(x + o.x, y + o.y, z + o.z), giro, e.setScalar(s * k))); });
    });
    for (const o of [copa, palo, hojas, tronco]) { o.castShadow = true; o.receiveShadow = true; escena.add(o); }
  }

  // Neblina en el valle, estrellas y luciérnagas.
  const nube = halo('255,255,255');
  const bancos = Array.from({ length: movil ? 14 : 24 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nube, transparent: true, depthWrite: false, opacity: 0.2, fog: false }));
    const x = (azar() - 0.5) * ANCHO * 0.95; s.position.set(x, 1.9 + azar() * 1.7, rio(x) - 1.5 + (azar() - 0.5) * 9);
    s.scale.set(8 + azar() * 9, 2.4 + azar() * 2.4, 1); s.userData = { x, v: 0.1 + azar() * 0.14, f: i * 1.7 }; escena.add(s); return s;
  });
  const puntos = (n, tam, color, donde) => {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set(donde(), i * 3);
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const o = new THREE.Points(g, new THREE.PointsMaterial({ size: tam, map: nube, color, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false })); escena.add(o); return o;
  };
  const luciernagas = puntos(70, 0.22, '#e9ff8a', () => { const x = (azar() - 0.5) * 34, z = (azar() - 0.5) * 24; return [x, cima(x, z) + 0.4 + azar() * 1.4, z]; });
  const estrellas = puntos(900, 0.95, '#ffffff', () => { const a = azar() * 6.28, r = 78 + azar() * 20; return [Math.cos(a) * r, 4 + azar() ** 1.4 * 62, Math.sin(a) * r]; });

  // Seis momentos del día. Entre uno y otro se interpola todo.
  const L = LUGARES;
  const momentos = [
    { ojo: [-3, 23, 58], mira: [2.4, 2.2, 0], sol: [-30, 13, 12], cs: '#ffc9a0', fs: 2.5, ch: '#f8d9c6', cp: '#4d6b68', fh: 1.35, niebla: '#f3cfb8', bruma: 0.5, noche: 0.12, exp: 1.02 },
    { ojo: [0.5, 9.6, 15.5], mira: [L.restaurante[0] + 0.4, 5.2, 2.6], sol: [12, 34, 16], cs: '#fff5e2', fs: 3.5, ch: '#dcecef', cp: '#5f7a5e', fh: 1.5, niebla: '#cfe0df', bruma: 0.16, noche: 0, exp: 1 },
    { ojo: [11, 10, 7.5], mira: [L.neblina[0], 6.7, L.neblina[1]], sol: [26, 20, 14], cs: '#ffe7bd', fs: 3.4, ch: '#d9e5dd', cp: '#5f7a5e', fh: 1.25, niebla: '#d9dfce', bruma: 0.22, noche: 0.05, exp: 1 },
    { ojo: [20.5, 7.6, 12], mira: [L.colibri[0], 5.2, L.colibri[1]], sol: [30, 8.5, 6], cs: '#ff9d5c', fs: 3.6, ch: '#f0b79c', cp: '#3b5358', fh: 1.05, niebla: '#e9a888', bruma: 0.3, noche: 0.55, exp: 1.02 },
    { ojo: [5.5, 11.8, 2.8], mira: [L.guadual[0] + 0.5, 8.4, L.guadual[1] + 0.3], sol: [-14, 26, 16], cs: '#8fb0dd', fs: 0.75, ch: '#40597a', cp: '#121f26', fh: 0.75, niebla: '#1b2c3a', bruma: 0.07, noche: 1, exp: 1.12 },
    { ojo: [14, 21, 55], mira: [2, 3, -1], sol: [-14, 26, 16], cs: '#9dbbe6', fs: 0.95, ch: '#46618a', cp: '#121f26', fh: 0.85, niebla: '#142430', bruma: 0.1, noche: 1, exp: 1.2 },
  ].map((k) => ({ ...k, ojo: new THREE.Vector3(...k.ojo), mira: new THREE.Vector3(...k.mira), sol: new THREE.Vector3(...k.sol), cs: new THREE.Color(k.cs), ch: new THREE.Color(k.ch), cp: new THREE.Color(k.cp), niebla: new THREE.Color(k.niebla) }));

  const ojo = new THREE.Vector3(), mira = new THREE.Vector3(), eje = new THREE.Vector3(0, 1, 0);
  let w = 1, h = 1, p = 0, sombra = -1, noche = 0, bruma = 0;
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  let giro = 0, giroMeta = 0;

  function medir() {
    w = lienzo.clientWidth || 1; h = lienzo.clientHeight || 1;
    render.setSize(w, h, false);
    camara.aspect = w / h;
    // Deja sitio al texto: a la izquierda en pantallas anchas, abajo en las altas.
    if (w > 860) camara.setViewOffset(w, h, -w * 0.16, 0, w, h); else camara.setViewOffset(w, h, 0, h * 0.13, w, h);
    camara.updateProjectionMatrix();
  }
  function fijar(progreso) {
    p = THREE.MathUtils.clamp(progreso, 0, momentos.length - 1);
    const i = Math.min(Math.floor(p), momentos.length - 2), t = suave(p - i, 0, 1), a = momentos[i], b = momentos[i + 1];
    ojo.lerpVectors(a.ojo, b.ojo, t); mira.lerpVectors(a.mira, b.mira, t);
    ojo.y += Math.sin(Math.PI * t) * 1.6; // la cámara se eleva un poco entre paradas
    sol.position.lerpVectors(a.sol, b.sol, t); sol.color.lerpColors(a.cs, b.cs, t); sol.intensity = mezcla(a.fs, b.fs, t);
    cielo.color.lerpColors(a.ch, b.ch, t); cielo.groundColor.lerpColors(a.cp, b.cp, t); cielo.intensity = mezcla(a.fh, b.fh, t);
    escena.fog.color.lerpColors(a.niebla, b.niebla, t); render.toneMappingExposure = mezcla(a.exp, b.exp, t);
    noche = mezcla(a.noche, b.noche, t); bruma = mezcla(a.bruma, b.bruma, t);
    m.vidrio.emissiveIntensity = noche * 1.9; m.foco.emissiveIntensity = noche * 3;
    for (const l of lamparas) l.intensity = l.userData.fuerza * noche;
    for (const s of halos) s.material.opacity = s.userData.fuerza * noche;
    estrellas.material.opacity = suave(noche, 0.6, 1) * 0.9;
    if (Math.abs(p - sombra) > 0.012) { render.shadowMap.needsUpdate = true; sombra = p; }
  }
  function dibujar(seg) {
    raton.sx += (raton.x - raton.sx) * 0.05; raton.sy += (raton.y - raton.sy) * 0.05; giro += (giroMeta - giro) * 0.09;
    const lejos = w > 860 ? 1 : mezcla(2.05, 1.36, Math.min(Math.abs(Math.sin((p / 5) * Math.PI)) * 2, 1));
    camara.position.copy(ojo).sub(mira).multiplyScalar(lejos).applyAxisAngle(eje, giro + raton.sx * 0.07).add(mira); camara.position.y += raton.sy * -0.7;
    const lejania = ojo.distanceTo(mira) * lejos; // en celular la cámara se aleja: la bruma también
    escena.fog.near = Math.max(40, lejania * 0.72); escena.fog.far = Math.max(95, lejania * 1.6);
    camara.lookAt(mira);
    for (const s of bancos) { s.position.x = s.userData.x + Math.sin(seg * s.userData.v + s.userData.f) * 3; s.material.opacity = bruma * (0.75 + 0.25 * Math.sin(seg * 0.3 + s.userData.f)); s.material.color.copy(escena.fog.color).lerp(blanco, 0.45); }
    if (noche > 0.02) {
      const f = 0.82 + 0.18 * Math.sin(seg * 11) * Math.sin(seg * 7.3 + 1);
      fuego.luz.intensity = fuego.luz.userData.fuerza * noche * f; fuego.halo.material.opacity = noche * 0.8 * f; fuego.llama.scale.set(0.6 * f, 0.95 + 0.25 * f, 1);
      luciernagas.material.opacity = noche * (0.45 + 0.4 * Math.sin(seg * 1.6)); luciernagas.position.set(Math.sin(seg * 0.35) * 0.4, Math.sin(seg * 0.6) * 0.18, Math.cos(seg * 0.3) * 0.4);
    } else luciernagas.material.opacity = 0;
    render.render(escena, camara);
  }
  const blanco = new THREE.Color('#fff'), v3 = new THREE.Vector3();
  /** Dónde cae cada lugar en la pantalla, para las etiquetas. */
  function enPantalla(id) {
    const [x, z] = LUGARES[id]; v3.set(x, cima(x, z) + 3.1, z).project(camara);
    return [(v3.x * 0.5 + 0.5) * w, (-v3.y * 0.5 + 0.5) * h];
  }
  medir(); fijar(0);
  return { medir, fijar, dibujar, enPantalla, raton: (x, y) => { raton.x = x; raton.y = y; }, girar: (d) => { giroMeta = THREE.MathUtils.clamp(giroMeta + d, -1.1, 1.1); }, soltar: () => { giroMeta = 0; }, render };
}
