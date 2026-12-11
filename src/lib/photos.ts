// SAMPLE imagery: real photographs from Unsplash (free license, hotlinked from their CDN),
// standing in until Oliverio sends photos of the actual vineyard. Each entry keeps its
// source page as provenance. Replace with the venue's own photos before launch.

const u = (id: string) => `https://images.unsplash.com/${id}`;

export type Photo = { src: string; alt: string; source: string };

export const PHOTOS = {
  rows: {
    src: u("photo-1761489179799-c8ecad6ec719"),
    alt: "Hileras de vides iluminadas por el sol de la tarde",
    source: "https://unsplash.com/photos/DPNmKutv5D4",
  },
  hills: {
    src: u("photo-1775137014196-c96d4eecaceb"),
    alt: "Viñedo al atardecer sobre colinas onduladas",
    source: "https://unsplash.com/photos/5c-cHHy_k7M",
  },
  leaves: {
    src: u("photo-1600672220645-4781b8ca30c5"),
    alt: "Hojas de vid a contraluz con el sol bajando sobre los cerros",
    source: "https://unsplash.com/photos/j00SbZ2m0QY",
  },
  parroquia: {
    src: u("photo-1598535989263-cb097f8ac3f0"),
    alt: "Calle de San Miguel de Allende con la Parroquia al fondo",
    source: "https://unsplash.com/photos/Ux2le0HiXwE",
  },
  dusk: {
    src: u("photo-1739582767008-faa274e18ac2"),
    alt: "Callejón empedrado de San Miguel al anochecer, con la ciudad iluminada al fondo",
    source: "https://unsplash.com/photos/XeRVnghi1hY",
  },
  lights: {
    src: u("photo-1739582767506-fb17a77133b7"),
    alt: "Calle de San Miguel con luces colgantes de noche",
    source: "https://unsplash.com/photos/SayUHUMBMp0",
  },
  longTable: {
    src: u("photo-1694531814135-e45f0603c25c"),
    alt: "Mesa larga montada al aire libre bajo un árbol, con luces",
    source: "https://unsplash.com/photos/7_G8qT3bmbE",
  },
  dinner: {
    src: u("photo-1792802142846-c062fabefc08"),
    alt: "Personas cenando con copas de vino frente a un viñedo",
    source: "https://unsplash.com/photos/wQs4kloIt5M",
  },
  shade: {
    src: u("photo-1792802143091-e80b2421b274"),
    alt: "Mesa redonda a la sombra de un árbol en un viñedo",
    source: "https://unsplash.com/photos/hM3MO5NdXDw",
  },
} satisfies Record<string, Photo>;

/** Sized Unsplash URL (their CDN resizes on the fly). */
export const sized = (p: Photo, w: number, q = 72) => `${p.src}?auto=format&fit=crop&w=${w}&q=${q}`;
