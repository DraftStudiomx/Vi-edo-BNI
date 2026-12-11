import type { ReactNode } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Ticket } from "@/components/Ticket";
import { SAMPLE } from "@/lib/event";
import s from "@/app/pages.module.css";

/** Legal and contact pages: a long label on the almagre wall. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className={s.wall}>
        <Ticket as="article" className={s.panel}>
          <h1 className={`${s.title} display`}>{title}</h1>
          {SAMPLE && (
            <p className={s.text}>Borrador de muestra: el texto final lo revisan y firman los organizadores.</p>
          )}
          <div className={s.prose}>{children}</div>
        </Ticket>
        <div className={`guardapolvo ${s.zocalo}`} aria-hidden="true" />
      </main>
      <SiteFooter />
    </>
  );
}
