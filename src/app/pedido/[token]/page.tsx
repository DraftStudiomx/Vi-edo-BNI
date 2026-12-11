import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Ticket } from "@/components/Ticket";
import { BANK_TRANSFER, EVENT, formatMXN, memberLine } from "@/lib/event";
import { demoTicketPath, orderByToken } from "@/lib/server/orders";
import { isDemoToken } from "@/lib/server/demo-order";
import { ticketToken } from "@/lib/server/tokens";
import { NotConfiguredError } from "@/lib/server/config";
import { TransferButton } from "./TransferButton";
import { ConfirmDemo } from "./ConfirmDemo";
import s from "../../pages.module.css";

export const metadata: Metadata = { title: "Mis boletos · Noche en el Viñedo", robots: { index: false } };
export const dynamic = "force-dynamic";

const METHOD: Record<string, string> = {
  tarjeta: "Tarjeta",
  efectivo: "Efectivo en tiendas",
  spei: "SPEI",
  transferencia: "Transferencia directa",
  manual: "Registrado por el comité",
};

export default async function Pedido({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let data: Awaited<ReturnType<typeof orderByToken>>;
  try {
    data = await orderByToken(token);
  } catch (e) {
    if (e instanceof NotConfiguredError) notFound();
    throw e;
  }
  if (!data) notFound();
  const { order, tickets } = data;
  const paid = order.status === "paid";
  const sample = isDemoToken(token);
  const awaitingTransfer = !paid && order.status === "pending" && order.payment_method === "transferencia";
  const ticketHref = (t: (typeof tickets)[number]) =>
    sample ? `/boleto/${demoTicketPath(decodeURIComponent(token), t.position)}` : `/boleto/${ticketToken(t.code, t.version)}`;

  return (
    <>
      <SiteHeader buy={false} />
      <main className={s.wall}>
        <Ticket as="section" className={s.panel}>
          <p className={s.vintage}>{EVENT.name}</p>
          <h1 className={`${s.title} display`}>{tickets.length === 1 ? "Mi boleto" : "Mis boletos"}</h1>
          <p className={s.text}>
            Pedido de {order.buyer_name} · <span className="num">{order.quantity}</span>{" "}
            {order.quantity === 1 ? "boleto" : "boletos"} · <span className="num">{formatMXN(order.total_mxn)}</span>
            {paid && order.payment_method && <> · {METHOD[order.payment_method] ?? order.payment_method}</>}
          </p>

          {paid ? (
            <p className={s.statusPaid}>Pagado</p>
          ) : (
            <p className={s.statusPending}>
              {order.status !== "pending" ? "Pedido vencido" : awaitingTransfer ? "Esperando tu transferencia" : "Pago pendiente"}
            </p>
          )}

          {awaitingTransfer && (
            <>
              <p className={s.text}>
                Transfiere el total a esta cuenta y pon tu nombre en el concepto. En cuanto el comité confirme el
                depósito, tus boletos se activan y te llegan por correo.
              </p>
              <dl className={s.bank}>
                <div>
                  <dt>Banco</dt>
                  <dd>{BANK_TRANSFER.bank}</dd>
                </div>
                <div>
                  <dt>Titular</dt>
                  <dd>{BANK_TRANSFER.holder}</dd>
                </div>
                <div>
                  <dt>CLABE</dt>
                  <dd className="num">{BANK_TRANSFER.clabe}</dd>
                </div>
                <div>
                  <dt>Monto</dt>
                  <dd className="num">{formatMXN(order.total_mxn)}</dd>
                </div>
                <div>
                  <dt>Concepto</dt>
                  <dd>{order.buyer_name}</dd>
                </div>
              </dl>
              {sample && (
                <div className={s.demoBox}>
                  <p>En la muestra puedes hacer lo que hará el comité desde su panel al ver el depósito:</p>
                  <ConfirmDemo token={decodeURIComponent(token)} />
                </div>
              )}
            </>
          )}
          {!paid && order.status === "pending" && !awaitingTransfer && (
            <p className={s.text}>
              Si pagaste en efectivo, la tienda puede tardar unas horas en avisar. Te enviaremos los boletos por correo.
            </p>
          )}

          <ol className={s.list}>
            {tickets.map((t) => (
              <li key={t.id} className={s.item}>
                <div className={s.itemHead}>
                  <span className={s.itemName}>
                    {t.position}. {t.attendee_name}
                  </span>
                  <span className={`${s.code} num`}>{t.code}</span>
                </div>
                <p className={s.meta}>
                  {memberLine(t.attendee_membership, t.attendee_chapter)}
                  {t.checked_in_at && " · Ya ingresó"}
                </p>
                {paid && t.status === "valid" && (
                  <div className={s.itemActions}>
                    <a className="btn" href={ticketHref(t)}>
                      Ver boleto
                    </a>
                    <a className="btn" href={`/api/pedido/${token}/pdf?boleto=${t.id}`}>
                      PDF
                    </a>
                    {!sample && !t.checked_in_at && (
                      <TransferButton orderToken={token} ticketId={t.id} current={t.attendee_name} />
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>

          {paid && (
            <div className={s.actions}>
              <a className="btn btn--primary" href={`/api/pedido/${token}/pdf`}>
                Descargar todos en PDF
              </a>
              {sample && (
                <a className="btn" href={`/api/demo/correo?pedido=${token}`} target="_blank" rel="noopener">
                  Ver el correo que llega
                </a>
              )}
            </div>
          )}
        </Ticket>
        <div className={`guardapolvo ${s.zocalo}`} aria-hidden="true" />
      </main>
      <SiteFooter />
    </>
  );
}
