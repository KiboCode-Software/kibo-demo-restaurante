// Negocio inventado por KiboCode para mostrar cómo funciona una web con reservas.
export const negocio = 'Balcón del Yarumo';

// `foto` es el nombre del archivo en src/fotos. Solo la llevan los platos que tienen una imagen fiel.
export const carta = [
  { grupo: 'Para compartir', platos: [
    { nombre: 'Empanadas de trucha', detalle: 'Seis unidades, masa de maíz y suero de limón mandarino', precio: 26000, foto: 'empanadas' },
    { nombre: 'Patacones del balcón', detalle: 'Con hogao, queso rallado y ají de la casa', precio: 24000 },
    { nombre: 'Chicharrón de siete patas', detalle: 'Con arepa redonda y guacamole', precio: 32000 },
  ] },
  { grupo: 'Platos fuertes', platos: [
    { nombre: 'Trucha al trapiche', detalle: 'Entera, con reducción de panela, limón y ensalada', precio: 48000, foto: 'trucha' },
    { nombre: 'Costilla en guarapo', detalle: 'Cocida seis horas, sobre puré de arracacha', precio: 56000, foto: 'costilla' },
    { nombre: 'Arroz de monte', detalle: 'Cremoso, con setas y queso campesino. Vegetariano', precio: 38000, foto: 'arroz' },
    { nombre: 'Bandeja de la vereda', detalle: 'Fríjol, carne molida, chicharrón, huevo y maduro', precio: 44000 },
  ] },
  { grupo: 'Dulce y café', platos: [
    { nombre: 'Torta de banano', detalle: 'Tibia, con helado de café', precio: 18000, foto: 'torta' },
    { nombre: 'Brevas con arequipe', detalle: 'Con cuajada fresca', precio: 16000 },
    { nombre: 'Café de la finca', detalle: 'Filtrado en la mesa, para dos', precio: 14000, foto: 'cafe' },
  ] },
];

// `ocupadas` son días contados desde hoy: así el calendario siempre tiene ejemplos.
export const cabanas = [
  { id: 'neblina', nombre: 'Neblina', personas: 2, semana: 190000, finde: 240000, ocupadas: [2, 3, 9, 10, 11, 23, 24],
    detalle: 'Una cabaña en A para dos, metida entre los árboles. Se despierta mirando las copas.',
    servicios: ['Cama doble', 'Tina junto al ventanal', 'Desayuno incluido', 'Parqueadero'],
    fotos: ['Cabaña en forma de A con luces, entre árboles altos', 'Cama bajo un ventanal triangular que da al bosque', 'Tina junto a los ventanales, con el bosque detrás'] },
  { id: 'colibri', nombre: 'Colibrí', personas: 4, semana: 260000, finde: 320000, ocupadas: [4, 5, 6, 16, 17],
    detalle: 'Dos habitaciones, cocineta y una hamaca afuera, para quedarse sin plan.',
    servicios: ['Dos habitaciones', 'Cocineta', 'Hamacas en el corredor', 'Desayuno incluido'],
    fotos: ['Cabaña de madera con una hamaca al frente', 'Sala de madera con un ventanal sobre el valle', 'Sillón junto a la ventana, con luz de tarde'] },
  { id: 'guadual', nombre: 'Guadual', personas: 6, semana: 340000, finde: 420000, ocupadas: [1, 8, 9, 15, 16, 29, 30],
    detalle: 'La casa grande: tres habitaciones, fogón de leña y espacio para el perro.',
    servicios: ['Tres habitaciones', 'Fogón de leña', 'Fogata', 'Mascotas bienvenidas'],
    fotos: ['Casa grande de madera frente a una montaña con neblina', 'Baño de madera con ventanas al bosque', 'Olla sobre el fogón de leña'] },
];

// Paradas del recorrido en 3D, en el orden de `momentos` en finca3d.js.
export const recorrido = [
  { hora: '5:40 a. m.', nombre: 'La finca', texto: 'El valle amanece tapado. A las siete la neblina ya subió y se ve el río.' },
  { hora: '12:30 p. m.', nombre: 'El restaurante', texto: 'Cuatro mesas sobre el balcón y la cocina detrás. Es el mejor sitio para almorzar largo.', lugar: 'restaurante', ir: 'mesa', boton: 'Reservar una mesa' },
  { hora: '4:00 p. m.', nombre: 'Neblina', texto: 'Para dos. El ventanal mira al norte: luz pareja toda la tarde.', lugar: 'neblina', ir: 'neblina', boton: 'Ver fechas de Neblina' },
  { hora: '6:10 p. m.', nombre: 'Colibrí', texto: 'Para cuatro. Desde la hamaca se ve caer el sol sobre el río.', lugar: 'colibri', ir: 'colibri', boton: 'Ver fechas de Colibrí' },
  { hora: '8:00 p. m.', nombre: 'Guadual', texto: 'Para seis. La más alta de las tres, con fogata propia.', lugar: 'guadual', ir: 'guadual', boton: 'Ver fechas de Guadual' },
  { hora: '9:30 p. m.', nombre: 'Buenas noches', texto: 'Se apaga la cocina, quedan los grillos. Toca una cabaña para volver a ella.' },
];

export const planes = [
  { foto: 'ave', nombre: 'Colibríes al desayuno', texto: 'Los bebederos están frente al comedor. Llegan más entre las 6 y las 8 de la mañana.', dato: 'Todos los días', alt: 'Colibrí verde bebiendo de una flor rosada' },
  { foto: 'cosecha', nombre: 'Del cafetal a la taza', texto: 'Se recoge, se tuesta y se cuela. Dura dos horas y te llevas media libra.', dato: 'Sábados, 9 a. m.', alt: 'Recolector de café con sombrero y canasto lleno' },
  { foto: 'palmas', nombre: 'Caminata entre palmas', texto: 'Ocho kilómetros por potrero y bosque, con guía. Lleva botas: siempre hay barro.', dato: 'Domingos, 7 a. m.', alt: 'Palmas de cera altísimas entre la neblina' },
  { foto: 'fogata', nombre: 'Fogata y aguapanela', texto: 'La prendemos al cerrar la cocina. Si llueve, se pasa al corredor.', dato: 'Viernes y sábado', alt: 'Personas alrededor de una fogata al anochecer' },
];

// 0 es domingo. Los lunes está cerrado.
export const horario = { 0: [12, 18], 2: [12, 21], 3: [12, 21], 4: [12, 21], 5: [12, 22], 6: [12, 22] };

// Reservas inventadas para que el panel no abra vacío. Los días se cuentan desde hoy.
export const ejemplos = [
  { tipo: 'cabana', cabana: 'neblina', desde: 5, noches: 2, personas: 2, nombre: 'Laura Restrepo', nota: 'Es nuestro aniversario, ¿se puede llegar antes de las 3?', estado: 'nueva' },
  { tipo: 'cabana', cabana: 'guadual', desde: 11, noches: 3, personas: 6, nombre: 'Familia Ospina', nota: 'Vamos con un perro mediano.', estado: 'confirmada' },
  { tipo: 'cabana', cabana: 'colibri', desde: 9, noches: 2, personas: 3, nombre: 'Andrés Gil', nota: '', estado: 'confirmada' },
];
