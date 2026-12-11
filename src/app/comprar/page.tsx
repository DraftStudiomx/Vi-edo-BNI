import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { cashAvailable } from "@/lib/event";
import { BuyForm } from "./BuyForm";
import s from "./comprar.module.css";

export const metadata: Metadata = { title: "Boletos · Noche en el Viñedo" };
// cash in stores closes two days before the event
export const dynamic = "force-dynamic";

export default async function Comprar({ searchParams }: { searchParams: Promise<{ cancelado?: string }> }) {
  const { cancelado } = await searchParams;
  return (
    <>
      <SiteHeader buy={false} />
      <main className={s.wall}>
        <BuyForm cash={cashAvailable()} canceled={cancelado === "1"} />
        <div className={`guardapolvo ${s.zocalo}`} aria-hidden="true" />
      </main>
      <SiteFooter />
    </>
  );
}
