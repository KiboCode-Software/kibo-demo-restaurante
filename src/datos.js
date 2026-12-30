// Negocio inventado por KiboCode para mostrar cómo funciona una web con reservas.
export const negocio = 'Balcón del Yarumo';

export const carta = [
  { grupo: 'Para compartir', platos: [
    { nombre: 'Patacones del balcón', detalle: 'Con hogao, queso rallado y ají de la casa', precio: 24000 },
    { nombre: 'Empanadas de trucha', detalle: 'Seis unidades, masa de maíz y limón mandarino', precio: 26000 },
    { nombre: 'Chicharrón de siete patas', detalle: 'Con arepa redonda y guacamole', precio: 32000 },
  ] },
  { grupo: 'Platos fuertes', platos: [
    { nombre: 'Trucha al trapiche', detalle: 'Reducción de panela, yuca frita y ensalada', precio: 48000 },
    { nombre: 'Bandeja de la vereda', detalle: 'Fríjol, carne molida, chicharrón, huevo y maduro', precio: 44000 },
    { nombre: 'Costilla en guarapo', detalle: 'Cocida seis horas, con puré de arracacha', precio: 56000 },
    { nombre: 'Arroz de monte', detalle: 'Setas, guatila asada y queso campesino. Vegetariano', precio: 38000 },
  ] },
  { grupo: 'Dulce y café', platos: [
    { nombre: 'Brevas con arequipe', detalle: 'Con cuajada fresca', precio: 16000 },
    { nombre: 'Torta de banano', detalle: 'Tibia, con helado de café', precio: 18000 },
    { nombre: 'Café de la finca', detalle: 'Filtrado en la mesa, para dos', precio: 14000 },
  ] },
];

// `ocupadas` son días contados desde hoy: así el calendario siempre tiene ejemplos.
export const cabanas = [
  { id: 'neblina', nombre: 'Neblina', personas: 2, semana: 190000, finde: 240000, detalle: 'Cama doble, tina y ventanal hacia el valle.', cielo: 'alba', ocupadas: [2, 3, 9, 10, 11, 23, 24] },
  { id: 'colibri', nombre: 'Colibrí', personas: 4, semana: 260000, finde: 320000, detalle: 'Dos habitaciones, cocineta y hamacas en el corredor.', cielo: 'tarde', ocupadas: [4, 5, 6, 16, 17] },
  { id: 'guadual', nombre: 'Guadual', personas: 6, semana: 340000, finde: 420000, detalle: 'Tres habitaciones, fogón de leña y mascotas bienvenidas.', cielo: 'noche', ocupadas: [1, 8, 9, 15, 16, 29, 30] },
];

// 0 es domingo. Los lunes está cerrado.
export const horario = { 0: [12, 18], 2: [12, 21], 3: [12, 21], 4: [12, 21], 5: [12, 22], 6: [12, 22] };
