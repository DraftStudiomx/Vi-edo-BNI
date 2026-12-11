import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { EVENT, formatMXN } from "@/lib/event";

export const metadata: Metadata = { title: "Términos y condiciones · Noche en el Viñedo" };

export default function Terminos() {
  return (
    <LegalPage title="Términos y condiciones">
      <h2>El evento</h2>
      <p>
        {EVENT.name} es un evento de networking organizado por {EVENT.host}, el {EVENT.dateLong.toLowerCase()} a las{" "}
        {EVENT.dateLabel.time}, en {EVENT.venue.name}, {EVENT.venue.city}.
      </p>
      <h2>Boletos y precio</h2>
      <p>
        Cada boleto cuesta {formatMXN(EVENT.priceMXN)} MXN, impuestos incluidos, y admite a una persona. Puedes comprar
        hasta {EVENT.maxTicketsPerOrder} boletos por compra; cada uno lleva el nombre de quien asiste.
      </p>
      <h2>Pago</h2>
      <p>
        Aceptamos tarjeta de crédito o débito, efectivo en tiendas y SPEI a través de Conekta, o transferencia directa a
        la cuenta de los organizadores. Los boletos se activan y se envían por correo cuando el pago se confirma. Las
        fichas de efectivo vencen en 24 horas y se ofrecen hasta dos días antes del evento.
      </p>
      <h2>Acceso</h2>
      <p>
        En la entrada escaneamos el código QR de cada boleto, desde el celular o impreso. Cada código entra una sola vez.
        Los organizadores pueden negar el acceso a un boleto duplicado, alterado o cancelado.
      </p>
      <h2>Cambios al evento</h2>
      <p>
        Si el evento cambia de fecha o lugar te avisamos por correo y tu boleto sigue siendo válido. Si se cancela, se
        aplica la política de devoluciones.
      </p>
    </LegalPage>
  );
}
