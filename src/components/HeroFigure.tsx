"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import HeroHead from "./HeroHead";
import HeroEye from "./HeroEye";
import HeroFace from "./HeroFace";
import HeroFaceGL from "./HeroFaceGL";
import HeroHalo from "./HeroHalo";

type Pick = "head" | "eye" | "face" | "3d" | "3d-flat" | "3d-full";
const KEY = "hero-figure";

/**
 * The hero's centre piece, with a small switch to compare the two options:
 * the head (HeroHead) or the eyeball (HeroEye). The choice is remembered in
 * localStorage. The halo rides with either: above the head like a halo, or
 * round the middle of the eyeball like the ring round a planet.
 */
export default function HeroFigure() {
  const [pick, setPick] = useState<Pick>("head");
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "eye" || saved === "head" || saved === "face" || saved === "3d" || saved === "3d-flat" || saved === "3d-full") setPick(saved);
  }, []);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const choose = (p: Pick) => {
    setPick(p);
    localStorage.setItem(KEY, p);
  };

  return (
    <>
      {pick === "head" ? (
        <HeroHead className="pointer-events-none absolute left-1/2 top-1/2 z-[1] aspect-[705/930] h-[32%] -translate-x-1/2 -translate-y-1/2" />
      ) : pick === "3d" ? (
        <HeroFaceGL className="pointer-events-none absolute left-1/2 top-[30%] z-[1] aspect-[1790/1310] h-[26%] -translate-x-1/2" />
      ) : pick === "3d-full" ? (
        <HeroFaceGL flat full className="pointer-events-none absolute left-1/2 top-[30%] z-[1] aspect-[1790/1310] h-[26%] -translate-x-1/2" />
      ) : pick === "3d-flat" ? (
        <HeroFaceGL flat className="pointer-events-none absolute left-1/2 top-[30%] z-[1] aspect-[1790/1310] h-[26%] -translate-x-1/2" />
      ) : pick === "face" ? (
        <HeroFace className="pointer-events-none absolute left-1/2 top-[30%] z-[1] aspect-[1790/1310] h-[26%] -translate-x-1/2" />
      ) : (
        <HeroEye className="pointer-events-none absolute left-1/2 top-[27%] z-[1] aspect-[950/920] h-[22%] -translate-x-1/2" />
      )}
      {/* Placed with left/top calc, not translate: see HeroHalo. */}
      <HeroHalo
        key={pick}
        className="pointer-events-none absolute left-[calc(50%-15.75%)] top-[calc(50%-28%-36px)] h-[56%] w-[31.5%]"
      />

      {mounted && createPortal(
      <div role="group" aria-label="Hero figure" className="fixed left-4 top-4 z-[60] flex gap-1 rounded-full border border-[#171717]/10 bg-white p-0.5">
        {(["head", "eye", "face", "3d", "3d-flat", "3d-full"] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={pick === p}
            onClick={() => choose(p)}
            className={`type-caption rounded-full px-2.5 py-0.5 capitalize transition-colors duration-200 ${
              pick === p ? "bg-[#171717] text-white" : "text-ink-muted hover:text-ink"
            }`}
          >
            {p === "3d" ? "3D" : p === "3d-flat" ? "3D flat" : p === "3d-full" ? "3D full" : p}
          </button>
        ))}
      </div>,
      document.body,
      )}
    </>
  );
}
