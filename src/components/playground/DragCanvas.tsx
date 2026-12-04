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
export default function DragCanvas({ children, label }: { children: ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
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
  }, []);

  const edge = "pointer-events-none absolute inset-y-0 z-10 w-[12vw] max-w-[180px]";
  return (
    <div className="relative ml-[calc(50%-50vw)] w-screen">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="cursor-grab select-none overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-none [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {/* The edges: a backdrop blur that fades out toward the middle, under a
          white wash that does the same. */}
      <span
        aria-hidden
        className={`${edge} left-0 bg-gradient-to-r from-white via-white/70 to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_right,#000_30%,transparent)]`}
      />
      <span
        aria-hidden
        className={`${edge} right-0 bg-gradient-to-l from-white via-white/70 to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(to_left,#000_30%,transparent)]`}
      />
    </div>
  );
}
