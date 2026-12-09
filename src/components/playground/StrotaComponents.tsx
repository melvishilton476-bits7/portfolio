"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Strota's exploratory UI components, one Playground cell for all of them.
 *
 * Nine components from the Strota Figma file (two frames: the newsroom
 * metrics and the dispatch board), exported one by one at their own size into
 * public/playground/strota/. Rather than nine cells, they turn through four
 * small groups, each grouped by the job the components do together:
 *
 *   Metrics      beat focus meter + story clearance speed
 *   Stories      two story cards either side of the globe dial
 *   Escalations  the three escalation rows, stacked
 *   Dispatch     the dispatch hourglass + two status tiles
 *
 * Each group holds ~4s. The change is card by card: the outgoing components
 * lift away one after another, then the incoming ones rise in, staggered, so
 * they read as separate components rather than one picture swapped for
 * another. Hovering pauses it, so a group can be studied; so does being
 * offscreen. The counter in the corner steps to the next group on click.
 * Reduced motion: no auto-advance and no movement, the counter still steps.
 *
 * Layout: each group is laid out in its own Figma pixels, then fitted into a
 * 16:9 stage (800 × 450 logical, padded) and placed by percentage, so the
 * whole thing scales with the cell without any measuring.
 */

const STAGE_W = 800;
const STAGE_H = 800; // square: the piece has a 2 × 2 cell
const PAD = 44;
const PAD_BOTTOM = PAD;
const HOLD = 4000; // ms each group stays up
const OUT_MS = 320;
const IN_DELAY = 360; // incoming waits for the outgoing to clear

type Piece = { src: string; alt: string; x: number; y: number; w: number; h: number; line?: boolean };
type Group = { name: string; pieces: Piece[] };

const P = "/playground/strota/";
const GROUPS: Group[] = [
  {
    name: "Metrics",
    pieces: [
      { src: `${P}beat.png`, alt: "Beat Focus Distribution card: Tech at 25%, four of nine bars lit, +6 from last month", x: 0, y: 0, w: 348, h: 273, line: true },
      { src: `${P}clearance.png`, alt: "Story Clearance Speed card: 45 minutes from first signal to file, a bar for each weekday with Wednesday highlighted", x: 300, y: 210, w: 342, h: 365, line: true },
    ],
  },
  {
    name: "Stories",
    pieces: [
      { src: `${P}story-hardhat.png`, alt: "Story card, coral: Hard Hat Realities, The Infrastructure Debt, over a photo of a bulldozer", x: 0, y: 0, w: 218, h: 249 },
      { src: `${P}globe.png`, alt: "A blue globe dial ringed by a red and grey gauge", x: 124, y: 300, w: 250, h: 244 },
      { src: `${P}story-capital.png`, alt: "Story card, blue: The Capital Flow, Behind Closed Doors, over a photo of an office tower at night", x: 250, y: 36, w: 238, h: 275 },
    ],
  },
  {
    name: "Escalations",
    pieces: [
      { src: `${P}esc-1.png`, alt: "Escalation row: Coastal Breach Investigation, Today, Priority, escalated by Arjun, Priya and Karan", x: 0, y: 0, w: 536, h: 138, line: true },
      { src: `${P}esc-2.png`, alt: "Escalation row: Election Leak Escalation, Today, Escalated, escalated by Mahesh", x: 44, y: 150, w: 536, h: 138, line: true },
      { src: `${P}esc-3.png`, alt: "Escalation row: Northern Flood Coverage, Tomorrow, Live, escalated by Meryl and Paula", x: 88, y: 300, w: 536, h: 138, line: true },
    ],
  },
  {
    name: "Dispatch",
    pieces: [
      { src: `${P}dispatch.png`, alt: "Dispatch Status card: an hourglass with 13 signals pending above and 12 active units below, mean response 4.2 minutes", x: 0, y: 0, w: 320, h: 618, line: true },
      { src: `${P}tile-clearance.png`, alt: "Tile: Clearance Rt., 94% of stories approved", x: 348, y: 46, w: 355, h: 252 },
      { src: `${P}tile-coord.png`, alt: "Tile: Coord. Efficiency, 87% of tasks on time", x: 348, y: 318, w: 355, h: 252 },
    ],
  },
];

/** Each piece's box as percentages of the stage, its group fitted and centred. */
function layout(g: Group) {
  const bw = Math.max(...g.pieces.map((p) => p.x + p.w));
  const bh = Math.max(...g.pieces.map((p) => p.y + p.h));
  const s = Math.min((STAGE_W - 2 * PAD) / bw, (STAGE_H - PAD - PAD_BOTTOM) / bh);
  const ox = (STAGE_W - bw * s) / 2;
  const oy = PAD + (STAGE_H - PAD - PAD_BOTTOM - bh * s) / 2;
  return g.pieces.map((p) => ({
    left: `${(((ox + p.x * s) / STAGE_W) * 100).toFixed(3)}%`,
    top: `${(((oy + p.y * s) / STAGE_H) * 100).toFixed(3)}%`,
    width: `${(((p.w * s) / STAGE_W) * 100).toFixed(3)}%`,
  }));
}
const LAYOUTS = GROUPS.map(layout);

/** prefers-reduced-motion, read without setting state in an effect. */
const REDUCE = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(REDUCE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
}

export default function StrotaComponents() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(false);
  const calm = useReducedMotion();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (calm || hover || !seen) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % GROUPS.length), HOLD);
    return () => window.clearTimeout(t);
  }, [active, calm, hover, seen]);

  return (
    <div
      ref={root}
      className="absolute inset-0"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      role="group"
      aria-roledescription="carousel"
      aria-label="Strota UI components"
    >
      {GROUPS.map((g, gi) => {
        const on = gi === active;
        return (
          <div key={g.name} aria-hidden={!on} className="absolute inset-0">
            {g.pieces.map((p, pi) => {
              const box = LAYOUTS[gi][pi];
              const delay = calm ? 0 : on ? IN_DELAY + pi * 90 : pi * 50;
              return (
                <div
                  key={p.src}
                  className="absolute"
                  style={{
                    ...box,
                    opacity: on ? 1 : 0,
                    transform: calm ? undefined : on ? "translateY(0) scale(1)" : "translateY(10px) scale(0.98)",
                    transition: calm
                      ? "none"
                      : on
                        ? `opacity 420ms ease-out ${delay}ms, transform 560ms cubic-bezier(0.2, 0.8, 0.2, 1) ${delay}ms`
                        : `opacity ${OUT_MS}ms ease-in ${delay}ms, transform ${OUT_MS}ms ease-in ${delay}ms`,
                  }}
                >
                  <Image
                    src={p.src}
                    alt={on ? p.alt : ""}
                    width={p.w}
                    height={p.h}
                    // All eleven load up front (≈300 KB in all), as the
                    // PNGs themselves: lazy-loading a group's images only
                    // when it comes round left rows missing on its first
                    // showing.
                    loading="eager"
                    unoptimized
                    className="block h-auto w-full"
                    // A very soft, gradual shadow in three layers, following
                    // the card's own rounded edge.
                    style={{ filter: "drop-shadow(0 2px 6px rgba(23,23,23,0.035)) drop-shadow(0 12px 28px rgba(23,23,23,0.06)) drop-shadow(0 28px 60px rgba(23,23,23,0.05))" }}
                    draggable={false}
                  />
                </div>
              );
            })}
          </div>
        );
      })}

    </div>
  );
}
