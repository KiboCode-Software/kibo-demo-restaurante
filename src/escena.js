// Ilustraciones dibujadas para este demo. En una web real aquí van las fotos del lugar.
const CIELOS = {
  alba: ['#f6c9a4', '#f3e3c8', '#8fb3a5', '#4f8374', '#23584c', '#143c34', '#fff3d6'],
  tarde: ['#f08a4b', '#f9c777', '#7f9c7c', '#47745e', '#235244', '#12372f', '#fff0bf'],
  noche: ['#0c2733', '#2b5a63', '#2a5a5a', '#1c4745', '#123632', '#0a2522', '#f4ecd2'],
};
const yarumo = (x, y, e, c, h) =>
  `<g transform="translate(${x} ${y}) scale(${e})"><path d="M-3 0C-1-60 2-110 0-168M0-110C16-128 24-140 34-150M0-92C-16-112-26-122-38-130" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>${[[0, -172], [38, -154], [-42, -134]].map(([a, b]) => `<g transform="translate(${a} ${b})" fill="${h}">${[-80, -48, -16, 16, 48, 80].map((g) => `<path transform="rotate(${g})" d="M0 4C-13-14-10-40 0-54 10-40 13-14 0 4Z"/>`).join('')}</g>`).join('')}</g>`;
const casa = (x, y, e, tipo, luz) => {
  const techo = tipo === 'alba' ? 'M-86 8L0-138L86 8Z' : tipo === 'tarde' ? 'M-122-58L0-124L122-58L112-44L-112-44Z' : 'M-150-62L-64-128H64L150-62L140-48H-140Z';
  const muro = tipo === 'alba' ? '<path d="M-58 0L0-104L58 0Z" fill="#c9793e"/>' : `<path d="M${tipo === 'tarde' ? '-96-46H96V0H-96' : '-124-50H124V0H-124'}Z" fill="#c9793e"/>`;
  const v = (a, b, w, h) => `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="2" fill="${luz}"/><path d="M${a + w / 2} ${b}v${h}M${a} ${b + h / 2}h${w}" stroke="#7a3f1c" stroke-width="3"/>`;
  const vent = tipo === 'alba' ? v(-24, -52, 48, 48) : tipo === 'tarde' ? v(-78, -36, 40, 26) + v(38, -36, 40, 26) : v(-106, -40, 44, 28) + v(-22, -40, 44, 28) + v(62, -40, 44, 28);
  const a = tipo === 'alba' ? 78 : tipo === 'tarde' ? 118 : 146;
  return `<g transform="translate(${x} ${y}) scale(${e})"><path d="M${-a + 14} 8V52M${a - 14} 8V52M-26 8V52M26 8V52" stroke="#552b14" stroke-width="8"/>${muro}${vent}<path d="${techo}" fill="${tipo === 'alba' ? 'none' : '#7c2c14'}" ${tipo === 'alba' ? 'stroke="#7c2c14" stroke-width="15" stroke-linejoin="round"' : ''}/><path d="M${-a} 0H${a}V10H${-a}Z" fill="#8d4a22"/><path d="M${-a}-22H-60M60-22H${a}M${-a + 3}-22V0M${a - 3}-22V0" stroke="#8d4a22" stroke-width="4"/></g>`;
};
const capas = (c, w) => `<path d="M0 226C120 206 210 262 330 236S560 150 690 232 900 190 1010 128 1230 214 1350 150 1520 190 ${w} 150V900H0Z" fill="${c[2]}"/><path d="M0 420C170 330 270 420 430 350S700 300 850 380 1130 260 1290 340 1500 270 ${w} 300V900H0Z" fill="${c[3]}"/><path d="M0 540C190 440 330 560 520 480S860 470 1010 520 1290 420 ${w} 470V900H0Z" fill="${c[4]}"/>`;
const pueblo = (luz) => Array.from({ length: 46 }, (_, i) => `<circle cx="${430 + ((i * 97) % 500)}" cy="${452 + ((i * 37) % 60) + Math.abs(((i * 97) % 500) - 250) * 0.06}" r="${1.5 + (i % 3) * 0.7}" fill="${luz}" opacity="${0.55 + (i % 4) * 0.13}"/>`).join('');

export function portada() {
  const c = ['#0f3640', '#e9874f', '#5f8a83', '#36695f', '#1d4d43', '#0c2b26'];
  const focos = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return `<circle cx="${1000 + 600 * t}" cy="${548 + 150 * t * (1 - t)}" r="6" fill="#ffd77a"/><circle cx="${1000 + 600 * t}" cy="${548 + 150 * t * (1 - t)}" r="17" fill="#ffd77a" opacity=".2"/>`; }).join('');
  const mesa = (x) => `<g transform="translate(${x} 742)"><path d="M-44-44H44M0-44V0M-20 0H20" stroke="#5a2c14" stroke-width="8" stroke-linecap="round"/><path d="M-76-74V-30H-52V0M-76-30V0M76-74V-30H52V0M76-30V0" stroke="#d9481c" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-54" r="7" fill="#ffd77a"/><circle cx="0" cy="-54" r="24" fill="#ffd77a" opacity=".22"/></g>`;
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset=".2" stop-color="#2c5760"/><stop offset=".38" stop-color="${c[1]}"/><stop offset=".5" stop-color="#f7c87e"/></linearGradient><linearGradient id="bruma" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fbe3bd" stop-opacity="0"/><stop offset=".5" stop-color="#fbe3bd" stop-opacity=".34"/><stop offset="1" stop-color="#fbe3bd" stop-opacity="0"/></linearGradient></defs><rect width="1600" height="900" fill="url(#cielo)"/><circle class="sol" cx="1440" cy="292" r="52" fill="#ffe7ab"/><g transform="translate(0 165)">${capas(c, 1600)}<rect y="190" width="1600" height="420" fill="url(#bruma)"/>${pueblo('#ffe2a0')}</g><path d="M0 700C260 610 520 690 800 700S1300 650 1600 640V900H0Z" fill="${c[5]}"/>${yarumo(930, 730, 1.35, '#b9c7b4', '#dfe8d8')}${yarumo(700, 760, 0.85, '#8fa796', '#a9c0ad')}<path d="M1000 548Q1300 623 1600 548" stroke="#0a211d" stroke-width="3" fill="none"/>${focos}<path d="M1000 540V750" stroke="#6d3417" stroke-width="13"/><path d="M960 742H1600V768H960Z" fill="#8d4a22"/><path d="M990 768V900M1200 768V900M1410 768V900" stroke="#55290f" stroke-width="16"/>${mesa(1150)}${mesa(1420)}<path d="M960 690H1062M960 690V742M1010 690V742" stroke="#8d4a22" stroke-width="7"/></svg>`;
}

export function cabana(tipo, nombre) {
  const c = CIELOS[tipo];
  const estrellas = tipo === 'noche' ? Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137) % 800}" cy="${(i * 61) % 200}" r="${1 + (i % 3) * 0.6}" fill="#f4ecd2"/>`).join('') : '';
  const id = `c-${tipo}`;
  return `<svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Ilustración de la cabaña ${nombre}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset=".6" stop-color="${c[1]}"/></linearGradient></defs><rect width="800" height="560" fill="url(#${id})"/>${estrellas}<circle cx="${tipo === 'tarde' ? 600 : 180}" cy="120" r="${tipo === 'noche' ? 26 : 40}" fill="${c[6]}"/><g transform="scale(.62)">${capas(c, 1600)}</g><path d="M0 450C160 410 300 450 440 446S690 420 800 436V560H0Z" fill="${c[5]}"/>${yarumo(tipo === 'tarde' ? 130 : 672, 470, 1.15, tipo === 'noche' ? '#6f8f88' : '#c5d1bd', tipo === 'noche' ? '#86a69d' : '#e3eadb')}${casa(tipo === 'tarde' ? 470 : 370, 420, tipo === 'alba' ? 1.6 : 1.45, tipo, tipo === 'alba' ? '#ffe9b8' : '#ffd36b')}</svg>`;
}
