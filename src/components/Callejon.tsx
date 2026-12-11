"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { EVENT, formatMXN } from "@/lib/event";
import { PHOTOS, sized } from "@/lib/photos";
import { Arrow, NexoLogo } from "./Marks";
import s from "./Callejon.module.css";

/** The street-name tile: the event's name as San Miguel writes its street names. */
function Azulejo({ className }: { className?: string }) {
  return (
    <div className={`azulejo ${s.azulejo} ${className ?? ""}`}>
      <span className={s.azSmall}>BNI Nexo San Miguel presenta</span>
      <h1 className={`display ${s.azName}`}>Noche en el Viñedo</h1>
      <span className={s.azSmall}>San Miguel de Allende · Gto.</span>
    </div>
  );
}

/** The wine label hung on the wall: every fact needed to decide, and the buy action. */
function Etiqueta({ className }: { className?: string }) {
  const d = EVENT.dateLabel;
  return (
    <div className={`etiqueta ${s.label} ${className ?? ""}`}>
      <p className={s.vintage}>
        <span>Cosecha</span>
        <span className="num">2026</span>
      </p>
      <p className={`display ${s.date}`}>
        {d.day} <span className="num">{d.date}</span>
      </p>
      <p className={s.meta}>
        <span className="num">{d.time}</span> · {d.dress}
      </p>
      <p className={s.venue}>
        {EVENT.venue.name}
        <br />
        {EVENT.venue.city}
      </p>
      <p className={s.price}>
        <span className="display num">{formatMXN(EVENT.priceMXN)}</span> por persona
      </p>
      <Link href="/comprar" className={`btn btn--primary ${s.buy}`}>
        Comprar boletos
        <Arrow className="btn__arrow" />
      </Link>
      <p className={s.pay}>Tarjeta, efectivo en tiendas, SPEI o transferencia</p>
    </div>
  );
}

const W = 1600;
const H = 1000;

/** Callejón drawn in one-point perspective; the portón is a hole the photo shows through. */
function Walls() {
  return (
    <svg className={s.walls} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {/* back wall with the doorway cut out */}
      <path
        fillRule="evenodd"
        fill="var(--cal)"
        d="M560 250H1040V720H560Z M680 690V450A120 120 0 0 1 920 450V690Z"
      />
      {/* cantera surround of the doorway */}
      <path
        fillRule="evenodd"
        fill="var(--cantera)"
        d="M648 720V450A152 152 0 0 1 952 450V720Z M680 690V450A120 120 0 0 1 920 450V690Z"
      />
      <path fill="none" stroke="var(--cantera-deep)" strokeWidth="3" d="M664 720V450A136 136 0 0 1 936 450V720" />
      {/* keystone */}
      <path fill="var(--cantera-deep)" d="M786 296H814L820 334H780Z" />
      {/* back-wall guardapolvo either side of the doorway */}
      <path fill="var(--red)" d="M560 668H648V720H560Z M952 668H1040V720H952Z" />
      {/* left wall: almagre */}
      <path fill="var(--almagre)" d="M0 0L560 250V720L0 1000Z" />
      <path fill="var(--almagre-deep)" d="M0 0L560 250V262L0 40Z" opacity=".55" />
      {/* right wall: ocre */}
      <path fill="var(--ocre)" d="M1600 0L1040 250V720L1600 1000Z" />
      <path fill="var(--ocre-deep)" d="M1600 0L1040 250V262L1600 40Z" opacity=".55" />
      {/* empedrado floor with its centre channel */}
      <path fill="var(--empedrado)" d="M0 1000L560 720H1040L1600 1000Z" />
      <path fill="#7a6e5a" d="M770 720H830L880 1000H720Z" />
      {/* guardapolvos: BNI red along the foot of both walls */}
      <path fill="var(--red)" d="M0 812L560 668V720L0 1000Z" />
      <path fill="var(--red-deep)" d="M0 812L560 668V676L0 828Z" />
      <path fill="var(--red)" d="M1600 812L1040 668V720L1600 1000Z" />
      <path fill="var(--red-deep)" d="M1600 812L1040 668V676L1600 828Z" />
      {/* a wall lamp on each side */}
      <g fill="var(--tinta)">
        <rect x="300" y="300" width="6" height="40" />
        <path d="M288 340H318L312 372H294Z" />
        <rect x="1294" y="300" width="6" height="40" />
        <path d="M1282 340H1312L1306 372H1288Z" />
      </g>
      <circle cx="303" cy="360" r="10" fill="#f4cf8f" />
      <circle cx="1297" cy="360" r="10" fill="#f4cf8f" />
    </svg>
  );
}

function Desktop({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  // walking forward: the walls open around the doorway until only the vineyard is left
  const scale = useTransform(progress, (p) => (still ? 1 : Math.pow(9, Math.min(p / 0.72, 1))));
  const photoScale = useTransform(progress, [0, 0.72], still ? [1, 1] : [1.18, 1]);
  const signs = useTransform(progress, [0, 0.14], still ? [1, 1] : [1, 0]);
  const signsEvents = useTransform(signs, (o) => (o < 0.3 ? "none" : "auto"));
  const caption = useTransform(progress, [0.6, 0.8], still ? [0, 0] : [0, 1]);

  return (
    <div className={s.desk}>
      <motion.img
        className={s.photo}
        src={sized(PHOTOS.hills, 2000, 78)}
        alt={PHOTOS.hills.alt}
        style={{ scale: photoScale }}
        fetchPriority="high"
      />
      <motion.div className={s.stage} style={{ scale }}>
        <Walls />
        <motion.div className={s.signs} style={{ opacity: signs, pointerEvents: signsEvents }}>
          <div className={s.leftWall}>
            <Azulejo />
          </div>
          <div className={s.rightWall}>
            <Etiqueta />
          </div>
          <div className={s.zocaloLogo}>
            <NexoLogo light />
          </div>
        </motion.div>
      </motion.div>
      <motion.p className={`display ${s.caption}`} style={{ opacity: caption }} aria-hidden="true">
        Al final del callejón, el viñedo.
      </motion.p>
    </div>
  );
}

/** Phones: one wall at a time, seen straight on, with the label and button in the first screen. */
function Mobile() {
  return (
    <div className={s.mob}>
      <Azulejo className={s.mobTile} />
      <div className={s.mobDoor}>
        <img src={sized(PHOTOS.hills, 900, 72)} alt={PHOTOS.hills.alt} />
      </div>
      <Etiqueta className={s.mobLabel} />
      <div className={`guardapolvo ${s.mobZocalo}`}>
        <NexoLogo light />
      </div>
    </div>
  );
}

/**
 * Hero: a San Miguel callejón in one-point perspective. Scrolling walks down it: the walls
 * open around the portón until the vineyard fills the screen. Scroll-linked expansion adapted
 * from the 21st.dev "Scroll media expansion hero" (arunachalam), driven by native scroll
 * instead of capturing the wheel, so the page never stops scrolling.
 */
export function Callejon() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section ref={ref} className={s.hero} data-still={reduce ? "" : undefined} aria-label="Noche en el Viñedo">
      <div className={s.sticky}>
        <Desktop progress={scrollYProgress} still={reduce} />
        <Mobile />
      </div>
    </section>
  );
}
