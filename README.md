# Noche en el Viñedo · BNI Nexo San Miguel

Sitio de boletos para un evento BNI en un viñedo de San Miguel de Allende. Hoy es una **muestra** para
Oliverio y Gaby: fecha, lugar, precio y fotos son de ejemplo (`src/lib/event.ts`, `src/lib/photos.ts`).
Producto en [PRODUCT.md](PRODUCT.md); sistema visual en [DESIGN.md](DESIGN.md).

## Desarrollo

```bash
npm install
npm run dev -- -p 3100
```

### Modo muestra

Sin `NEXT_PUBLIC_SUPABASE_URL` o sin `CONEKTA_PRIVATE_KEY` el sitio corre completo en modo muestra:

- El pedido viaja dentro de su propio enlace, firmado (`src/lib/server/demo-order.ts`). No se guarda nada.
- "Ir a pagar" abre `/pago-de-prueba`, que hace las veces del checkout de Conekta (tarjeta, efectivo en
  tiendas, SPEI). No se escriben datos de tarjeta y no se cobra nada.
- La transferencia directa muestra la cuenta de ejemplo y un botón que simula la confirmación del comité.
- `/gracias`, `/pedido/…`, `/boleto/…`, el PDF y la vista del correo (`/api/demo/correo`) funcionan igual que en real.
- `/admin` y `/staff` muestran datos de ejemplo sin iniciar sesión.

## Puesta en marcha (cuando Oliverio apruebe)

1. **Datos del evento:** `src/lib/event.ts` (pon `SAMPLE = false`), cuenta para transferencias en `BANK_TRANSFER`,
   fotos reales del viñedo en `src/lib/photos.ts`.
2. **Supabase:** crea el proyecto y ejecuta en orden `supabase/migrations/001_init.sql`, `002_email_status.sql` y
   `003_conekta.sql`.
3. **Conekta** (cuenta del titular; él captura sus propios datos fiscales y bancarios):
   - Llaves de prueba primero. Webhook a `https://<dominio>/api/conekta/webhook` con `order.paid`,
     `order.expired` y `order.canceled`. Copia la llave pública del webhook a `CONEKTA_WEBHOOK_PUBLIC_KEY`.
   - Haz una compra de prueba completa (tarjeta `4242 4242 4242 4242`, SPEI simulado) antes de pedir la activación.
   - Antes de salir a producción, confirma en el sandbox la versión del API y la forma del payload que usa
     `src/lib/server/conekta.ts`.
4. **Resend:** verifica el dominio y crea una API key.
5. **Vercel:** importa el repo, agrega las variables de `.env.example` y conecta el dominio.
6. **Organizadores:** Supabase Auth con enlace al correo; da de alta cada correo en la tabla `staff`
   (`role` = `admin` o `staff`).

## Rutas

| Ruta | Qué es |
|---|---|
| `/` | Landing: callejón → ventana → muro de nichos |
| `/comprar` | Formulario de compra (en línea o transferencia directa) |
| `/pago-de-prueba` | Solo muestra: sustituye al checkout de Conekta |
| `/gracias` | Confirmación después del pago |
| `/pedido/[token]` | "Mis boletos": ver, PDF, transferir a otra persona; datos de transferencia si aplica |
| `/boleto/[token]` | Boleto individual con QR |
| `/terminos`, `/devoluciones`, `/aviso-de-privacidad`, `/contacto` | Páginas que Conekta pide para activar la cuenta |
| `/api/conekta/webhook` | Confirma pagos, emite boletos y envía correos |
| `/admin` | Panel: resumen, asistentes, confirmar transferencias, exportar, alta manual |
| `/staff` | Escáner de la entrada |

## Fotos provisionales

Todas vienen de Unsplash (licencia libre) y se sirven desde su CDN; cada una guarda su página de origen en
`src/lib/photos.ts`. Se reemplazan por fotos del viñedo real antes de publicar.
