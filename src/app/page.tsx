import Link from "next/link";
import { BNI, EVENT, FAQ, INCLUDES, PROGRAM, formatMXN } from "@/lib/event";
import { PHOTOS } from "@/lib/photos";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Callejon } from "@/components/Callejon";
import { Nicho } from "@/components/Nicho";
import { Countdown } from "@/components/Countdown";
import { AddToCalendar } from "@/components/AddToCalendar";
import { Arrow, NexoLogo } from "@/components/Marks";
import s from "./landing.module.css";

export default function Home() {
  const d = EVENT.dateLabel;
  return (
    <>
      <SiteHeader />
      <main>
        <Callejon />

        {/* the portón opens onto a tall cantera window */}
        <section id="viñedo" className={s.ventana}>
          <Nicho photo={PHOTOS.rows} depth={1.2} width={1100} className={s.ventanaPhoto} />
          <div className={s.ventanaText}>
            <h2 className={`display ${s.h2}`}>Una tarde de negocios que termina entre las vides.</h2>
            <p className={s.lead}>
              Miembros de varios capítulos de BNI y sus invitados empresarios, reunidos en un viñedo a las afueras
              de San Miguel: recorrido entre las hileras, cata, cena y brindis.
            </p>
            <dl className={s.facts}>
              <div>
                <dt>Cuándo</dt>
                <dd>
                  {EVENT.dateLong}, <span className="num">{d.time}</span>
                </dd>
              </div>
              <div>
                <dt>Dónde</dt>
                <dd>
                  {EVENT.venue.name}, {EVENT.venue.city}
                </dd>
              </div>
              <div>
                <dt>Vestimenta</dt>
                <dd>{d.dress}</dd>
              </div>
              <div>
                <dt>Boleto</dt>
                <dd>
                  <span className="num">{formatMXN(EVENT.priceMXN)}</span> por persona, hasta{" "}
                  <span className="num">{EVENT.maxTicketsPerOrder}</span> por compra
                </dd>
              </div>
            </dl>
            <Countdown to={EVENT.startsAt} className={s.countdown} />
            <AddToCalendar />
          </div>
        </section>

        <section id="programa" className={s.programa}>
          <div className={s.programaText}>
            <h2 className={`display ${s.h2}`}>El programa</h2>
            <ol className={s.program}>
              {PROGRAM.map((p) => (
                <li key={p.time}>
                  <span className={`display num ${s.time}`}>{p.time}</span>
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <Nicho photo={PHOTOS.longTable} depth={1} width={900} className={s.programaPhoto} sizes="(min-width: 900px) 34vw, 90vw" />
          <div className={`guardapolvo ${s.zocalo}`} aria-hidden="true" />
        </section>

        {/* muro de nichos */}
        <section id="incluye" className={s.nichos}>
          <h2 className={`display ${s.h2} ${s.nichosTitle}`}>Qué incluye tu boleto</h2>
          <Nicho photo={PHOTOS.dinner} depth={1.3} className={`${s.nicho} ${s.nichoA}`} sizes="(min-width: 900px) 30vw, 90vw" />
          <ul className={s.includes}>
            {INCLUDES.map((i) => (
              <li key={i.title}>
                <h3 className="display">{i.title}</h3>
                <p>{i.text}</p>
              </li>
            ))}
          </ul>
          <Nicho photo={PHOTOS.leaves} depth={0.8} className={`${s.nicho} ${s.nichoB}`} sizes="(min-width: 900px) 22vw, 60vw" />
        </section>

        <section className={`guardapolvo ${s.bni}`} aria-labelledby="bni-title">
          <NexoLogo light className={s.bniLogo} />
          <div>
            <h2 id="bni-title" className={`display ${s.bniTitle}`}>
              {BNI.philosophy}
            </h2>
            <p>
              {BNI.origin} Esta noche la practicamos en mesas mezcladas: miembros de varios capítulos y sus
              invitados, con una copa en la mano.
            </p>
          </div>
        </section>

        <section id="llegar" className={s.llegar}>
          <Nicho photo={PHOTOS.parroquia} depth={1} className={s.llegarPhoto} sizes="(min-width: 900px) 34vw, 90vw" />
          <div className={s.llegarText}>
            <h2 className={`display ${s.h2}`}>Cómo llegar</h2>
            <p className={s.lead}>
              {EVENT.venue.name}, en las afueras de {EVENT.venue.city}
            </p>
            <p>
              Te mandaremos la ubicación exacta con tu boleto y en el recordatorio. Hay estacionamiento dentro
              del viñedo.
            </p>
            <div className={s.row}>
              <a href={EVENT.venue.mapUrl} target="_blank" rel="noopener" className="btn">
                Ver en el mapa
              </a>
            </div>
          </div>
          <div className={`guardapolvo ${s.zocalo}`} aria-hidden="true" />
        </section>

        <section id="preguntas" className={s.faq}>
          <h2 className={`display ${s.h2}`}>Preguntas frecuentes</h2>
          <div className={s.faqList}>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.cierre} aria-labelledby="cierre-title">
          <Nicho photo={PHOTOS.lights} depth={0.9} className={s.cierrePhoto} sizes="(min-width: 900px) 40vw, 90vw" />
          <div className={`etiqueta ${s.cierreLabel}`}>
            <p className={s.vintage}>Cosecha 2026</p>
            <h2 id="cierre-title" className={`display ${s.cierreTitle}`}>
              Te esperamos al final del callejón
            </h2>
            <p>
              {d.day} <span className="num">{d.date}</span> · <span className="num">{d.time}</span>
            </p>
            <p className={s.cierrePrice}>
              <span className="display num">{formatMXN(EVENT.priceMXN)}</span> por persona
            </p>
            <Link href="/comprar" className="btn btn--primary">
              Comprar boletos
              <Arrow className="btn__arrow" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
