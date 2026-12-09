"use client";

import { useEffect, useRef } from "react";

/**
 * A silent looping clip that costs nothing until it is about to be seen.
 *
 * The poster (a small JPEG of a frame) paints at once; the video itself has
 * no `src` until the tile comes within a screen of the viewport, so a visitor
 * who never scrolls to the Playground's lower row never downloads it. Once
 * loaded it plays while on screen and pauses off it.
 *
 * Reduced motion: the poster stays; the clip is never fetched.
 */
export default function LazyVideo({ src, poster, label, className = "", start, end }: { src: string; poster?: string; label: string; className?: string; start?: number; end?: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let loaded = false;
    // Optional play window: skip a slow lead-in and loop before a static tail.
    const from = start ?? 0;
    const onMeta = () => { if (from) v.currentTime = from; };
    const onTime = () => { if ((end && v.currentTime >= end) || v.currentTime < from - 0.05) v.currentTime = from; };
    const onEnded = () => { v.currentTime = from; v.play().catch(() => {}); };
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", onEnded);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!loaded) {
            v.src = src;
            loaded = true;
          }
          v.play().catch(() => {});
        } else if (loaded) {
          v.pause();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("ended", onEnded);
    };
  }, [src, start, end]);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      muted
      loop={!start && !end}
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}
