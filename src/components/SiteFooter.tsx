import Link from "next/link";
import { EVENT } from "@/lib/event";
import { draftStudioUrl } from "@/lib/draftstudio";
import { DraftStudioLogo, NexoLogo } from "./Marks";
import s from "./SiteFooter.module.css";

/** The red guardapolvo at the foot of the site. */
export function SiteFooter() {
  return (
    <footer className={`guardapolvo ${s.foot}`}>
      <NexoLogo light className={s.logo} />
      <div className={s.contact}>
        <p className="display">{EVENT.name}</p>
        <p>
          ¿Dudas? <a href={`mailto:${EVENT.contactEmail}`}>{EVENT.contactEmail}</a>
        </p>
      </div>
      <nav className={s.links} aria-label="Legal">
        <Link href="/terminos">Términos y condiciones</Link>
        <Link href="/devoluciones">Política de devoluciones</Link>
        <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>
        <Link href="/contacto">Contacto</Link>
      </nav>
      <a href={draftStudioUrl("pie")} target="_blank" rel="noopener" className={s.credit}>
        <span>Diseño y desarrollo</span>
        <DraftStudioLogo className={s.creditLogo} />
      </a>
    </footer>
  );
}
