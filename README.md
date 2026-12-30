# Demostración: restaurante con cabañas

Web ficticia creada por [KiboCode](https://www.kibocode.lat) para mostrar una carta, un calendario de cabañas, reservas y el panel del negocio. «Balcón del Yarumo» no existe, y las reservas se guardan solo en el navegador de quien prueba.

```
npm install
npm run dev     # verla en el computador
npm test        # probar las reglas de reserva
npm run build   # versión para publicar, en dist/
```

Los textos, precios y horarios están en `src/datos.js`. No aparece en Google a propósito (`noindex`).

Publicada en [restaurante.kibocode.lat](https://restaurante.kibocode.lat). Cada cambio que llega a `main` se publica solo en Cloudflare (`wrangler.jsonc`).
