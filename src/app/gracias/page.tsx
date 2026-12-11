import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Ticket } from "@/components/Ticket";
import { DraftStudioLogo } from "@/components/Marks";
import { draftStudioUrl } from "@/lib/draftstudio";
import { decodeDemo, isDemoToken } from "@/lib/server/demo-order";
import s from "../pages.module.css";

export const metadata: Metadata = { title: "¡Gracias! · Noche en el Viñedo", robots: { index: false } };

export default async function Gracias({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const { pedido } = await searchParams;
  const sample = !!pedido && isDemoToken(pedido);
  const method = sample ? decodeDemo(pedido)?.p : undefined;
  const note =
    method === "transferencia"
      ? "Confirmamos tu depósito y tus boletos ya están activos. En unos minutos te llega un correo con ellos en PDF."
      : method === "efectivo"
        ? "Tu pago en efectivo quedó registrado. En unos minutos te llega un correo con tus boletos en PDF."
        : method
          ? "Tu pago quedó confirmado. En unos minutos te llega un correo con tus boletos en PDF."
          : "Si pagaste con tarjeta o SPEI, en unos minutos te llega un correo con tus boletos en PDF. Si elegiste efectivo en tiendas, tienes 24 horas para pagar la ficha; al confirmarse el pago te los enviamos.";
  return (
    <>
      <SiteHeader buy={false} />
      <main className={s.wall}>
        <Ticket as="section" className={s.panel}>
          <p className={s.vintage}>Cosecha 2026</p>
          <h1 className={`${s.title} display`}>¡Nos vemos en el viñedo!</h1>
          <p className={s.text}>{note}</p>
          <div className={s.actions}>
            {pedido && (
              <Link href={`/pedido/${pedido}`} className="btn btn--primary">
                Ver mis boletos
              </Link>
            )}
            {sample && (
              <a href={`/api/demo/correo?pedido=${pedido}`} target="_blank" rel="noopener" className="btn">
                Ver el correo que llega
              </a>
            )}
            <Link href="/" className="btn">
              Volver al inicio
            </Link>
          </div>
        </Ticket>

        <aside className={s.credit} aria-label="Quién hizo este sitio">
          <DraftStudioLogo className={s.creditLogo} />
          <p>
            Este sitio, los boletos y el escáner de la entrada los hicimos en <strong>Draft Studio</strong>. Hacemos
            sitios y sistemas a la medida para negocios.
          </p>
          <a href={draftStudioUrl("gracias")} target="_blank" rel="noopener" className={s.creditLink}>
            Conócenos
          </a>
        </aside>
        <div className={`guardapolvo ${s.zocalo}`} aria-hidden="true" />
      </main>
      <SiteFooter />
    </>
  );
}
