"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Ticket } from "@/components/Ticket";
import { Arrow } from "@/components/Marks";
import { EVENT, formatMXN, type Membership } from "@/lib/event";
import { formatPhone, orderSchema } from "@/lib/schema";
import s from "./comprar.module.css";

type Attendee = {
  attendeeName: string;
  attendeeEmail: string;
  attendeeMembership: Membership | "";
  attendeeChapter: string;
};
const blankAttendee = (): Attendee => ({
  attendeeName: "",
  attendeeEmail: "",
  attendeeMembership: "",
  attendeeChapter: "",
});
type Errors = Record<string, string>;

function Field({
  label,
  name,
  error,
  optional,
  ...input
}: { label: string; name: string; error?: string; optional?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={s.field} data-invalid={!!error || undefined}>
      <label htmlFor={id} >
        {label}
        {optional ? (
          <span className={s.optional}> (opcional)</span>
        ) : (
          <span className={s.req} aria-hidden="true">
            *
          </span>
        )}
      </label>
      <input
        id={id}
        name={name}
        required={!optional}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-e` : undefined}
        {...input}
      />
      {error && (
        <p id={`${id}-e`} className={s.error}>
          {error}
        </p>
      )}
    </div>
  );
}

function MembershipPicker({
  legend,
  value,
  onChange,
  error,
  name,
  labels,
}: {
  legend: string;
  value: Membership | "";
  onChange: (m: Membership) => void;
  error?: string;
  name: string;
  labels: Record<Membership, string>;
}) {
  return (
    <fieldset className={s.choice} data-invalid={!!error || undefined}>
      <legend >
        {legend}
        <span className={s.req} aria-hidden="true">
          *
        </span>
      </legend>
      <div className={s.options}>
        {(["miembro", "invitado"] as const).map((m) => (
          <label key={m} className={s.option}>
            <input type="radio" name={name} value={m} checked={value === m} onChange={() => onChange(m)} />
            <span>{labels[m]}</span>
          </label>
        ))}
      </div>
      {error && <p className={s.error}>{error}</p>}
    </fieldset>
  );
}

export function BuyForm({ cash, canceled }: { cash: boolean; canceled: boolean }) {
  const [buyer, setBuyer] = useState({
    buyerName: "",
    buyerEmail: "",
    buyerPhone: "",
    buyerMembership: "" as Membership | "",
    buyerChapter: "",
  });
  const [buyerAttends, setBuyerAttends] = useState(true);
  const [guests, setGuests] = useState<Attendee[]>([]);
  const [privacy, setPrivacy] = useState(false);
  const [payment, setPayment] = useState<"online" | "transferencia" | "">("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "error"; msg?: string }>({
    kind: canceled ? "error" : "idle",
    msg: canceled ? "El pago se canceló. Tus datos siguen aquí por si quieres intentarlo de nuevo." : undefined,
  });

  // attendee 1 mirrors the buyer while "yo asistiré" is on
  const self: Attendee = {
    attendeeName: buyer.buyerName,
    attendeeEmail: buyer.buyerEmail,
    attendeeMembership: buyer.buyerMembership,
    attendeeChapter: buyer.buyerChapter,
  };
  const attendees = buyerAttends ? [self, ...guests] : guests;
  const qty = attendees.length;
  const max = EVENT.maxTicketsPerOrder;

  const setQty = (n: number) => {
    const target = Math.min(max, Math.max(1, n)) - (buyerAttends ? 1 : 0);
    setGuests((g) => (target > g.length ? [...g, ...Array.from({ length: target - g.length }, blankAttendee)] : g.slice(0, Math.max(0, target))));
  };
  const toggleSelf = (on: boolean) => {
    setBuyerAttends(on);
    // keep the ticket count the same when the buyer steps out or back in
    setGuests((g) => (on ? g.slice(0, -1) : [...g, blankAttendee()]));
  };

  // Checks one field when the visitor leaves it, so mistakes show before submitting.
  const check = (path: string, override?: Partial<typeof buyer>) => {
    const parsed = orderSchema.safeParse({ ...buyer, ...override, attendees, payment, privacy });
    const issue = parsed.success ? undefined : parsed.error.issues.find((x) => x.path.join(".") === path);
    setErrors(({ [path]: _, ...rest }) => (issue ? { ...rest, [path]: issue.message } : rest));
  };
  // emails are trimmed and lower-cased once typed
  const tidyEmail = (v: string) => v.trim().toLowerCase();

  const b = (k: keyof typeof buyer) => ({
    name: k,
    value: buyer[k],
    error: errors[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setBuyer((v) => ({ ...v, [k]: e.target.value })),
    onBlur: () => {
      if (k === "buyerEmail") {
        const v = tidyEmail(buyer.buyerEmail);
        setBuyer((x) => ({ ...x, buyerEmail: v }));
        return check(k, { buyerEmail: v });
      }
      check(k);
    },
  });
  const g = (i: number, k: keyof Attendee) => {
    const path = `attendees.${i + (buyerAttends ? 1 : 0)}.${k}`;
    const set = (v: string) => setGuests((list) => list.map((a, j) => (j === i ? { ...a, [k]: v } : a)));
    return {
      name: `${k}-${i}`,
      value: guests[i][k],
      error: errors[path],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(e.target.value),
      onBlur: () => {
        if (k === "attendeeEmail") set(tidyEmail(guests[i].attendeeEmail));
        check(path);
      },
    };
  };

  // WhatsApp shows as "477 123 4567" while typing; a +52 being typed is left alone until complete
  const onPhone = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const d = raw.replace(/\D/g, "");
    const typingCode = d.length > 10 && d.length < 12 && d.startsWith("52");
    setBuyer((v) => ({ ...v, buyerPhone: typingCode ? raw : formatPhone(raw) }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...buyer, attendees, payment, privacy };
    const parsed = orderSchema.safeParse(payload);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) next[issue.path.join(".")] ??= issue.message;
      if (qty === 0) next.qty = "Agrega al menos un boleto.";
      setErrors(next);
      setStatus({ kind: "error", msg: "Revisa los datos marcados." });
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-invalid] input")?.focus());
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "No pudimos iniciar el pago.");
      window.location.href = data.url;
    } catch (err) {
      setStatus({ kind: "error", msg: err instanceof Error ? err.message : "No pudimos iniciar el pago." });
    }
  }

  return (
    <Ticket as="form" className={s.form} onSubmit={submit} noValidate aria-labelledby="comprar-t">
      <div className={s.body}>
        <p className={s.vintage}>Cosecha 2026 · {EVENT.host}</p>
        <h1 id="comprar-t" className={`${s.title} display`}>
          Tus boletos
        </h1>
        <p className={s.lede}>
          {EVENT.name} · {EVENT.dateLong}, {EVENT.dateLabel.time}
          <br />
          {formatMXN(EVENT.priceMXN)} por persona
        </p>

        <section className={s.block} aria-labelledby="qty-t">
          <h2 id="qty-t" className={s.h2}>
            ¿Cuántos boletos?
          </h2>
          <div className={s.stepper}>
            <button type="button" onClick={() => setQty(qty - 1)} disabled={qty <= 1} aria-label="Quitar un boleto">
              −
            </button>
            <output className="display num" aria-live="polite">
              {qty}
            </output>
            <button type="button" onClick={() => setQty(qty + 1)} disabled={qty >= max} aria-label="Agregar un boleto">
              +
            </button>
          </div>
          <p className={s.hint}>Hasta {max} por compra.</p>
        </section>

        <section className={s.block} aria-labelledby="buyer-t">
          <h2 id="buyer-t" className={s.h2}>
            Tus datos
          </h2>
          <p className={s.hint}>
            Los campos con <span className={s.req}>*</span> son obligatorios.
          </p>
          <div className={`${s.grid} ${s.gridLead}`}>
            <Field label="Nombre completo" autoComplete="name" placeholder="Nombre y apellido" {...b("buyerName")} />
            <Field
              label="Correo"
              type="email"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="tucorreo@ejemplo.com"
              {...b("buyerEmail")}
            />
            <Field
              label="WhatsApp"
              type="tel"
              autoComplete="tel-national"
              inputMode="numeric"
              placeholder="415 123 4567"
              {...b("buyerPhone")}
              onChange={onPhone}
            />
          </div>
          <MembershipPicker
            legend="¿Eres miembro de BNI?"
            name="buyerMembership"
            value={buyer.buyerMembership}
            error={errors.buyerMembership}
            onChange={(m) => setBuyer((v) => ({ ...v, buyerMembership: m }))}
            labels={{ miembro: "Soy miembro", invitado: "No soy miembro" }}
          />
          {buyer.buyerMembership === "miembro" && (
            <div className={s.chapter}>
              <Field label="¿De qué capítulo?" autoComplete="off" placeholder="Ej. Nexo San Miguel" {...b("buyerChapter")} />
            </div>
          )}
        </section>

        <section className={s.block} aria-labelledby="guests-t">
          <h2 id="guests-t" className={s.h2}>
            Invitados
          </h2>
          <p className={s.hint}>Cada boleto lleva el nombre de quien asiste.</p>
          <label className={s.check}>
            <input type="checkbox" checked={buyerAttends} onChange={(e) => toggleSelf(e.target.checked)} />
            <span>Yo asistiré (boleto 1 a mi nombre)</span>
          </label>

          <ol className={s.guests}>
            {guests.map((_, i) => {
              const n = i + 1 + (buyerAttends ? 1 : 0);
              return (
                <li key={i} className={s.guest}>
                  <p className={`${s.guestN} display`}>Boleto {n}</p>
                  <div className={s.grid}>
                    <Field label="Nombre del invitado" placeholder="Nombre y apellido" {...g(i, "attendeeName")} />
                    <Field
                      label="Correo del invitado"
                      type="email"
                      inputMode="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      optional
                      placeholder="Para enviarle su boleto"
                      {...g(i, "attendeeEmail")}
                    />
                  </div>
                  <MembershipPicker
                    legend="¿Es miembro de BNI?"
                    name={`m-${i}`}
                    value={guests[i].attendeeMembership}
                    error={errors[`attendees.${n - 1}.attendeeMembership`]}
                    onChange={(m) => setGuests((list) => list.map((a, j) => (j === i ? { ...a, attendeeMembership: m } : a)))}
                    labels={{ miembro: "Es miembro", invitado: "No es miembro" }}
                  />
                  {guests[i].attendeeMembership === "miembro" && (
                    <div className={s.chapter}>
                      <Field label="¿De qué capítulo?" autoComplete="off" placeholder="Ej. Nexo San Miguel" {...g(i, "attendeeChapter")} />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {qty < max && (
            <button type="button" className={`btn ${s.add}`} onClick={() => setQty(qty + 1)}>
              Agregar invitado
            </button>
          )}
        </section>
      </div>

      <div className={s.stub} data-stub>
        <dl className={s.total}>
          <div>
            <dt className="label muted">Boletos</dt>
            <dd className="display num">{qty}</dd>
          </div>
          <div>
            <dt className="label muted">Total</dt>
            <dd className="display num">{formatMXN(qty * EVENT.priceMXN)}</dd>
          </div>
        </dl>

        <fieldset className={s.choice} data-invalid={!!errors.payment || undefined}>
          <legend>¿Cómo vas a pagar?</legend>
          <div className={s.payOptions}>
            <label className={s.payOption}>
              <input type="radio" name="payment" value="online" checked={payment === "online"} onChange={() => setPayment("online")} />
              <strong>En línea</strong>
              <span>
                {cash
                  ? "Tarjeta, efectivo en tiendas (la ficha vence en 24 horas) o SPEI desde tu banco."
                  : "Tarjeta de crédito o débito, o SPEI desde tu banco."}
              </span>
            </label>
            <label className={s.payOption}>
              <input
                type="radio"
                name="payment"
                value="transferencia"
                checked={payment === "transferencia"}
                onChange={() => setPayment("transferencia")}
              />
              <strong>Transferencia directa</strong>
              <span>Te damos la cuenta; tus boletos llegan cuando confirmamos el depósito.</span>
            </label>
          </div>
          {errors.payment && <p className={s.error}>{errors.payment}</p>}
        </fieldset>

        <p className={s.pay}>No reembolsable; transferible a otra persona desde el enlace de tu compra.</p>

        <label className={s.check} data-invalid={!!errors.privacy || undefined}>
          <input type="checkbox" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
          <span>
            Acepto los <Link href="/terminos" target="_blank">términos</Link>, la{" "}
            <Link href="/devoluciones" target="_blank">política de devoluciones</Link> y el{" "}
            <Link href="/aviso-de-privacidad" target="_blank">aviso de privacidad</Link>.
          </span>
        </label>
        {errors.privacy && <p className={s.error}>{errors.privacy}</p>}

        {status.kind === "error" && status.msg && (
          <p className={s.alert} role="alert">
            {status.msg}
          </p>
        )}

        <button type="submit" className={`btn btn--primary ${s.submit}`} disabled={status.kind === "sending"}>
          <span>
            {status.kind === "sending" ? "Un momento…" : payment === "transferencia" ? "Apartar boletos" : "Ir a pagar"}
          </span>
          <span className="btn__price num">{formatMXN(qty * EVENT.priceMXN)}</span>
          <Arrow className="btn__arrow" />
        </button>
        <p className={s.secure}>
          {payment === "transferencia"
            ? "Te mostramos la cuenta para depositar en el siguiente paso."
            : "El pago en línea se procesa de forma segura con Conekta."}
        </p>
      </div>
    </Ticket>
  );
}
