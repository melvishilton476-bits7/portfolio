"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Haulspace's fixed section list down the left edge. The same behaviour as the
 * Zenxo lab's table of contents (the section being read is marked in the brand
 * periwinkle, and a clicked one holds until the page stops moving), without
 * the breadcrumb, since a case study already has the site nav.
 *
 * It stays hidden until the hero has scrolled past: the hero plate is 1100px
 * wide and would sit under the list on a 1280px laptop. Below xl there is no
 * room beside the measure, so it is not shown at all.
 */
const ACCENT = "#8581ff";

export default function SideNav({ items }: { items: readonly { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [shown, setShown] = useState(false);
  const lock = useRef<number | null>(null);

  useEffect(() => {
    const first = document.getElementById(items[0]?.id ?? "");
    const pick = () => {
      // In once the first section's top reaches the middle of the screen.
      setShown(!!first && first.getBoundingClientRect().top <= window.innerHeight * 0.6);
      if (lock.current !== null) return;
      const line = window.innerHeight * 0.4;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      let id = items[0]?.id;
      for (const i of items) {
        const el = document.getElementById(i.id);
        if (el && el.getBoundingClientRect().top <= line) id = i.id;
      }
      setActive(atEnd ? items[items.length - 1]?.id : id);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, [items]);

  return (
    <nav
      aria-label="Sections"
      className="fixed left-6 top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-300 xl:block"
      style={{ opacity: shown ? 1 : 0, pointerEvents: shown ? "auto" : "none" }}
    >
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map((i) => {
          const on = i.id === active;
          return (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                aria-current={on ? "location" : undefined}
                onClick={() => {
                  setActive(i.id);
                  if (lock.current !== null) cancelAnimationFrame(lock.current);
                  let last = -1;
                  let still = 0;
                  const watch = () => {
                    still = window.scrollY === last ? still + 1 : 0;
                    last = window.scrollY;
                    lock.current = still > 12 ? null : requestAnimationFrame(watch);
                  };
                  lock.current = requestAnimationFrame(watch);
                }}
                className="relative block text-[14px] leading-[26px] transition-colors"
                style={{ color: on ? ACCENT : "rgba(50,64,79,0.4)" }}
              >
                {on ? (
                  <span aria-hidden className="absolute -left-3 top-1/2 size-[4px] -translate-y-1/2" style={{ background: ACCENT }} />
                ) : null}
                {i.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * Opens the collapsed notes when a footnote marker is followed, so the jump
 * lands on an open list rather than a closed summary line.
 */
export function NotesOpener({ detailsId }: { detailsId: string }) {
  useEffect(() => {
    const open = () => {
      if (!location.hash.startsWith("#note-")) return;
      const d = document.getElementById(detailsId) as HTMLDetailsElement | null;
      if (d && !d.open) {
        d.open = true;
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "center" });
      }
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href^="#note-"]');
      if (a) requestAnimationFrame(open);
    };
    open();
    window.addEventListener("hashchange", open);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", open);
      document.removeEventListener("click", onClick);
    };
  }, [detailsId]);
  return null;
}
