"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A film in a playground cell: plays muted and looping while on screen (no
 * player chrome), fetched only when it comes near the viewport. One small
 * speaker button turns the sound on, and restarts it from the top so the
 * voiceover is heard whole; pressing again mutes.
 *
 * Reduced motion: the poster stays until the speaker is pressed.
 */
export default function SoundClip({ src, poster, label }: { src: string; poster?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [sound, setSound] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (calm && v.muted) return;
          if (!loaded.current) {
            v.src = src;
            loaded.current = true;
          }
          v.play().catch(() => {});
        } else if (loaded.current) {
          v.pause();
        }
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (!loaded.current) {
      v.src = src;
      loaded.current = true;
    }
    if (v.muted) {
      v.muted = false;
      v.currentTime = 0;
      v.play().catch(() => {});
      setSound(true);
    } else {
      v.muted = true;
      setSound(false);
    }
  };

  return (
    <>
      <video ref={ref} className="absolute inset-0 h-full w-full object-cover" poster={poster} muted loop playsInline preload="none" aria-label={label} />
      <button
        type="button"
        onClick={toggle}
        aria-label={sound ? "Mute" : "Play with sound"}
        aria-pressed={sound}
        className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
          {sound ? (
            <>
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.5 5.5a9 9 0 0 1 0 13" />
            </>
          ) : (
            <path d="m16 9 5 6m0-6-5 6" />
          )}
        </svg>
      </button>
    </>
  );
}
