"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type ImageProps } from "next/image";

/**
 * A `fill` next/image that comes into focus once its bytes have arrived.
 *
 * Until the image loads, its box shows a soft pulsing tint (so a slow
 * thumbnail reads as "on its way" rather than an empty hole). When it loads,
 * the picture un-blurs from 6px → sharp over 500ms, easing down from 8% larger
 * so its soft edges stay cropped; it is never faded, so the art is always
 * there — see globals.css → MEDIA FADE. Each image settles on
 * its own schedule, so a grid of them staggers naturally without any coded
 * delays.
 *
 * Cached images can finish loading before React hydrates and attaches
 * `onLoad`, which would leave them stuck blurred; the effect checks the
 * underlying <img> once on mount and marks those loaded straight away.
 *
 * Only for opaque `fill` images: the parent must be `position: relative` and
 * `overflow: hidden`, with a fixed size or aspect ratio, so nothing shifts
 * when the art appears. (A light backing stays behind the picture, so a
 * transparent one would show it.)
 */
export default function FadeImage({
  className = "",
  tint = "rgba(23,23,23,0.08)",
  onLoad,
  ...props
}: ImageProps & {
  /** Colour of the pulsing stand-in shown while the image loads. */
  tint?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <>
      <span aria-hidden className="media-back pointer-events-none absolute inset-0" />
      {!loaded && (
        <span
          aria-hidden
          className="media-pulse pointer-events-none absolute inset-0"
          style={{ backgroundColor: tint }}
        />
      )}
      <Image
        {...props}
        ref={ref}
        className={`media-fade ${className}`}
        data-loaded={loaded}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        // A broken image shouldn't sit invisible forever; let the browser's
        // own broken-image state show.
        onError={() => setLoaded(true)}
      />
    </>
  );
}
