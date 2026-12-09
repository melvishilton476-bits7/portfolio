"use client";

import { useEffect, useRef } from "react";
import { hash, noise, type RGB } from "./HeroRing";
import { SUN } from "./heroPalette";
import { headLook } from "./headLook";

/**
 * The halo round the hero head: the ring's mosaic band, made level and thin,
 * in the indigo palette, with code written round it.
 *
 * Two kinds of code share the band:
 *   - a line, `<design/> simplify()`, set in a 3×5 pixel font built from the
 *     band's own blocks (light periwinkle on indigo), riding round with the
 *     spin; on the far side it shows through mirrored and dimmer;
 *   - after it, a run of loose glyphs ({ } ; < > / ( )) that swap and blink
 *     out on a stepped clock, like code being typed and deleted.
 *
 * Same machinery as HeroRing: the band is sampled as a short cylinder,
 * rotated, projected onto a coarse grid, z-tested, then blown up with fresh
 * per-pixel grain. Two canvases: the back half at z-0 and the front half at
 * z-[2], so the head (z-[1], a sibling outside this component) sits between
 * them. For that the wrapper must be placed WITHOUT a transform (a transform
 * would make it its own stacking context and trap both halves together).
 *
 * ~30fps, only while on screen. Reduced motion: one still frame.
 */

const CELLS = 72; // finer than the ring's 46, so the letters have room
const GRAIN = 3;
const N = CELLS * GRAIN;
const R = 0.86;
const H = 0.11; // half-height of the band: thinner than the ring's 0.17
const STEPS_A = 900;
const STEPS_H = 24;
const SPIN = 0.55; // radians per second
const GLYPH_FPS = 4;

// 3×5 pixel font: five rows of three bits, top to bottom.
const FONT: Record<string, string> = {
  " ": "000000000000000",
  d: "001001111101111",
  e: "111101111100111",
  s: "111100111001111",
  i: "010000010010010",
  g: "111101111001111",
  n: "000110101101101",
  m: "000110111101101",
  p: "111101111100100",
  l: "010010010010011",
  f: "011010111010010",
  y: "101101111001111",
  "<": "001010100010001",
  ">": "100010001010100",
  "/": "001001010100100",
  "(": "010100100100010",
  "0": "111101101101111",
  "1": "010110010010111",
  ")": "010001001001010",
  "{": "011010110010011",
  "}": "110010011010110",
  ";": "000010000010100",
};
const TEXT = "<design/> simplify() ";
const GLYPHS = "{};<>/()";
const GLYPH_SLOTS = 9; // loose glyphs after the line
const COLS = (TEXT.length + GLYPH_SLOTS) * 4; // 3 wide + 1 gap per character
const ROWS = 7; // 1 pad, 5 font rows, 1 pad

/**
 * Bits: a sparse cloud of the ring's material floating just off the band.
 * Stray single blocks, little 2-block clumps and a few loose glyphs, each at
 * its own fixed offset (a touch outside the band, a little above or below),
 * orbiting at its own speed so some drift ahead and some lag, and bobbing on
 * its own rhythm. Glyphs blink out and come back as a different glyph.
 */
const BIT_GLYPHS = "{};<>/()01";
type Bit = { th: number; out: number; h: number; speed: number; bob: number; phase: number; kind: 0 | 1 | 2; shade: number };
const BITS: Bit[] = Array.from({ length: 16 }, (_, i) => {
  const r = (k: number) => hash(i, k, 61);
  return {
    th: r(1) * Math.PI * 2,
    out: 0.03 + r(2) * 0.1, // radial gap beyond the band
    h: (r(3) < 0.5 ? -1 : 1) * (H * 1.4 + r(4) * 0.16), // above or below it
    speed: 0.82 + r(5) * 0.36, // relative to the band's spin
    bob: 0.4 + r(6) * 0.7,
    phase: r(7) * Math.PI * 2,
    kind: i < 5 ? 2 : r(8) < 0.35 ? 1 : 0, // 5 glyphs, the rest pixels / clumps
    shade: r(9) < 0.3 ? 0 : 2 + Math.floor(r(10) * 3), // a few light, most indigo
  };
});

/** Is texel (col, row) of the band "ink", and is it the line or a glyph? */
function texel(col: number, row: number, step: number): 0 | 1 | 2 {
  const r = row - 1;
  if (r < 0 || r > 4) return 0;
  const ci = Math.floor(col / 4);
  const x = col % 4;
  if (x === 3) return 0;
  let ch: string;
  let kind: 1 | 2;
  if (ci < TEXT.length) {
    ch = TEXT[ci];
    kind = 1;
  } else {
    const slot = ci - TEXT.length;
    // Each slot re-rolls on the glyph clock; about a third sit blank.
    const roll = hash(slot, step, 17);
    if (roll < 0.35) return 0;
    ch = GLYPHS[Math.floor(hash(slot, step, 23) * GLYPHS.length)];
    kind = 2;
  }
  const bits = FONT[ch];
  return bits && bits[r * 3 + x] === "1" ? kind : 0;
}

export default function HeroHalo({ className = "" }: { className?: string }) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const bctx = back?.getContext("2d");
    const fctx = frontRef.current?.getContext("2d");
    if (!back || !bctx || !fctx) return;
    const bimg = bctx.createImageData(N, N);
    const fimg = fctx.createImageData(N, N);
    const col = new Uint8ClampedArray(CELLS * CELLS * 3);
    const zbuf = new Float32Array(CELLS * CELLS);
    const front = new Uint8Array(CELLS * CELLS);

    /**
     * t: seconds. spin: the band's accumulated angle (it speeds up after a
     * quick head move). lx, ly: the head's look, sprung (so the halo trails
     * the head, overshoots a touch and settles). fling: 0..1, how hard the
     * head just moved; it throws the loose bits outward for a moment.
     */
    const draw = (t: number, spin: number, lx: number, ly: number, fling: number) => {
      zbuf.fill(-Infinity);
      // Spinning round its own axis, plus the head's turn (as if it sat on it).
      const ay = spin + lx * 0.28;
      // Tipped back: the front (readable) arc rides high, the back arc dips
      // low behind the head. Looking down tips it toward us, up away.
      const ax = 0.38 + 0.04 * Math.sin(t * 0.5) - ly * 0.17;
      // A little lean into the turn.
      const az = 0.06 * Math.sin(t * 0.4) + lx * 0.1;
      // And it slides with the head a touch, in grid cells.
      const ox = lx * 2.5, oy = ly * 1.5;
      const [sy, cy] = [Math.sin(ay), Math.cos(ay)];
      const [sx, cx] = [Math.sin(ax), Math.cos(ax)];
      const [sz, cz] = [Math.sin(az), Math.cos(az)];
      const rot = (x: number, y: number, z: number) => {
        const x1 = cy * x + sy * z;
        let z1 = -sy * x + cy * z;
        const y1 = cx * y - sx * z1;
        z1 = sx * y + cx * z1;
        return [cz * x1 - sz * y1, sz * x1 + cz * y1, z1] as const;
      };
      const half = CELLS / 2;
      const drift = t * 0.08;
      const step = Math.floor(t * GLYPH_FPS);
      for (let i = 0; i < STEPS_A; i++) {
        const th = (i / STEPS_A) * Math.PI * 2;
        const ct = Math.cos(th), st = Math.sin(th);
        const inner = rot(ct, 0, st)[2] <= 0;
        const streak = noise(ct * 9 + 5, st * 9 + 5, 3.3);
        // Text runs against the angle so it reads left to right on the front.
        const tc = Math.floor((1 - i / STEPS_A) * COLS) % COLS;
        for (let j = 0; j <= STEPS_H; j++) {
          const h = -H + (2 * H * j) / STEPS_H;
          const [x, y, z] = rot(R * ct, h, R * st);
          const px = Math.floor(half + ox + x * half);
          const py = Math.floor(half + oy + y * half);
          if (px < 0 || py < 0 || px >= CELLS || py >= CELLS) continue;
          const k = py * CELLS + px;
          if (z <= zbuf[k]) continue;
          zbuf[k] = z;
          front[k] = z > 0 ? 1 : 0;
          const v =
            noise(ct * 3.2 + 10, st * 3.2 + 10, h * 4 + drift) * 0.55 +
            streak * 0.3 +
            noise(ct * 14, st * 14, h * 14) * 0.15;
          // Band: the deeper indigo shades, so light letters read on it.
          let c: RGB = SUN[Math.min(4, Math.max(2, Math.floor((v - 0.2) * 7.5)))];
          const row = Math.min(ROWS - 1, Math.floor(((h + H) / (2 * H)) * ROWS));
          const ink = texel(tc, row, step);
          if (ink === 1) c = SUN[0];
          else if (ink === 2) c = SUN[1];
          const d = inner ? 0.78 : 1; // the far side, dimmer
          col[k * 3] = c[0] * d;
          col[k * 3 + 1] = c[1] * d;
          col[k * 3 + 2] = c[2] * d;
        }
      }
      // The bits, z-tested against the band so far-side bits hide behind it.
      const plot = (px: number, py: number, z: number, c: RGB, d: number) => {
        if (px < 0 || py < 0 || px >= CELLS || py >= CELLS) return;
        const k = py * CELLS + px;
        if (z <= zbuf[k]) return;
        zbuf[k] = z;
        front[k] = z > 0 ? 1 : 0;
        col[k * 3] = c[0] * d;
        col[k * 3 + 1] = c[1] * d;
        col[k * 3 + 2] = c[2] * d;
      };
      BITS.forEach((b, i) => {
        const th = b.th + spin * (b.speed - 1);
        const rr = R + b.out + fling * 0.06 * (0.6 + 0.4 * b.speed);
        const hh = b.h + 0.025 * Math.sin(t * b.bob + b.phase);
        const [x, y, z] = rot(rr * Math.cos(th), hh, rr * Math.sin(th));
        const px = Math.floor(half + ox + x * half);
        const py = Math.floor(half + oy + y * half);
        const d = z > 0 ? 1 : 0.72;
        if (b.kind === 2) {
          // A loose glyph, upright on screen, re-rolled every few glyph ticks.
          const tick = Math.floor(step / 3);
          if (hash(i, tick, 71) < 0.25) return; // blinked out
          const bitsOf = FONT[BIT_GLYPHS[Math.floor(hash(i, tick, 73) * BIT_GLYPHS.length)]];
          for (let r = 0; r < 5; r++)
            for (let c = 0; c < 3; c++)
              if (bitsOf[r * 3 + c] === "1") plot(px - 1 + c, py - 2 + r, z, SUN[0], d);
          return;
        }
        plot(px, py, z, SUN[b.shade], d);
        if (b.kind === 1) plot(px + 1, py, z, SUN[b.shade], d);
      });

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
              const n = (Math.random() - 0.5) * 30;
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
      draw(0, 0, 0, 0, 0);
      return;
    }
    let raf = 0, on = false, last = 0;
    const t0 = performance.now();
    // Spring state for following the head, and the head's last look.
    let lx = 0, ly = 0, vx = 0, vy = 0, px0 = 0, py0 = 0;
    let fling = 0, spin = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / 30) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 30;
      last = now;
      // Spring toward the head: soft, slightly under-damped.
      vx = (vx + (headLook.x - lx) * 0.07) * 0.84;
      vy = (vy + (headLook.y - ly) * 0.07) * 0.84;
      lx += vx;
      ly += vy;
      // How fast the head just moved: a quick look flings the bits.
      const speed = Math.hypot(headLook.x - px0, headLook.y - py0);
      px0 = headLook.x;
      py0 = headLook.y;
      fling = Math.max(fling * 0.92, Math.min(1, speed * 10));
      // The spin speeds up with the fling, then eases back.
      spin += dt * SPIN * (1 + fling * 2.5);
      draw((now - t0) / 1000, spin, lx, ly, fling);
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
    draw(0, 0, 0, 0, 0);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const layer = "absolute inset-0 h-full w-full [image-rendering:pixelated]";
  return (
    <div aria-hidden className={className}>
      <canvas ref={backRef} width={N} height={N} className={`${layer} z-0`} />
      <canvas ref={frontRef} width={N} height={N} className={`${layer} z-[2]`} />
    </div>
  );
}
