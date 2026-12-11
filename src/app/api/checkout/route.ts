import { NextResponse } from "next/server";
import { orderSchema } from "@/lib/schema";
import { EVENT, cashAvailable } from "@/lib/event";
import { config, demoMode, NotConfiguredError } from "@/lib/server/config";
import { db } from "@/lib/server/db";
import { createCheckout } from "@/lib/server/conekta";
import { encodeDemo } from "@/lib/server/demo-order";
import { orderAccessToken, ticketCode } from "@/lib/server/tokens";

export async function POST(req: Request) {
  const parsed = orderSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisa los datos marcados.", issues: parsed.error.issues }, { status: 400 });
  }
  const o = parsed.data;
  const qty = o.attendees.length;
  const chapter = (m: string, v?: string) => (m === "miembro" ? v || null : null);

  // Sample: the order rides in its own signed link; payment is the test screen.
  if (demoMode()) {
    const token = encodeDemo({
      n: o.buyerName,
      e: o.buyerEmail,
      t: o.attendees.map((a) => ({
        n: a.attendeeName,
        m: a.attendeeMembership,
        ...(a.attendeeMembership === "miembro" && a.attendeeChapter ? { c: a.attendeeChapter } : {}),
        k: ticketCode(),
      })),
      u: EVENT.priceMXN,
      s: "pending",
      ...(o.payment === "transferencia" ? { p: "transferencia" as const } : {}),
      at: Date.now(),
    });
    const url = o.payment === "transferencia" ? `/pedido/${token}` : `/pago-de-prueba?pedido=${token}`;
    return NextResponse.json({ url });
  }

  try {
    const { data: settings } = await db().from("settings").select("value").eq("key", "sales_open").maybeSingle();
    if (settings && settings.value === false) {
      return NextResponse.json({ error: "La venta de boletos está cerrada." }, { status: 409 });
    }

    const accessToken = orderAccessToken();
    const { data: order, error } = await db()
      .from("orders")
      .insert({
        access_token: accessToken,
        buyer_name: o.buyerName,
        buyer_email: o.buyerEmail.toLowerCase(),
        buyer_phone: o.buyerPhone,
        buyer_membership: o.buyerMembership,
        buyer_chapter: chapter(o.buyerMembership, o.buyerChapter),
        quantity: qty,
        unit_price_mxn: EVENT.priceMXN,
        total_mxn: EVENT.priceMXN * qty,
        payment_method: o.payment === "transferencia" ? "transferencia" : null,
        privacy_accepted_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (error || !order) throw error ?? new Error("order insert failed");

    const { error: tErr } = await db()
      .from("tickets")
      .insert(
        o.attendees.map((a, i) => ({
          order_id: order.id,
          position: i + 1,
          code: ticketCode(),
          attendee_name: a.attendeeName,
          attendee_email: a.attendeeEmail ? a.attendeeEmail.toLowerCase() : null,
          attendee_membership: a.attendeeMembership,
          attendee_chapter: chapter(a.attendeeMembership, a.attendeeChapter),
        })),
      );
    if (tErr) throw tErr;

    // Direct transfer: the order waits as pending until an organizer confirms the deposit in the panel.
    if (o.payment === "transferencia") {
      return NextResponse.json({ url: `/pedido/${accessToken}` });
    }

    const checkout = await createCheckout({
      orderId: order.id,
      buyer: { name: o.buyerName, email: o.buyerEmail, phone: o.buyerPhone },
      quantity: qty,
      unitPriceMXN: EVENT.priceMXN,
      description: `Boleto · ${EVENT.name} · ${EVENT.host}`,
      cash: cashAvailable(),
      successUrl: `${config.siteUrl}/gracias?pedido=${accessToken}`,
      failureUrl: `${config.siteUrl}/comprar?cancelado=1`,
    });

    await db().from("orders").update({ checkout_id: checkout.conektaOrderId }).eq("id", order.id);
    return NextResponse.json({ url: checkout.url });
  } catch (err) {
    if (err instanceof NotConfiguredError) {
      return NextResponse.json(
        { error: "La venta en línea abre muy pronto. Estamos terminando de configurar los pagos." },
        { status: 503 },
      );
    }
    console.error("checkout failed", err);
    return NextResponse.json({ error: "No pudimos iniciar el pago. Intenta de nuevo en un momento." }, { status: 500 });
  }
}
