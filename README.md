# Demostración: restaurante con cabañas

Web ficticia creada por [KiboCode](https://www.kibocode.lat) para mostrar una carta, un calendario de cabañas, reservas y el panel del negocio. «Balcón del Yarumo» no existe, y las reservas se guardan solo en el navegador de quien prueba. Los pedidos a la mesa sí pasan por un servidor, para ir del celular a la cocina, y se borran tras un día sin uso.

```
npm install
npm run dev     # verla en el computador
npm run servidor  # compilarla y abrirla con los pedidos en vivo (localhost:8787)
npm test        # probar las reglas de reserva
npm run build   # versión para publicar, en dist/
```

| Qué | Dónde |
| --- | --- |
| Textos, precios, horarios y reservas de ejemplo | `src/datos.js` |
| Reglas de reserva (probadas en `test/`) | `src/reservas.js` |
| La carta, con filtros, ficha y pedido | `src/carta.js` |
| Menú del código QR de cada mesa (`/menu`) | `menu.html`, `src/menu.js` |
| Pantalla de la cocina y códigos QR (`/cocina`) | `cocina.html`, `src/cocina.js` |
| Servidor que une celulares y cocina | `servidor/index.js`, `src/sala.js` |
| Reglas de los pedidos (probadas en `test/`) | `src/pedidos.js` |
| Mesa giratoria, parallax, transiciones y avance del recorrido | `src/movimiento.js` |
| Maqueta 3D: terreno, cabañas, luz y cámara | `src/finca3d.js` |
| Fotos y sus licencias | `src/fotos/`, `CREDITOS.md` |

Los platos que alguien elige en la carta se guardan con su reserva de mesa y aparecen en el mensaje y en el panel. Para cambiar un plato basta con editar `src/datos.js` y poner su foto en `src/fotos/`; `servidos` dice cuáles van en la mesa giratoria.

## Pedidos a la mesa

1. La cocina abre `/cocina`. La primera vez crea una llave que se queda en ese navegador; de ella sale el nombre de su sala.
2. Cada mesa tiene un QR con `/menu?mesa=N&sala=…`. Quien lo escanea puede pedir y ver lo de su mesa, pero no mover pedidos: para eso hace falta la llave.
3. El pedido pasa por *nuevo*, *preparando* y *servido*. Al marcar la mesa como pagada, queda limpia para los siguientes clientes.

Los QR dejan de servir si se borran los datos del navegador de la cocina, porque la llave cambia. En un proyecto real la llave se reemplaza por usuarios con contraseña. El servidor es un Worker de Cloudflare con un Durable Object por sala; recalcula los precios y limita las peticiones por conexión.

La cantidad de mesas se cambia en `mesas`, dentro de `src/datos.js`.

La maqueta se descarga solo cuando falta poco para llegar a ella. Si el equipo no tiene WebGL, el recorrido se cuenta con fotos; si la persona pidió menos movimiento, se quitan el parallax y las transiciones.

La web no aparece en Google a propósito (`noindex`).

Publicada en [restaurante.kibocode.lat](https://restaurante.kibocode.lat). Cada cambio que llega a `main` se publica solo en Cloudflare (`wrangler.jsonc`).
