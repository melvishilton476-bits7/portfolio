"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Lays its child out at a fixed design width and scales the whole thing down
 * to the column, so a diagram drawn for a wide page keeps its proportions
 * (text included) in a narrower one. Below `md` it steps aside and lets the
 * child render at its natural width, where it has its own phone layout.
 */
export default function ScaleToFit({ width, children }: { width: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState<{ k: number; h: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    const kid = inner.current;
    if (!el || !kid) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const measure = () => {
      if (!mq.matches) return setS(null);
      const k = Math.min(1, el.getBoundingClientRect().width / width);
      setS({ k, h: kid.offsetHeight * k });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(kid);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, [width]);

  return (
    <div ref={box} className="relative w-full" style={s ? { height: s.h } : undefined}>
      <div
        ref={inner}
        className={s ? "absolute left-0 top-0 origin-top-left" : ""}
        style={s ? { width, transform: `scale(${s.k})` } : undefined}
      >
        {children}
      </div>
    </div>
  );
}
