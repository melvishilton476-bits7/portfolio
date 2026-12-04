import Placeholder from "@/components/Placeholder";
import Decor from "./Decor";
import LazyVideo from "./LazyVideo";

/**
 * The top of /playground: small things worth seeing on their own, not whole
 * case studies. A loading screen, an interaction, a reel.
 *
 * Laid out as a specimen sheet: equal cells with nothing drawn between them,
 * the piece small and level, set a little off the grid with a small square on each corner and its own pair of
 * collage accents (Decor), a tag and its name underneath. Nothing is the hero.
 *
 * Data first, so filling a cell in is a one-line change in the page: give an
 * item a `video` (a muted, looping screen recording in public/playground/)
 * and it replaces the placeholder.
 */

export type ShowItem = {
  title: string;
  /** What it is, in a word or three. */
  kind: string;
  /** For a website: its address (not shown; kept with the piece). */
  url?: string;
  /** public/ path of the clip, once recorded. */
  video?: string;
  poster?: string;
  ratio?: number;
  /** Size against the standard piece (1). Some pieces are printed larger. */
  scale?: number;
};



/** Each piece is set down a little off the grid (level, never tilted), so the
 *  row reads as placed by hand rather than aligned by a layout engine. */
const OFFSET: [number, number][] = [
  [10, -14],
  [-16, 22],
  [24, -6],
  [-8, 30],
  [18, 12],
];

export function Piece({ item, n }: { item: ShowItem; n: number }) {
  const ratio = item.ratio ?? 4 / 3;
  const media = item.video ? (
    <LazyVideo src={item.video} poster={item.poster} label={item.title} className="absolute inset-0 h-full w-full object-cover" />
  ) : (
    <Placeholder label={item.kind} ratio={ratio} className="absolute inset-0" />
  );
  const body = (
    <>

      {/* The piece: small, centred and level in its cell, with its own pair of
          collage accents. */}
      <div className="relative flex flex-1 items-center justify-center pb-4 pt-9">
        <div
          className="relative"
          style={{ width: `${86 * (item.scale ?? 1)}%`, maxWidth: 400 * (item.scale ?? 1), aspectRatio: String(ratio) }}
        >
          <Decor n={n} />
          {/* The tag rides just above the frame's top-left corner. */}
          <span className="type-caption absolute bottom-full left-0 mb-2.5 bg-tag/40 px-2 py-0.5 text-chip-text">{item.kind}</span>
          <div className="absolute inset-0 overflow-hidden shadow-[0_2px_6px_rgba(23,23,23,0.05),0_14px_32px_-14px_rgba(23,23,23,0.22)]">{media}</div>
          {/* A small dark square on each corner, as on a selected frame. */}
          {(["-left-[3px] -top-[3px]", "-right-[3px] -top-[3px]", "-bottom-[3px] -left-[3px]", "-bottom-[3px] -right-[3px]"] as const).map((at) => (
            <span key={at} aria-hidden className={`absolute size-[6px] bg-[#2c2c2c] ${at}`} />
          ))}
        </div>
      </div>

      {/* The name, centred under the frame. */}
      <p className="type-note mt-3 text-center font-medium text-ink">{item.title}</p>
    </>
  );
  // The whole piece (frame, tag and title) moves together off the grid.
  return (
    <article
      className="group relative flex flex-col px-6 pb-8 pt-10"
      style={{ translate: `${OFFSET[(n - 1) % OFFSET.length].join("px ")}px` }}
    >
      {body}
    </article>
  );
}

/** The pieces in a row, all the same size. The page places the first one up
 *  beside the title and hands the rest to this. */
export default function Showcase({ items, from = 1 }: { items: readonly ShowItem[]; from?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <Piece key={item.title} item={item} n={from + i} />
      ))}
    </div>
  );
}
