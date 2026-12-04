import type { CSSProperties } from "react";
import { BoilDefs } from "@/components/case/BoiledArt";

/**
 * Collage accents round a Playground piece, in the manner of an editorial
 * cut-and-paste: scraps of printed paper tucked behind the frame (red grid
 * paper with a plotted line, blue graph paper with a chart, a yellow sheet),
 * an ink scribble, clusters of coloured dots, thin concentric rings and the
 * site's own flickering periwinkle squares. Each piece gets a different set,
 * so nothing is everywhere.
 *
 * The papers are drawn here, not sourced: SVG with a paper grain from
 * feTurbulence, so they are ours, sharp at any size and in the site's
 * colours. Dots and rings run through the same line boil as the About page's
 * transit stops.
 *
 * Pure decoration (aria-hidden), placed against the piece's own box by the
 * caller, which is `relative`; rendered before the clip, so the papers sit
 * behind the frame.
 */

const PERI = "#8581ff";
const RING = "#3d63ff";
/** The About page's transit-map palette. */
const PALETTE = ["#e8673f", "#f2bccb", "#f6cf3a", "#7aa98e", "#88acd8", "#2c2c2c"];

/** Paper grain: fine noise multiplied into the fill. */
function Grain({ id }: { id: string }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.28 0" result="g" />
      <feComposite in="g" in2="SourceGraphic" operator="in" result="gg" />
      <feBlend in="SourceGraphic" in2="gg" mode="multiply" />
    </filter>
  );
}

function RedGrid({ id, style }: { id: string; style: CSSProperties }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute" viewBox="0 0 120 130" preserveAspectRatio="none" style={style}>
      <defs>
        <Grain id={`${id}-g`} />
      </defs>
      <g filter={`url(#${id}-g)`}>
        <rect width="120" height="130" fill="#f2664f" />
        <g stroke="#3a1712" strokeWidth="0.7" opacity="0.8">
          {[20, 40, 60, 80, 100].map((x) => (
            <line key={`v${x}`} x1={x} y1="0" x2={x} y2="130" />
          ))}
          {[20, 40, 60, 80, 100, 120].map((y) => (
            <line key={`h${y}`} x1="0" y1={y} x2="120" y2={y} />
          ))}
        </g>
        <g stroke="#2a0f0b" strokeWidth="1">
          <line x1="22" y1="0" x2="80" y2="80" />
          <line x1="0" y1="18" x2="80" y2="80" strokeDasharray="4 3" />
          <line x1="0" y1="72" x2="80" y2="112" />
        </g>
        <circle cx="80" cy="80" r="3.4" fill="#2a0f0b" />
        <circle cx="80" cy="112" r="3.4" fill="#2a0f0b" />
      </g>
    </svg>
  );
}

function BlueGraph({ id, style }: { id: string; style: CSSProperties }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute" viewBox="0 0 120 130" preserveAspectRatio="none" style={style}>
      <defs>
        <Grain id={`${id}-g`} />
      </defs>
      <g filter={`url(#${id}-g)`}>
        <rect width="120" height="130" fill="#cfe1f5" />
        <polyline points="0,96 22,98 44,90 64,80 86,84 120,72" fill="none" stroke="#5c8fd6" strokeWidth="0.9" />
        {[[22, 98], [44, 90], [64, 80], [86, 84]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.6" fill="#5c8fd6" />
        ))}
        <line x1="0" y1="40" x2="120" y2="40" stroke="#5c8fd6" strokeWidth="0.6" strokeDasharray="2 3" opacity="0.7" />
      </g>
    </svg>
  );
}

function YellowSheet({ id, style }: { id: string; style: CSSProperties }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute" viewBox="0 0 100 100" preserveAspectRatio="none" style={style}>
      <defs>
        <Grain id={`${id}-g`} />
      </defs>
      <rect width="100" height="100" fill="#f7b928" filter={`url(#${id}-g)`} />
    </svg>
  );
}

/** A loose ink scribble, a few quick strokes. */
function Scribble({ style }: { style: CSSProperties }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute overflow-visible" viewBox="0 0 160 60" style={style}>
      <path
        d="M4 52 C 40 40, 90 18, 156 6 M 10 46 C 60 34, 110 22, 150 16 C 110 30, 60 44, 30 54 C 80 44, 120 34, 146 30"
        fill="none"
        stroke="#211714"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A dot cluster on a loose grid, each dot from the palette, boiled. */
function Dots({ size, gap, cells, colors, boil, style }: { size: number; gap: number; cells: [number, number][]; colors: number[]; boil: string; style: CSSProperties }) {
  const step = size + gap;
  return (
    <svg aria-hidden className="pointer-events-none absolute overflow-visible" width={6 * step} height={4 * step} style={style}>
      <g filter={`url(#${boil})`}>
        {cells.map(([c, r], i) => (
          <circle key={`${c}-${r}`} cx={c * step + size / 2} cy={r * step + size / 2} r={size / 2} fill={PALETTE[colors[i % colors.length]]} />
        ))}
      </g>
    </svg>
  );
}

function Rings({ boil, style }: { boil: string; style: CSSProperties }) {
  return (
    // Small and faint: a printed mark tucked behind a corner, fading out as it
    // widens, not a target drawn over the piece.
    <svg aria-hidden className="pp-rings pointer-events-none absolute overflow-visible" width="84" height="84" viewBox="0 0 84 84" style={style}>
      <g filter={`url(#${boil})`}>
        {[
          [12, 0.55],
          [24, 0.36],
          [37, 0.18],
        ].map(([r, o]) => (
          <circle key={r} cx="42" cy="42" r={r} fill="none" stroke={RING} strokeOpacity={o} strokeWidth={1.1} />
        ))}
      </g>
    </svg>
  );
}

function SmallDots({ boil, style }: { boil: string; style: CSSProperties }) {
  return (
    <svg aria-hidden className="pointer-events-none absolute overflow-visible" width="8" height="40" style={style}>
      <g filter={`url(#${boil})`}>
        {["#f2a33a", "#e8673f", "#7aa98e"].map((c, i) => (
          <circle key={c} cx="4" cy={4 + i * 14} r="3" fill={c} />
        ))}
      </g>
    </svg>
  );
}

/** The site's flickering square pair: one filled, one outlined, meeting at a corner. */
function Squares({ style, enter = "0.8s" }: { style: CSSProperties; enter?: string }) {
  return (
    <span aria-hidden className="pointer-events-none absolute" style={style}>
      <span
        className="accent-flicker-a absolute left-0 top-0 size-[10px]"
        style={{ background: PERI, ["--enter" as string]: enter } as CSSProperties}
      />
      <span
        className="accent-flicker-b absolute left-[10px] top-[10px] size-[10px]"
        style={{ border: `1px solid ${PERI}`, ["--enter" as string]: enter } as CSSProperties}
      />
    </span>
  );
}

export default function Decor({ n }: { n: number }) {
  const id = `pp-${n}`;
  const boil = `boil-${id}-0`;
  const defs = <BoilDefs id={id} count={1} frequency={0.06} scale={1.8} />;
  switch ((n - 1) % 3) {
    case 0:
      return (
        <>
          {defs}
          <RedGrid id={id} style={{ left: -34, top: 14, width: "40%", height: "70%" }} />
          <Dots
            size={13}
            gap={3}
            cells={[[0, 0], [1, 0], [0, 1], [2, 1], [4, 0], [5, 0], [4, 1], [5, 2]]}
            colors={[5, 0, 5, 2, 5, 3, 1, 5]}
            boil={boil}
            style={{ right: -40, top: -44 }}
          />
          <Squares style={{ right: -26, bottom: -26 }} enter="0.9s" />
        </>
      );
    case 1:
      return (
        <>
          {defs}
          <YellowSheet id={id} style={{ left: -28, bottom: -26, width: "36%", height: "52%" }} />
          <Rings boil={boil} style={{ right: -34, top: -34 }} />
          <SmallDots boil={boil} style={{ right: -18, bottom: "18%" }} />
        </>
      );
    default:
      return (
        <>
          {defs}
          <BlueGraph id={id} style={{ right: -30, bottom: -30, width: "42%", height: "70%" }} />
          <Scribble style={{ right: -46, bottom: -14, width: 150 }} />
          <Squares style={{ left: -26, bottom: -26 }} enter="1.1s" />
          <Dots size={10} gap={3} cells={[[0, 0], [1, 0], [1, 1], [3, 1], [2, 2]]} colors={[0, 4, 5, 2, 1]} boil={boil} style={{ left: -38, top: "34%" }} />
        </>
      );
  }
}
