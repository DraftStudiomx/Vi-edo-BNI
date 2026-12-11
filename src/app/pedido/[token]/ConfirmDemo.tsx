"use client";

import { useState } from "react";

/** Sample only: plays the organizer confirming a direct transfer. */
export function ConfirmDemo({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  async function confirm() {
    setBusy(true);
    const res = await fetch("/api/demo/pagar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pedido: token, metodo: "transferencia" }),
    });
    const data = await res.json().catch(() => ({}));
    if (data.url) window.location.href = data.url;
    else setBusy(false);
  }
  return (
    <button type="button" className="btn" onClick={confirm} disabled={busy}>
      {busy ? "Confirmando…" : "Confirmar el depósito"}
    </button>
  );
}
