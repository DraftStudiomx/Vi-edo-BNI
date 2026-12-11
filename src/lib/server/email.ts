import "server-only";
import { Resend } from "resend";
import { EVENT, formatMXN } from "../event";
import { draftStudioUrl } from "../draftstudio";
import { config, need } from "./config";

let client: Resend | null = null;
const resend = () => (client ??= new Resend(need(config.resendKey, "El correo")));

// Resend reports a rejected email (daily limit, bad address) in `error` instead of
// throwing; turn that into an exception so callers never count it as sent.
async function send(email: Parameters<ReturnType<typeof resend>["emails"]["send"]>[0]) {
  const { data, error } = await resend().emails.send(email);
  if (error) throw new Error(`Resend: ${error.message}`);
  return data;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const TINTA = "#3B2A1A";
const SOFT = "#6B5640";
const PAPEL = "#F7F1E3";
const CAL = "#EFE6D2";
const ANIL = "#1F4C8F";
const RED = "#C8102E";
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";

// Table-based layout: email clients ignore most modern CSS. The event's name sits on a
// talavera street tile; the BNI red guardapolvo closes the email as it closes every wall.
function shell(inner: string) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:${CAL};padding:24px 12px;font-family:${SANS};color:${TINTA}">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:540px;background:${PAPEL};border:1px solid ${TINTA}" cellspacing="0" cellpadding="0">
<tr><td align="center" style="padding:34px 24px 10px">
<table role="presentation" cellspacing="0" cellpadding="0" style="background:#F8F5EE;border:5px solid ${ANIL}"><tr><td align="center" style="padding:3px"><table role="presentation" cellspacing="0" cellpadding="0" style="border:1.5px solid ${ANIL}"><tr><td align="center" style="padding:12px 22px 10px;color:${ANIL}">
<div style="font:700 10px ${SANS};letter-spacing:2.5px;text-transform:uppercase">${esc(EVENT.host)} presenta</div>
<div style="font:400 30px/1.1 ${SERIF};margin:8px 0 6px">${esc(EVENT.name)}</div>
<div style="font:700 10px ${SANS};letter-spacing:2.5px;text-transform:uppercase">San Miguel de Allende · Gto.</div>
</td></tr></table></td></tr></table>
</td></tr>
${inner}
<tr><td align="center" style="padding:22px 28px 26px;border-top:1px dashed ${TINTA};font:14px/1.6 ${SANS};color:${SOFT}">
${EVENT.dateLong} · ${EVENT.dateLabel.time}<br>${esc(EVENT.venue.name)}, ${esc(EVENT.venue.city)}<br>
<a href="${EVENT.venue.mapUrl}" style="color:${TINTA}">Cómo llegar</a> · ${EVENT.dateLabel.dress}<br><br>
¿Dudas? Escríbenos a <a href="mailto:${EVENT.contactEmail}" style="color:${TINTA}">${EVENT.contactEmail}</a>
</td></tr>
<tr><td align="center" style="background:${RED};padding:18px 24px;font:700 13px ${SANS};letter-spacing:1px;color:#fff">
BNI<br><span style="font:600 10px ${SANS};letter-spacing:1.5px;text-transform:uppercase">Nexo San Miguel</span>
</td></tr>
</table>
<p style="margin:16px 0 0;font:600 10px ${SANS};letter-spacing:2px;text-transform:uppercase;color:${SOFT}">
<a href="${draftStudioUrl("correo")}" style="color:${SOFT};text-decoration:none">Boletos digitales por Draft Studio</a></p>
</td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;background:${RED};color:#fff;font:700 14px ${SANS};letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;padding:16px 28px;border-radius:3px">${label}</a>`;

const ticketRows = (tickets: { attendeeName: string; code: string }[], numbered = true) =>
  tickets
    .map(
      (t, i) =>
        `<tr><td style="padding:11px 0;border-bottom:1px solid ${TINTA};font:18px ${SERIF}">${numbered ? `${i + 1}. ` : ""}${esc(t.attendeeName)}</td><td align="right" style="padding:11px 0;border-bottom:1px solid ${TINTA};font:700 12px ${SANS};letter-spacing:1.5px">${t.code}</td></tr>`,
    )
    .join("");

export type OrderConfirmed = {
  to: string;
  buyerName: string;
  orderUrl: string;
  tickets: { attendeeName: string; code: string }[];
  totalMXN: number;
};

export const orderConfirmedSubject = (n: number) =>
  n > 1 ? `Tus ${n} boletos · ${EVENT.name}` : `Tu boleto · ${EVENT.name}`;

export function orderConfirmedHtml(o: Omit<OrderConfirmed, "to">) {
  return shell(`
<tr><td style="padding:22px 28px 6px;font:16px/1.6 ${SANS}">
<p style="margin:0 0 12px">Hola, ${esc(o.buyerName.split(" ")[0])}:</p>
<p style="margin:0 0 16px">Tu pago está confirmado. Aquí van tus boletos en PDF; cada uno tiene su propio código QR para la entrada al viñedo.</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid ${TINTA}">${ticketRows(o.tickets)}</table>
<p style="margin:12px 0 0;color:${SOFT}">Total pagado: ${formatMXN(o.totalMXN)}</p>
</td></tr>
<tr><td align="center" style="padding:20px 28px 28px">${button(o.orderUrl, o.tickets.length > 1 ? "Ver mis boletos" : "Ver mi boleto")}
<p style="margin:14px 0 0;font:14px/1.5 ${SANS};color:${SOFT}">Desde ese enlace puedes cambiar el nombre de un invitado si ya no puede asistir.</p></td></tr>`);
}

export async function sendOrderConfirmed(o: OrderConfirmed & { pdf: Buffer }) {
  return send({
    from: config.emailFrom,
    to: o.to,
    subject: orderConfirmedSubject(o.tickets.length),
    html: orderConfirmedHtml(o),
    attachments: [{ filename: "boletos-noche-en-el-vinedo.pdf", content: o.pdf }],
  });
}

export type Reminder = {
  to: string;
  name: string;
  /** the buyer's order page, or the attendee's own ticket page */
  url: string;
  tickets: { attendeeName: string; code: string }[];
};

/** Pre-event reminder. Built here and sent in one batch call by the reminders cron. */
export function reminderEmail(r: Reminder) {
  const many = r.tickets.length > 1;
  const html = shell(`
<tr><td style="padding:22px 28px 6px;font:16px/1.6 ${SANS}">
<p style="margin:0 0 12px">Hola, ${esc(r.name.split(" ")[0])}:</p>
<p style="margin:0 0 16px">Ya casi. Este <strong>${EVENT.dateLong.toLowerCase()}</strong> nos vemos en el viñedo, y ${many ? "ustedes están" : "tú estás"} en la lista.</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid ${TINTA}">${ticketRows(r.tickets, false)}</table>
<p style="margin:18px 0 6px;font:700 12px ${SANS};letter-spacing:2px;text-transform:uppercase">Para la entrada</p>
<p style="margin:0">Llega a partir de las ${EVENT.dateLabel.time}. En la entrada escaneamos el código QR de cada boleto, desde el celular o impreso.${
    many ? " Cada invitado necesita el suyo: compárteselo desde tu enlace o lleguen juntos." : ""
  }</p>
</td></tr>
<tr><td align="center" style="padding:20px 28px 28px">${button(r.url, many ? "Ver mis boletos" : "Ver mi boleto")}</td></tr>`);

  return { from: config.emailFrom, to: r.to, subject: `Nos vemos en el viñedo · ${EVENT.name}`, html };
}

export const sendReminders = (list: Reminder[]) => resend().batch.send(list.map(reminderEmail));

export async function sendTicketToAttendee(o: {
  to: string;
  attendeeName: string;
  fromName: string;
  ticketUrl: string;
  code: string;
  pdf: Buffer;
  transferred?: boolean;
}) {
  const html = shell(`
<tr><td style="padding:22px 28px 6px;font:16px/1.6 ${SANS}">
<p style="margin:0 0 12px">Hola, ${esc(o.attendeeName.split(" ")[0])}:</p>
<p style="margin:0">${esc(o.fromName)} ${o.transferred ? "te transfirió" : "te invita con"} un boleto para ${esc(EVENT.name)}. Te esperamos en el viñedo.</p>
<p style="margin:16px 0 0;font:700 12px ${SANS};letter-spacing:1.5px">Código ${o.code}</p>
</td></tr>
<tr><td align="center" style="padding:20px 28px 28px">${button(o.ticketUrl, "Ver mi boleto")}</td></tr>`);

  return send({
    from: config.emailFrom,
    to: o.to,
    subject: `Tu boleto · ${EVENT.name}`,
    html,
    attachments: [{ filename: `boleto-${o.code}.pdf`, content: o.pdf }],
  });
}
