"use client";

import { useEffect, useRef } from "react";
import { hash, noise, type RGB } from "./HeroRing";
import { SUN } from "./heroPalette";


/**
 * The sun behind the hero head: a soft disc with 8 uneven, tapered spikes,
 * made of the same stuff as the (parked) ring: coarse mosaic blocks in
 * the site's periwinkle run deeper into indigo,
 * and a fresh per-pixel grain every frame.
 *
 * Motion: the whole sun turns slowly at a steady pace; each spike breathes
 * in and out on its own rhythm; and the spikes' rough edges are re-rolled
 * ~9 times a second, so it boils in step with the head in front of it.
 *
 * Runs at ~30fps, only while on screen. Reduced motion: one still frame.
 */

const CELLS = 44;
const GRAIN = 3;
const N = CELLS * GRAIN;
const BOIL_FPS = 9;
const DISC = 0.5; // the disc behind the head, in half-widths (peeks out round it)
const SPIKES = Array.from({ length: 8 }, (_, k) => ({
  // Uneven on purpose: a touch off-angle, different lengths and widths.
  angle: (k / 8) * Math.PI * 2 + (hash(k, 1, 7) - 0.5) * 0.28,
  len: 0.72 + hash(k, 2, 7) * 0.26,
  width: 0.13 + hash(k, 3, 7) * 0.07, // half-angle at the root, radians
  rate: 0.7 + hash(k, 4, 7) * 0.8,
  phase: hash(k, 5, 7) * Math.PI * 2,
}));

export default function HeroSun({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const img = ctx.createImageData(N, N);

    const draw = (t: number) => {
      const d = img.data;
      d.fill(0);
      const spin = t * 0.22;
      const step = Math.floor(t * BOIL_FPS);
      const half = CELLS / 2;
      for (let cy = 0; cy < CELLS; cy++) {
        for (let cx = 0; cx < CELLS; cx++) {
          const x = (cx + 0.5 - half) / half;
          const y = (cy + 0.5 - half) / half;
          const r = Math.hypot(x, y);
          const th = Math.atan2(y, x);
          // Rough edge, re-rolled each boil step.
          const rough = (hash(cx, cy, step) - 0.5) * 0.09;
          let inside = r < DISC + rough * 0.5;
          if (!inside) {
            for (const s of SPIKES) {
              const L = s.len * (1 + 0.09 * Math.sin(t * s.rate + s.phase)) + rough;
              if (r > L) continue;
              let da = th - (s.angle + spin);
              da = Math.atan2(Math.sin(da), Math.cos(da));
              if (Math.abs(da) * r < (s.width + 0.06) * (1 - r / L) * 1.4 + rough * 0.25) {
                inside = true;
                break;
              }
            }
          }
          if (!inside) continue;
          // Colour as on the ring: a slow noise field picks how light each block is.
          const a = th - spin; // patches ride with the turn
          const v =
            noise(Math.cos(a) * 3 + 10, Math.sin(a) * 3 + 10, r * 4) * 0.7 +
            noise(cx * 0.6, cy * 0.6, 3) * 0.3;
          let c: RGB = SUN[Math.min(4, Math.max(1, Math.floor((v - 0.2) * 7.5)))];
          // A rare light block, like the ring's odd lilac.
          if (hash(cx, cy, 99) > 0.97) c = SUN[0];
          for (let gy = 0; gy < GRAIN; gy++) {
            let o = ((cy * GRAIN + gy) * N + cx * GRAIN) * 4;
            for (let gx = 0; gx < GRAIN; gx++, o += 4) {
              const n = (Math.random() - 0.5) * 34;
              d[o] = c[0] + n;
              d[o + 1] = c[1] + n;
              d[o + 2] = c[2] + n;
              d[o + 3] = 255;
            }
          }
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(1.5);
      return;
    }
    let raf = 0, on = false, last = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return;
      last = now;
      draw((now - t0) / 1000);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        raf = requestAnimationFrame(loop);
      } else if (!e.isIntersecting && on) {
        on = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);
    draw(0);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas aria-hidden ref={ref} width={N} height={N} className={`[image-rendering:pixelated] ${className}`} />
  );
}
