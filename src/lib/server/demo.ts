import "server-only";
import type { AdminTicket, Dashboard } from "./admin";
import { memberLine } from "../event";

// Synthetic data for reviewing the organizer screens in development (/admin?demo=1).
// Names are invented; nothing here reaches production.
const PEOPLE: [string, "miembro" | "invitado", string | null][] = [
  ["Ana Lucía Torres", "miembro", "Nexo San Miguel"],
  ["Roberto Gómez", "invitado", null],
  ["Mariana Pérez", "miembro", "Allende"],
  ["Jorge Ramírez", "miembro", "nexo san miguel"],
  ["Daniela Ortiz", "invitado", null],
  ["Luis Hernández", "miembro", "BNI Milenio"],
  ["Sofía Castillo", "miembro", "Allende"],
  ["Carlos Mendoza", "invitado", null],
  ["Fernanda Ruiz", "miembro", "Nexo San Miguel"],
  ["Miguel Ángel Soto", "miembro", "Querétaro Centro"],
];

export function demoDashboard(): Dashboard {
  const now = Date.now();
  const tickets: AdminTicket[] = PEOPLE.map(([name, m, chapter], i) => ({
    id: `demo-${i}`,
    code: `NV-${"ABCDEFGHJK"[i]}7K9Q${i}`,
    position: 1,
    attendee: name,
    attendeeEmail: null,
    membership: m,
    chapter,
    member: memberLine(m, chapter),
    checkedInAt: i < 3 ? new Date(now - i * 600_000).toISOString() : null,
    checkedInBy: i < 3 ? "staff@draftstudio.mx" : null,
    orderId: `order-${i}`,
    buyer: name,
    buyerEmail: `${name.split(" ")[0].toLowerCase()}@ejemplo.com`,
    buyerPhone: "415 123 4567",
    orderStatus: i === 7 ? "pending" : "paid",
    method: i === 7 ? "transferencia" : i === 9 ? "efectivo" : i === 4 ? "spei" : "tarjeta",
    email: i === 4 ? "pending" : i === 9 ? "skipped" : "sent",
    emailError: i === 4 ? "Resend: You have reached your daily email sending quota." : null,
    createdAt: new Date(now - i * 86_400_000).toISOString(),
  }));
  return {
    tickets,
    stats: { sold: 9, orders: 9, gross: 8100, net: 7795, pendingPay: 1, checkedIn: 3, emailPending: 1, members: 7, guests: 2 },
    chapters: [
      { label: "Nexo San Miguel", count: 3 },
      { label: "Allende", count: 2 },
      { label: "Milenio", count: 1 },
      { label: "Querétaro Centro", count: 1 },
    ],
    duplicates: [{ at: new Date(now - 120_000).toISOString(), by: "staff@draftstudio.mx", ticket: tickets[0] }],
    salesOpen: true,
  };
}
