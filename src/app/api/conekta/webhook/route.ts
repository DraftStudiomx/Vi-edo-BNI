import { verifyWebhook, methodName } from "@/lib/server/conekta";
import { config } from "@/lib/server/config";
import { expireOrder, fulfillOrder } from "@/lib/server/fulfill";

export const runtime = "nodejs";

type ConektaEvent = {
  type: string;
  data?: {
    object?: {
      id?: string;
      metadata?: { order_id?: string };
      charges?: { data?: { id?: string; payment_method?: { type?: string; object?: string } }[] };
    };
  };
};

/**
 * Conekta retries a webhook until it gets a 200, so fulfilment is idempotent (a paid order
 * is never fulfilled twice) and anything we do not handle still answers 200.
 */
export async function POST(req: Request) {
  if (!config.conektaKey || !config.conektaWebhookKey) return new Response("not configured", { status: 503 });

  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("digest"))) return new Response("bad signature", { status: 400 });

  let event: ConektaEvent;
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("bad body", { status: 400 });
  }

  const order = event.data?.object;
  const orderId = order?.metadata?.order_id;
  if (!orderId) return new Response("ok");

  const charge = order?.charges?.data?.[0];
  switch (event.type) {
    case "order.paid":
      await fulfillOrder(orderId, charge?.id ?? order?.id ?? null, methodName(charge?.payment_method?.type ?? charge?.payment_method?.object));
      break;
    case "order.expired":
    case "order.canceled":
      await expireOrder(orderId);
      break;
  }
  return new Response("ok");
}
