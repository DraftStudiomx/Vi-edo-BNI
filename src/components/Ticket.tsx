import type { ElementType, ReactNode } from "react";

type Props = Omit<React.AllHTMLAttributes<HTMLElement>, "as"> & {
  as?: ElementType;
  /** kept for older call sites; the wine label has a fixed corner */
  radius?: number;
  /** a small BNI Nexo seal pinned to the top edge */
  medallion?: boolean;
  /** a perforation above the element marked [data-stub] (the ticket's stub) */
  tear?: boolean;
  className?: string;
  children: ReactNode;
};

/**
 * Every framed surface of the site is a wine label: paper, printed double rule and a
 * soft hang shadow. The stub of a ticket sits below a perforation (`.perfora` on the
 * [data-stub] child, applied by the caller's markup or by `tear`).
 */
export function Ticket({ as: Tag = "div", radius: _r, medallion, tear, className, children, ...rest }: Props) {
  return (
    <Tag className={`etiqueta ${tear ? "etiqueta--tear" : ""} ${className ?? ""}`} {...rest}>
      {medallion && <span className="etiqueta__seal" aria-hidden="true" />}
      {children}
    </Tag>
  );
}
