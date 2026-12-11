import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { SiteHeader } from "@/components/SiteHeader";
import { Ticket } from "@/components/Ticket";
import { AddToCalendar } from "@/components/AddToCalendar";
import { NexoLogo } from "@/components/Marks";
import { EVENT, memberLine } from "@/lib/event";
import { ticketByToken } from "@/lib/server/orders";
import { ticketUrl } from "@/lib/server/tokens";
import { NotConfiguredError } from "@/lib/server/config";
import s from "../../pages.module.css";

export const metadata: Metadata = { title: "Mi boleto · Noche en el Viñedo", robots: { index: false } };
export const dynamic = "force-dynamic";

/** The ticket is a numbered wine label: the bottle is the evening, the QR is the cork. */
export default async function Boleto({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let found: Awaited<ReturnType<typeof ticketByToken>>;
  try {
    found = await ticketByToken(token);
  } catch (e) {
    if (e instanceof NotConfiguredError) notFound();
    throw e;
  }
  if (!found) notFound();
  const { ticket, total, current } = found;
  const usable = current && ticket.status === "valid";
  const d = EVENT.dateLabel;

  const qr = usable
    ? await QRCode.toString(ticketUrl(ticket.code, ticket.version), {
        type: "svg",
        margin: 0,
        errorCorrectionLevel: "M",
        color: { dark: "#3b2a1a", light: "#f7f1e3" },
      })
    : null;

  return (
    <>
      <SiteHeader buy={false} />
      <main className={s.wall}>
        <Ticket as="section" className={s.panel} aria-label="Boleto">
          <div className={s.ticketTop}>
            <p className={s.vintage}>
              Cosecha 2026 · Boleto <span className="num">{ticket.position}</span> de{" "}
              <span className="num">{total}</span>
            </p>
            <h1 className={`${s.ticketName} display`}>{EVENT.name}</h1>
            <p className={s.meta}>{EVENT.host}</p>
          </div>

          {usable ? (
            <>
              <p className={s.attendee}>{ticket.attendee_name}</p>
              <p className={s.meta}>{memberLine(ticket.attendee_membership, ticket.attendee_chapter)}</p>
              <div
                className={s.qr}
                role="img"
                aria-label={`Código QR del boleto ${ticket.code}`}
                dangerouslySetInnerHTML={{ __html: qr! }}
              />
              <p className={`${s.code} num`} style={{ marginTop: 10 }}>
                {ticket.code}
              </p>
            </>
          ) : (
            <>
              <p className={s.statusPending}>{current ? "Boleto no activo" : "Boleto transferido"}</p>
              <p className={s.text}>
                {current
                  ? "Este boleto aún no está pagado o fue cancelado."
                  : "Este código ya no es válido porque el boleto se transfirió a otra persona."}
              </p>
            </>
          )}

          <dl className={s.cells}>
            <div>
              <dt>{d.day}</dt>
              <dd className="num">{d.date}</dd>
            </div>
            <div>
              <dt>Hora</dt>
              <dd className="num">{d.time}</dd>
            </div>
            <div>
              <dt>Vestimenta</dt>
              <dd>{d.dress}</dd>
            </div>
          </dl>
          <p className={s.text}>
            {EVENT.venue.name} · {EVENT.venue.city}
          </p>

          <div className={s.stub}>
            <p className="label muted">Admite una persona · No reembolsable · Transferible</p>
            <div className={s.stubActions}>
              <a href={EVENT.venue.mapUrl} target="_blank" rel="noopener" className="btn">
                Cómo llegar
              </a>
              <AddToCalendar />
            </div>
            <NexoLogo />
          </div>
        </Ticket>
        <div className={`guardapolvo ${s.zocalo}`} aria-hidden="true" />
      </main>
    </>
  );
}
