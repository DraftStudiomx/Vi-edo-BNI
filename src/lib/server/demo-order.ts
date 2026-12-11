import "server-only";
import { timingSafeEqual } from "node:crypto";
import type { Membership } from "../event";
import type { OrderRow, TicketRow } from "./db";
import { sign } from "./tokens";

/**
 * Sample-mode orders. With no database, the whole order (buyer, attendees, codes, status)
 * travels inside its own link, signed so it cannot be edited by hand. The pages read it
 * exactly as they would read a row, so the sample shows the real screens.
 */

export type PayMethod = "tarjeta" | "efectivo" | "spei" | "transferencia";

export type DemoOrder = {
  /** buyer */
  n: string;
  e: string;
  /** attendees: name, membership, chapter, code */
  t: { n: string; m: Membership; c?: string; k: string }[];
  /** unit price */
  u: number;
  /** status */
  s: "pending" | "paid";
  /** payment method once chosen */
  p?: PayMethod;
  /** created at (ms) */
  at: number;
};

const PREFIX = "m_";

export const isDemoToken = (token: string) => decodeURIComponent(token).startsWith(PREFIX);

export function encodeDemo(o: DemoOrder) {
  const body = Buffer.from(JSON.stringify(o)).toString("base64url");
  return `${PREFIX}${body}.${sign(body)}`;
}

export function decodeDemo(token: string): DemoOrder | null {
  const raw = decodeURIComponent(token);
  if (!raw.startsWith(PREFIX)) return null;
  const [body, sig] = raw.slice(PREFIX.length).split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as DemoOrder;
  } catch {
    return null;
  }
}

/** The sample order shaped like the database rows the real pages use. */
export function demoRows(token: string, o: DemoOrder): { order: OrderRow; tickets: TicketRow[] } {
  const order: OrderRow = {
    id: "muestra",
    access_token: token,
    buyer_name: o.n,
    buyer_email: o.e,
    quantity: o.t.length,
    total_mxn: o.u * o.t.length,
    status: o.s,
    payment_method: o.p ?? null,
    created_at: new Date(o.at).toISOString(),
  };
  const tickets: TicketRow[] = o.t.map((a, i) => ({
    id: String(i + 1),
    order_id: "muestra",
    position: i + 1,
    code: a.k,
    version: 1,
    attendee_name: a.n,
    attendee_email: null,
    attendee_membership: a.m,
    attendee_chapter: a.c ?? null,
    status: o.s === "paid" ? "valid" : "pending",
    checked_in_at: null,
  }));
  return { order, tickets };
}
