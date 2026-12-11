import "server-only";
import path from "node:path";
import QRCode from "qrcode";
import { Document, Font, Image, Link, Page, Path, Rect, Svg, Text, View, renderToBuffer, StyleSheet } from "@react-pdf/renderer";
import { EVENT, memberLine, type Membership } from "../event";
import { DRAFT_STUDIO, draftStudioUrl } from "../draftstudio";
import { ticketUrl } from "./tokens";

const fontDir = path.join(process.cwd(), "src", "fonts");
Font.register({ family: "Marcellus", src: path.join(fontDir, "marcellus-latin-400-normal.woff") });
Font.register({
  family: "Hanken",
  fonts: [
    { src: path.join(fontDir, "hanken-grotesk-latin-400-normal.woff"), fontWeight: 400 },
    { src: path.join(fontDir, "hanken-grotesk-latin-600-normal.woff"), fontWeight: 600 },
  ],
});
Font.registerHyphenationCallback((w) => [w]);

const TINTA = "#3B2A1A";
const SOFT = "#6B5640";
const PAPEL = "#F7F1E3";
const RED = "#C8102E";
const CAL = "#EFE6D2";
const CANTERA = "#D1A58E";
const VID = "#3C4D22";

// Wine label geometry (points), on a cal margin so the label never touches the viewer edge.
const W = 300;
const H = 540;
const PERF = 404;
const M = 24;
const PW = W + M * 2;
const PH = H + M * 2;

const BNI_PATHS = [
  "M125 170H330C400 170 430 212 430 263C430 300 410 326 375 338C420 351 448 386 448 430C448 487 408 526 330 526H125ZM233 251V309H290C310 309 322 297 322 280C322 263 310 251 290 251ZM233 386V446H300C325 446 338 432 338 416C338 400 325 386 300 386Z",
  "M486 170H596L737 350V170H845V526H745L594 333V526H486Z",
  "M891 170H1000L891 279Z",
  "M1000 212V526H891V321Z",
];

const st = StyleSheet.create({
  page: { width: PW, height: PH, backgroundColor: CAL, fontFamily: "Hanken", color: TINTA },
  frame: { position: "absolute", top: 0, left: 0 },
  label: { position: "absolute", top: M, left: M, width: W, height: H },
  body: { position: "absolute", top: 30, left: 26, right: 26, alignItems: "center" },
  vintage: { fontSize: 7, fontWeight: 600, letterSpacing: 2.2, color: RED, textTransform: "uppercase" },
  title: { fontFamily: "Marcellus", fontSize: 25, marginTop: 6, textAlign: "center" },
  host: { fontSize: 7.5, color: SOFT, marginTop: 3 },
  name: { fontFamily: "Marcellus", fontSize: 17, marginTop: 12, textAlign: "center" },
  member: { fontSize: 7, letterSpacing: 1.2, color: SOFT, marginTop: 3, textTransform: "uppercase" },
  qr: { width: 128, height: 128, marginTop: 10 },
  code: { fontSize: 9, fontWeight: 600, letterSpacing: 2, marginTop: 5 },
  cells: { flexDirection: "row", width: "100%", marginTop: 12, borderTopWidth: 0.75, borderBottomWidth: 0.75, borderColor: TINTA },
  cell: { flex: 1, alignItems: "center", paddingVertical: 6 },
  cellSep: { borderLeftWidth: 0.75, borderColor: TINTA },
  cellLabel: { fontSize: 5.8, fontWeight: 600, letterSpacing: 1.1, color: SOFT, textTransform: "uppercase" },
  cellValue: { fontFamily: "Marcellus", fontSize: 10.5, marginTop: 3 },
  venueLink: { alignItems: "center", marginTop: 8, color: TINTA, textDecoration: "none" },
  venue: { fontSize: 7.5, fontWeight: 600 },
  directions: { fontSize: 6.3, fontWeight: 600, letterSpacing: 1, color: RED, marginTop: 4, textTransform: "uppercase", textDecoration: "underline" },
  stub: { position: "absolute", top: PERF + 14, left: 26, right: 26, alignItems: "center" },
  admit: { fontSize: 6.5, fontWeight: 600, letterSpacing: 1.6, color: SOFT, textTransform: "uppercase" },
  pos: { fontFamily: "Marcellus", fontSize: 14, marginTop: 5 },
  nexo: { fontSize: 5.6, fontWeight: 600, letterSpacing: 0.6, color: "#6D6E71", marginTop: 2, textTransform: "uppercase" },
  fine: { fontSize: 5.8, color: SOFT, marginTop: 5, textAlign: "center" },
  credit: { flexDirection: "row", alignItems: "center", marginTop: 5, textDecoration: "none" },
  creditText: { fontSize: 4.5, fontWeight: 600, letterSpacing: 1, color: SOFT, textTransform: "uppercase", marginRight: 4 },
});

export type PdfTicket = {
  code: string;
  version: number;
  position: number;
  total: number;
  attendeeName: string;
  membership: Membership;
  chapter?: string | null;
};

function LabelPage({ t, qr }: { t: PdfTicket; qr: string }) {
  const d = EVENT.dateLabel;
  return (
    <Page size={[PW, PH]} style={st.page}>
      <Svg style={st.frame} width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`}>
        {/* paper, printed double rule, red guardapolvo along the foot */}
        <Rect x={M} y={M} width={W} height={H} fill={PAPEL} />
        <Rect x={M + 8} y={M + 8} width={W - 16} height={H - 16} stroke={TINTA} strokeWidth={0.9} fill="none" />
        <Rect x={M + 11} y={M + 11} width={W - 22} height={H - 22} stroke={TINTA} strokeWidth={0.4} fill="none" />
        <Rect x={M} y={M + H - 7} width={W} height={7} fill={RED} />
        {/* perforation above the stub */}
        <Path d={`M${M + 14} ${M + PERF} H${M + W - 14}`} stroke={TINTA} strokeWidth={0.8} strokeDasharray="2 3.5" />
        {/* the doorway seal at the top edge */}
        <Path d={`M${PW / 2 - 11} ${M + 4}V${M - 4}a11 11 0 0 1 22 0V${M + 4}Z`} fill={CANTERA} />
        <Path d={`M${PW / 2 - 6} ${M + 4}V${M - 3}a6 6 0 0 1 12 0V${M + 4}Z`} fill={PAPEL} />
        <Path d={`M${PW / 2 - 6} ${M + 1}l6 -3 6 3`} stroke={VID} strokeWidth={1} fill="none" />
      </Svg>

      <View style={st.label}>
        <View style={st.body}>
          <Text style={st.vintage}>Cosecha 2026</Text>
          <Text style={st.title}>{EVENT.name}</Text>
          <Text style={st.host}>{EVENT.host}</Text>
          <Text style={st.name}>{t.attendeeName}</Text>
          <Text style={st.member}>{memberLine(t.membership, t.chapter)}</Text>
          <Image style={st.qr} src={qr} />
          <Text style={st.code}>{t.code}</Text>
          <View style={st.cells}>
            <View style={st.cell}>
              <Text style={st.cellLabel}>{d.day}</Text>
              <Text style={st.cellValue}>{d.date}</Text>
            </View>
            <View style={[st.cell, st.cellSep]}>
              <Text style={st.cellLabel}>Hora</Text>
              <Text style={st.cellValue}>{d.time}</Text>
            </View>
            <View style={[st.cell, st.cellSep]}>
              <Text style={st.cellLabel}>Vestimenta</Text>
              <Text style={st.cellValue}>{d.dress}</Text>
            </View>
          </View>
          <Link src={EVENT.venue.mapUrl} style={st.venueLink}>
            <Text style={st.venue}>
              {EVENT.venue.name} · {EVENT.venue.city}
            </Text>
            <Text style={st.directions}>Cómo llegar ›</Text>
          </Link>
        </View>

        <View style={st.stub}>
          <Text style={st.admit}>Admite una persona</Text>
          <Text style={st.pos}>
            Boleto {t.position} de {t.total}
          </Text>
          <Svg width={34} height={34 * (366 / 885)} viewBox="120 165 885 366" style={{ marginTop: 6 }}>
            {BNI_PATHS.map((p) => (
              <Path key={p} d={p} fill={RED} />
            ))}
          </Svg>
          <Text style={st.nexo}>Nexo San Miguel</Text>
          <Text style={st.fine}>No reembolsable · Transferible desde el enlace de tu compra</Text>
          <Link src={draftStudioUrl("pdf")} style={st.credit}>
            <Text style={st.creditText}>Boletos digitales por</Text>
            <Svg width={36} height={36 / DRAFT_STUDIO.ratio} viewBox={DRAFT_STUDIO.viewBox}>
              {DRAFT_STUDIO.corners.map((c) => (
                <Path key={c} d={c} stroke={SOFT} strokeWidth={2.2} fill="none" />
              ))}
              <Path d={DRAFT_STUDIO.mark} stroke={SOFT} strokeWidth={2.6} fill="none" />
              <Path d={DRAFT_STUDIO.wordmark} fill={SOFT} />
            </Svg>
          </Link>
        </View>
      </View>
    </Page>
  );
}

export async function ticketsPdf(tickets: PdfTicket[]) {
  const qrs = await Promise.all(
    tickets.map((t) =>
      QRCode.toDataURL(ticketUrl(t.code, t.version), {
        margin: 0,
        width: 600,
        errorCorrectionLevel: "M",
        color: { dark: TINTA, light: PAPEL },
      }),
    ),
  );
  return renderToBuffer(
    <Document title={`Boletos · ${EVENT.name}`} author={EVENT.host}>
      {tickets.map((t, i) => (
        <LabelPage key={t.code} t={t} qr={qrs[i]} />
      ))}
    </Document>,
  );
}
