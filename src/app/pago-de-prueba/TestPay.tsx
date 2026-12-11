"use client";

import { useState } from "react";
import s from "./pago.module.css";

type Method = "tarjeta" | "efectivo" | "spei";

const TABS: { id: Method; label: string }[] = [
  { id: "tarjeta", label: "Tarjeta" },
  { id: "efectivo", label: "Efectivo en tiendas" },
  { id: "spei", label: "SPEI" },
];

const STORES = "7-Eleven, Farmacias del Ahorro, Circle K, Soriana, Walmart, Bodega Aurrera y más";

export function TestPay({ token, total, cash }: { token: string; total: string; cash: boolean }) {
  const [method, setMethod] = useState<Method>("tarjeta");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const tabs = cash ? TABS : TABS.filter((t) => t.id !== "efectivo");

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/demo/pagar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pedido: token, metodo: method }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "No se pudo completar el pago de prueba.");
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo completar el pago de prueba.");
      setBusy(false);
    }
  }

  return (
    <section className={s.pay} aria-label="Forma de pago">
      <div className={s.tabs} role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={method === t.id}
            className={s.tab}
            onClick={() => setMethod(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {method === "tarjeta" && (
        <div className={s.panel}>
          <p className={s.note}>Tarjeta de prueba ya capturada; en esta muestra no se escriben datos de tarjetas.</p>
          <div className={s.fields}>
            <label>
              Número de tarjeta
              <input readOnly value="4242 4242 4242 4242" className="num" />
            </label>
            <label>
              Vencimiento
              <input readOnly value="12 / 30" className="num" />
            </label>
            <label>
              CVV
              <input readOnly value="123" className="num" />
            </label>
            <label className={s.wide}>
              Nombre en la tarjeta
              <input readOnly value="Tarjeta de prueba" />
            </label>
          </div>
        </div>
      )}

      {method === "efectivo" && (
        <div className={s.panel}>
          <p>Conekta genera una ficha con referencia para pagar en {STORES}.</p>
          <dl className={s.voucher}>
            <div>
              <dt>Referencia de ejemplo</dt>
              <dd className="num">9300 0000 0000 0000</dd>
            </div>
            <div>
              <dt>Vence</dt>
              <dd>En 24 horas</dd>
            </div>
          </dl>
          <p className={s.note}>En la muestra puedes simular que ya pagaste la ficha en tienda.</p>
        </div>
      )}

      {method === "spei" && (
        <div className={s.panel}>
          <p>Conekta genera una CLABE única para este pedido; el pago se confirma solo en minutos.</p>
          <dl className={s.voucher}>
            <div>
              <dt>CLABE de ejemplo</dt>
              <dd className="num">000 000 0000 0000 0000</dd>
            </div>
            <div>
              <dt>Monto exacto</dt>
              <dd className="num">{total}</dd>
            </div>
          </dl>
          <p className={s.note}>En la muestra puedes simular que la transferencia ya llegó.</p>
        </div>
      )}

      {error && (
        <p className={s.error} role="alert">
          {error}
        </p>
      )}
      <button type="button" className={s.submit} onClick={pay} disabled={busy}>
        {busy
          ? "Procesando…"
          : method === "tarjeta"
            ? `Pagar ${total}`
            : method === "efectivo"
              ? "Simular pago en tienda"
              : "Simular transferencia recibida"}
      </button>
      <a href="/comprar?cancelado=1" className={s.cancel}>
        Cancelar y volver
      </a>
    </section>
  );
}
