"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Zenxo's AI chat mascot, live rather than recorded.
 *
 * From the ZenxoUI file: a rounded square face with two pill eyes, sitting
 * in a warm orange-to-yellow glow.
 * - Idle: dark face, glowing white eyes, the glow drifts slowly; it blinks
 *   now and then.
 * - Pointer over it: the eyes brighten, the halo swells, and the eyes follow
 *   the pointer.
 * - Click / tap: a wink (the right eye becomes a "<").
 * Reduced motion: no drift, no blinking, no eye tracking.
 */
export default function ZenxoMascot() {
  const stage = useRef<HTMLDivElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [awake, setAwake] = useState(false);
  const [blink, setBlink] = useState(false);
  const [wink, setWink] = useState(false);
  const [calm, setCalm] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCalm(reduce);
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 140);
        next();
      }, 2200 + Math.random() * 2600);
    };
    next();
    return () => clearTimeout(t);
  }, []);

  const onMove = (e: React.PointerEvent) => {
    if (calm || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    setLook({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
  };

  const onTap = () => {
    setWink(true);
    setTimeout(() => setWink(false), 650);
  };

  const eyeShift = `translate(${look.x * 6}%, ${look.y * 5}%)`;
  const eyeBase = `absolute top-1/2 h-[34%] w-[16%] rounded-full transition-[background-color,box-shadow] duration-300`;
  const eyeColor = awake ? "bg-white shadow-[0_0_12px_3px_rgba(255,255,255,0.85)]" : "bg-white shadow-[0_0_8px_1px_rgba(255,255,255,0.7)]";

  return (
    <div
      ref={stage}
      role="img"
      aria-label="Zenxo chat mascot. Hover and it watches you, click to make it wink."
      onPointerEnter={() => setAwake(true)}
      onPointerLeave={() => {
        setAwake(false);
        setLook({ x: 0, y: 0 });
      }}
      onPointerMove={onMove}
      onPointerDown={onTap}
      className="absolute inset-0 cursor-pointer select-none [container-type:size]"
    >
      {/* The halo: two warm blobs, blurred, drifting. */}
      <div
        aria-hidden
        className={`absolute left-1/2 top-1/2 size-[62cqh] -translate-x-1/2 -translate-y-1/2 transition-transform duration-500 ease-out ${awake ? "scale-[1.18]" : "scale-100"}`}
      >
        <div className={`absolute inset-0 rounded-full bg-[radial-gradient(circle,#ff7a3d_0%,#ffb347_45%,rgba(255,214,90,0)_70%)] blur-[6cqh] ${calm ? "" : "animate-[zx-drift_6s_ease-in-out_infinite]"}`} />
        <div className={`absolute inset-[12%] translate-x-[18%] translate-y-[10%] rounded-full bg-[radial-gradient(circle,#ffd85a_0%,rgba(255,216,90,0)_70%)] blur-[5cqh] ${calm ? "" : "animate-[zx-drift_7s_ease-in-out_infinite_reverse]"}`} />
      </div>

      {/* The face. */}
      <div
        className={`absolute left-1/2 top-1/2 size-[38cqh] -translate-x-1/2 -translate-y-1/2 rounded-[18%] transition-[background-color,box-shadow,transform] duration-300 ${
          "bg-[#444444] shadow-[0_8px_24px_-10px_rgba(0,0,0,0.35)]"
        } ${wink ? "scale-[0.96]" : ""}`}
      >
        <div className="absolute inset-0 transition-transform duration-150 ease-out" style={{ transform: eyeShift }}>
          <span
            className={`${eyeBase} ${eyeColor} left-[14%] origin-center`}
            style={{ transform: `translateY(-50%) scaleY(${blink ? 0.12 : 1})`, transition: "transform 120ms, background-color 300ms, box-shadow 300ms" }}
          />
          {wink ? (
            <svg viewBox="0 0 20 20" className="absolute right-[10%] top-1/2 h-[30%] -translate-y-1/2" aria-hidden>
              <path d="M15 4 L6 10 L15 16" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <span
              className={`${eyeBase} ${eyeColor} right-[11.5%]`}
              style={{ transform: `translateY(-50%) scaleY(${blink ? 0.12 : 1})`, transition: "transform 120ms, background-color 300ms, box-shadow 300ms" }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
