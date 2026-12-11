import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata: Metadata = { title: "Aviso de privacidad · Noche en el Viñedo" };

export default function Aviso() {
  return (
    <LegalPage title="Aviso de privacidad">
      <p>
        Los organizadores de {EVENT.name}, del capítulo {EVENT.host} (responsable por confirmar), con domicilio en San
        Miguel de Allende, Guanajuato, son responsables del tratamiento de los datos personales que nos das al comprar
        boletos, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
      </p>
      <h2>Qué datos usamos</h2>
      <ul>
        <li>Nombre, correo y WhatsApp de quien compra.</li>
        <li>Nombre de cada asistente y, si es miembro de BNI, su capítulo.</li>
        <li>No recabamos datos de tarjetas: el pago en línea lo procesa directamente Conekta.</li>
      </ul>
      <h2>Para qué</h2>
      <p>
        Para emitir y enviarte tus boletos, confirmar tu pago, darte acceso el día del evento, mandarte un recordatorio
        y atender tus dudas. No usamos tus datos para publicidad ajena al evento.
      </p>
      <h2>Con quién los compartimos</h2>
      <p>
        Solo con los organizadores del evento y con los servicios que lo hacen posible: el procesador de pagos, el
        servicio de correo y el alojamiento del sitio. Nunca los vendemos.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedir acceso, corrección, cancelación u oposición al uso de tus datos escribiendo a{" "}
        <a href={`mailto:${EVENT.contactEmail}`}>{EVENT.contactEmail}</a>. Te respondemos en un máximo de 20 días hábiles.
      </p>
    </LegalPage>
  );
}
