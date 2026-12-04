import type { ReactNode } from "react";
import { BoilDefs } from "@/components/case/BoiledArt";
import HatchCell from "@/components/HatchCell";

/**
 * A page heading drawn as a selected frame on a design canvas, in the site's
 * own parts:
 *   - the frame is the navbar's: a 1px #d9d9d9 border with the 5px dark
 *     registration dots centred on its corners;
 *   - its padding shows as Figma shows padding, hatched bands top and bottom
 *     only, in the periwinkle hatch the title bands use (HatchCell's grey
 *     45° lines over the 9% periwinkle fill);
 *   - a small layer tag sits on its top-left corner;
 *   - the About page's transit-map stops (two circles on a blue line) hang
 *     off its right edge where a canvas draws a connector.
 * The words are the same size as every other page title (type-heading).
 *
 * Decoration only; everything but the heading is aria-hidden.
 */

const BORDER = "#d9d9d9";
/** The About page's blue (about/Polaroid's BLUE). Written out because that
 *  file is a client module, and a server component importing a constant from
 *  one receives a client reference, not the string. */
const BLUE = "#003cff";

export default function FigmaTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <div className="relative inline-block pt-8">
      <BoilDefs id="frame-title" count={1} frequency={0.05} scale={1.4} />

      {/* The layer tag on the frame's top-left corner. */}
      <span
        aria-hidden
        className="type-caption absolute left-0 top-0 flex items-center gap-1.5 bg-btn-dark px-2 py-[3px] text-white"
      >
        <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden>
          <path d="M3 0v10M7 0v10M0 3h10M0 7h10" stroke="#fff" strokeWidth="1.2" />
        </svg>
        Title Card
      </span>

      <div className="relative border bg-white px-6 py-5 sm:px-8 sm:py-6" style={{ borderColor: BORDER }}>
        {/* Padding, Figma-style: hatched bands top and bottom only. They are
            the site's own HatchCells, so they draw in the way every title
            band's margins do: the box wipes open, then the lines wipe in. */}
        <HatchCell className="absolute inset-x-0 top-0 h-5 sm:h-6" dots={false} delay={100} threshold={0} rootMargin="0px" />
        <HatchCell className="absolute inset-x-0 bottom-0 h-5 sm:h-6" dots={false} delay={380} threshold={0} rootMargin="0px" />

        <h1 id={id} className="type-heading text-ink-hero relative py-2 leading-none">
          {children}
        </h1>

        {/* The navbar's corner dots. */}
        {(
          [
            "left-0 top-0 -translate-x-1/2 -translate-y-1/2",
            "right-0 top-0 translate-x-1/2 -translate-y-1/2",
            "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
            "bottom-0 right-0 translate-x-1/2 translate-y-1/2",
          ] as const
        ).map((at) => (
          <span key={at} aria-hidden className={`pointer-events-none absolute size-[5px] rounded-full bg-btn-dark ${at}`} />
        ))}

        {/* The stops: orange on the edge, a short blue line out to pink. */}
        <svg
          aria-hidden
          className="pointer-events-none absolute left-full top-1/2 -translate-x-[8px] -translate-y-1/2 overflow-visible"
          width="54"
          height="16"
          viewBox="0 0 54 16"
        >
          <g filter="url(#boil-frame-title-0)">
            <polyline
              className="lab-net-line"
              pathLength={1}
              points="8,8 46,8"
              fill="none"
              stroke={BLUE}
              strokeWidth={2}
              strokeLinecap="round"
              style={{ ["--at" as string]: "0.45s" }}
            />
            <circle className="lab-net-stop" cx="8" cy="8" r="7.5" fill="#e8673f" style={{ ["--at" as string]: "0.2s", transformOrigin: "8px 8px" }} />
            <circle className="lab-net-stop" cx="46" cy="8" r="7.5" fill="#f2bccb" style={{ ["--at" as string]: "0.9s", transformOrigin: "46px 8px" }} />
          </g>
        </svg>
      </div>
    </div>
  );
}
