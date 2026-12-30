// Negocio inventado por KiboCode para mostrar cómo funciona una web con reservas.
export const negocio = 'Balcón del Yarumo';

// `id` es también el nombre de la foto en src/fotos. `apaisada`: su tarjeta ocupa dos columnas.
// `va` es el id de lo que se recomienda para acompañar.
export const carta = [
  { grupo: 'Para compartir', platos: [
    { id: 'empanadas', nombre: 'Empanadas de trucha', detalle: 'Seis, con suero de limón mandarino', precio: 26000, carne: true, va: 'limonada',
      cuento: 'La masa se muele en la mañana y se rellena con trucha ahumada y papa criolla. Se fríen cuando las pides.', contiene: ['pescado', 'lácteos'] },
    { id: 'chicharron', nombre: 'Chicharrón con limón', detalle: 'Blando por dentro, crocante por fuera', precio: 32000, carne: true, va: 'maracuya',
      cuento: 'Primero a fuego bajo en su propia grasa y al final a fuego alto, para que el cuero reviente. Solo lleva sal y limón.', contiene: [] },
    { id: 'tostadas', nombre: 'Tostadas de breva', detalle: 'Cuajada fresca, breva y miel de caña', precio: 24000, va: 'limonada',
      cuento: 'Pan de la casa tostado en la plancha, cuajada del día y brevas del solar. La flor también se come.', contiene: ['gluten', 'lácteos'] },
  ] },
  { grupo: 'Sopas', platos: [
    { id: 'sopa', nombre: 'Sopa de la vereda', detalle: 'Fríjol blanco, papa, mazorca, aguacate y ají', precio: 28000, apaisada: true, va: 'limonada',
      cuento: 'La que se toma al mediodía en las fincas de por aquí. El ají va encima: si no te gusta el picante, dinos y lo quitamos.', contiene: [] },
    { id: 'crema', nombre: 'Crema de espinaca', detalle: 'Champiñones dorados y aceite de cilantro', precio: 22000, va: 'tostadas',
      cuento: 'Espinaca de la huerta con un poco de papa, para que espese sin harina. Llega en cuenco de madera y guarda bien el calor.', contiene: ['lácteos'] },
  ] },
  { grupo: 'Platos fuertes', platos: [
    { id: 'trucha', nombre: 'Trucha al trapiche', detalle: 'Entera, con reducción de panela y ensalada', precio: 48000, carne: true, va: 'maracuya',
      cuento: 'Va entera a la parrilla con rodajas de limón. La reducción de panela llega aparte, en jarrita, para que decidas cuánta.', contiene: ['pescado'] },
    { id: 'costilla', nombre: 'Costilla en guarapo', detalle: 'Seis horas de cocción, con puré de arracacha', precio: 56000, carne: true, va: 'limonada',
      cuento: 'Se cocina en guarapo de caña hasta que suelta el hueso. No hace falta cuchillo.', contiene: ['lácteos'] },
    { id: 'arroz', nombre: 'Arroz de monte', detalle: 'Cremoso, con setas y queso campesino', precio: 38000, va: 'limonada',
      cuento: 'Se revuelve al momento y tarda unos veinte minutos. Mientras tanto, unas tostadas de breva.', contiene: ['lácteos'] },
    { id: 'lomo', nombre: 'Lomo al carbón', detalle: 'Vegetales asados y crema de queso con hierbas', precio: 58000, carne: true, apaisada: true, va: 'maracuya',
      cuento: 'Sobre brasa de leña, en término medio si no dices otra cosa. Los vegetales cambian con lo que dé la huerta.', contiene: ['lácteos'] },
    { id: 'frijoles', nombre: 'Fríjoles de la casa', detalle: 'Con arroz sofrito y queso rallado', precio: 34000, va: 'maracuya',
      cuento: 'Remojados desde la noche anterior y cocidos con hogao, sin tocino. El arroz se moldea y se dora por debajo.', contiene: ['lácteos'] },
  ] },
  { grupo: 'Dulce', platos: [
    { id: 'torta', nombre: 'Torta de banano', detalle: 'Con nueces, servida tibia', precio: 18000, va: 'cafe',
      cuento: 'Banano bien maduro, panela y nueces. Se hornea a las tres de la tarde y casi nunca llega a la noche.', contiene: ['gluten', 'huevo', 'frutos secos'] },
    { id: 'brevas', nombre: 'Torta de queso y breva', detalle: 'Con miel de la finca', precio: 20000, apaisada: true, va: 'cafe',
      cuento: 'Queso crema horneado sobre galleta, con brevas frescas y miel por encima. Alcanza para dos.', contiene: ['gluten', 'huevo', 'lácteos'] },
  ] },
  { grupo: 'Para tomar', platos: [
    { id: 'cafe', nombre: 'Café de la finca', detalle: 'Filtrado en la mesa, para dos', precio: 14000, va: 'torta',
      cuento: 'Sale del cafetal que ves en el recorrido. Lo colamos frente a ti y te contamos de qué lote viene.', contiene: [] },
    { id: 'maracuya', nombre: 'Maracuyá con piña', detalle: 'Pulpa natural, hierbabuena y hielo', precio: 14000, va: 'chicharron',
      cuento: 'Con las semillas, sin colar. Se puede pedir sin azúcar.', contiene: [] },
    { id: 'limonada', nombre: 'Limonada con hierbabuena', detalle: 'Con soda y un fondo de panela', precio: 11000, va: 'empanadas',
      cuento: 'La panela queda abajo: revuelve antes del primer sorbo.', contiene: [] },
  ] },
];
export const platos = carta.flatMap((g) => g.platos);

// Mesas del restaurante: cada una tiene su código QR.
export const mesas = 8;

// Los que van en la mesa giratoria, en orden. Cada uno tiene su foto recortada: mesa-<id>.webp.
export const servidos = ['trucha', 'arroz', 'lomo', 'crema', 'frijoles', 'sopa'];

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
