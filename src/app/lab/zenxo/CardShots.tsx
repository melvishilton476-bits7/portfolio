"use client";

import ZenxoCardShot, { CARD_RATIO } from "@/components/case/ZenxoCardShot";

/** LAB — the real case study's card shots (the after one draws its live
 *  curve), stacked in the column. On the grey box like every other visual, with the card's own white plate turned off. */
export default function CardShots() {
  const cards = [
    { which: "before", src: "/case/zenxo/card/before.svg", alt: "The old strategy card", cap: "Before" },
    { which: "after", src: "/case/zenxo/card/after.svg", alt: "The redesigned strategy card, its cumulative curve drawing on", cap: "After" },
  ] as const;
  return (
    <div className="mt-6 flex flex-col gap-10">
      {cards.map((c) => (
        <figure key={c.which} className="m-0">
          <div className="flex justify-center bg-[#f7f7f5] px-6 py-12">
            <div className="relative w-full max-w-[400px]" style={{ aspectRatio: String(CARD_RATIO[c.which]) }}>
              <ZenxoCardShot which={c.which} curve={c.which === "after"} src={c.src} alt={c.alt} plate={false} />
            </div>
          </div>
          <figcaption className="mt-2 text-[15px] leading-[22.5px] text-[#32404f]/55">{c.cap}</figcaption>
        </figure>
      ))}
    </div>
  );
}
