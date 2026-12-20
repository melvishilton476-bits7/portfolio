"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * LAB — the Rachel-Chen-style chrome round the preview: a breadcrumb in the
 * top-left corner and a fixed list of sections down the left edge, the one
 * being read marked in the brand periwinkle with a small dot. Desktop only, like hers.
 */
const ACCENT = "#8581ff"; // the brand periwinkle (homepage accents)

export default function Toc({ items, name = "Zenxo" }: { items: { id: string; label: string }[]; name?: string }) {
  const [active, setActive] = useState(items[0]?.id);
  // After a click the page glides past every section in between; without a
  // lock the highlight would run through each of them. It holds the clicked
  // one until the page has stopped moving.
  const lock = useRef<number | null>(null);
  // Fade the list out once the case study has scrolled past it, so what
  // follows (Next stops) never runs under it.
  const nav = useRef<HTMLElement>(null);
  const [gone, setGone] = useState(false);

  // On every scroll: the last section whose top has passed 40% of the
  // viewport is the one being read; at the bottom of the page the last
  // section wins, since it is too short to ever reach that line.
  useEffect(() => {
    const pick = () => {
      const main = nav.current?.closest("main");
      const navBox = nav.current?.getBoundingClientRect();
      if (main && navBox) setGone(main.getBoundingClientRect().bottom < navBox.bottom + 40);
      if (lock.current !== null) return;
      const line = window.innerHeight * 0.4;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      let id = items[0]?.id;
      for (const i of items) {
        const el = document.getElementById(i.id);
        if (el && el.getBoundingClientRect().top <= line) id = i.id;
      }
      setActive(atEnd ? items[items.length - 1]?.id : id);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, [items]);

  return (
    <>
      <p className="fixed left-6 top-6 z-40 hidden text-[15px] leading-[22.5px] xl:block">
        <Link href="/#work" className="text-[#32404f]/40 transition-colors hover:text-[#32404f]">
          ← Work
        </Link>
        <span className="text-[#32404f]/25"> / </span>
        <span className="text-[#32404f]">{name}</span>
      </p>
      <nav
        ref={nav}
        aria-label="Sections"
        aria-hidden={gone || undefined}
        className={`fixed left-6 top-[245px] z-40 hidden transition-opacity duration-300 xl:block ${gone ? "pointer-events-none opacity-0" : ""}`}
      >
        <ul className="m-0 flex list-none flex-col p-0">
          {items.map((i) => {
            const on = i.id === active;
            return (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  onClick={() => {
                    setActive(i.id);
                    // Hold until the page has stopped moving for ~12 frames.
                    if (lock.current !== null) cancelAnimationFrame(lock.current);
                    let last = -1;
                    let still = 0;
                    const watch = () => {
                      still = window.scrollY === last ? still + 1 : 0;
                      last = window.scrollY;
                      lock.current = still > 12 ? null : requestAnimationFrame(watch);
                    };
                    lock.current = requestAnimationFrame(watch);
                  }}
                  className="relative block text-[15px] leading-[27px] transition-colors"
                  style={{ color: on ? ACCENT : "rgba(50,64,79,0.4)" }}
                >
                  {on ? <span aria-hidden className="absolute -left-3 top-1/2 size-[4px] -translate-y-1/2" style={{ background: ACCENT }} /> : null}
                  <span className="relative inline-block">
                    {i.label}
                    {on ? <BoilUnderline key={i.id} /> : null}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

/** Light blue for the underline: the site's periwinkle tag tint. */
const LINE = "#a9c4f5";

/** Three hand-drawn takes on one underline, a little different each, so
 *  cycling them reads as a line boil. Drawn in a 100 x 6 box stretched to the
 *  label's width. */
const TAKES = [
  "M1 3.4 C 20 2.6, 38 4.1, 55 3.2 S 86 2.7, 99 3.6",
  "M1 3.0 C 18 3.9, 40 2.7, 57 3.5 S 84 3.9, 99 2.9",
  "M1 3.7 C 22 3.0, 36 3.6, 54 2.8 S 88 3.4, 99 3.3",
];
const BOIL_MS = 140;
const DRAW_MS = 380;

/** The active section's underline. Mounted fresh on every switch (keyed by
 *  section), so it draws itself left to right (a clip-path wipe) on a quick ease-out, then boils.
 *  Reduced motion: drawn and still. */
function BoilUnderline() {
  const box = useRef<SVGSVGElement>(null);
  const [take, setTake] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (box.current) box.current.style.clipPath = "none";
      return;
    }
    box.current?.animate(
      [{ clipPath: "inset(-4px 100% -4px 0)" }, { clipPath: "inset(-4px 0% -4px 0)" }],
      { duration: DRAW_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
    );
    const t = window.setInterval(() => setTake((n) => (n + 1) % TAKES.length), BOIL_MS);
    return () => window.clearInterval(t);
  }, []);

  return (
    <svg
      ref={box}
      aria-hidden
      className="pointer-events-none absolute -bottom-[3px] left-0 h-[6px] w-full overflow-visible"
      // Hidden until the wipe runs, so it never flashes in whole first.
      style={{ clipPath: "inset(-4px 100% -4px 0)" }}
      viewBox="0 0 100 6"
      preserveAspectRatio="none"
    >
      <path
        d={TAKES[take]}
        fill="none"
        stroke={LINE}
        strokeWidth={1.5}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
