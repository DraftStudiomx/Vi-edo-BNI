import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { EVENT, SAMPLE } from "@/lib/event";
import "./globals.css";

const display = localFont({
  src: "../fonts/marcellus-latin-400-normal.woff2",
  variable: "--font-display",
  display: "swap",
});

const sans = localFont({
  src: "../fonts/hanken-grotesk-latin-wght-normal.woff2",
  weight: "300 800",
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3100");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT.name} · ${EVENT.host}`,
  description: `${EVENT.premise} ${EVENT.dateLong}. Boletos en línea.`,
  openGraph: {
    title: `${EVENT.name} · ${EVENT.host}`,
    description: `Evento BNI en un viñedo de San Miguel de Allende · ${EVENT.dateLong}.`,
    locale: "es_MX",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  ...(SAMPLE && { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = {
  themeColor: "#b04a2c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${display.variable} ${sans.variable}`}>
      <body>
        {SAMPLE && (
          <p className="sample-note">
            Sitio de muestra · Fecha, lugar, precio y fotos de ejemplo · Pagos de prueba
          </p>
        )}
        {children}
      </body>
    </html>
  );
}
