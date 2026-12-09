"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * LAB — the Rachel-Chen-style chrome round the preview: a breadcrumb in the
 * top-left corner and a fixed list of sections down the left edge, the one
 * being read marked in orange with a small dot. Desktop only, like hers.
 */
const ORANGE = "#e65f2e";

export default function Toc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);

  return (
    <>
      <p className="fixed left-6 top-6 z-40 hidden text-[15px] leading-[22.5px] lg:block">
        <Link href="/" className="text-[#32404f]/40 transition-colors hover:text-[#32404f]">
          ← Work
        </Link>
        <span className="text-[#32404f]/25"> / </span>
        <span className="text-[#32404f]">Zenxo</span>
      </p>
      <nav aria-label="Sections" className="fixed left-6 top-[245px] z-40 hidden lg:block">
        <ul className="m-0 flex list-none flex-col p-0">
          {items.map((i) => {
            const on = i.id === active;
            return (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  className="relative block text-[15px] leading-[27px] transition-colors"
                  style={{ color: on ? ORANGE : "rgba(50,64,79,0.4)" }}
                >
                  {on ? <span aria-hidden className="absolute -left-3 top-1/2 size-[4px] -translate-y-1/2" style={{ background: ORANGE }} /> : null}
                  {i.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
