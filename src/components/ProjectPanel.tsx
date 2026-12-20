"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import SplitCard from "./SplitCard";
import {
  traverse,
  arrive,
  stepDelay,
} from "@/lib/step-motion";

export type Project = {
  title: string;
  meta: string;
  color: string;
  darkText?: boolean;
  quote: string;
  /** Exactly two — they render as the tabs behind the card's top edge. */
  tags: readonly [string, string];
  href?: string;
  /** Cover art, under /public. Shown on both the featured card and the
      ticket; omit and both fall back to their dashed placeholders. */
  thumb?: string;
  thumbAlt?: string;
  /** object-position for the crop, when the art's own shape differs from the
      card's. Mirrors what the case hero uses so both frame the same thing. */
  thumbPosition?: string;
  pieces?: boolean;
};

/** Slide width (the featured card) and the centre-to-centre distance between
    adjacent slides. The gutter between them is wide on purpose: it keeps the
    neighbours to a peek at the frame edges, and it's the empty band the
    floating asterisks will later live in. */
const SLIDE_W = 840;
const GAP = 160;
const SLOT = SLIDE_W + GAP;

/** On a wide screen a fixed slot would leave the neighbours floating inside
 *  the frame. The slot grows to half the viewport, so a neighbour's centre
 *  always lands on the screen edge and it runs off the side, as on a laptop. */
function subscribeWidth(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}
/** The card's width on this window: Work's --card-w, in JS. */
function cardW() {
  return Math.max(SLIDE_W, Math.min(window.innerWidth * 0.4375, (window.innerHeight - 340) * 2.47));
}
function useSlot() {
  return useSyncExternalStore(
    subscribeWidth,
    () => {
      const w = cardW();
      return Math.max(Math.round(w + (GAP * w) / SLIDE_W), Math.round(window.innerWidth / 2));
    },
    () => SLOT,
  );
}

/**
 * One project as a slide in the horizontal filmstrip: its featured card
 * stacked directly over its ticket, the pair moving together as a unit.
 *
 * Every slide sits centred in the frame and is pushed sideways by its distance
 * from `step` — `(index - step)` slots — so the current project holds the
 * centre, the previous one peeks off the left edge and the next off the right.
 * When `step` changes, all slides translate by one slot on the same easing,
 * conveying the strip right-to-left. No depth or fade: slides only move.
 *
 * A peeking neighbour is a CONTROL, not scenery: `onSelect` puts a transparent
 * button across it, so the obvious gesture — click the card half off the edge
 * — brings that project to the centre. Its own contents stay `inert` while it
 * waits there, which is what keeps the card's "View project" link out of the
 * tab order and stops a click landing on the project page when the reader
 * meant to bring the card into view.
 */
export default function ProjectPanel({
  project,
  index,
  count,
  step,
  onSelect,
}: {
  project: Project;
  index: number;
  /** How many panels are in the strip — the stagger counts back from the far
   *  end when the strip reverses, so it needs to know where that end is. */
  count: number;
  step: number;
  /** Bring this slide to the centre. Omit and a neighbour is inert scenery. */
  onSelect?: (index: number) => void;
}) {
  const current = index === step;
  const slot = useSlot();

  // The step this slide last rendered at, so we know which way the strip is
  // travelling and can wind back the *opposite* way before the sweep. Updated
  // after commit, so during the render where `step` changes it still holds the
  // previous value. The scroll lock keeps a step from firing mid-slide, so the
  // strip is always settled at `prevX` by the time the next step arrives.
  const prevStepRef = useRef(step);
  useEffect(() => {
    prevStepRef.current = step;
  }, [step]);
  const prevStep = prevStepRef.current;

  const target = (index - step) * slot;
  const prevX = (index - prevStep) * slot;
  const travelSign = Math.sign(target - prevX); // -1 left, +1 right, 0 still
  const moving = travelSign !== 0;

  /* How long after the leading edge this card takes up the pull. Depends on
     the direction: going forward the strip runs left and index 0 is out in
     front; going back it runs right and the last card leads instead. */
  const lead = stepDelay(index, count, travelSign);

  const x = target;

  // Load-in: the strip has to be IN PLACE on the very first paint, not glide
  // there. `initial={false}` below makes the server HTML carry each slide's
  // offset (without it every slide is server-rendered at x 0, stacked on the
  // centre, then slides apart once JS runs — visible whenever the page is
  // reloaded with the carousel on screen). And until the browser has painted
  // once, any change is applied instantly: on a screen wide enough that
  // `useSlot` disagrees with the server's SLOT, hydration corrects the spacing
  // in a single jump instead of a slide.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <motion.div
      className="absolute top-[calc(50%-2px)] left-1/2 -translate-x-1/2 -translate-y-1/2"
      style={{ width: `var(--card-w, ${SLIDE_W}px)` }}
      initial={false}
      // Off-stage neighbours sit smaller (no blur) so they read as
      // pushed back; the centred slide is full size and sharp. `scale` writes
      // `transform`, which composes with the `-translate-x-1/2` centring
      // utility (a `translate`), so the two don't fight. `scale` keeps
      // the plain `traverse` easing while `x` slides on `arrive`, so a neighbour still sharpens and grows
      // into place as it slides to centre, and softens as it leaves.
      animate={{
        x,
        scale: current ? 1 : 0.88,
      }}
      /* The card's place in the pull. Only while travelling: on the first
         paint there is nothing to stagger against, and a delay there would
         leave the strip sitting at zero before jumping into position.

         The delay goes on scale too, so a card grows as IT
         starts moving rather than every card sharpening on the same beat while
         two of them are still standing still. */
      transition={
        !ready
          ? { duration: 0 }
          : moving
          ? {
              x: { ...arrive, delay: lead },
              scale: { ...traverse, delay: lead },
            }
          : { x: traverse, scale: traverse }
      }
    >
      {/* The whole neighbour is the hit area. Over the top of the card rather
          than under it, because the card carries its own link and the reader's
          first click on an off-centre slide means "bring that one here". */}
      {!current && onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(index)}
          // The site hides the native cursor, so `cursor-pointer` says nothing
          // here — <Cursor> reads data-cursor and swells into a labelled pill
          // instead. Same mechanism the ticket uses for "View case study".
          data-cursor="Bring to centre"
          className="absolute inset-0 z-10"
        >
          <span className="sr-only">Bring {project.title} to the centre</span>
        </button>
      ) : null}

      {/* Only the centred slide is interactive; the peeking neighbours are
          decorative until they arrive — the button above is the way in. */}
      <div inert={!current}>
        <SplitCard project={project} current={current} />
      </div>
    </motion.div>
  );
}
