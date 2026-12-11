// Single source of truth for event facts and site copy.
// SAMPLE: every fact marked "ejemplo" is placeholder data until Oliverio confirms it.
// The site shows a "datos de ejemplo" notice while SAMPLE is true.

export const SAMPLE = true;

export const EVENT = {
  name: "Noche en el Viñedo",
  host: "BNI Nexo San Miguel",
  chapter: "Nexo San Miguel",
  premise: "Una tarde de negocios entre capítulos de BNI que termina en cena bajo las estrellas, en un viñedo de San Miguel de Allende.",
  // ejemplo: Oliverio mentioned the 23rd; Guanajuato is UTC-6 all year
  startsAt: "2026-12-23T18:00:00-06:00",
  dateLabel: { day: "Miércoles", date: "23 Dic", time: "6:00 pm", dress: "Casual elegante" },
  dateLong: "Miércoles 23 de diciembre de 2026",
  venue: {
    name: "Viñedo por confirmar",
    address: "San Miguel de Allende, Guanajuato",
    city: "San Miguel de Allende, Gto.",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Vi%C3%B1edos%20San%20Miguel%20de%20Allende%20Guanajuato",
  },
  priceMXN: 900, // ejemplo
  maxTicketsPerOrder: 10,
  // cash in stores (Conekta Efectivo) is offered until this moment; card and SPEI stay open to the event day
  cashUntil: "2026-12-21T23:59:59-06:00",
  cashHoldHours: 24,
  contactEmail: "boletos@nexo.draftstudio.mx", // ejemplo
  contactPhone: "415 123 4567", // ejemplo
} as const;

/** Direct bank transfer: shown to the buyer; an organizer confirms each payment in the panel. */
export const BANK_TRANSFER = {
  bank: "Banco de ejemplo",
  holder: "Titular por confirmar",
  clabe: "000 000 0000 0000 0000", // ejemplo: never a real account in the sample
} as const;

export const BNI = {
  philosophy: "Ganar Dando",
  origin: "BNI nació en 1985 con una idea sencilla: los negocios crecen cuando los empresarios se recomiendan entre sí.",
} as const;

export const MEMBERSHIP = {
  miembro: "Miembro de BNI",
  invitado: "Invitado",
} as const;
export type Membership = keyof typeof MEMBERSHIP;

/** One-line description shown on tickets and lists, e.g. "BNI Nexo San Miguel" or "Invitado". */
export const memberLine = (m: Membership, chapter?: string | null) =>
  m === "miembro" ? `BNI ${(chapter ?? "").replace(/^\s*bni\s+/i, "").trim()}`.trim() : "Invitado";

// ejemplo: the evening's running order
export const PROGRAM = [
  { time: "6:00 pm", title: "Llegada y recorrido", text: "Bienvenida en la entrada del viñedo y paseo entre las hileras con la última luz." },
  { time: "7:00 pm", title: "Cata guiada", text: "Vinos de la región, explicados por quien los hace." },
  { time: "8:00 pm", title: "Cena y networking", text: "Mesas mezcladas entre capítulos: cada asiento es una conversación nueva." },
  { time: "9:30 pm", title: "Brindis BNI", text: "Reconocimientos y brindis de Nexo San Miguel con sus invitados." },
  { time: "11:00 pm", title: "Música y cierre", text: "Sobremesa con música en vivo bajo las luces del patio." },
] as const;

// ejemplo
export const INCLUDES = [
  { title: "Cata de vinos", text: "Tres etiquetas de la región, con guía." },
  { title: "Cena de tres tiempos", text: "Servida en mesas largas frente al viñedo." },
  { title: "Recorrido por el viñedo", text: "Al atardecer, antes de la cena." },
  { title: "Networking BNI", text: "Miembros de varios capítulos y sus invitados." },
  { title: "Música en vivo", text: "Para la sobremesa." },
  { title: "Estacionamiento", text: "Dentro del viñedo." },
] as const;

export const FAQ = [
  {
    q: "¿Qué incluye mi boleto?",
    a: "Cata guiada, cena de tres tiempos, recorrido por el viñedo, música en vivo y estacionamiento. Es el programa de ejemplo: lo confirmaremos con el viñedo.",
  },
  {
    q: "¿Cuántos boletos puedo comprar?",
    a: "Hasta 10 por compra. Te pediremos el nombre de cada asistente para que cada boleto tenga dueño.",
  },
  {
    q: "¿Cómo puedo pagar?",
    a: "Con tarjeta de crédito o débito, en efectivo en tiendas (7-Eleven, Farmacias del Ahorro, Circle K, Soriana, Walmart y más), por SPEI desde tu banco o con transferencia directa. La ficha de efectivo vence en 24 horas y se ofrece hasta dos días antes del evento.",
  },
  {
    q: "¿Cómo recibo mi boleto?",
    a: "Al confirmarse tu pago te llega un correo con tu boleto en PDF y un enlace para verlo en el celular. En la entrada escaneamos el código QR. Unos días antes te mandamos un recordatorio.",
  },
  {
    q: "¿Qué pasa si no puedo asistir?",
    a: "Los boletos no son reembolsables, pero sí transferibles: desde el enlace de tu compra cambias el nombre del asistente y la nueva persona recibe su boleto.",
  },
  {
    q: "¿Necesito ser miembro de BNI?",
    a: "No. Es un evento de BNI abierto a miembros de cualquier capítulo y a sus invitados empresarios.",
  },
  {
    q: "¿Cómo llego?",
    a: "El viñedo está en las afueras de San Miguel de Allende. Te mandaremos la ubicación exacta con tu boleto y en el recordatorio.",
  },
] as const;

// Calendars block five hours.
export const EVENT_HOURS = 5;

const utcStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Prefilled "add event" page in Google Calendar (Android, Gmail users). */
export function googleCalendarUrl() {
  const start = new Date(EVENT.startsAt);
  const end = new Date(start.getTime() + EVENT_HOURS * 3_600_000);
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: `${EVENT.name} · ${EVENT.host}`,
    dates: `${utcStamp(start)}/${utcStamp(end)}`,
    location: `${EVENT.venue.name}, ${EVENT.venue.address}`,
    details: `Evento BNI en un viñedo de San Miguel de Allende.\nCómo llegar: ${EVENT.venue.mapUrl}`,
    ctz: "America/Mexico_City",
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function cashAvailable(now = new Date()) {
  return now.getTime() <= new Date(EVENT.cashUntil).getTime();
}

export const formatMXN = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);
