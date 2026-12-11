import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EVENT, cashAvailable, formatMXN } from "@/lib/event";
import { demoMode } from "@/lib/server/config";
import { decodeDemo } from "@/lib/server/demo-order";
import { TestPay } from "./TestPay";
import s from "./pago.module.css";

export const metadata: Metadata = { title: "Pago de prueba · Noche en el Viñedo", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * Sample only. Stands in for Conekta's hosted checkout so the whole purchase can be walked
 * without an account: same three ways to pay, nothing is charged, no card data is typed.
 */
export default async function PagoDePrueba({ searchParams }: { searchParams: Promise<{ pedido?: string }> }) {
  const { pedido } = await searchParams;
  const order = pedido && demoMode() ? decodeDemo(pedido) : null;
  if (!pedido || !order) notFound();
  const total = order.u * order.t.length;

  return (
    <main className={s.page}>
      <p className={s.banner}>
        Pantalla de prueba. En el sitio real aquí se abre el pago seguro de Conekta; en esta muestra nada se cobra.
      </p>
      <div className={s.sheet}>
        <aside className={s.summary}>
          <p className={s.merchant}>{EVENT.host}</p>
          <h1 className={s.amount}>
            <span className="num">{formatMXN(total)}</span> <small>MXN</small>
          </h1>
          <p className={s.item}>
            {order.t.length} × Boleto · {EVENT.name}
          </p>
          <p className={s.item}>{EVENT.dateLong}</p>
          <p className={s.buyer}>
            {order.n}
            <br />
            {order.e}
          </p>
        </aside>
        <TestPay token={pedido} total={formatMXN(total)} cash={cashAvailable()} />
      </div>
    </main>
  );
}
