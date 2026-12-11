---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/comprar/page.tsx"]
---

# Landing: Noche en el Viñedo (BNI Nexo San Miguel)

Scope: landing (Persuade) plus the surfaces that inherit it: compra, pago de prueba, gracias, mis boletos, boleto/PDF, correo. Panel y escáner (Operate) heredan paleta en modo sobrio.
Audiencia: miembros BNI e invitados, desde el celular vía WhatsApp; primer público Oliverio y Gaby (sample).
Acción: Comprar boletos, visible en la primera pantalla.
Datos del evento provisionales (event.ts) hasta confirmación de Oliverio.

## Direction contract

THESIS: Llegar al evento caminando un callejón de San Miguel hasta un portón que se abre al viñedo; rechaza la página de vinícola de lujo (foto a sangre con velo, serif dorada y fila de tarjetas).

OWN-WORLD: Muros de cal (#efe6d2), almagre (#b04a2c) y ocre (#d39a3a) con guardapolvo rojo BNI (#c8102e) al pie de cada muro; cantera rosa (#d1a58e) en marcos y arcos; añil de azulejo (#1f4c8f) para rótulos; etiqueta de vino en papel (#f7f1e3) con tinta café (#3b2a1a) como pieza de compra y boleto. Marcellus en placas y azulejos, Hanken Grotesk en datos. El viñedo solo se ve a través de la arquitectura (portón, ventana, nichos).

STORY: Entiende que es un evento BNI en un viñedo de San Miguel, cuándo y cuánto; cree que vale la pena por el lugar y la red; compra en minutos y recibe su boleto-etiqueta.

FIRST VIEWPORT: Callejón en punto de fuga a pantalla completa: muro izquierdo almagre con el azulejo del nombre del evento; muro derecho ocre con la etiqueta de vino colgada (fecha, hora, lugar, precio, Comprar boletos); al centro el portón de cantera con foto real del viñedo; guardapolvos rojos convergen; BNI Nexo San Miguel en blanco sobre el guardapolvo izquierdo. En celular: un muro a la vez, etiqueta y botón en la primera pantalla.

FORM: Fusión elegida por el usuario de "El callejón" y "Ventana y nichos" (ronda segura 3, candidatos grounded). Señal: scroll que avanza por el callejón y el portón crece hasta la ventana alta (estructura de 21st.dev scroll-expansion-hero, sin secuestrar la rueda); galería con zoom parallax (21st.dev zoom-parallax) dentro de nichos. seed: 066b87225da68e44

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
