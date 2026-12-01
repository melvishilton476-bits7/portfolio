"use client";

import { useEffect } from "react";

/**
 * Keeps the sticky hero fully readable before the Work slab slides over it.
 *
 * The hero is `sticky top-0`. When it is taller than the window (a short
 * laptop window, a zoomed browser), pinning its TOP means its lower part,
 * the headline's last line and the intro, never scrolls into view: the slab
 * arrives and covers it first. Pinning it at `100vh − its height` instead
 * lets the page scroll the whole hero into view, then hold it there while the
 * slab comes up, exactly as on a tall screen. On a tall screen this is 0 and
 * nothing changes.
 */
export default function HeroStickyFit({ targetId }: { targetId: string }) {
  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const fit = () => {
      el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [targetId]);
  return null;
}
