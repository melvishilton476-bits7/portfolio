"use client";

import { useEffect, useRef, useState } from "react";
import Hand from "./Hand";

/**
 * The two hands draped over the top edge of the "Sights to See" slab, as if
 * the card is being pulled up over the hero by hand.
 *
 * Positioned at the slab's top edge, so they ride it 1:1 as the slab scrolls
 * up over the hero. One stylized `Hand` illustration (fingers hanging down) is
 * used for the left and mirrored horizontally (`-scale-x-100`) for the right.
 * Each straddles the edge: the wrist/back overhangs above onto the hero, the
 * fingertips drape below onto the slab.
 *
 * `--edge` is where the slab's top edge crosses the hand, as a fraction of its
 * height from the top: 67% at md+ (thumb base a quarter-hand above the edge),
 * 72% on phones so the hands grip the card instead of floating above it.
 *
 * Entrance (the first time the edge scrolls into view): each hand slides in
 * from its own side of the screen along the edge into its grip, with a small
 * overshoot; the right ~110ms after the left. The strip clips sideways
 * (overflow-x: clip) so the off-screen start never widens the page. Under
 * reduced motion the hands are simply shown in place.
 */
export default function SlideHands() {
  const ref = useRef<HTMLDivElement>(null);
  const [grip, setGrip] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setGrip(true);
          io.disconnect();
        }
      },
      // Fire as soon as the edge enters the viewport, so the slide is
      // already under way as the panel comes up.
      { rootMargin: "0px 0px 0px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const wrap =
    "slide-hand absolute top-0 h-auto w-[clamp(128px,16vw,208px)] [--edge:72%] md:[--edge:67%] -translate-y-[72%] md:-translate-y-[67%]";

  return (
    <div
      ref={ref}
      aria-hidden
      data-grip={grip ? "" : undefined}
      className="slide-hands pointer-events-none absolute hidden md:block inset-x-0 top-0 z-20 h-px [overflow-x:clip]"
    >
      <div className={`${wrap} left-[max(5%,56px)] [--from:-45vw]`}>
        <div className="slide-hand-inner">
          <Hand boilId="hand-boil-l" className="block h-auto w-full" />
        </div>
      </div>
      <div className={`${wrap} right-[max(5%,56px)] [--from:45vw] [--grip-delay:110ms]`}>
        <div className="slide-hand-inner">
          <Hand
            boilId="hand-boil-r"
            className="block h-auto w-full -scale-x-100"
          />
        </div>
      </div>
    </div>
  );
}
