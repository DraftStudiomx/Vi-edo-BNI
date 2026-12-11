"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Monogram } from "./Marks";
import s from "./SiteHeader.module.css";

const LINKS = [
  { href: "/#viñedo", label: "El viñedo" },
  { href: "/#programa", label: "Programa" },
  { href: "/#incluye", label: "Qué incluye" },
  { href: "/#llegar", label: "Cómo llegar" },
  { href: "/#preguntas", label: "Preguntas" },
];

export function SiteHeader({ buy = true }: { buy?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={s.bar}>
      <Link href="/" className={s.brand}>
        <Monogram className={s.mono} />
        <span className={`display ${s.name}`}>Noche en el Viñedo</span>
      </Link>
      <nav id="site-menu" className={s.nav} data-open={open} aria-label="Secciones">
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={s.actions}>
        {buy && (
          <Link href="/comprar" className={`btn btn--primary ${s.buy}`}>
            Boletos
          </Link>
        )}
        <button
          type="button"
          className={s.menu}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="visually-hidden">{open ? "Cerrar menú" : "Abrir menú"}</span>
          <span className={s.burger} data-open={open} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
