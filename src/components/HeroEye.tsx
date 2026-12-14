"use client";

import { useEffect, useId, useRef } from "react";
import { BALL_D, FLECK_D, GLINT_D, IRIS_D, PUPIL_D } from "./eyePaths";
import { headLook } from "./headLook";

/**
 * The hero eyeball: the Figma eyeball (node 1061:685) looking round, the same
 * fake 3D turn as the head. The ball tilts a little in CSS perspective; the
 * iris rolls further across it (clipped to the ball, so it can't slide off);
 * the pupil rolls a touch further than the iris; the glint stays almost
 * still, the way a reflection does, so it slides across the pupil. Now and
 * then the pupil dilates and settles. No cursor, or a few still seconds: the
 * idle glance loop. Same stepped line boil and grain as the head. Reduced
 * motion: still, looking straight out.
 */

const IRIS_C = { x: 1290, y: 860 }; // iris centre, drawing units
const SEEDS = [3, 11, 27, 42];
const BOIL_FPS = 9;

const TILT_Y = 18;
const TILT_X = 12;
const BALL_SHIFT = { x: 14, y: 10 };
const IRIS_SHIFT = { x: 150, y: 110 };
const PUPIL_SHIFT = { x: 40, y: 30 }; // on top of the iris
const GLINT_SHIFT = { x: -30, y: -20 }; // counter, against the roll

const IDLE: [number, number, number][] = [
  [0, 0.25, 1400], // its rest look, a little down: the drawing's iris sits high
  [-0.8, 0.3, 1300],
  [0.8, 0.2, 1500],
  [0.1, -0.5, 1100],
  [0, 0.25, 1800],
];

export default function HeroEye({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<SVGGElement>(null);
  const ballRef = useRef<SVGGElement>(null);
  const irisRef = useRef<SVGGElement>(null);
  const pupilRef = useRef<SVGGElement>(null);
  const glintRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current, ink = inkRef.current, ball = ballRef.current;
    const iris = irisRef.current, pupil = pupilRef.current, glint = glintRef.current;
    if (!wrap || !ink || !ball || !iris || !pupil || !glint) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0, ty = 0.25, x = 0, y = 0.25;
    let lastMove = -Infinity, idleStep = 0, idleUntil = 0;
    let dil = 1, dilTarget = 1, nextDil = performance.now() + 3000;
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

      // Pupil breathing: dilate, then settle back.
      if (now > nextDil) {
        dilTarget = dilTarget === 1 ? 1.22 : 1;
        nextDil = now + (dilTarget === 1 ? 2800 + Math.random() * 3000 : 700);
      }
      dil += (dilTarget - dil) * 0.08;

      wrap.style.transform = `perspective(700px) rotateY(${x * TILT_Y}deg) rotateX(${-y * TILT_X}deg)`;
      ball.setAttribute("transform", `translate(${x * BALL_SHIFT.x} ${y * BALL_SHIFT.y})`);
      // The iris foreshortens as it rolls toward the rim.
      const sx = 1 - Math.abs(x) * 0.14, sy = 1 - Math.abs(y) * 0.14;
      const ix = IRIS_C.x + x * IRIS_SHIFT.x, iy = IRIS_C.y + y * IRIS_SHIFT.y;
      iris.setAttribute("transform", `translate(${ix} ${iy}) scale(${sx} ${sy}) translate(${-IRIS_C.x} ${-IRIS_C.y})`);
      pupil.setAttribute(
        "transform",
        `translate(${x * PUPIL_SHIFT.x} ${y * PUPIL_SHIFT.y}) translate(${IRIS_C.x} ${IRIS_C.y}) scale(${dil}) translate(${-IRIS_C.x} ${-IRIS_C.y})`,
      );
      glint.setAttribute("transform", `translate(${x * GLINT_SHIFT.x} ${y * GLINT_SHIFT.y})`);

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
  }, [uid]);

  return (
    <div ref={wrapRef} className={`will-change-transform ${className}`}>
      <svg viewBox="805 520 950 920" className="block h-full w-full overflow-visible" role="img" aria-label="Illustrated eyeball">
        <defs>
          {SEEDS.map((seed, n) => (
            <filter key={seed} id={`${uid}-b${n}`} x="-14%" y="-14%" width="128%" height="128%">
              {/* Line boil: stronger than the head's, since the eye renders
                  smaller and its edges are the drawing. It sits at ~46px on the
                  home page, where anything under ~3px of wobble is invisible,
                  so the scale is set for that size. Every part (ball,
                  iris, fleck, pupil, glint) goes through it together. */}
              <feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed={seed} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="64" xChannelSelector="R" yChannelSelector="G" result="d" />
              {/* Texture: soft-light grain does nothing on white, so the ball
                  takes a multiplied paper grain (light greys only) and the
                  colours keep the head's soft-light speckle on top. */}
              <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="1" seed={seed + 50} result="g" />
              <feColorMatrix in="g" type="matrix" values="0.3 0 0 0 0.78  0.3 0 0 0 0.78  0.3 0 0 0 0.78  0 0 0 0 1" result="paper" />
              <feComposite in="paper" in2="d" operator="in" result="pi" />
              <feBlend in="pi" in2="d" mode="multiply" result="m" />
              <feColorMatrix in="g" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 0.6" result="gg" />
              <feComposite in="gg" in2="m" operator="in" result="gi" />
              <feBlend in="gi" in2="m" mode="soft-light" />
            </filter>
          ))}
          <clipPath id={`${uid}-ball`}>
            <path d={BALL_D} />
          </clipPath>
        </defs>

        <g ref={inkRef} filter={`url(#${uid}-b0)`}>
          <g ref={ballRef}>
            {/* A hairline so the white ball holds on the white page. */}
            <path d={BALL_D} fill="#FEFEFE" stroke="#171717" strokeWidth={9} strokeLinejoin="round" />
            <g clipPath={`url(#${uid}-ball)`}>
              <g ref={irisRef}>
                <path d={IRIS_D} fill="#00B498" />
                <path d={FLECK_D} fill="#00B498" />
                <g ref={pupilRef}>
                  <path d={PUPIL_D} fill="#302E2F" />
                </g>
                <g ref={glintRef}>
                  <path d={GLINT_D} fill="#FEFEFE" />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}
