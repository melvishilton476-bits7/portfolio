"use client";

import ZenxoPreRunCard, { PRE_RUN_RATIO } from "@/components/case/ZenxoPreRunCard";
import ZenxoRunningCard, { RUNNING_RATIO } from "@/components/case/ZenxoRunningCard";

/** LAB — the two live cards from the real case study, side by side on grey boxes, white plates off. */
export default function MotionCards() {
  const cards = [
    { r: PRE_RUN_RATIO, v: <ZenxoPreRunCard plate={false} still />, cap: "Not running yet, so it stays still." },
    { r: RUNNING_RATIO, v: <ZenxoRunningCard plate={false} />, cap: "Each stage is named as it finishes." },
  ];
  return (
    <div className="mt-8 grid grid-cols-1 gap-x-4 gap-y-10 md:grid-cols-2">
      {cards.map((c) => (
        <figure key={c.cap} className="m-0 flex flex-col">
          <div className="flex flex-1 justify-center bg-[#f7f7f5] h-full items-center px-6 py-10">
            <div className="relative w-full max-w-[420px]" style={{ aspectRatio: String(c.r) }}>
              {c.v}
            </div>
          </div>
          <figcaption className="mt-2 text-[15px] leading-[22.5px] text-[#32404f]/55">{c.cap}</figcaption>
        </figure>
      ))}
    </div>
  );
}
