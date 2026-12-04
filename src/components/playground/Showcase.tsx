import Placeholder from "@/components/Placeholder";
import Decor from "./Decor";
import LazyVideo from "./LazyVideo";
import DragCanvas from "./DragCanvas";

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

export function Piece({ item, n, width }: { item: ShowItem; n: number; width?: number }) {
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
          style={
            width
              ? { width, aspectRatio: String(ratio) }
              : { width: `${86 * (item.scale ?? 1)}%`, maxWidth: 400 * (item.scale ?? 1), aspectRatio: String(ratio) }
          }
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
      style={width ? undefined : { translate: `${OFFSET[(n - 1) % OFFSET.length].join("px ")}px` }}
    >
      {body}
    </article>
  );
}

/** Vertical drift per piece on the canvas: enough to read as placed by hand,
 *  never enough to collide. */
const DRIFT = [0, 56, -10, 40, 14];

/** The pieces on a sideways canvas: drag, trackpad or swipe to travel along
 *  it; both edges blur and fade. Each piece is printed big enough to see what
 *  it is doing, with clear space round it for its collage accents. */
export default function Showcase({ items, from = 1 }: { items: readonly ShowItem[]; from?: number }) {
  return (
    <DragCanvas label="Playground pieces. Drag or scroll sideways to see more.">
      <div className="flex w-max items-start gap-[clamp(72px,8vw,140px)] px-[max(6vw,72px)] pb-20 pt-10">
        {items.map((item, i) => {
          const w = Math.round(520 * (item.scale ?? 1));
          return (
            <div key={item.title} className="shrink-0" style={{ width: w + 48, marginTop: DRIFT[i % DRIFT.length] }}>
              <Piece item={item} n={from + i} width={w} />
            </div>
          );
        })}
      </div>
    </DragCanvas>
  );
}
