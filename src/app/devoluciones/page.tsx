import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata: Metadata = { title: "Política de devoluciones · Noche en el Viñedo" };

export default function Devoluciones() {
  return (
    <LegalPage title="Política de devoluciones">
      <h2>Los boletos no son reembolsables</h2>
      <p>
        Una vez pagados, los boletos no se devuelven. Sí son transferibles: desde el enlace de tu compra cambias el nombre
        del asistente y la nueva persona recibe su propio boleto; el código anterior deja de funcionar.
      </p>
      <h2>Si el evento se cancela</h2>
      <p>
        Si los organizadores cancelan el evento, devolvemos el total pagado por el mismo medio en un máximo de 30 días.
        Los pagos con tarjeta se reembolsan a la tarjeta; los de efectivo, SPEI o transferencia, a la cuenta que nos
        indiques.
      </p>
      <h2>Cobros duplicados o errores</h2>
      <p>
        Si ves un cargo duplicado o un error en tu compra, escríbenos a{" "}
        <a href={`mailto:${EVENT.contactEmail}`}>{EVENT.contactEmail}</a> con tu nombre y el correo con el que compraste.
        Lo revisamos y, si procede, lo reembolsamos completo.
      </p>
    </LegalPage>
  );
}
