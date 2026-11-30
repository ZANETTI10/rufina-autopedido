# La Rufina: autopedido desde las mesas de afuera

Prototipo para que La Rufina valide la experiencia: el cliente escanea el QR de su mesa, arma el pedido con términos, sides, ingredientes que quiere quitar y adiciones, lo envía a cocina y pide la cuenta.

**Estado:** prototipo visual. Los pedidos **no** llegan a Siesa todavía.

## Probarlo

- Demo: `https://zanetti10.github.io/rufina-autopedido/?mesa=12` (cambia el número de mesa en el link).
- Local: abre `index.html` con cualquier servidor estático, por ejemplo `python3 -m http.server`.

## Qué incluye

| Pantalla | Qué hace |
|---|---|
| Inicio | Mesa, ver carta, otra ronda, postres, llamar al mesero, pedir la cuenta |
| Carta | Comida y bebidas de la carta actual de La Rufina, por secciones |
| Producto | Término (obligatorio en carnes), side (obligatorio donde la carta dice "Elige tu side"), quitar ingredientes, adiciones, copa/jarra/botella, nota para cocina, cantidad |
| Pedido | Revisar, editar, cambiar cantidades, nombre opcional, enviar a cocina |
| Mis pedidos | Estado Recibido → En cocina → En camino (simulado en el demo) |
| Cuenta | Consumo, propina voluntaria sugerida del 10 % y pedir la cuenta |

## Archivos

- `index.html`: estructura y política de seguridad de contenido (CSP).
- `styles.css`: estilo La Rufina (muro encalado, verde monte, hoja de bijao y brasa).
- `data.js`: carta tomada de menupp. En producción se lee de Siesa.
- `app.js`: lógica del prototipo.
- `docs/ARQUITECTURA.md`: cómo se conecta con Siesa y los controles de seguridad.

## Pendiente para validar con La Rufina

- [ ] Que el dueño apruebe el look y el flujo.
- [ ] Confirmar qué platos llevan término, side obligatorio, qué se puede quitar y el precio de las adiciones. Todo eso sale de Siesa.
- [ ] Definir si el pedido entra directo a cocina o primero lo aprueba un mesero (panel de autopedido de Siesa).
- [ ] Definir el manejo de la propina.
