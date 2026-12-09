"use client";

import { useEffect, useId, useRef } from "react";
import { EYE_L_D, EYE_R_D, HEAD_D } from "./headPaths";
import { headLook } from "./headLook";

/**
 * The hero's head: a flat ink silhouette that fakes a 3D turn toward the
 * cursor, with a hand-drawn line boil and grain.
 *
 * The fake: the whole drawing tilts a little in CSS perspective (so the far
 * side foreshortens), and inside it the eye-holes slide further than the
 * outline, the parallax that makes a flat shape read as turning. Pupils ride
 * inside the eye-holes (clipped to them) and track the cursor too.
 *
 * With no cursor (touch screens) or after a few still seconds, it runs an idle
 * loop: glances left and right, a look up, back to centre. It blinks now and
 * then either way.
 *
 * The boil: a few displacement filters with different noise seeds, swapped at
 * ~9fps; each also lays a fine grain over the ink. Runs only while on screen.
 * Reduced motion: a still, front-facing head, textured, no boil.
 */

// Palette: the hands' pink skin and cream (see Hand.tsx) for the head and
// eyes, black for the pupils' rings; the gold stud is the one exception.
const HEAD = "#F0B8B4"; // soft pastel pink skin
const LINE = "#171717"; // the pupils' rings
const PAPER = "#F8E8D9"; // the eyes, and the pupils' centres
// A very light hairline round each eye-hole, a shade under the skin (~0.6px
// at hero size: 9 drawing units).
const EYE_LINE = "#DDA09B";
const GOLD = "#e0ac3e";
const SEEDS = [3, 11, 27, 42];
const BOIL_FPS = 9;

// Eye centres in the drawing's units, for the pupils and the blink.
const EYES = [
  { d: EYE_L_D, cx: 500, cy: 593 },
  { d: EYE_R_D, cx: 756, cy: 598 },
];

// How far each layer moves at full turn (drawing units / degrees).
const TILT_Y = 16; // left-right turn
const TILT_X = 10; // up-down nod
const HEAD_SHIFT = { x: 14, y: 10 };
const EYES_SHIFT = { x: 46, y: 30 };
// Pupils are big rings (dark disc, light centre), so they have less room to roam.
const PUPIL_SHIFT = { x: 34, y: 14 };

// Idle loop: where to look, and for how long (ms).
const IDLE: [number, number, number][] = [
  [0, 0, 1400],
  [-0.8, 0.05, 1300],
  [0.8, 0.1, 1500],
  [0.1, -0.6, 1100],
  [0, 0, 1800],
];

export default function HeroHead({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const pupilRefs = useRef<(SVGGElement | null)[]>([]);
  const lidRefs = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const ink = inkRef.current;
    const head = headRef.current;
    const eyes = eyesRef.current;
    if (!wrap || !ink || !head || !eyes) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0, ty = 0; // target look, -1..1
    let x = 0, y = 0; // eased look
    let lastMove = -Infinity;
    let idleStep = 0, idleUntil = 0;
    let blinkUntil = 0, nextBlink = performance.now() + 2500;
    let boil = 0, nextBoil = 0;
    let raf = 0, on = false;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = wrap.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      // Normalise against the viewport so it turns before the cursor is on it.
      tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.45)));
      ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.45)));
      lastMove = performance.now();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);

      // Idle after 3.5s of no mouse, or always on touch.
      if (now - lastMove > 3500) {
        if (now > idleUntil) {
          const [ix, iy, dur] = IDLE[idleStep % IDLE.length];
          tx = ix; ty = iy; idleUntil = now + dur; idleStep++;
        }
      }

      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      headLook.x = x; // shared with the halo, which follows the head
      headLook.y = y;

      wrap.style.transform = `perspective(700px) rotateY(${x * TILT_Y}deg) rotateX(${-y * TILT_X}deg)`;
      head.setAttribute("transform", `translate(${x * HEAD_SHIFT.x} ${y * HEAD_SHIFT.y})`);
      eyes.setAttribute("transform", `translate(${x * EYES_SHIFT.x} ${y * EYES_SHIFT.y})`);
      pupilRefs.current.forEach((p) => {
        if (!p) return;
        p.setAttribute("transform", `translate(${x * PUPIL_SHIFT.x} ${y * PUPIL_SHIFT.y})`);
      });

      // Blink: squash the eye-holes shut for a beat.
      if (now > nextBlink) {
        blinkUntil = now + 130;
        nextBlink = now + 2600 + Math.random() * 3200;
      }
      const shut = now < blinkUntil;
      lidRefs.current.forEach((g, i) => {
        if (!g) return;
        const { cy } = EYES[i];
        g.setAttribute("transform", shut ? `translate(0 ${cy}) scale(1 0.08) translate(0 ${-cy})` : "");
      });

      // Boil, stepped.
      if (now > nextBoil) {
        boil = (boil + 1) % SEEDS.length;
        ink.setAttribute("filter", `url(#${uid}-b${boil})`);
        nextBoil = now + 1000 / BOIL_FPS;
      }
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        raf = requestAnimationFrame(frame);
      } else if (!e.isIntersecting && on) {
        on = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(wrap);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [uid]);

  return (
    <div ref={wrapRef} className={`will-change-transform ${className}`}>
      <svg viewBox="270 100 705 930" className="block h-full w-full overflow-visible" role="img" aria-label="Illustrated head of Melvis">
        <defs>
          {SEEDS.map((seed, n) => (
            <filter key={seed} id={`${uid}-b${n}`} x="-5%" y="-5%" width="110%" height="110%">
              {/* Line boil: a fine noise field nudging the edges. */}
              <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed={seed} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d" />
              {/* Grain over the ink, reseeded with the boil so it crawls. */}
              <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed={seed + 50} result="g" />
              <feColorMatrix in="g" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.6" result="gg" />
              <feComposite in="gg" in2="d" operator="in" result="gi" />
              <feBlend in="gi" in2="d" mode="soft-light" />
            </filter>
          ))}
          {EYES.map((e, i) => (
            <clipPath key={i} id={`${uid}-eye${i}`}>
              <path d={e.d} />
            </clipPath>
          ))}
        </defs>

        <g ref={inkRef} filter={`url(#${uid}-b0)`}>
          <g ref={headRef}>
            <path d={HEAD_D} fill={HEAD} />
            {/* A small gold stud on the right lobe, slightly askew. */}
            <rect x={884} y={664} width={36} height={44} rx={3} fill={GOLD} transform="rotate(-8 902 686)" />
          </g>
          {/* The eyes ride further than the outline: the turn. */}
          <g ref={eyesRef}>
            {EYES.map((e, i) => (
              <g key={i} ref={(el) => { lidRefs.current[i] = el; }}>
                <path d={e.d} fill={PAPER} stroke={EYE_LINE} strokeWidth={9} strokeLinejoin="round" />
                <g clipPath={`url(#${uid}-eye${i})`}>
                  {/* A ring pupil: dark disc, hollow light centre. */}
                  <g ref={(el) => { pupilRefs.current[i] = el; }}>
                    <circle cx={e.cx} cy={e.cy + 2} r={52} fill={LINE} />
                    <ellipse cx={e.cx - 2} cy={e.cy} rx={21} ry={26} fill={PAPER} />
                  </g>
                </g>
              </g>
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
