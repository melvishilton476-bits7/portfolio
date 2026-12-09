"use client";

import ZenxoPreRunCard, { PRE_RUN_RATIO } from "@/components/case/ZenxoPreRunCard";
import ZenxoRunningCard, { RUNNING_RATIO } from "@/components/case/ZenxoRunningCard";

/** LAB — the two live cards from the real case study, stacked in the column. */
export default function MotionCards() {
  const cards = [
    { r: PRE_RUN_RATIO, v: <ZenxoPreRunCard />, cap: "Nothing is running, so nothing moves. Orange sits on the primary action only." },
    { r: RUNNING_RATIO, v: <ZenxoRunningCard />, cap: "Each stage is named as it completes: a slow run and a stuck run look different." },
  ];
  return (
    <div className="mt-8 flex flex-col gap-10">
      {cards.map((c) => (
        <figure key={c.cap} className="m-0">
          <div className="flex justify-center bg-[#f7f7f5] px-6 py-12">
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
