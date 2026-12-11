import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { EVENT } from "@/lib/event";

// Preview card shown when the link is shared (WhatsApp, Facebook, iMessage): the callejón,
// the azulejo with the event's name, and the date on the guardapolvo.
export const alt = `${EVENT.name} · ${EVENT.host} · ${EVENT.dateLong}, San Miguel de Allende`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const font = (f: string) => readFile(path.join(process.cwd(), "src/fonts", f));
  const [marcellus, hanken] = await Promise.all([
    font("marcellus-latin-400-normal.woff"),
    font("hanken-grotesk-latin-600-normal.woff"),
  ]);
  const anil = "#1F4C8F";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#E9A865" }}>
        <svg width={1200} height={630} viewBox="0 0 1200 630" style={{ position: "absolute", top: 0, left: 0 }}>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F4CF8F" />
              <stop offset="1" stopColor="#E9A865" />
            </linearGradient>
          </defs>
          <rect width="1200" height="630" fill="url(#sky)" />
          <path d="M420 470V300a180 180 0 0 1 360 0v170Z" fill="#7D8A46" />
          <path d="M420 400l180-40 180 40v70H420Z" fill="#566B33" />
          <path d="M420 440l180-30 180 30v30H420Z" fill="#3C4D22" />
          <path fillRule="evenodd" fill="#EFE6D2" d="M380 120H820V470H380Z M420 470V300a180 180 0 0 1 360 0v170Z" />
          <path fillRule="evenodd" fill="#D1A58E" d="M404 470V300a196 196 0 0 1 392 0v170Z M420 470V300a180 180 0 0 1 360 0v170Z" />
          <path fill="#B04A2C" d="M0 0L380 120V470L0 630Z" />
          <path fill="#D39A3A" d="M1200 0L820 120V470L1200 630Z" />
          <path fill="#8A7D68" d="M0 630L380 470H820L1200 630Z" />
          <path fill="#C8102E" d="M0 540L380 430V470L0 630Z" />
          <path fill="#C8102E" d="M1200 540L820 430V470L1200 630Z" />
          <path fill="#C8102E" d="M380 430H404V470H380Z M796 430H820V470H796Z" />
        </svg>
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 300,
            width: 600,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: "#F8F5EE",
            border: `10px solid ${anil}`,
            padding: "18px 24px 16px",
            color: anil,
          }}
        >
          <div style={{ fontFamily: "Hanken", fontSize: 20, letterSpacing: 4 }}>BNI NEXO SAN MIGUEL PRESENTA</div>
          <div style={{ fontFamily: "Marcellus", fontSize: 74, lineHeight: 1.05, marginTop: 6 }}>{EVENT.name}</div>
          <div style={{ fontFamily: "Hanken", fontSize: 20, letterSpacing: 4, marginTop: 6 }}>SAN MIGUEL DE ALLENDE · GTO.</div>
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 30,
            left: 330,
            width: 540,
            display: "flex",
            justifyContent: "center",
            background: "#F7F1E3",
            color: "#3B2A1A",
            padding: "14px 20px",
            fontFamily: "Hanken",
            fontSize: 26,
          }}
        >
          {`${EVENT.dateLabel.day} ${EVENT.dateLabel.date} · ${EVENT.dateLabel.time}`}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Marcellus", data: marcellus, weight: 400, style: "normal" },
        { name: "Hanken", data: hanken, weight: 600, style: "normal" },
      ],
    },
  );
}
