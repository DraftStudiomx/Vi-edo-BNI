import { NextResponse } from "next/server";
import { demoMode } from "@/lib/server/config";
import { decodeDemo, encodeDemo, type PayMethod } from "@/lib/server/demo-order";

const METHODS: PayMethod[] = ["tarjeta", "efectivo", "spei", "transferencia"];

/** Sample only: marks the order in the link as paid with the chosen method. Nothing is charged. */
export async function POST(req: Request) {
  if (!demoMode()) return NextResponse.json({ error: "No disponible." }, { status: 404 });
  const body = (await req.json().catch(() => null)) as { pedido?: string; metodo?: PayMethod } | null;
  const order = body?.pedido ? decodeDemo(body.pedido) : null;
  if (!order || !body?.metodo || !METHODS.includes(body.metodo)) {
    return NextResponse.json({ error: "Pedido no válido." }, { status: 400 });
  }
  const token = encodeDemo({ ...order, s: "paid", p: body.metodo });
  return NextResponse.json({ url: `/gracias?pedido=${token}` });
}
