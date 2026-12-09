"use client";

import { useEffect, useId, useRef } from "react";

/**
 * A wonky clay vase for an empty cell on the Playground sheet: something to
 * look at until the next real piece turns up.
 *
 * Original cut-paper silhouettes (lopsided, a little off-symmetric), filled in
 * earthy clay tones and textured like painted paper: a slow mottle of darker
 * blotches and a fine speckle, both clipped to the shape. The outline boils
 * (the same stepped displacement as BoilFace) while the texture holds still,
 * so the paper reads as one sheet and only its cut edge breathes.
 * Reduced motion: no boil.
 */

const SEEDS = [3, 11, 27, 42];
const BOIL_MS = 110; // ~9fps, as the face

type Shape = { body: string; handles?: string[] };

/** viewBox 0 0 100 130. */
const SHAPES: Shape[] = [
  // amphora, two ear handles
  {
    body: "M40 12 L60 11 L58 26 C76 34 80 60 72 86 C67 102 58 110 56 118 L44 119 C42 110 30 100 27 84 C22 60 26 36 42 27 Z",
    handles: ["M42 19 C29 17 25 31 30 46", "M58 18 C71 16 76 30 70 46"],
  },
  // round flask, short neck
  { body: "M44 30 L46 17 L57 18 L57 31 C80 37 86 66 78 88 C70 108 34 111 22 93 C12 74 20 41 44 30 Z" },
  // tall tapered column
  { body: "M35 10 L66 13 L60 34 L63 62 L69 117 L31 118 L38 60 L41 34 Z" },
  // bow tie
  { body: "M20 22 L80 26 L58 54 L73 116 L29 113 L43 53 Z" },
  // jug, one loop handle
  {
    body: "M37 14 L71 12 L63 31 C81 45 82 76 70 96 C62 110 36 110 28 94 C18 72 26 44 41 30 Z",
    handles: ["M40 22 C21 21 16 47 31 60"],
  },
  // squat urn on a foot
  { body: "M38 22 L63 21 L60 37 C85 42 88 71 70 86 L65 100 L76 113 L25 112 L36 100 L31 86 C12 70 17 43 40 37 Z" },
];

const CLAY = ["#8f4a3b", "#9c5b33", "#6e3b3d", "#a2513f", "#7d4236", "#94613a"];

export default function Vase({ n }: { n: number }) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGGElement>(null);
  const shape = SHAPES[n % SHAPES.length];
  const clay = CLAY[n % CLAY.length];

  useEffect(() => {
    const g = ref.current;
    if (!g || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = n % SEEDS.length;
    let t = 0;
    let raf = 0;
    let last = 0;
    let on = true;
    const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
    io.observe(g);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!on) return;
      t += Math.min(50, now - (last || now));
      last = now;
      if (t < BOIL_MS) return;
      t = 0;
      i = (i + 1) % SEEDS.length;
      g.setAttribute("filter", `url(#${id}-b${i})`);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [id, n]);

  return (
    <svg viewBox="0 0 100 130" className="h-full w-auto overflow-visible" aria-hidden>
      <defs>
        {/* The paper: a slow blotchy mottle and a fine speckle, both darker
            than the clay, kept to the shape by the clip. */}
        <filter id={`${id}-paper`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="3" seed={n * 7 + 2} result="blot" />
          <feColorMatrix
            in="blot"
            type="matrix"
            values="0 0 0 0 0.2  0 0 0 0 0.07  0 0 0 0 0.12  3.2 0 0 0 -1.25"
            result="blotch"
          />
          {/* Warm, lighter patches where the paint thinned out. */}
          <feColorMatrix
            in="blot"
            type="matrix"
            values="0 0 0 0 0.68  0 0 0 0 0.36  0 0 0 0 0.2  0 2.4 0 0 -1.25"
            result="warm"
          />
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={n * 5 + 9} result="grain" />
          <feColorMatrix
            in="grain"
            type="matrix"
            values="0 0 0 0 0.16  0 0 0 0 0.07  0 0 0 0 0.07  0 0 0 -9 4.45"
            result="speck"
          />
          <feMerge>
            <feMergeNode in="warm" />
            <feMergeNode in="blotch" />
            <feMergeNode in="speck" />
          </feMerge>
        </filter>
        {SEEDS.map((seed, k) => (
          <filter key={seed} id={`${id}-b${k}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
        <clipPath id={`${id}-clip`}>
          <path d={shape.body} />
        </clipPath>
      </defs>
      <g ref={ref} filter={`url(#${id}-b${n % SEEDS.length})`}>
        {shape.handles?.map((d) => (
          <path key={d} d={d} fill="none" stroke={clay} strokeWidth="4.5" strokeLinecap="square" />
        ))}
        <path d={shape.body} fill={clay} />
        <rect width="100" height="130" clipPath={`url(#${id}-clip)`} filter={`url(#${id}-paper)`} />
      </g>
    </svg>
  );
}
