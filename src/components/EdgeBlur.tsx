"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Frosted edges at the top and bottom of the screen: a progressive blur
 * (five stacked backdrop blurs, each masked to start a little further in and
 * stronger than the last, 1 → 24px) so whatever scrolls past dissolves into
 * the edge with no hard band. Blur only, nothing laid on top.
 *
 * The bottom strip switches off at the end of the page: nothing is left to
 * scroll past there, and it would sit over the footer's sign-off and hide the
 * cat peeking up from the edge.
 *
 * Fixed and pointer-events-none, below the nav (z-50).
 */
const STEPS: [number, number, number][] = [
  // blur px, mask fade from %, to %
  [1, 0, 20],
  [2.5, 22, 42],
  [6, 42, 62],
  [13, 62, 82],
  [24, 80, 100],
];

/** The strips' height (h-24). The bottom one goes once less than this is left
 *  to scroll, so the last stretch of the page always arrives sharp. */
const STRIP = 96;

/** True while the page is within `STRIP` px of its end. */
function useAtEnd() {
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setAtEnd(root.scrollHeight - window.innerHeight - window.scrollY <= STRIP);
    // Also fires once on observe (the first reading), and whenever the page
    // changes height: late images, a route change, a resized window.
    const ro = new ResizeObserver(read);
    ro.observe(document.body);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);
  return atEnd;
}

function Strip({ side, narrow, off = false }: { side: "top" | "bottom"; narrow: boolean; off?: boolean }) {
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
            // Faded here, not on the strip: opacity on a parent cuts a
            // backdrop blur off from the page behind it.
            className={`absolute inset-0 transition-[opacity,visibility] duration-300 ${off ? "invisible opacity-0" : ""}`}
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
  const atEnd = useAtEnd();
  return (
    <>
      <Strip side="top" narrow={narrow} />
      <Strip side="bottom" narrow={narrow} off={atEnd} />
    </>
  );
}
