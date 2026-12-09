"use client";

import { useEffect, useRef } from "react";
import type { RGB } from "./HeroRing";

/**
 * A pixel-sprite ball drawn the way HeroRing draws its band: a hand-rolled
 * renderer into a coarse grid, blown up with grain and shown pixelated.
 *
 * A sphere needs no sampling: every grid cell inside the circle knows its own
 * depth (z = √(1 − x² − y²)) and surface direction (x, y, z). That direction,
 * turned back by the ball's rotation, says where on the ball the cell lands:
 * top half, bottom half, the band round the middle, or the button on +z.
 *
 * The fake 3D is the pixel-art set of tricks, not real rendering:
 *   - the light stays put while the ball turns, and is snapped to a few tones
 *     per colour, so flat bands of shade hold still as the surface slides by;
 *   - the shine is fixed in screen space too (top left);
 *   - the button foreshortens and goes round the back for free;
 *   - a cell shadow underneath that shrinks as the ball lifts.
 *
 * The loop: tossed up in a tumble that lands button-forward, a small bounce,
 * three rocks side to side, then a click with a little burst. ~30fps, only
 * while on screen. Reduced motion: the resting frame.
 */

const W = 40; // grid, in cells
const H = 48;
const GRAIN = 4; // canvas pixels per cell
const R = 12; // ball radius, in cells
const REST_X = 20;
const REST_Y = 29;
const HOP = 11; // toss height, in cells
const TILT = 0.32; // seen a touch from above: the band sits below centre
const LOOP = 7.6; // seconds

const INK: RGB = [23, 23, 23];
const INK_LIFT: RGB = [56, 56, 62];

type Palette = { top: RGB[]; bottom: RGB[] }; // each dark → light
export const PALETTES = {
  classic: {
    top: [
      [142, 22, 24],
      [196, 34, 28],
      [234, 50, 34],
      [250, 92, 70],
    ],
    bottom: [
      [160, 166, 190],
      [200, 205, 224],
      [232, 235, 245],
      [255, 255, 255],
    ],
  },
  // The site's periwinkle, run from indigo up to pale (see heroPalette).
  site: {
    top: [
      [74, 66, 200],
      [108, 102, 240],
      [133, 129, 255],
      [176, 174, 255],
    ],
    bottom: [
      [176, 180, 214],
      [214, 217, 238],
      [238, 240, 250],
      [255, 255, 255],
    ],
  },
} satisfies Record<string, Palette>;
export type PaletteName = keyof typeof PALETTES;

// Light from the top left, a little in front. View space is y-up.
const L = norm([-0.55, 0.62, 0.56]);
const HALF = norm([L[0], L[1], L[2] + 1]); // half vector, for the shine

function norm(v: number[]) {
  const m = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / m, v[1] / m, v[2] / m] as const;
}

type M3 = number[]; // row-major 3×3
const rx = (a: number): M3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [1, 0, 0, 0, c, -s, 0, s, c];
};
const ry = (a: number): M3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [c, 0, s, 0, 1, 0, -s, 0, c];
};
const rz = (a: number): M3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return [c, -s, 0, s, c, 0, 0, 0, 1];
};
const mul = (a: M3, b: M3): M3 => {
  const o = new Array(9);
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return o;
};

const ease = (e: number) => (e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Pose = {
  spin: number;
  wob: number;
  roll: number;
  dx: number;
  dy: number;
  flash: boolean;
  spark: number; // 0..1 through the burst, or -1
};

// Where the ball is, t seconds into the loop.
export function pose(t: number): Pose {
  const p: Pose = { spin: 0, wob: 0, roll: 0, dx: 0, dy: 0, flash: false, spark: -1 };
  if (t < 2.4) {
    // The toss: two turns round its own axis, wobbling, landing button-forward.
    const e = t / 2.4;
    p.spin = 4 * Math.PI * ease(e);
    p.wob = 0.5 * Math.sin(2 * Math.PI * e);
    p.roll = 0.3 * Math.sin(Math.PI * e);
    p.dy = -HOP * Math.sin(Math.PI * e);
  } else if (t < 2.8) {
    p.dy = -2 * Math.sin(Math.PI * ((t - 2.4) / 0.4)); // a small bounce
  } else if (t >= 3.3 && t < 6.15) {
    // Three rocks, each one side then the other, with a pause between.
    const u = (t - 3.3) % 0.95;
    if (u < 0.5) {
      const a = 0.42 * Math.sin((2 * Math.PI * u) / 0.5);
      p.roll = a;
      p.dx = -a * R * 0.55; // rolls a little the way it leans
    }
  } else if (t >= 6.15) {
    const c = t - 6.15;
    p.flash = c < 0.14;
    if (c < 0.7) p.spark = c / 0.7;
  }
  return p;
}

export default function PixelBall({
  palette = "classic",
  grain = 34,
  frame,
  width,
  className = "",
}: {
  palette?: PaletteName;
  grain?: number;
  /** A fixed time in the loop to draw instead of playing. */
  frame?: number;
  /** CSS width; the height follows. */
  width?: string;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const pal: Palette = PALETTES[palette];
    const img = ctx.createImageData(W * GRAIN, H * GRAIN);
    const col = new Float32Array(W * H * 4); // rgb + alpha (0..1)
    const mask = new Uint8Array(W * H);

    const put = (k: number, c: RGB, a = 1) => {
      col[k * 4] = c[0];
      col[k * 4 + 1] = c[1];
      col[k * 4 + 2] = c[2];
      col[k * 4 + 3] = a;
    };
    const tone = (fam: RGB[], s: number) =>
      fam[s < 0.42 ? 0 : s < 0.66 ? 1 : s < 0.87 ? 2 : 3];

    const draw = (t: number) => {
      const p = pose(((t % LOOP) + LOOP) % LOOP);
      const M = mul(rz(p.roll), mul(rx(TILT + p.wob), ry(p.spin)));
      const cx = REST_X + p.dx;
      const cy = REST_Y + p.dy;
      col.fill(0);
      mask.fill(0);

      // Shadow: an ellipse of cells on the ground, smaller as the ball lifts.
      const lift = clamp01(-p.dy / HOP);
      const sw = R * (0.92 - 0.42 * lift);
      const sh = 1.7 * (1 - 0.3 * lift);
      const sx = cx;
      const sy = REST_Y + R + 2.2;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const u = (x + 0.5 - sx) / sw, v = (y + 0.5 - sy) / sh;
          if (u * u + v * v <= 1) put(y * W + x, INK, 0.13 * (1 - 0.5 * lift));
        }

      // The ball.
      for (let py = 0; py < H; py++)
        for (let px = 0; px < W; px++) {
          const x = (px + 0.5 - cx) / R;
          const y = -(py + 0.5 - cy) / R;
          const d = x * x + y * y;
          if (d > 1) continue;
          const z = Math.sqrt(1 - d);
          // Back into the ball's own frame (Mᵀ · (x, y, z)); only the height
          // (band, halves) and the facing (button) matter.
          const by = M[1] * x + M[4] * y + M[7] * z;
          const bz = M[2] * x + M[5] * y + M[8] * z;
          const l = Math.max(0, x * L[0] + y * L[1] + z * L[2]);
          const s = 0.28 + 0.72 * l;
          const shine = x * HALF[0] + y * HALF[1] + z * HALF[2];
          const k = py * W + px;
          mask[k] = 1;

          let c: RGB;
          if (bz > 0.972) {
            // Button face: always a step lighter; white for a beat on the click.
            c = p.flash ? [255, 255, 255] : tone(pal.bottom, s + 0.18);
          } else if (bz > 0.93 || Math.abs(by) < 0.1) {
            c = s > 0.86 ? INK_LIFT : INK; // button rim and the band
          } else {
            c = tone(by > 0 ? pal.top : pal.bottom, s);
            if (shine > 0.982) c = [255, 255, 255];
          }
          put(k, c);
        }

      // The click's burst: four little stars thrown out, shrinking to a dot.
      if (p.spark >= 0) {
        const arm = p.spark < 0.35 ? 2 : p.spark < 0.7 ? 1 : 0;
        const dist = R + 2 + 5 * p.spark;
        for (const deg of [22, 64, 116, 158]) {
          const a = (deg * Math.PI) / 180;
          const ox = Math.round(cx + Math.cos(a) * dist);
          const oy = Math.round(cy - Math.sin(a) * dist);
          for (let i = -arm; i <= arm; i++) {
            for (const [qx, qy] of [
              [ox + i, oy],
              [ox, oy + i],
            ])
              if (qx >= 0 && qy >= 0 && qx < W && qy < H) put(qy * W + qx, INK);
          }
        }
      }

      // Blow each cell up GRAIN×GRAIN, jittered: the grain.
      const out = img.data;
      const NW = W * GRAIN;
      out.fill(0);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const k = y * W + x;
          const a = col[k * 4 + 3];
          if (!a) continue;
          const r = col[k * 4], g = col[k * 4 + 1], b = col[k * 4 + 2];
          for (let gy = 0; gy < GRAIN; gy++) {
            let o = ((y * GRAIN + gy) * NW + x * GRAIN) * 4;
            for (let gx = 0; gx < GRAIN; gx++, o += 4) {
              const n = (Math.random() - 0.5) * grain;
              out[o] = r + n;
              out[o + 1] = g + n;
              out[o + 2] = b + n;
              out[o + 3] = a * 255;
            }
          }
        }
      ctx.putImageData(img, 0, 0);
    };

    if (frame !== undefined || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(frame ?? 3);
      return;
    }

    let raf = 0;
    let on = false;
    let last = 0;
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
  }, [palette, grain, frame]);

  return (
    <canvas
      aria-hidden
      ref={ref}
      width={W * GRAIN}
      height={H * GRAIN}
      className={className}
      style={{ width, aspectRatio: `${W} / ${H}`, imageRendering: "pixelated" }}
    />
  );
}

export const PIXEL_BALL_LOOP = LOOP;
