"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * A playground piece that opens bigger on click: the page behind dims and
 * blurs, the piece grows to fit the screen at its own shape, its tag and name
 * underneath. Closes on the × (top right), Esc, or a click outside the piece.
 *
 * The enlarged copy is a fresh instance of `big` (its own clip), so the small
 * one in the cell keeps its place. Clicks on a control inside the small piece
 * (its speaker button) don't open it. Drags on the canvas already swallow
 * their click, so a drag never opens it either.
 */
export default function Zoomable({
  children,
  big,
  kind,
  title,
  ratio,
}: {
  children: ReactNode;
  big: ReactNode;
  kind: string;
  title: string;
  ratio: number;
}) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const trigger = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setShown(false);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      setOpen(false);
      trigger.current?.focus();
    }, calm ? 0 : 220);
  }, []);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => setShown(true));
    closeBtn.current?.focus();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      // Keep focus on the close button: it's the only control in the view
      // besides the clip's own speaker.
      if (e.key === "Tab") {
        const box = document.getElementById("zoom-view");
        const f = box?.querySelectorAll<HTMLElement>("button");
        if (!f?.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    <>
      <div
        ref={trigger}
        role="button"
        tabIndex={0}
        aria-label={`Open ${title} larger`}
        className="absolute inset-0 cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {children}
      </div>
      {open &&
        createPortal(
          <div
            id="zoom-view"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`fixed inset-0 z-[100] flex items-center justify-center p-4 transition-[opacity,backdrop-filter] duration-200 ease-out motion-reduce:transition-none sm:p-10 ${
              shown ? "bg-white/55 opacity-100 backdrop-blur-xl" : "bg-white/0 opacity-0 backdrop-blur-0"
            }`}
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <button
              ref={closeBtn}
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-[#171717] text-white transition-transform hover:scale-105 sm:right-6 sm:top-6"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
            <figure
              className={`m-0 flex flex-col items-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${
                shown ? "scale-100 opacity-100" : "scale-[0.92] opacity-0"
              }`}
              onClick={(e) => {
                if (e.target === e.currentTarget) close();
              }}
            >
              <div
                className="relative overflow-hidden"
                style={{
                  width: `min(88vw, calc((100svh - 160px) * ${ratio.toFixed(4)}), 1400px)`,
                  aspectRatio: String(ratio),
                }}
              >
                {big}
              </div>
              <figcaption className="mt-4 text-center">
                <p className="type-caption m-0 leading-tight text-ink-muted">{kind}</p>
                <p className="type-caption m-0 mt-0.5 leading-tight text-ink">{title}</p>
              </figcaption>
            </figure>
          </div>,
          document.body,
        )}
    </>
  );
}
