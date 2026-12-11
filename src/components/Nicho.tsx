"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Photo } from "@/lib/photos";
import { sized } from "@/lib/photos";

/**
 * A photograph set into a niche of the wall. As the niche passes through the viewport the
 * picture settles from a slight zoom at its own depth, so neighbouring niches move at
 * different speeds. Zoom-at-different-rates idea from the 21st.dev "Zoom Parallax" (shaban),
 * scaled down to a gentle settle inside each frame.
 */
export function Nicho({
  photo,
  depth = 1,
  width = 900,
  className,
  sizes,
}: {
  photo: Photo;
  depth?: number;
  width?: number;
  className?: string;
  sizes?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1 + 0.2 * depth, 1 + 0.1 * depth]);
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : [`${-4 * depth}%`, `${4 * depth}%`]);

  return (
    <div ref={ref} className={className} style={{ overflow: "hidden" }}>
      <motion.img
        src={sized(photo, width)}
        srcSet={`${sized(photo, Math.round(width / 2))} ${Math.round(width / 2)}w, ${sized(photo, width)} ${width}w`}
        sizes={sizes ?? "(min-width: 900px) 40vw, 90vw"}
        alt={photo.alt}
        loading="lazy"
        style={{ scale, y, width: "100%", height: "100%", objectFit: "cover" }}
      />
    </div>
  );
}
