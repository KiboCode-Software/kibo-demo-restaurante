// Vite cambia cada foto por su dirección final, con versión de escritorio y de celular (-m).
const rutas = import.meta.glob('./fotos/*.webp', { eager: true, query: '?url', import: 'default' });
const ruta = (n) => rutas[`./fotos/${n}.webp`];

/** Etiqueta de imagen con sus dos tamaños. `ancho` es el de la versión grande. */
export const foto = (n, alt, { ancho, alto, sizes = '100vw', clase = '' }) =>
  `<img ${clase ? `class="${clase}"` : ''} src="${ruta(n)}" srcset="${ruta(`${n}-m`)} ${ancho / 2}w, ${ruta(n)} ${ancho}w" sizes="${sizes}" width="${ancho}" height="${alto}" alt="${alt}" loading="lazy" decoding="async">`;
