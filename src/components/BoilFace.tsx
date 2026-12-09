"use client";

import { useEffect, useId, useRef } from "react";

/**
 * The portrait in the middle of the hero ring, with a hand-drawn "line boil":
 * every few frames the drawing is nudged by a different small turbulence
 * field, so its edges wobble the way redrawn animation frames do.
 *
 * How: a few SVG displacement filters, each with its own noise seed, are
 * defined up front; a timer swaps which one the image uses at ~9fps (boil
 * reads best stepped, not smooth). The image is recoloured art at
 * /hero/face.svg (slate hair and outlines, periwinkle glasses, skin as drawn).
 *
 * Each filter also desaturates the art and lays a fine grain over it.
 *
 * Reduced motion: the first frame, held still.
 */
const SEEDS = [3, 11, 27, 42];
const FPS = 9;

export default function BoilFace({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const imgRef = useRef<SVGImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    const t = window.setInterval(() => {
      i = (i + 1) % SEEDS.length;
      img.setAttribute("filter", `url(#${id}-${i})`);
    }, 1000 / FPS);
    return () => window.clearInterval(t);
  }, [id]);

  return (
    <svg viewBox="0 0 56 63.0711" className={className} role="img" aria-label="Illustrated portrait of Melvis">
      <defs>
        {SEEDS.map((seed, n) => (
          <filter key={seed} id={`${id}-${n}`} x="-5%" y="-5%" width="110%" height="110%">
            {/* Fine boil: a tighter noise field, nudging edges by less. */}
            <feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves="2" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="0.7" xChannelSelector="R" yChannelSelector="G" result="d" />
            {/* Pull the colour back so it sits with the ring's pastels. */}
            <feColorMatrix in="d" type="saturate" values="0.45" result="c" />
            {/* Grain, reseeded with the boil so it crawls too; kept inside the drawing. */}
            <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed={seed + 50} result="g" />
            <feColorMatrix in="g" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.85" result="gg" />
            <feComposite in="gg" in2="c" operator="in" result="gi" />
            <feBlend in="gi" in2="c" mode="soft-light" />
          </filter>
        ))}
      </defs>
      <image ref={imgRef} filter={`url(#${id}-0)`} href="/hero/face.svg" width="56" height="63.0711" />
    </svg>
  );
}
