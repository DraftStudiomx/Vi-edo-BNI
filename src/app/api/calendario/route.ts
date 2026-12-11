import { EVENT, EVENT_HOURS } from "@/lib/event";

// Serves an .ics file: iPhone opens it straight in Calendar; Outlook and desktop apps import it.
export function GET() {
  const start = new Date(EVENT.startsAt);
  const end = new Date(start.getTime() + EVENT_HOURS * 3_600_000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (t: string) => t.replace(/[,;\\]/g, (m) => `\\${m}`);

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Noche en el Vinedo//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:noche-en-el-vinedo-2026@nexo.draftstudio.mx",
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(`${EVENT.name} · ${EVENT.host}`)}`,
    `LOCATION:${esc(`${EVENT.venue.name}, ${EVENT.venue.address}`)}`,
    `DESCRIPTION:${esc(`Evento BNI en un viñedo de San Miguel de Allende. ${EVENT.dateLabel.dress}. ${EVENT.venue.mapUrl}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="noche-en-el-vinedo.ics"',
    },
  });
}
