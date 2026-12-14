import type { Transition } from "framer-motion";

/**
 * Timing for the pinned "Sights to See" filmstrip. Kept here rather than in
 * the components so the pacing can be read in one place and the scroll lock in
 * Work.tsx can share the exact figure the slide animates on.
 */

export const EASE = [0.65, 0, 0.35, 1] as const;


/** The horizontal slide the whole strip plays when `step` advances by one.
    Used for `scale`/`filter`, and for `x` on the first paint when there's no
    travel direction to anticipate against. Kept close to `arrive` so a
    neighbour's blur/scale resolves in step with its glide, not ahead of it. */
export const traverse: Transition = { duration: 1.0, ease: EASE };

/** How long one card's own slide takes. */
export const ARRIVE_DURATION = 0.9;

/** One card's slide when a step has a travel direction: a straight move to
    its new spot on a single ease-out, no wind-back or overshoot. The stagger
    (below) is the only extra; it makes the cards follow one another. */
export const arrive: Transition = { duration: ARRIVE_DURATION, ease: [0.22, 1, 0.36, 1] };

/**
 * The strip is a slack chain, not a rigid plank: the card at the LEADING EDGE
 * takes up the pull first and each card behind it follows a beat later.
 *
 * Which end leads depends on which way the strip is travelling. Advancing
 * moves every card left, so the leftmost is out in front; scrolling back moves
 * them right, and the order has to invert with it — a chain is pulled from
 * whichever end is going first, and a stagger that ignores direction turns the
 * reverse into a push, with the back of the chain somehow moving before the
 * front.
 *
 * Panel `index` is always left of `index + 1`, so the array order IS the
 * left-to-right order at every step; leading-edge order is that, or its
 * mirror.
 *
 * An earlier version keyed off the slot offset from centre and clamped to the
 * three cards on stage. It was wrong at the ends: at the last step the strip
 * occupies offsets -2, -1, 0, and the clamp collapsed the first two onto the
 * same beat, so the pull vanished exactly where the strip stops. Measured on
 * the running page — two cards starting 0ms apart instead of 80.
 */
export const STAGGER = 0.08;

/**
 * @param index      the panel's position in the strip, left to right
 * @param count      how many panels there are
 * @param travelSign -1 travelling left (advancing), +1 travelling right (back)
 */
export const stepDelay = (index: number, count: number, travelSign: number) =>
  STAGGER * (travelSign > 0 ? Math.max(count - 1 - index, 0) : index);

/**
 * Wall-clock length of one filmstrip step: the whole gesture, from the leading
 * card starting to the trailing card landing. The scroll lock in Work.tsx
 * stays shut this long so a fast scroll can't fire the next step mid-slide.
 *
 * Derived from the project count rather than typed in, because the stagger
 * makes the gesture longer with every card added — a hard-coded figure would
 * quietly stop covering it the day a fourth project lands, and a fast scroll
 * would fire the next step while the last card was still travelling.
 */
export const stepDuration = (count: number) =>
  ARRIVE_DURATION + STAGGER * Math.max(count - 1, 0) + 0.15;
