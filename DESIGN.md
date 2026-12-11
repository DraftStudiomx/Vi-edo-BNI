# DESIGN · Noche en el Viñedo

The world: a walk down a San Miguel de Allende callejón that ends at a cantera doorway opening onto the vineyard.
Painted walls (almagre, ocre, cal), the red BNI guardapolvo painted along the bottom of each wall, azulejo signs,
and the ticket itself as a wine label. The vineyard is the hero; BNI is present but never leads.

## Palette (`src/app/globals.css`)

| Token | Hex | Use |
|---|---|---|
| `--cal` | `#efe6d2` | Lime-washed wall; header, light sections |
| `--almagre` | `#b04a2c` | Red-earth wall; form and inner pages background |
| `--ocre` | `#d39a3a` | Ochre wall; "Cómo llegar" |
| `--cantera` | `#d1a58e` | Pink stone; arches, door surrounds, seal |
| `--anil` | `#1f4c8f` | Azulejo blue; signs only |
| `--papel` | `#f7f1e3` | Label paper; panels, ticket, email body |
| `--tinta` / `--tinta-soft` | `#3b2a1a` / `#6b5640` | Text |
| `--red` / `--red-deep` | `#c8102e` / `#9e0c24` | BNI red: guardapolvo, primary button, footer |

Contrast: body text is tinta on papel/cal (≥ 9:1); white on `--red` buttons ≥ 5.5:1. Ocre and cantera never carry text.

## Type

- **Marcellus** (display): titles, the event name, numerals on the ticket. One weight.
- **Hanken Grotesk** (text): body, labels, buttons. Labels are small caps-style uppercase with tracking, used only for
  field names and ticket cells, never as eyebrows above headings.
- Self-hosted from `src/fonts` (woff2 for the web, woff for the PDF and share card).

## Materials (global classes)

- `.etiqueta` — wine label: papel with a double hairline rule inset. Every panel, the ticket and the form.
- `.guardapolvo` — the painted red band at the foot of a wall, with a thin darker line on top. Closes every wall
  section (`.zocalo`) and forms the footer. (The detector reads its top line as a "side-tab"; it is the painted
  edge of the band, not a card accent.)
- `.azulejo` — blue-framed tile sign for the event name.
- `.perfora` — dashed tear line between ticket and stub.
- Buttons: `.btn` (outlined tinta) and `.btn--primary` (BNI red, price and arrow inside).

## Layout

Landing (`src/app/page.tsx`) follows callejón → ventana → muro de nichos:

1. **Callejón** (`Callejon.tsx`) — the one authored motion moment. Desktop: a sticky SVG alley; scrolling walks into the
   portón and the vineyard photo fills the screen. Phones and portrait screens: a flat almagre wall with an arched door
   photo and the label. Reduced motion shows the still composition.
2. **Ventana** — a tall cantera arch with the vineyard, beside the facts and countdown.
3. **Programa** on almagre, **Incluye** as a wall of niches (`Nicho.tsx`: framed photos that settle slightly on scroll),
   the "Ganar Dando" guardapolvo band, **Cómo llegar** on ocre, FAQ, closing label with the CTA.

Inner pages: almagre wall, one `.etiqueta` panel centered, guardapolvo at the foot.

## Motion

- Hero scroll scene (motion `useScroll`); niche settle (scale 1.2→1.1, ±4% y). Nothing else moves on its own.
- `prefers-reduced-motion`: both become static; FAQ details stop animating.
- Structure adapted from 21st.dev "Scroll media expansion hero" and "Zoom Parallax"; visuals are our own.

## Surfaces off the landing

- **Ticket page and PDF** (`boleto/[token]`, `lib/server/pdf.tsx`): 300×540 wine label, cantera arch seal on top,
  QR in tinta on papel, cells for day/time/dress, perforated stub with BNI Nexo San Miguel.
- **Email** (`lib/server/email.ts`): azulejo header, papel body, red BNI footer band. Table layout, inline styles.
- **Test payment** (`pago-de-prueba`): deliberately neutral, processor-style, with a yellow sample banner, so it reads as
  "this is where Conekta goes", not as part of the event's world.
- **Admin / staff**: same tokens, sober; no photos or motion.
- **Icons and share card**: the cantera doorway on almagre with the red guardapolvo (`icon.svg`, `apple-icon.tsx`,
  `opengraph-image.tsx`).

## Copy rules

Spanish, warm, direct, "tú". Cash is "efectivo en tiendas" (never a store brand). No unverified BNI figures.

## Imagery

All photos are provisional Unsplash images listed with their source pages in `src/lib/photos.ts`; replace with the
real vineyard before launch.
