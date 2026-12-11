// Authored marks: BNI wordmark, the Nexo San Miguel lockup, a cantera-arch seal and arrow.
import { DRAFT_STUDIO } from "@/lib/draftstudio";

type SvgProps = { className?: string; title?: string };

/** BNI wordmark redrawn as paths from the official chapter logos. */
export function BniWordmark({ className, title = "BNI", fill = "var(--red)" }: SvgProps & { fill?: string }) {
  return (
    <svg className={className} viewBox="120 165 885 366" role="img" aria-label={title}>
      <g fill={fill}>
        <path
          fillRule="evenodd"
          d="M125 170H330C400 170 430 212 430 263C430 300 410 326 375 338C420 351 448 386 448 430C448 487 408 526 330 526H125ZM233 251V309H290C310 309 322 297 322 280C322 263 310 251 290 251ZM233 386V446H300C325 446 338 432 338 416C338 400 325 386 300 386Z"
        />
        <path d="M486 170H596L737 350V170H845V526H745L594 333V526H486Z" />
        <path d="M891 170H1000L891 279Z" />
        <path d="M1000 212V526H891V321Z" />
      </g>
    </svg>
  );
}

/** BNI over the chapter name, as in the official chapter logos. `light` for red/dark grounds. */
export function NexoLogo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={`nexo-logo ${light ? "nexo-logo--light" : ""} ${className ?? ""}`}>
      <BniWordmark className="nexo-logo__mark" title="BNI Nexo San Miguel" fill={light ? "#fff" : "var(--red)"} />
      <span className="nexo-logo__name" aria-hidden="true">
        Nexo San Miguel
      </span>
    </span>
  );
}

/** Chapter lockup used by older screens. */
export function ChapterLogo({ name, className }: { name: string; className?: string }) {
  return (
    <span className={`chapter-logo ${className ?? ""}`}>
      <BniWordmark className="chapter-logo__mark" title={`BNI ${name}`} />
      <span className="chapter-logo__name" aria-hidden="true">{name}</span>
    </span>
  );
}

/** Seal: a cantera doorway arch with a vine row through it. */
export function Monogram({ className, title = "Noche en el Viñedo" }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 44 44" role="img" aria-label={title}>
      <path d="M8 42V20a14 14 0 0 1 28 0v22" fill="var(--cantera)" />
      <path d="M13 42V20.5a9 9 0 0 1 18 0V42" fill="var(--papel)" />
      <path d="M13 34l9-6 9 6" fill="none" stroke="var(--vid)" strokeWidth="1.6" />
      <path d="M13 39l9-6 9 6" fill="none" stroke="var(--vid)" strokeWidth="1.6" />
      <rect x="6" y="40" width="32" height="3" fill="var(--red)" />
    </svg>
  );
}

/** Kept name for older call sites: now the small arch mark. */
export function Rings({ className }: SvgProps & { mono?: string }) {
  return (
    <svg className={className} viewBox="0 0 30 18" aria-hidden="true">
      <path d="M8 17V9a7 7 0 0 1 14 0v8" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function Arrow({ className }: SvgProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Draft Studio logo (the studio that built the site), in the current text colour. */
export function DraftStudioLogo({ className, title = DRAFT_STUDIO.name }: SvgProps) {
  return (
    <svg className={className} viewBox={DRAFT_STUDIO.viewBox} role="img" aria-label={title}>
      <g fill="none" stroke="currentColor" strokeLinecap="square">
        {DRAFT_STUDIO.corners.map((d) => (
          <path key={d} d={d} strokeWidth="2.2" />
        ))}
        <path d={DRAFT_STUDIO.mark} strokeWidth="2.6" />
      </g>
      <path d={DRAFT_STUDIO.wordmark} fill="currentColor" />
    </svg>
  );
}
