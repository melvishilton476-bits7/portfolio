"use client";

import { useEffect, useId, useRef } from "react";

/**
 * SHAPE SWAP: the filler for an empty project slot, after the opening second
 * of a reference clip. A selection box with four corner handles spins half a
 * turn while the camera pulls back, then turns back while it pushes in
 * again, and loops. The shape inside it cuts from one to the
 * next on the way, and the handles hollow out one by one, as if each corner
 * were grabbed in turn.
 *
 * Motion: one eased curve drives everything: a quint ease-in-out with a
 * little linear mixed in (DRIFT). The quint gives the sharp, high peak of
 * speed in the middle; the linear share means the ends never stop, they
 * just crawl (~15°/s spin, ~3%/s zoom), and the turn back happens out of
 * that crawl. No wind-up, no overshoot: each half slows into its end. Rotation and zoom
 * both ride it, so the camera pulls back across the whole forward half,
 * fastest where the spin is fastest, and ends zoomed out; the reverse is
 * the same curve run backwards, pushing back in.
 *
 * The box rests upright at both ends: a square looks the same after a half
 * turn. The shapes keep only the box's tilt from the nearest upright, and
 * they cut over at the 45° and 135° points, where that tilt flips, so no
 * shape is ever seen snapping a quarter turn.
 *
 * Time is posterized to 12fps (POSTER_FPS): every pose is held for 1/12s.
 *
 * The shapes boil: their edges are pushed around by one of a few turbulence
 * fields, swapped on each posterized step, the same recipe as the hero
 * portrait (BoilFace).
 *
 * Colours are the site's own: ink box and sharp square handles on white, the
 * shapes in the brand accents. It pauses offscreen; reduced motion gets the
 * resting pose, still, with no boil.
 */

const W = 388;
const H = 216;
const SIDE = 96; // box side at rest
const HS = 11; // handle size
const SWING = 1.8; // seconds per half turn
const LOOP = 2 * SWING;
const ZOOM = 0.35; // how far the camera has pulled back at the far end
const DRIFT = 0.15; // linear share of the curve: the speed left at the ends
/** Posterize time: the clock only advances in 1/12s steps, so the spin and
 *  zoom move in held poses, like animation on twos at 24fps, instead of
 *  gliding at the screen's rate. The boil swaps on the same steps. */
const POSTER_FPS = 12;
const SEEDS = [3, 11, 27, 42];

const INK = "#171717";
const PAPER = "#ffffff";

type Shape = "circle" | "star" | "domes" | "square" | "pentagon";
const SHAPES: Shape[] = ["circle", "star", "domes", "square", "pentagon"];
const COLORS: Record<Shape, string> = {
  circle: "#e8ff1a", // card yellow
  star: "#b6f23c", // lime accent
  domes: "#8581ff", // periwinkle
  square: "#f5451e", // splat red
  pentagon: "#a9c4f5", // tag blue
};
/** Where on the curve each shape takes over. 0.25 and 0.75 are the 45° and
 *  135° points, where the shapes' tilt flips by a quarter turn; the three
 *  in between split the fast middle evenly, ~90ms each at this swing. */
const CUTS = [0.25, 0.399, 0.601, 0.75];

/** Quint ease-in-out with a floor of speed: peak ~4.4× the average in the
 *  middle, 0.15× at the ends, never zero. */
function ease(x: number) {
  const quint = x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2;
  return (1 - DRIFT) * quint + DRIFT * x;
}

/** The curve's value at loop time t: forward, then the same curve back. */
function curveAt(t: number) {
  const x = t < SWING ? t / SWING : 2 - t / SWING;
  return ease(x);
}

function shapeAt(e: number) {
  let i = 0;
  while (i < CUTS.length && e >= CUTS[i]) i++;
  return i;
}

/** A regular star or polygon, centred on 0,0. */
function polygon(points: number, outer: number, inner = outer) {
  const n = inner === outer ? points : points * 2;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const r = i % 2 && inner !== outer ? inner : outer;
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    pts.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function Content({ shape }: { shape: Shape }) {
  const s = SIDE;
  const fill = COLORS[shape];
  switch (shape) {
    case "circle":
      return <circle r={0.215 * s} fill={fill} />;
    case "star":
      return <polygon points={polygon(10, 0.31 * s, 0.21 * s)} fill={fill} />;
    case "square":
      return <rect x={-0.2 * s} y={-0.2 * s} width={0.4 * s} height={0.4 * s} fill={fill} />;
    case "pentagon":
      return <polygon points={polygon(5, 0.245 * s)} fill={fill} />;
    case "domes": {
      // Three half-discs stacked up a slight diagonal, each lifted off the
      // one below by a hairline of paper.
      const r = 0.2 * s;
      return (
        <g fill={fill} stroke={PAPER} strokeWidth={1.5}>
          {[
            [-0.035, 0.17],
            [0, 0.04],
            [0.035, -0.09],
          ].map(([dx, dy], i) => (
            <path key={i} d={`M${(dx * s - r).toFixed(2)} ${(dy * s).toFixed(2)} a${r} ${r} 0 0 1 ${2 * r} 0 Z`} />
          ))}
        </g>
      );
    }
  }
}

export default function ShapeSwap({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const stageRef = useRef<SVGGElement>(null);
  const boxRef = useRef<SVGGElement>(null);
  const contentRef = useRef<SVGGElement>(null);
  const shapeRefs = useRef<(SVGGElement | null)[]>([]);
  const handleRefs = useRef<(SVGRectElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    let shown = -1;
    let hollowShown = -1;
    let boilShown = -1;
    const paint = (t: number, boil: boolean) => {
      const e = curveAt(t);
      const angle = 180 * e;
      // One-way zoom on the same curve: out across the forward half, back
      // in across the reverse.
      const scale = 1 - ZOOM * e;
      const tilt = angle - 90 * Math.round(angle / 90);
      stageRef.current?.setAttribute("transform", `translate(${W / 2} ${H / 2}) scale(${scale.toFixed(4)})`);
      boxRef.current?.setAttribute("transform", `rotate(${angle.toFixed(2)})`);
      contentRef.current?.setAttribute("transform", `rotate(${tilt.toFixed(2)})`);

      const s = shapeAt(e);
      if (s !== shown) {
        shapeRefs.current.forEach((g, i) => g?.setAttribute("display", i === s ? "inline" : "none"));
        shown = s;
      }
      const hollow = Math.max(0, Math.min(4, Math.floor(e * 5)));
      if (hollow !== hollowShown) {
        handleRefs.current.forEach((r, i) => r?.setAttribute("fill", i < hollow ? PAPER : INK));
        hollowShown = hollow;
      }
      const b = boil ? Math.round(t * POSTER_FPS) % SEEDS.length : 0;
      if (b !== boilShown) {
        contentRef.current?.setAttribute("filter", `url(#${id}-boil-${b})`);
        boilShown = b;
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(0, false);
      return;
    }

    let raf = 0;
    let last = 0;
    let t = 0;
    const tick = (now: number) => {
      if (last) t = (t + Math.min(0.05, (now - last) / 1000)) % LOOP;
      last = now;
      paint(Math.floor(t * POSTER_FPS) / POSTER_FPS, true);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([en]) => {
        cancelAnimationFrame(raf);
        last = 0;
        if (en.isIntersecting) raf = requestAnimationFrame(tick);
      },
      { threshold: 0.1 },
    );
    paint(0, true);
    io.observe(svg);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [id]);

  const h = SIDE / 2;
  const corners: [number, number][] = [
    [-h, -h],
    [h, -h],
    [h, h],
    [-h, h],
  ];

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${H}`}
      className={`block h-full w-full ${className}`}
      aria-hidden
      focusable="false"
      style={{ background: PAPER }}
    >
      <defs>
        {SEEDS.map((seed, n) => (
          <filter key={seed} id={`${id}-boil-${n}`} x="-25%" y="-25%" width="150%" height="150%">
            <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed={seed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
      <g ref={stageRef} transform={`translate(${W / 2} ${H / 2})`}>
        <g ref={contentRef} filter={`url(#${id}-boil-0)`}>
          {SHAPES.map((shape, i) => (
            <g
              key={shape}
              ref={(el) => {
                shapeRefs.current[i] = el;
              }}
              display={i === 0 ? "inline" : "none"}
            >
              <Content shape={shape} />
            </g>
          ))}
        </g>
        <g ref={boxRef}>
          <rect x={-h} y={-h} width={SIDE} height={SIDE} fill="none" stroke={INK} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
          {corners.map(([x, y], c) => (
            <rect
              key={c}
              ref={(el) => {
                handleRefs.current[c] = el;
              }}
              x={x - HS / 2}
              y={y - HS / 2}
              width={HS}
              height={HS}
              fill={INK}
              stroke={INK}
              strokeWidth={1.25}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
