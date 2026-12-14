"use client";

import { useEffect, useId, useRef } from "react";
import { headLook } from "./headLook";

/**
 * The third hero figure: the cartoon face from Figma (MY_PORTFOLIO, node
 * 1063:1180), public/hero/face3.svg, doing the head's fake 3D turn.
 *
 * The SVG is 668 traced shapes with no layer names, so it's loaded as text
 * and each shape is sorted onto a depth layer by where it sits (see DEPTH),
 * which gives the turn real parallax. The skin browns are lightened a touch on the way in, and the
 * Figma frame's dark backdrop is dropped. Same idle loop, blink (the eyes
 * squash shut) and stepped line boil with grain as the head. Reduced motion:
 * still, front facing.
 */

const SRC = "/hero/face3.svg";
const VIEW = { x: 130, y: 370, w: 1790, h: 1310 };
// Depth layers (option 1: true parallax). Every shape is sorted onto one by
// where its centre sits (boxes measured off the drawing, in its units), and
// each layer slides by its depth when the face turns: the eyes are nearest,
// then the brows and mouth, the face, the hair; the ears sit behind the head
// and slide the other way, against the turn. (The ear lines sit on the silhouette, so they stay
// drawn over it.) The big silhouette is the reference plane.
type Layer = "ears" | "hair" | "face" | "chin" | "mouth" | "brows";
const DEPTH: Record<Layer | "eye" | "pupil", number> = {
  ears: -0.22, // small: the ear texture sits near the silhouette edge
  hair: 0.2,
  face: 0.42,
  chin: 0.55,
  mouth: 0.72,
  brows: 0.82,
  eye: 1,
  pupil: 1.3,
};
const LAYERS: Layer[] = ["ears", "hair", "face", "chin", "mouth", "brows"];
const EYES = [
  { x0: 680, x1: 1000, y0: 1020, y1: 1220, cy: 1120 },
  { x0: 1100, x1: 1400, y0: 1020, y1: 1220, cy: 1116 },
];
const UNIT = { x: 115, y: 72 }; // shift at depth 1, full turn

function layerOf(cx: number, cy: number): Layer {
  if (cx < 450 || cx > 1560) return "ears"; // ear lines and the earring
  if (cy >= 925 && cy < 1025 && cx > 660 && cx < 1410) return "brows";
  if (cy >= 1260 && cy < 1470) return "mouth";
  if (cy >= 1500) return "chin";
  if (cy < 1000) return "hair";
  return "face";
}

const SEEDS = [3, 11, 27, 42];
const BOIL_FPS = 9;
const TILT_Y = 16;
const TILT_X = 10;

const IDLE: [number, number, number][] = [
  [0, 0, 1400],
  [-0.8, 0.05, 1300],
  [0.8, 0.1, 1500],
  [0.1, -0.6, 1100],
  [0, 0, 1800],
];

/** Lighten the skin browns a little; leave the gold, the ink and the cream. */
export function lighten(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const skin = r > 150 && g >= 85 && g <= 160 && b < 130 && r - b > 50;
  if (!skin) return hex;
  const k = 0.2; // 20% toward a warm light
  const mix = (c: number, t: number) => Math.round(c + (t - c) * k);
  return `rgb(${mix(r, 255)},${mix(g, 236)},${mix(b, 220)})`;
}

const inBox = (b: DOMRect, x0: number, x1: number, y0: number, y1: number) => {
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
  return cx > x0 && cx < x1 && cy > y0 && cy < y1;
};

export default function HeroFace({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const layerRefs = useRef<Partial<Record<Layer, SVGGElement | null>>>({});
  const eyeRefs = useRef<(SVGGElement | null)[]>([]);
  const pupilRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    let cancelled = false;
    let stop = () => {};
    (async () => {
      const text = await (await fetch(SRC)).text();
      if (cancelled) return;
      const doc = new DOMParser().parseFromString(text, "image/svg+xml");
      const head = headRef.current;
      if (!head) return;
      head.replaceChildren();
      Object.values(layerRefs.current).forEach((g) => g?.replaceChildren());
      eyeRefs.current.forEach((g) => g?.replaceChildren());
      pupilRefs.current.forEach((g) => g?.replaceChildren());

      // Everything goes into the head first so getBBox works, then sorts.
      const paths = [...doc.querySelectorAll("path")];
      for (const p of paths) {
        const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
        el.setAttribute("d", p.getAttribute("d") ?? "");
        const fill = p.getAttribute("fill") ?? "#000";
        el.setAttribute("fill", fill.startsWith("#") ? lighten(fill) : fill);
        head.appendChild(el);
      }
      for (const el of [...head.children] as SVGPathElement[]) {
        const bb = el.getBBox();
        if (bb.width > 1500) continue; // the silhouette: the reference plane
        const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2;
        const i = EYES.findIndex((e) => cx > e.x0 && cx < e.x1 && cy > e.y0 && cy < e.y1);
        if (i >= 0) {
          const f = el.getAttribute("fill") ?? "";
          const dark = f.startsWith("#") && parseInt(f.slice(1, 3), 16) < 0x40;
          (dark ? pupilRefs.current[i] : eyeRefs.current[i])?.appendChild(el);
        } else {
          layerRefs.current[layerOf(cx, cy)]?.appendChild(el);
        }
      }
      stop = animate();
    })();

    function animate() {
      const wrap = wrapRef.current, ink = inkRef.current;
      if (!wrap || !ink) return () => {};
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

      let tx = 0, ty = 0, x = 0, y = 0;
      let lastMove = -Infinity, idleStep = 0, idleUntil = 0;
      let blinkUntil = 0, nextBlink = performance.now() + 2500;
      let boil = 0, nextBoil = 0, raf = 0, on = false;

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = wrap.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.45)));
        ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.45)));
        lastMove = performance.now();
      };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (now - lastMove > 3500 && now > idleUntil) {
          const [ix, iy, dur] = IDLE[idleStep % IDLE.length];
          tx = ix; ty = iy; idleUntil = now + dur; idleStep++;
        }
        x += (tx - x) * 0.09;
        y += (ty - y) * 0.09;
        headLook.x = x;
        headLook.y = y;

        wrap.style.transform = `perspective(700px) rotateY(${x * TILT_Y}deg) rotateX(${-y * TILT_X}deg)`;
        const at = (d: number) => `translate(${x * UNIT.x * d} ${y * UNIT.y * d})`;
        LAYERS.forEach((l) => layerRefs.current[l]?.setAttribute("transform", at(DEPTH[l])));

        if (now > nextBlink) {
          blinkUntil = now + 130;
          nextBlink = now + 2600 + Math.random() * 3200;
        }
        const shut = now < blinkUntil;
        EYES.forEach(({ cy }, i) => {
          const g = eyeRefs.current[i]?.parentElement;
          if (g) {
            const squash = shut ? ` translate(0 ${cy}) scale(1 0.08) translate(0 ${-cy})` : "";
            g.setAttribute("transform", `${at(DEPTH.eye)}${squash}`);
          }
          pupilRefs.current[i]?.setAttribute("transform", at(DEPTH.pupil - DEPTH.eye));
        });

        if (now > nextBoil) {
          boil = (boil + 1) % SEEDS.length;
          ink.setAttribute("filter", `url(#${uid}-b${boil})`);
          nextBoil = now + 1000 / BOIL_FPS;
        }
      };

      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(frame); }
        else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
      });
      io.observe(wrap);
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => {
        io.disconnect();
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
      };
    }

    return () => {
      cancelled = true;
      stop();
    };
  }, [uid]);

  return (
    <div ref={wrapRef} className={`will-change-transform ${className}`}>
      <svg
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
        className="block h-full w-full overflow-visible"
        role="img"
        aria-label="Illustrated face of Melvis"
      >
        <defs>
          {SEEDS.map((seed, n) => (
            <filter key={seed} id={`${uid}-b${n}`} x="-5%" y="-5%" width="110%" height="110%">
              {/* Same boil and grain as the head, scaled to this drawing's
                  bigger units (~2.5x). */}
              <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="2" seed={seed} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="24" xChannelSelector="R" yChannelSelector="G" result="d" />
              <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="1" seed={seed + 50} result="g" />
              <feColorMatrix in="g" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.6" result="gg" />
              <feComposite in="gg" in2="d" operator="in" result="gi" />
              <feBlend in="gi" in2="d" mode="soft-light" />
            </filter>
          ))}
        </defs>
        <g ref={inkRef} filter={`url(#${uid}-b0)`}>
          <g ref={headRef} />
          {LAYERS.map((l) => (
            <g key={l} ref={(el) => { layerRefs.current[l] = el; }} />
          ))}
          {EYES.map((_, i) => (
            <g key={i}>
              <g ref={(el) => { eyeRefs.current[i] = el; }} />
              <g ref={(el) => { pupilRefs.current[i] = el; }} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
