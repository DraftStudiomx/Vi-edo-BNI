import type { Metadata } from "next";
import { demoMode } from "@/lib/server/config";
import { OpsBar } from "@/components/OpsBar";
import { requireStaff } from "@/lib/server/auth";
import { Scanner } from "./Scanner";
import s from "../ops.module.css";

export const metadata: Metadata = { title: "Escáner · Noche en el Viñedo", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Staff({ searchParams }: { searchParams: Promise<{ demo?: string }> }) {
  // ?demo=1 shows the screen in development without signing in (scans will fail)
  // the sample (no database) always shows example data; in development ?demo=1 does too
  const demo = demoMode() || (process.env.NODE_ENV !== "production" && (await searchParams).demo === "1");
  const user = demo ? { email: "demo@draftstudio.mx", role: "admin" as const } : await requireStaff("staff", "/staff");
  return (
    <>
      <OpsBar email={user.email} role={user.role} active="staff" />
      <main className={s.scanPage}>
        <Scanner />
      </main>
    </>
  );
}
