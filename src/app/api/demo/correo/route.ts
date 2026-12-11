import { config, demoMode } from "@/lib/server/config";
import { decodeDemo } from "@/lib/server/demo-order";
import { orderConfirmedHtml, orderConfirmedSubject } from "@/lib/server/email";

/** Sample only: shows the confirmation email this order would receive, as a page. */
export async function GET(req: Request) {
  if (!demoMode()) return new Response("No encontrado", { status: 404 });
  const token = new URL(req.url).searchParams.get("pedido");
  const order = token ? decodeDemo(token) : null;
  if (!token || !order || order.s !== "paid") return new Response("No encontrado", { status: 404 });

  const html = orderConfirmedHtml({
    buyerName: order.n,
    orderUrl: `${config.siteUrl}/pedido/${token}`,
    tickets: order.t.map((t) => ({ attendeeName: t.n, code: t.k })),
    totalMXN: order.u * order.t.length,
  });
  // a strip above the email says what this is: subject, recipient, attachment
  const head = `<div style="font:14px/1.5 Arial,sans-serif;background:#3b2a1a;color:#f7f1e3;padding:12px 16px">
<strong>Vista del correo de muestra</strong> · Para: ${order.e.replace(/[<>&"]/g, "")} · Asunto: ${orderConfirmedSubject(order.t.length)} · Adjunto: boletos en PDF</div>`;
  return new Response(html.replace(/<body([^>]*)>/, `<body$1>${head}`), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
