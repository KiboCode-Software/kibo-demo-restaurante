# Demostración: restaurante con cabañas

Web ficticia creada por [KiboCode](https://www.kibocode.lat) para mostrar una carta, un calendario de cabañas, reservas y el panel del negocio. «Balcón del Yarumo» no existe, y las reservas se guardan solo en el navegador de quien prueba.

```
npm install
npm run dev     # verla en el computador
npm test        # probar las reglas de reserva
npm run build   # versión para publicar, en dist/
```

| Qué | Dónde |
| --- | --- |
| Textos, precios, horarios y reservas de ejemplo | `src/datos.js` |
| Reglas de reserva (probadas en `test/`) | `src/reservas.js` |
| Mesa giratoria, parallax, transiciones y avance del recorrido | `src/movimiento.js` |
| Maqueta 3D: terreno, cabañas, luz y cámara | `src/finca3d.js` |
| Fotos y sus licencias | `src/fotos/`, `CREDITOS.md` |

Los platos que alguien elige en la carta se guardan con su reserva de mesa y aparecen en el mensaje y en el panel. Para cambiar un plato basta con editar `src/datos.js` y poner su foto en `src/fotos/`; `servidos` dice cuáles van en la mesa giratoria.

La maqueta se descarga solo cuando falta poco para llegar a ella. Si el equipo no tiene WebGL, el recorrido se cuenta con fotos; si la persona pidió menos movimiento, se quitan el parallax y las transiciones.

La web no aparece en Google a propósito (`noindex`).

Publicada en [restaurante.kibocode.lat](https://restaurante.kibocode.lat). Cada cambio que llega a `main` se publica solo en Cloudflare (`wrangler.jsonc`).
