import "server-only";
import { db, type OrderRow, type TicketRow } from "./db";
import { readTicketToken } from "./tokens";
import { decodeDemo, demoRows, isDemoToken } from "./demo-order";

export async function orderByToken(accessToken: string) {
  if (isDemoToken(accessToken)) {
    const demo = decodeDemo(accessToken);
    return demo ? demoRows(decodeURIComponent(accessToken), demo) : null;
  }
  const { data: order } = await db()
    .from("orders")
    .select("id, access_token, buyer_name, buyer_email, quantity, total_mxn, status, payment_method, created_at")
    .eq("access_token", accessToken)
    .maybeSingle();
  if (!order) return null;
  const { data: tickets } = await db().from("tickets").select("*").eq("order_id", order.id).order("position");
  return { order: order as OrderRow, tickets: (tickets ?? []) as TicketRow[] };
}

/** Sample tickets are addressed as "<order link>~<position>". */
export const demoTicketPath = (orderToken: string, position: number) => `${orderToken}~${position}`;

/** Resolves a QR/link token to its ticket; null when forged, unknown or superseded by a transfer. */
export async function ticketByToken(token: string) {
  const raw = decodeURIComponent(token);
  if (isDemoToken(raw)) {
    const [orderToken, pos] = raw.split("~");
    const found = await orderByToken(orderToken);
    const ticket = found?.tickets.find((t) => t.position === Number(pos));
    return ticket && found ? { ticket, total: found.tickets.length, current: true } : null;
  }
  const parsed = readTicketToken(raw);
  if (!parsed) return null;
  const { data } = await db().from("tickets").select("*").eq("code", parsed.code).maybeSingle();
  const ticket = data as TicketRow | null;
  if (!ticket) return null;
  const { count } = await db().from("tickets").select("id", { count: "exact", head: true }).eq("order_id", ticket.order_id);
  return { ticket, total: count ?? 1, current: ticket.version === parsed.version };
}
