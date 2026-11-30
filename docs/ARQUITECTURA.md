# Arquitectura: autopedido → Siesa

## Lo que hay hoy en el servidor (revisado el 30/11/2026, solo lectura)

- SQL Server 2019 en el servidor local de La Rufina. La base POS es `BD00101`, una de 4 cajas (BD00101 a BD00104). Su ERP padre es `SUnoEE_Larufina_Real` (Siesa Enterprise).
- Los meseros comandan con la app **Toma Pedido** de Siesa (usuario `tomapedido`). Los procedimientos son `sp_pdv_toma_pedido_zeus` (lectura de mesas, familias, modificadores y adiciones) y `sp_pdv_agregar_dato_cmda` (agregar a la comanda).
- Siesa trae un **módulo de autopedido QR**: tablas `t9677_pdv_cmda_appinfo` y `t9678_pdv_cmda_autopedido`, y el panel `sp_pdv_cons_pnl_cntrl_cmda` con estados PENDIENTE → MARCHADO → PEDIR_CUENTA → FINALIZADO. Está vacío, es decir, no se usa.

## Flujo propuesto

```
Celular del cliente (QR con token firmado de la mesa)
        │  HTTPS
        ▼
Backend en la nube (Supabase: tablas + Edge Functions)
  - valida el token de la mesa y el horario
  - recalcula precios con el catálogo sincronizado de Siesa
  - valida cantidades (1..20), modificadores existentes, nota ≤120 caracteres
  - guarda el pedido como PENDIENTE
        ▲  el puente consulta hacia afuera (no se abre ningún puerto en el MikroTik)
        │
Puente en el servidor de La Rufina (servicio Windows)
  - sincroniza la carta: ítems, precios, modificadores y adiciones (Siesa → nube)
  - toma los pedidos pendientes y los entra a Siesa por la cola de autopedido
    (t9678) o con sp_pdv_agregar_dato_cmda, el mismo camino que usa Toma Pedido
  - devuelve el estado (marchado, cuenta pedida) a la nube
        ▼
Siesa POS → impresora de cocina/barra → factura electrónica en caja
```

## Controles de seguridad (12 puntos)

| Riesgo | Control |
|---|---|
| Panel de admin abierto | El panel del personal solo con login y rol; nada de admin en la web pública |
| IDs sin protección | El QR lleva un token firmado e imposible de adivinar, no `?mesa=12` (eso es solo para el demo) |
| API key expuesta | En el navegador solo va la publishable key de Supabase; la service key y las credenciales SQL quedan en el puente o en Edge Functions |
| Precio editable | El cliente solo manda IDs y cantidades; el precio lo pone el servidor desde Siesa |
| Cantidad negativa | Validación 1..20 en la base (CHECK) y en la función |
| Pago falso | No se cobra en línea en la fase 1; si se agrega pasarela, se confirma solo con un webhook verificado |
| Cupón infinito | No hay cupones en la fase 1 |
| Admin al registrarse | Los clientes no se registran; los roles del personal se asignan a mano |
| Inyección de prompt | No hay IA en el flujo de pedido |
| XSS | Se pinta con `textContent`, CSP estricta y notas con límite de largo |
| Secretos en GitHub | El repo no tiene llaves; `.env` en `.gitignore` y secretos en Supabase o en el servidor |
| Inyección SQL | El puente usa solo consultas parametrizadas o procedimientos con parámetros, con un usuario SQL de permisos mínimos (no `sa` ni "Prueba") |

## Próximos pasos

1. Que La Rufina valide el prototipo.
2. Preguntar a Siesa por la activación y el formato del Autopedido QR (t9678).
3. Capturar con Extended Events una comanda real de Toma Pedido, con término y "sin…", para replicar el XML.
4. Crear el esquema en Supabase y el puente en modo prueba contra una copia de la base.
