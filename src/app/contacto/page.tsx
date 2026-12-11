import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata: Metadata = { title: "Contacto · Noche en el Viñedo" };

export default function Contacto() {
  return (
    <LegalPage title="Contacto">
      <p>
        ¿Dudas sobre tus boletos, el pago o el evento? Escríbenos y te respondemos el mismo día hábil.
      </p>
      <h2>Correo</h2>
      <p>
        <a href={`mailto:${EVENT.contactEmail}`}>{EVENT.contactEmail}</a>
      </p>
      <h2>WhatsApp</h2>
      <p>
        <a href={`https://wa.me/52${EVENT.contactPhone.replace(/\D/g, "")}`}>{EVENT.contactPhone}</a>
      </p>
      <h2>Organiza</h2>
      <p>
        {EVENT.host} · {EVENT.venue.city}
      </p>
    </LegalPage>
  );
}
