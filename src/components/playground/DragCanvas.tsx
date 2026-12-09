"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A sideways canvas the reader moves round: drag it with the mouse, scroll it
 * sideways on a trackpad, or swipe it on a phone. It runs edge to edge, so
 * pieces can sit out towards the margins, and both edges blur and fade into
 * the page, which is what says "there is more this way".
 *
 * Native horizontal scrolling does the work (trackpad and touch for free, with
 * their own momentum); mouse dragging is added on top. A drag that moves more
 * than a few pixels swallows the click that ends it, so a drag never opens
 * whatever it started on. Vertical scrolling is left to the page.
 */
export default function DragCanvas({ children, label, center = false }: { children: ReactNode; label: string; center?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Each edge fade only shows while there is more to see that way, so the
  // first and last columns aren't washed out when you're parked at an end.
  useEffect(() => {
    const el = ref.current;
    const wrap = wrapRef.current;
    if (!el || !wrap) return;
    const sync = () => {
      wrap.dataset.atStart = String(el.scrollLeft <= 2);
      wrap.dataset.atEnd = String(el.scrollLeft >= el.scrollWidth - el.clientWidth - 2);
    };
    sync();
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // A field laid out round its middle opens on its middle.
    if (center) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    // Or open with a marked child ([data-canvas-start]) in the middle.
    const start = el.querySelector<HTMLElement>("[data-canvas-start]");
    if (start) {
      const box = start.getBoundingClientRect();
      const frame = el.getBoundingClientRect();
      el.scrollLeft += box.left + box.width / 2 - (frame.left + frame.width / 2);
      el.dispatchEvent(new Event("scroll"));
    }
    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = 0;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      el.classList.add("cursor-grabbing");
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      el.scrollLeft = startLeft - dx;
      if (moved > 4) e.preventDefault();
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      el.classList.remove("cursor-grabbing");
    };
    const onClick = (e: MouseEvent) => {
      if (moved > 4) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, [center]);

  const edge = "pointer-events-none absolute inset-y-0 z-10 w-[22vw] max-w-[340px] transition-opacity duration-300";
  return (
    <div ref={wrapRef} className="group/canvas relative ml-[calc(50%-50vw)] w-screen">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="cursor-grab select-none overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-none [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {/* The edges: a wide, gentle white wash, no blur, so the cells ease out
          rather than hit a wall. */}
      <span
        aria-hidden
        className={`${edge} left-0 group-data-[at-start=true]/canvas:opacity-0 bg-gradient-to-r from-white/90 via-white/40 to-transparent`}
      />
      <span
        aria-hidden
        className={`${edge} right-0 group-data-[at-end=true]/canvas:opacity-0 bg-gradient-to-l from-white/90 via-white/40 to-transparent`}
      />
    </div>
  );
}
