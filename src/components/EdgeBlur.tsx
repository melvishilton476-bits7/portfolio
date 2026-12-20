"use client";

import { usePathname } from "next/navigation";

/**
 * Frosted edges at the top and bottom of the screen: a progressive blur
 * (five stacked backdrop blurs, each masked to start a little further in and
 * stronger than the last, 1 → 24px) so whatever scrolls past dissolves into
 * the edge with no hard band. Blur only, nothing laid on top.
 *
 * Fixed and pointer-events-none, below the nav (z-50). Pure CSS, no JS.
 */
const STEPS: [number, number, number][] = [
  // blur px, mask fade from %, to %
  [1, 0, 20],
  [2.5, 22, 42],
  [6, 42, 62],
  [13, 62, 82],
  [24, 80, 100],
];

function Strip({ side, narrow }: { side: "top" | "bottom"; narrow: boolean }) {
  // Masks run toward the screen edge: "to top" for the top strip.
  const dir = side === "top" ? "to top" : "to bottom";
  return (
    <div
      aria-hidden
      className={`pointer-events-none fixed z-40 h-24 ${narrow ? "left-1/2 w-[min(100%,calc(max(933px,50%_-_32px)_+_240px))] -translate-x-1/2" : "inset-x-0"} ${side === "top" ? "top-0" : "bottom-0"}`}
    >
      {STEPS.map(([px, a, b]) => {
        const v = `linear-gradient(${dir}, transparent ${a}%, #000 ${b}%)`;
        // Project pages: also fade the strip out at its sides, so content
        // wider than the column (Next stops) never meets a hard blur edge.
        const mask = narrow ? `${v}, linear-gradient(to right, transparent, #000 120px, #000 calc(100% - 120px), transparent)` : v;
        return (
          <div
            key={px}
            className="absolute inset-0"
            style={{
              backdropFilter: `blur(${px}px)`,
              WebkitBackdropFilter: `blur(${px}px)`,
              maskImage: mask,
              WebkitMaskImage: mask,
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
          />
        );
      })}
    </div>
  );
}

export default function EdgeBlur() {
  // Project pages: keep the blur to the content column (feathered at its
  // sides) so the back link stays sharp.
  const p = usePathname() ?? "";
  const narrow = p.startsWith("/work/") || p.startsWith("/lab/");
  return (
    <>
      <Strip side="top" narrow={narrow} />
      <Strip side="bottom" narrow={narrow} />
    </>
  );
}
