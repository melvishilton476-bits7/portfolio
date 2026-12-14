"use client";

import HeroFaceGL from "./HeroFaceGL";
import HeroHalo from "./HeroHalo";

/**
 * The hero's centre piece: the illustrated face in WebGL (HeroFaceGL), in
 * flat colours with a solid back of the head, under the halo ring.
 *
 * The other figures tried here (the drawn head, the eyeball, the layered
 * face) still live in HeroHead, HeroEye and HeroFace, but aren't shown.
 */
export default function HeroFigure() {
  return (
    <>
      <HeroFaceGL
        flat
        full
        className="pointer-events-none absolute left-1/2 top-[30%] z-[1] aspect-[1790/1310] h-[26%] -translate-x-1/2"
      />
      {/* Placed with left/top calc, not translate: see HeroHalo. */}
      <HeroHalo className="pointer-events-none absolute left-[calc(50%-15.75%)] top-[calc(50%-28%-36px)] h-[56%] w-[31.5%]" />
    </>
  );
}
