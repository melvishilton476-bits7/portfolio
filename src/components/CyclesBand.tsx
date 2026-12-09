"use client";

import { useEffect, useRef } from "react";

/**
 * CYCLES BAND: the filler for an empty project slot, copied from a reference
 * clip ("Economic cycles", 5.2s at 25fps). The timings, speeds and easing
 * below were measured from the clip frame by frame, not guessed.
 *
 * A striped band of flat colour moves left. It never runs at one speed: it
 * keeps a slow drift and whips twice per loop.
 *
 *   0.00–0.64  whips in at ~4 frame-widths/s and brakes hard (ease-out) to
 *              the drift. The busy state grows in at the same time: rows of
 *              blocks above and below the band, and a comb of stems with dot
 *              tips rising and falling along it in a wave (0.12–0.72, ease-out).
 *   0.64–1.00  busy, drifting.
 *   1.00–2.70  a long, slow build into the second whip (ease-in). On the way
 *              a wipe sweeps left to right and erases the comb (1.72–2.75),
 *              and the side rows snap off (~2.1).
 *   2.20–3.40  the clean state assembles at whip speed. A thin sine curve
 *              grows out from each crest and trough, each crest and trough
 *              gets one stem back to the band, and four hairline guides draw
 *              in from the right and settle a few units into place.
 *   2.70–3.60  the whip brakes (ease-out) back to the drift. The curve rides
 *              on the band, so it brakes with it.
 *   3.60–4.72  clean, drifting.
 *   3.40–5.20  the wave slowly loses height, then flattens faster at the end.
 *   4.72–5.20  whips out (ease-in), and the loop cuts back to 0 at full
 *              speed, the way the clip does.
 *
 * Drawn to a canvas in a 388×216 logical space (the Side Streets thumbnail
 * ratio). The portrait clip is mapped in at 0.8 horizontally and 0.46
 * vertically so the wave fits the landscape slot. It pauses offscreen, and
 * reduced motion gets one still frame of the clean state.
 */

const W = 388;
const H = 216;
const LOOP = 5.2;
const FPS = 25; // the clip's frame rate, for the measured speed table
const SX = 0.8; // clip px → units, horizontal
const SY = 0.46; // clip px → units, vertical
const CLIP_BAND_Y = 225; // band centre in the 360×450 clip frames
const CY = 100; // band centre here
const BAND = 11;
const yOf = (clipY: number) => CY + (clipY - CLIP_BAND_Y) * SY;

const C = {
  bg: "#EAEBF2",
  white: "#FBFBFC",
  lime: "#E5FA00",
  lilac: "#DFADFC",
  sage: "#C4D7C4",
  green: "#27572A",
  blue: "#2299F8",
  teal: "#A3D2C0",
  line: "rgba(90, 84, 96, 0.55)",
  dot: "#141414",
};

/* ---------------------------------------------------------------------------
   Speed. Band speed in clip pixels per frame, read off segment edges in the
   frames. Linear between samples; integrated once into a scroll table.
   ------------------------------------------------------------------------- */
const SPEED_PX: [number, number][] = [
  [0.0, 57], [0.08, 57], [0.12, 56], [0.16, 46], [0.2, 38], [0.24, 31],
  [0.28, 22], [0.32, 18], [0.36, 15], [0.44, 11], [0.48, 9], [0.52, 7],
  [0.56, 5.5], [0.64, 4], [0.8, 3.4], [1.0, 3.5], [1.2, 4], [1.4, 5],
  [1.6, 5.5], [1.84, 5], [2.0, 6], [2.12, 8], [2.2, 9.5], [2.28, 11],
  [2.32, 13], [2.4, 14], [2.44, 19], [2.52, 23], [2.56, 27], [2.6, 29],
  [2.64, 33], [2.7, 35], [2.76, 35], [2.8, 32], [2.88, 26], [2.92, 23],
  [2.96, 21], [3.0, 18], [3.04, 16], [3.08, 14], [3.12, 13], [3.16, 11],
  [3.2, 10], [3.24, 9], [3.28, 8], [3.36, 7], [3.4, 6], [3.44, 5],
  [3.52, 4.5], [3.6, 3.5], [4.72, 3.3], [4.8, 4], [4.84, 8], [4.88, 13],
  [4.92, 17], [4.96, 24], [5.0, 32], [5.04, 45], [5.08, 63], [5.2, 60],
];
const DRIFT = 3.4 * FPS * SX; // units/s, the resting speed

function speedAt(t: number) {
  for (let i = 1; i < SPEED_PX.length; i++) {
    const [t1, v1] = SPEED_PX[i];
    if (t <= t1) {
      const [t0, v0] = SPEED_PX[i - 1];
      return (v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)) * FPS * SX;
    }
  }
  return SPEED_PX[SPEED_PX.length - 1][1] * FPS * SX;
}
const DT = 1 / 240;
const SCROLL = (() => {
  const n = Math.ceil(LOOP / DT) + 1;
  const out = new Float32Array(n);
  for (let i = 1; i < n; i++) out[i] = out[i - 1] + speedAt((i - 0.5) * DT) * DT;
  return out;
})();
function scrollAt(t: number) {
  const f = t / DT;
  const i = Math.min(SCROLL.length - 2, Math.floor(f));
  return SCROLL[i] + (SCROLL[i + 1] - SCROLL[i]) * (f - i);
}

/* ---------------------------------------------------------------------------
   Layout, in clip pixels (scaled by SX when drawn).
   ------------------------------------------------------------------------- */
type Seg = [string | null, number]; // colour (null = gap), length
const MAIN: Seg[] = [
  [C.white, 85], [C.blue, 105], [C.lilac, 151], [C.white, 85], [C.lime, 94],
  [C.lilac, 148], [C.sage, 123], [C.white, 104], [C.sage, 120], [C.blue, 100],
  [C.lime, 92], [C.lilac, 79], [C.green, 119], [C.blue, 102], [C.lime, 90],
];
const UPPER: Seg[] = [
  [C.green, 222], [C.blue, 58], [C.green, 30], [null, 150], [C.blue, 46],
  [null, 110], [C.green, 124], [null, 140],
];
const LOWER: Seg[] = [
  [C.blue, 46], [null, 110], [C.lime, 180], [C.teal, 66], [null, 120],
  [C.blue, 46], [null, 160],
];

// Busy comb: a stem every 18px, a wave of ~320px, tips reaching y≈88 above
// and y≈353 below in the clip.
const STEP = 18 * SX;
const COMB_LAMBDA = 320 * SX;
const COMB_UP = CY - yOf(88) - BAND / 2;
const COMB_DOWN = yOf(353) - CY - BAND / 2;

// Clean curve: crests at y=123, troughs at y=372, half a wave = 274px.
const CURVE_LAMBDA = 548 * SX;
const CREST = yOf(123);
const TROUGH = yOf(372);
const CURVE_MID = (CREST + TROUGH) / 2;
const CURVE_AMP = (TROUGH - CREST) / 2;
const GUIDES = [yOf(123), yOf(162), yOf(290), yOf(372)];

/* ---------------------------------------------------------------------------
   Easing and timeline.
   ------------------------------------------------------------------------- */
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const outCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const inCubic = (t: number) => t * t * t;
const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** How far the comb is grown, 0–1. It grows in with the first whip; it is
 *  taken away by the wipe below, not by shrinking. */
function combAt(t: number) {
  return outCubic(prog(t, 0.12, 0.72));
}
/** The comb is erased by a wipe that sweeps left to right across the frame,
 *  measured off the clip: x≈150px at 2.0s, 215 at 2.25, 240 at 2.5, past the
 *  right edge by 2.75. Stems right of it stand; stems it reaches drop. */
const WIPE: [number, number][] = [[1.72, -20], [2.0, 150], [2.25, 215], [2.5, 240], [2.75, 380]];
function wipeAt(t: number) {
  if (t < WIPE[0][0]) return -Infinity;
  for (let i = 1; i < WIPE.length; i++) {
    const [t1, x1] = WIPE[i];
    if (t <= t1) {
      const [t0, x0] = WIPE[i - 1];
      return (x0 + ((x1 - x0) * (t - t0)) / (t1 - t0)) * (W / 360);
    }
  }
  return Infinity;
}
/** Side rows: in with the first whip, snapped off before the second peaks. */
function rowsAt(t: number) {
  return outCubic(prog(t, 0.1, 0.24)) * (1 - inCubic(prog(t, 2.04, 2.16)));
}

function drawRow(ctx: CanvasRenderingContext2D, segs: Seg[], scroll: number, y: number, h: number) {
  const total = segs.reduce((a, s) => a + s[1], 0) * SX;
  let x = -(((scroll % total) + total) % total);
  while (x < W) {
    for (const [col, len] of segs) {
      const l = len * SX;
      if (col && x + l > 0 && x < W) {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, l + 0.5, h); // +0.5 closes hairline seams
      }
      x += l;
      if (x >= W) break;
    }
  }
}

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r = 2.2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function draw(ctx: CanvasRenderingContext2D, t: number) {
  const scroll = scrollAt(t);
  const drift = DRIFT * t;
  const top = CY - BAND / 2;
  const bot = CY + BAND / 2;

  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 0.75;
  ctx.strokeStyle = C.line;

  // ---- Clean layer: guides, the curve, one stem per crest and trough.
  if (t >= 2.2) {
    // Guides draw in from the right, staggered, while sliding up into place.
    const settle = 6 * (1 - outCubic(prog(t, 2.4, 3.15)));
    GUIDES.forEach((gy, i) => {
      const len = W * outCubic(prog(t, 2.42 + i * 0.05, 2.7 + i * 0.12));
      if (len <= 0) return;
      ctx.beginPath();
      ctx.moveTo(W - len, gy + settle);
      ctx.lineTo(W, gy + settle);
      ctx.stroke();
    });

    // The curve rides on the band (it brakes with it) and grows outward from
    // each extremum until the arcs join.
    const half = (CURVE_LAMBDA / 4) * outCubic(prog(t, 2.2, 3.4));
    const k = (2 * Math.PI) / CURVE_LAMBDA;
    // The wave slowly loses height while it drifts (crest 123→~135px by
    // 4.72s), then flattens faster into the cut (crest ~162px at 5.1s).
    const ease = prog(t, 3.4, 4.72) * 0.1 + inCubic(prog(t, 4.72, 5.2)) * 0.2;
    const amp = CURVE_AMP * (1 - ease);
    const mid = CURVE_MID + 10 * SY * (ease / 0.3);
    const yAt = (wx: number) => mid - amp * Math.sin(k * wx);
    const stemA = outCubic(prog(t, 2.55, 2.8));
    const first = Math.floor((scroll - CURVE_LAMBDA) / (CURVE_LAMBDA / 2));
    for (let n = first; ; n++) {
      const ex = CURVE_LAMBDA / 4 + (n * CURVE_LAMBDA) / 2;
      const sx = ex - scroll;
      if (sx - half > W) break;
      if (sx + half < 0) continue;
      if (half > 0.5) {
        ctx.beginPath();
        let started = false;
        for (let wx = ex - half; wx <= ex + half + 0.01; wx += 2.5) {
          const x = wx - scroll;
          if (!started) {
            ctx.moveTo(x, yAt(wx));
            started = true;
          } else ctx.lineTo(x, yAt(wx));
        }
        ctx.stroke();
      }
      if (stemA > 0) {
        const ey = yAt(ex);
        const crest = ey < CY;
        const base = crest ? top : bot;
        ctx.globalAlpha = stemA;
        ctx.beginPath();
        ctx.moveTo(sx, base);
        ctx.lineTo(sx, base + (ey - base) * stemA);
        ctx.stroke();
        ctx.fillStyle = C.dot;
        dot(ctx, sx, base + (ey - base) * stemA, 2);
        ctx.globalAlpha = 1;
      }
    }
  }

  // ---- Busy comb: drifts at the resting speed, not with the band's whips.
  const comb = combAt(t);
  const wipe = wipeAt(t);
  if (comb > 0 && wipe < W + 30) {
    const kb = (2 * Math.PI) / COMB_LAMBDA;
    const i0 = Math.floor(drift / STEP) - 1;
    const i1 = Math.ceil((drift + W) / STEP) + 1;
    ctx.fillStyle = C.dot;
    for (let i = i0; i <= i1; i++) {
      const wx = i * STEP;
      const x = wx - drift;
      const s = Math.sin(kb * wx);
      const up = s >= 0;
      // Stems drop over the last 24 units before the wipe reaches them.
      const g = comb * outCubic(clamp01((x - wipe) / 24));
      if (g <= 0) continue;
      const reach = up ? COMB_UP : COMB_DOWN;
      const amp = (reach * (0.7 + 0.3 * hash(i)) * Math.abs(s) + 5) * g;
      const y0 = up ? top : bot;
      const y1 = up ? top - amp : bot + amp;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.stroke();
      dot(ctx, x, y1);
    }
  }

  // ---- Side rows: their own speeds, so they slide against the band.
  const r = rowsAt(t);
  if (r > 0) {
    const rh = BAND * r;
    const whip = scroll - drift;
    drawRow(ctx, UPPER, drift + whip * 1.3 + 140, top - rh, rh);
    drawRow(ctx, LOWER, drift * 0.9 + whip * 0.6 + 260, bot, rh);
  }

  // ---- The band, on top.
  drawRow(ctx, MAIN, scroll, top, BAND);

  // Clean-state dots sit on the band edge, over it.
  const stemA = t >= 2.2 ? outCubic(prog(t, 2.55, 2.8)) : 0;
  if (stemA > 0) {
    ctx.fillStyle = C.dot;
    ctx.globalAlpha = stemA;
    const first = Math.floor((scroll - CURVE_LAMBDA) / (CURVE_LAMBDA / 2));
    for (let n = first; ; n++) {
      const sx = CURVE_LAMBDA / 4 + (n * CURVE_LAMBDA) / 2 - scroll;
      if (sx > W + 4) break;
      if (sx < -4) continue;
      dot(ctx, sx, ((n % 2) + 2) % 2 === 0 ? top : bot, 2);
    }
    ctx.globalAlpha = 1;
  }
}

export default function CyclesBand({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let t = 0;
    const paint = () => {
      const scale = canvas.width / W;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw(ctx, t % LOOP);
    };
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      paint();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 4.2; // a still of the clean state
      fit();
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      if (last) t = (t + Math.min(0.05, (now - last) / 1000)) % LOOP;
      last = now;
      paint();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(raf);
        last = 0;
        if (e.isIntersecting) raf = requestAnimationFrame(tick);
      },
      { threshold: 0.1 },
    );
    io.observe(canvas);
    fit();
    return () => {
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`block h-full w-full ${className}`} />;
}
