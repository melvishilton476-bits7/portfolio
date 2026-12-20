"use client";

import { useEffect, useRef } from "react";

/**
 * A two-row strip of tiny squares sitting on a visual's top edge, each one
 * twinkling between off and a few periwinkle strengths, like a selection
 * that is quietly busy. Marks the case study's key visuals only.
 *
 * Canvas rather than DOM: a 1000px figure carries ~400 cells, each changing
 * several times a second. It only animates while on screen; reduced motion
 * draws one still frame.
 *
 * Place inside a `relative` parent. It hangs just above the parent's top edge,
 * as a short run tucked into the top-right corner.
 */

const CELL = 3; // px, square size
const GAP = 2; // px between squares
const ROWS = 2;
const TICK = 90; // ms between updates
const RGB = "133,129,255"; // brand periwinkle #8581ff
const LENGTH = 150; // px, how far the strip runs in from the corner

export default function PixelStrip({ className = "", rgb = RGB }: { className?: string; rgb?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cols = 0;
    let level: number[] = []; // current opacity per cell
    let goal: number[] = []; // where each cell is heading

    // Mostly off, with runs of lit cells: a lit neighbour makes a cell more
    // likely to light, which gives the clustered look of the reference.
    const pick = (i: number) => {
      const lit = (level[i - 1] ?? 0) > 0.3 || (level[i + 1] ?? 0) > 0.3;
      const r = Math.random();
      if (r < (lit ? 0.45 : 0.25)) return [0.35, 0.6, 1][Math.floor(Math.random() * 3)];
      if (r < 0.55) return 0.12;
      return 0;
    };

    const size = () => {
      const w = Math.min(LENGTH, cv.parentElement?.clientWidth ?? 0);
      const dpr = window.devicePixelRatio || 1;
      cols = Math.floor((w + GAP) / (CELL + GAP));
      const h = ROWS * CELL + (ROWS - 1) * GAP;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.height = `${h}px`;
      cv.style.width = `${w}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = cols * ROWS;
      level = Array.from({ length: n }, (_, i) => pick(i));
      goal = level.slice();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let r = 0; r < ROWS; r++)
        for (let c = 0; c < cols; c++) {
          const a = level[r * cols + c];
          if (a < 0.02) continue;
          ctx.fillStyle = `rgba(${rgb},${a})`;
          ctx.fillRect(c * (CELL + GAP), r * (CELL + GAP), CELL, CELL);
        }
    };

    const step = () => {
      // Re-roll ~12% of cells each tick, and ease every cell toward its goal.
      for (let i = 0; i < goal.length; i++) if (Math.random() < 0.12) goal[i] = pick(i);
      for (let i = 0; i < level.length; i++) level[i] += (goal[i] - level[i]) * 0.6;
      draw();
    };

    size();
    const ro = new ResizeObserver(size);
    if (cv.parentElement) ro.observe(cv.parentElement);

    let timer: number | null = null;
    const io = new IntersectionObserver(([e]) => {
      if (calm) return;
      if (e.isIntersecting && timer === null) timer = window.setInterval(step, TICK);
      if (!e.isIntersecting && timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    });
    io.observe(cv);

    return () => {
      ro.disconnect();
      io.disconnect();
      if (timer !== null) window.clearInterval(timer);
    };
  }, [rgb]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute bottom-full right-0 mb-[6px] block ${className}`}
    />
  );
}
