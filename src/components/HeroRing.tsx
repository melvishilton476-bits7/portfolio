"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The hero's ring: a band of soft mosaic blocks tumbling in 3D, with the
 * greeting floating in its middle (back half of the band behind the words,
 * front half in front of them).
 *
 * The look follows a pastel pixel-mosaic reference: chunky blocks, close soft
 * tones (periwinkle, pale blues, soft greens, white, a touch of lilac) rather
 * than a few hard colours, streaks that run across the band, no black, and a
 * fine film grain over the top.
 *
 * How: the band is sampled as a short cylinder (angle × height), each sample
 * rotated, projected onto a coarse CELLS×CELLS grid and z-tested. Its colour
 * comes from value noise wrapped round the ring, so the patches ride with the
 * band as it turns; one noise field picks blue or green, another picks how
 * light. The inside face takes the same colour, a little deeper. The coarse
 * grid is then blown up GRAIN× into the canvas with a fresh per-pixel jitter
 * each frame, which is the grain, and the canvas is scaled up pixelated.
 *
 * Runs at ~30fps and only while on screen. Reduced motion: one still frame.
 */

const CELLS = 46; // mosaic resolution: one block per cell
const GRAIN = 4; // canvas pixels per cell; the grain lives at this finer size
const N = CELLS * GRAIN;
const R = 0.86; // ring radius, in half-grid units
const H = 0.17; // half the band's height
const STEPS_A = 420;
const STEPS_H = 16;
const BEAT = 1.7; // sets the pace: lower is faster

export type RGB = readonly [number, number, number];
// Light to deeper, in each family. Re-keyed from the reference's sky blue and
// grass green to the site's periwinkle and a soft green.
export const BLUES: RGB[] = [
  [246, 246, 255],
  [221, 223, 255],
  [190, 194, 255],
  [160, 162, 255],
  [133, 129, 255],
];
export const GREENS: RGB[] = [
  [240, 251, 236],
  [210, 244, 196],
  [176, 232, 152],
  [140, 216, 110],
  [108, 200, 78],
];
export const LILAC: RGB = [226, 205, 247];

export function hash(x: number, y: number, z: number) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const fade = (t: number) => t * t * (3 - 2 * t);
export function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
}

export default function HeroRing({ children }: { children?: ReactNode }) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const bctx = back?.getContext("2d");
    const fctx = frontRef.current?.getContext("2d");
    if (!back || !bctx || !fctx) return;
    const bimg = bctx.createImageData(N, N);
    const fimg = fctx.createImageData(N, N);
    // Per cell: colour, depth, and whether it is in front of the centre.
    const col = new Uint8ClampedArray(CELLS * CELLS * 3);
    const zbuf = new Float32Array(CELLS * CELLS);
    const front = new Uint8Array(CELLS * CELLS);

    const draw = (t: number) => {
      zbuf.fill(-Infinity);
      const tau = t / BEAT;
      const ay = tau * 2.7;
      const ax = 0.6 + 0.42 * Math.sin(tau * 1.15);
      const az = 0.95 * Math.sin(tau * 0.8 + 1);
      const [sy, cy] = [Math.sin(ay), Math.cos(ay)];
      const [sx, cx] = [Math.sin(ax), Math.cos(ax)];
      const [sz, cz] = [Math.sin(az), Math.cos(az)];
      const rot = (x: number, y: number, z: number) => {
        // Y, then X, then Z.
        const x1 = cy * x + sy * z;
        let z1 = -sy * x + cy * z;
        const y1 = cx * y - sx * z1;
        z1 = sx * y + cx * z1;
        return [cz * x1 - sz * y1, sz * x1 + cz * y1, z1] as const;
      };
      const half = CELLS / 2;
      const drift = t * 0.08;
      for (let i = 0; i < STEPS_A; i++) {
        const th = (i / STEPS_A) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const inner = rot(ct, 0, st)[2] <= 0; // outward normal faces away
        // Blue or green, by a slow field round the ring.
        const hue = noise(ct * 1.6 + 20, st * 1.6 + 20, drift * 0.6);
        // Streaks: some patches run the full height of the band.
        const streak = noise(ct * 9 + 5, st * 9 + 5, 3.3);
        for (let j = 0; j <= STEPS_H; j++) {
          const h = -H + (2 * H * j) / STEPS_H;
          const [x, y, z] = rot(R * ct, h, R * st);
          const px = Math.floor(half + x * half);
          const py = Math.floor(half + y * half);
          if (px < 0 || py < 0 || px >= CELLS || py >= CELLS) continue;
          const k = py * CELLS + px;
          if (z <= zbuf[k]) continue;
          zbuf[k] = z;
          front[k] = z > 0 ? 1 : 0;
          const v =
            noise(ct * 3.2 + 10, st * 3.2 + 10, h * 4 + drift) * 0.55 +
            streak * 0.3 +
            noise(ct * 14, st * 14, h * 14) * 0.15;
          const fam = hue > 0.55 ? GREENS : BLUES;
          let c: RGB = fam[Math.min(4, Math.max(1, Math.floor((v - 0.2) * 7.5)))];
          if (hash(Math.floor(th * 30), j >> 2, 9) > 0.975) c = LILAC;
          const d = inner ? 0.86 : 1; // the inside, a shade deeper
          col[k * 3] = c[0] * d;
          col[k * 3 + 1] = c[1] * d;
          col[k * 3 + 2] = c[2] * d;
        }
      }
      // Blow each cell up GRAIN×GRAIN into its layer, jittered: the grain.
      bimg.data.fill(0);
      fimg.data.fill(0);
      for (let cyI = 0; cyI < CELLS; cyI++) {
        for (let cxI = 0; cxI < CELLS; cxI++) {
          const k = cyI * CELLS + cxI;
          if (zbuf[k] === -Infinity) continue;
          const out = front[k] ? fimg.data : bimg.data;
          const r = col[k * 3], g = col[k * 3 + 1], b = col[k * 3 + 2];
          for (let gy = 0; gy < GRAIN; gy++) {
            let o = ((cyI * GRAIN + gy) * N + cxI * GRAIN) * 4;
            for (let gx = 0; gx < GRAIN; gx++, o += 4) {
              const n = (Math.random() - 0.5) * 34;
              out[o] = r + n;
              out[o + 1] = g + n;
              out[o + 2] = b + n;
              out[o + 3] = 255;
            }
          }
        }
      }
      bctx.putImageData(bimg, 0, 0);
      fctx.putImageData(fimg, 0, 0);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(2.2);
      return;
    }

    let raf = 0;
    let on = false;
    let last = 0;
    const t0 = performance.now() - 2200;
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
    io.observe(back);
    draw(2.2);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const layer = "absolute inset-0 h-full w-full [image-rendering:pixelated]";
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-[125%] -translate-x-1/2 -translate-y-1/2">
      {/* Back half of the band, then the greeting, then the front half: the
          sentence sits in the ring's middle, in depth as well as on screen. */}
      <canvas aria-hidden ref={backRef} width={N} height={N} className={layer} />
      <div className="absolute inset-0 flex items-center justify-center text-center">{children}</div>
      <canvas aria-hidden ref={frontRef} width={N} height={N} className={layer} />
    </div>
  );
}
