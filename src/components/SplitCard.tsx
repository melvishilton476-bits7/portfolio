"use client";

import { useRef } from "react";
import FadeImage from "./FadeImage";
import Placeholder from "./Placeholder";
import CursorFollower from "./CursorFollower";
import type { Project } from "./ProjectPanel";

// Same body face the quote used on the old dark card (the Zenxo lab study).

const CURSOR_LABEL = "Go ahead click, Don’t be shy";

/** Notch radius at the seam. Each half cuts a quarter circle at its own
    corners on the seam side, so together they read as one round punch
    through the card, top and bottom (side by side) or left and right
    (stacked on phones). */
const NOTCH = 0; // notches dropped; kept at 0 so the seam code stays in one place

/** The black frame round the image. */
const FRAME = 0;

function cut(at: string, r: number) {
  return `radial-gradient(circle ${r}px at ${at}, transparent 98%, #000 100%)`;
}
/** Two cuts on one panel. mask-composite intersect keeps only what BOTH
    layers keep, so each layer punches its own notch. Radius defaults to the
    notch; the framed image takes NOTCH + FRAME so the frame wraps round the
    punch at an even width instead of the cut biting straight into the art. */
function notches(a: string, b: string, r = NOTCH): React.CSSProperties {
  const mask = `${cut(a, r)}, ${cut(b, r)}`;
  return {
    maskImage: mask,
    WebkitMaskImage: mask,
    maskComposite: "intersect",
    WebkitMaskComposite: "source-in",
  };
}

/**
 * The work card: the project image on one half, a white text panel on the
 * other, and the seam between them is a ticket perforation (a dashed line with
 * a notch punched at each end). Side by side from `md`, image on top below it.
 *
 * The bracketed "View Project" in the footer is the one named control. The
 * image is a second way in for the reader who clicks the picture, kept out of
 * the tab order so nobody meets the link twice.
 */
export default function SplitCard({
  project,
  current = false,
  flat = false,
}: {
  project: Project;
  /** Centre slide of the carousel: gates the cursor follower. */
  current?: boolean;
  /** Small screens / reduced motion: no follower. */
  flat?: boolean;
}) {
  const { title, meta, tags, quote, href = "#", thumb, thumbAlt, thumbPosition } = project;
  const cardRef = useRef<HTMLDivElement>(null);


  return (
    <div
      ref={cardRef}
      // drop-shadow, not box-shadow: it follows the punched notches, so a
      // notch shows the same shadowed page as the ground around it instead of
      // a clean white disc. Kept short (small offset) so the top notch only
      // picks up a faint rim of it.
      className="relative mx-auto w-full max-w-[var(--card-w,840px)] [filter:drop-shadow(0_6px_12px_rgba(0,0,0,0.18))]"
    >
      <article className="relative grid overflow-hidden md:min-h-[calc(var(--card-w,840px)*0.40476)] md:grid-cols-[1.6fr_1fr]">
        {/* Image half */}
        <div className="relative">
          {/* Phones: notches at the bottom corners. */}
          <a
            href={href}
            tabIndex={-1}
            aria-hidden
           
            className="relative block bg-ink md:hidden"
            style={notches("0 100%", "100% 100%")}
          >
            <div aria-hidden className="card-grain" />
            <div
              className="relative aspect-[493/256] overflow-hidden"
              style={notches(`-${FRAME}px calc(100% + ${FRAME}px)`, `calc(100% + ${FRAME}px) calc(100% + ${FRAME}px)`, NOTCH + FRAME)}
            >
              <Art thumb={thumb} alt={thumbAlt ?? title} pos={thumbPosition} title={title} />
              <Hairline at={["0 100%", "100% 100%"]} />
            </div>
          </a>
          {/* md+: fills its two-thirds. */}
          <a
            href={href}
            tabIndex={-1}
            aria-hidden
           
            className="absolute inset-0 hidden bg-ink md:block"
          >
            <div aria-hidden className="card-grain" />
            <div
              className="relative h-full overflow-hidden"
              style={notches(`calc(100% + ${FRAME}px) -${FRAME}px`, `calc(100% + ${FRAME}px) calc(100% + ${FRAME}px)`, NOTCH + FRAME)}
            >
              <Art thumb={thumb} alt={thumbAlt ?? title} pos={thumbPosition} title={title} />
              <Hairline at={["100% 0", "100% 100%"]} />
            </div>
          </a>
        </div>

        {/* Text half */}
        <div className="relative">
          <div aria-hidden className="absolute inset-0 bg-ink md:hidden" style={notches("0 0", "100% 0")}>
            <div className="card-grain" />
          </div>
          <div aria-hidden className="absolute inset-0 hidden overflow-hidden bg-ink md:block">
            <div className="card-grain" />
          </div>

          {/* The perforation, notch to notch along the seam. */}
          <span
            aria-hidden
            className="absolute top-0 h-px md:hidden"
            style={{
              left: NOTCH,
              right: NOTCH,
              backgroundImage: "repeating-linear-gradient(to right, rgba(255,255,255,0.35) 0 3px, transparent 3px 6px)",
            }}
          />
          <span
            aria-hidden
            className="absolute left-0 hidden w-px md:block"
            style={{
              top: NOTCH,
              bottom: NOTCH,
              backgroundImage: "repeating-linear-gradient(to bottom, rgba(255,255,255,0.35) 0 3px, transparent 3px 6px)",
            }}
          />

          <div className="relative flex h-full flex-col px-6 pt-6 pb-4 md:px-8 md:pt-8">
            <h3 className="type-subheading m-0 leading-none text-white">{title}</h3>
            <p
              className="type-body-sm m-0 mt-4 text-white/60"
            >
              {quote}
            </p>

            {/* Where the logo row was going: the meta and the two tags. */}
            <p className="type-caption m-0 mt-5 text-white/50">
              {meta.replace(",", " · ")}
              <span aria-hidden className="px-2">/</span>
              {tags.join(" · ")}
            </p>

            <div className="mt-auto pt-8">
              <div className="h-px bg-white/10" />
              {/* The site's bracket button, flipped for the dark panel
                  (btn-invert), stretched across the column. */}
              <a href={href} className="btn-bracket btn-invert group mt-4 w-full">
                <span className="type-label font-medium" style={{ fontSize: "0.9375rem" }}>
                  View Project
                </span>
                <span aria-hidden className="leading-none transition-transform duration-300 group-hover:translate-x-0.5" style={{ fontSize: "1rem" }}>
                  →
                </span>
              </a>
            </div>
          </div>
        </div>
      </article>

      {!flat && <CursorFollower containerRef={cardRef} enabled={current} label={CURSOR_LABEL} />}
    </div>
  );
}

/** Hairline round the image so a pale photo doesn't melt into the page. An
    inset ring for the straight edges plus a 1px arc at each notch: it lives
    inside the notched box, so the mask trims the straight line at the punch
    and the arc carries the outline round it. */
const HAIR = "rgba(0,0,0,0.14)";
function Hairline({ at, className = "" }: { at: [string, string]; className?: string }) {
  const arc = (p: string) =>
    `radial-gradient(circle at ${p}, transparent ${NOTCH - 0.25}px, ${HAIR} ${NOTCH + 0.25}px, ${HAIR} ${NOTCH + 0.75}px, transparent ${NOTCH + 1.25}px)`;
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 z-[1] ${className}`}
      style={{ boxShadow: `inset 0 0 0 1px ${HAIR}`, backgroundImage: `${arc(at[0])}, ${arc(at[1])}` }}
    />
  );
}

function Art({ thumb, alt, pos, title }: { thumb?: string; alt: string; pos?: string; title: string }) {
  if (!thumb) {
    return <Placeholder label={title} ratio={493 / 256} variant="dark" className="h-full border-0" />;
  }
  return (
    <FadeImage
      src={thumb}
      alt={alt}
      fill
      sizes="(min-width: 1440px) 36vw, (min-width: 768px) 520px, 92vw"
      // Eager: in the carousel the other cards wait off to the side, so lazy
      // loading only fetched a card's picture once it slid in, leaving it
      // blank for a moment. There are only a handful; fetch them up front.
      loading="eager"
      className="object-cover"
      style={{ objectPosition: pos }}
    />
  );
}
