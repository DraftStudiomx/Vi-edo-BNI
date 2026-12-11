import "server-only";
import { createVerify } from "node:crypto";
import { config, need } from "./config";

// Conekta REST API. Hosted checkout keeps card data off our servers; the methods it shows
// are the ones enabled on the Conekta account, filtered by allowed_payment_methods.
// Verify the version header and payload against the sandbox before going live.
const API = "https://api.conekta.io";
const ACCEPT = "application/vnd.conekta-v2.2.0+json";

async function call<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      Accept: ACCEPT,
      "Accept-Language": "es",
      "Content-Type": "application/json",
      Authorization: `Bearer ${need(config.conektaKey, "Conekta")}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = (data as { details?: { message?: string }[] }).details?.[0]?.message;
    throw new Error(`Conekta ${res.status}: ${detail ?? "error"}`);
  }
  return data as T;
}

export type CheckoutInput = {
  orderId: string;
  buyer: { name: string; email: string; phone: string };
  quantity: number;
  unitPriceMXN: number;
  description: string;
  /** offer cash in stores (it takes days to settle, so it closes before the event) */
  cash: boolean;
  successUrl: string;
  failureUrl: string;
};

/** Creates a Conekta order with a hosted checkout and returns where to send the buyer. */
export async function createCheckout(i: CheckoutInput) {
  const now = Math.floor(Date.now() / 1000);
  const order = await call<{ id: string; checkout?: { url?: string } }>("/orders", {
    currency: "MXN",
    customer_info: { name: i.buyer.name, email: i.buyer.email, phone: i.buyer.phone.replace(/\D/g, "") },
    line_items: [{ name: i.description, unit_price: i.unitPriceMXN * 100, quantity: i.quantity }],
    metadata: { order_id: i.orderId },
    checkout: {
      type: "HostedPayment",
      name: i.description,
      allowed_payment_methods: i.cash ? ["card", "cash", "bank_transfer"] : ["card", "bank_transfer"],
      // the checkout link and any cash voucher both lapse after a day
      expires_at: now + 24 * 3600,
      monthly_installments_enabled: false,
      success_url: i.successUrl,
      failure_url: i.failureUrl,
      redirection_time: 4,
    },
  });
  if (!order.checkout?.url) throw new Error("Conekta no devolvió la liga de pago.");
  return { conektaOrderId: order.id, url: order.checkout.url };
}

/**
 * Conekta signs each webhook body with its private key and sends the signature, base64,
 * in the DIGEST header; the matching public key is shown when the webhook is created.
 */
export function verifyWebhook(rawBody: string, digest: string | null) {
  if (!digest || !config.conektaWebhookKey) return false;
  try {
    const key = config.conektaWebhookKey.replace(/\\n/g, "\n");
    return createVerify("RSA-SHA256").update(rawBody).verify(key, digest, "base64");
  } catch {
    return false;
  }
}

/** Conekta's payment method types mapped to the names the panel and fees use. */
export function methodName(type: string | undefined) {
  if (type === "oxxo" || type === "cash") return "efectivo";
  if (type === "spei" || type === "bank_transfer") return "spei";
  return "tarjeta";
}
