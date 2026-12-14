import Placeholder from "@/components/Placeholder";
import Decor from "./Decor";
import LazyVideo from "./LazyVideo";
import type { ReactNode } from "react";
import DragCanvas from "./DragCanvas";
import Zoomable from "./Zoomable";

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
  /** Optional play window in seconds, to trim a slow lead-in or static tail. */
  start?: number;
  end?: number;
  title: string;
  /** What it is, in a word or three. */
  kind: string;
  /** For a website: its address (not shown; kept with the piece). */
  url?: string;
  /** A live piece rendered in place of a clip. */
  live?: ReactNode;
  /** No frame (shadow, corner squares): the piece sits straight on the grid. */
  bare?: boolean;
  /** public/ path of the clip, once recorded. */
  video?: string;
  poster?: string;
  ratio?: number;
  /** Size against the standard piece (1). Some pieces are printed larger. */
  scale?: number;
  /** Its cell on the specimen grid (column, row, span). Without it, the piece
   *  takes the PLACE slot for its position in the list. */
  place?: { c: number; r: number; w: number; h: number };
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
    <LazyVideo src={item.video} poster={item.poster} label={item.title} start={item.start} end={item.end} className="absolute inset-0 h-full w-full object-cover" />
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
          const w = Math.round(420 * (item.scale ?? 1));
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

/** Where each piece lands on the field: left edge as a share of the field's
 *  width, top in px, and its frame width. Laid out round the middle, where
 *  the title sits, like stamps scattered round a heading; the outer ones run
 *  past the screen edge into the fade. */
const SPOTS: { left: string; top: number; w: number }[] = [
  { left: "7%", top: 40, w: 470 },
  { left: "67%", top: 70, w: 420 },
  { left: "13%", top: 600, w: 460 },
  { left: "60%", top: 610, w: 500 },
];

/** Desktop: the title in the middle of a wide field, the pieces scattered
 *  round it; drag, trackpad or swipe to travel across, edges blurred and
 *  faded. Below lg: the title, then the pieces in a column. */
export function Field({ items, title }: { items: readonly ShowItem[]; title: ReactNode }) {
  return (
    <>
      <div className="hidden lg:block">
        <DragCanvas label="Playground. Drag or scroll sideways to look around." center>
          <div className="relative h-[1120px] w-[max(100vw,1800px)]">
            <div className="absolute left-1/2 top-[440px] w-[min(560px,90vw)] -translate-x-1/2 text-center">{title}</div>
            {items.map((item, i) => {
              const spot = SPOTS[i % SPOTS.length];
              return (
                <div key={item.title} className="absolute" style={{ left: spot.left, top: spot.top, width: spot.w + 48 }}>
                  <Piece item={item} n={i + 1} width={spot.w} />
                </div>
              );
            })}
          </div>
        </DragCanvas>
      </div>
      <div className="page-container lg:hidden">
        <div className="text-center">{title}</div>
        <div className="mt-12 flex flex-col gap-6">
          {items.map((item, i) => (
            <Piece key={item.title} item={item} n={i + 1} />
          ))}
        </div>
      </div>
    </>
  );
}

/* ============================================================================
   SPECIMEN GRID
   The playground as a specimen sheet: a square grid ruled in faint blue-grey
   hairlines, each cell numbered top-left in small mono, the pieces set into
   cells (a big one across 2 × 2, wide ones across 2 × 1) and the rest left
   empty on purpose, ready for what goes there next.
   ========================================================================== */

const RULE = "rgba(110, 140, 165, 0.22)";

/** Placement on the strip, in item order: column, row, and span (w × h).
 *  It is the old 5 × 4 sheet cut in half and laid side by side (top half,
 *  then bottom half), so every piece keeps its size and its neighbours, plus
 *  three spare columns at the end. Everything not covered is an empty cell. */
const PLACE: { c: number; r: number; w: number; h: number }[] = [
  { c: 3, r: 1, w: 2, h: 2 }, // the reel, the big specimen
  { c: 1, r: 2, w: 2, h: 1 },
  { c: 6, r: 2, w: 2, h: 1 },
  { c: 9, r: 1, w: 2, h: 1 },
  { c: 13, r: 1, w: 1, h: 1 }, // the Zenxo mascot, one cell
  { c: 9, r: 2, w: 2, h: 1 }, // ebb, where the mascot was
  { c: 1, r: 1, w: 2, h: 1 }, // Atmanirbhar Bharat, top-left
  { c: 11, r: 1, w: 2, h: 2 }, // Strota's components, big like the reel
];
const COLS = 13;
/** The progressive blur: [blur px, where its fade starts as % of height]. */
const BLUR_STEPS: [number, number][] = [[1, 0], [3, 15], [6, 35], [12, 55]];
const ROWS = 2;

/** The clip itself: a live piece, a looping recording, or a placeholder. */
function clip(item: ShowItem, ratio: number) {
  if (item.live) return item.live;
  if (item.video)
    return <LazyVideo src={item.video} poster={item.poster} label={item.title} start={item.start} end={item.end} className="absolute inset-0 h-full w-full object-cover" />;
  return <Placeholder label={item.kind} ratio={ratio} className="absolute inset-0" />;
}

/** One piece in its cell: the clip level and centred with the selected-frame
 *  corner squares, its name small underneath. */
function Specimen({ item, span }: { item: ShowItem; span: number }) {
  const ratio = item.ratio ?? 16 / 9;
  return (
    <article className="group/piece relative flex h-full flex-col items-center justify-center p-[5%]">
      {/* Fits the clip inside whatever the cell leaves, wide or tall: the
          frame takes the smaller of the box's width and its height × ratio. */}
      <div className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center [container-type:size]">
      <div
        className="relative"
        // Leaves 44px of the box for the two label lines, so clip and label
        // sit together as one centred group.
        style={{ width: `min(${span > 1 ? 94 : 100}cqw, calc(100cqh * ${ratio.toFixed(4)}))`, aspectRatio: String(ratio) }}
      >
        {item.bare ? (
          <div className="absolute inset-0">{item.live}</div>
        ) : (
          <Zoomable big={clip(item, ratio)} kind={item.kind} title={item.title} ratio={ratio}>
            <div className="absolute inset-0 overflow-hidden ring-1 ring-[#171717]/[0.06]">
              {clip(item, ratio)}
              {/* On hover or focus: a progressive blur rises from the bottom
                  edge (stacked blur layers, each masked to fade in a little
                  lower and stronger than the last, so there's no hard edge),
                  with what the piece is set on it. Quick in, slower out. */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] translate-y-full transition-transform duration-300 ease-out group-hover/piece:translate-y-0 group-hover/piece:duration-200 group-focus-within/piece:translate-y-0 motion-reduce:transition-none">
                {BLUR_STEPS.map(([px, from]) => (
                  <div
                    key={px}
                    className="absolute inset-0"
                    style={{
                      backdropFilter: `blur(${px}px)`,
                      WebkitBackdropFilter: `blur(${px}px)`,
                      maskImage: `linear-gradient(to bottom, transparent ${from}%, black ${from + 25}%)`,
                      WebkitMaskImage: `linear-gradient(to bottom, transparent ${from}%, black ${from + 25}%)`,
                    }}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/15 to-transparent" />
                <div className="absolute inset-x-4 bottom-3 opacity-0 transition-opacity duration-150 group-hover/piece:opacity-100 group-hover/piece:delay-75 group-focus-within/piece:opacity-100">
                  <p className="type-caption m-0 leading-tight text-white/70">{item.kind}</p>
                  <p className="type-caption m-0 mt-0.5 leading-tight text-white">{item.title}</p>
                </div>
              </div>
            </div>
          </Zoomable>
        )}
      </div>
      </div>
      {item.bare ? (
        // The live pieces have no frame to sit glass on: their name simply
        // fades in under them on hover.
        <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center opacity-0 transition-opacity duration-300 group-hover/piece:opacity-100 group-hover/piece:duration-150 group-focus-within/piece:opacity-100">
          <p className="type-caption m-0 leading-tight text-ink-muted">{item.kind}</p>
          <p className="type-caption m-0 mt-0.5 leading-tight text-ink">{item.title}</p>
        </div>
      ) : null}
    </article>
  );
}

const cell = "relative border-b border-r";
const ruled = { borderColor: RULE };

/** Where the intro line sits on the strip: a 2 × 1 block of its own, like
 *  the headline on a specimen sheet. */
const NOTE = { c: 6, r: 1, w: 2, h: 1 };

export function SpecimenGrid({ items, note }: { items: readonly ShowItem[]; note?: ReactNode }) {
  const taken = new Set<number>();
  if (note) for (let x = 0; x < NOTE.w; x++) taken.add((NOTE.r - 1) * COLS + (NOTE.c - 1 + x));
  const placeOf = (item: ShowItem, i: number) => item.place ?? PLACE[i];
  items.forEach((item, i) => {
    const p = placeOf(item, i);
    if (!p) {
      if (process.env.NODE_ENV !== "production")
        console.warn(`SpecimenGrid: "${item.title}" has no cell. Give it a place, or add a slot to PLACE.`);
      return;
    }
    for (let y = 0; y < p.h; y++)
      for (let x = 0; x < p.w; x++) {
        const k = (p.r - 1 + y) * COLS + (p.c - 1 + x);
        if (taken.has(k) && process.env.NODE_ENV !== "production")
          console.warn(`SpecimenGrid: "${item.title}" overlaps another piece at column ${p.c + x}, row ${p.r + y}.`);
        taken.add(k);
      }
  });
  const empties = Array.from({ length: COLS * ROWS }, (_, k) => k).filter((k) => !taken.has(k));

  return (
    <>
      {/* Two rows, as wide as it needs to be, moved sideways (drag, trackpad,
          side wheel, swipe). The cell is sized off the screen height so both
          rows and the title fit in one screen; on phones it's 45vw. Numbers run
          along the top row, then the bottom. */}
      <DragCanvas label="Playground pieces. Drag or scroll sideways to see more.">
        <div
          className="grid w-max border-t [--cell:45vw] md:[--cell:clamp(180px,calc((100svh-300px)/2),340px)]"
          style={{
            ...ruled,
            gridTemplateColumns: `repeat(${COLS}, var(--cell))`,
            gridTemplateRows: `repeat(${ROWS}, var(--cell))`,
          }}
        >
          {items.map((item, i) => {
            const p = placeOf(item, i);
            if (!p) return null;
            return (
              <div
                key={item.title}
                className={cell}
                style={{ ...ruled, gridColumn: `${p.c} / span ${p.w}`, gridRow: `${p.r} / span ${p.h}` }}
              >
                <Specimen item={item} span={p.w} />
              </div>
            );
          })}
          {note ? (
            <div
              data-canvas-start
              className={`${cell} flex items-center px-[8%]`}
              style={{ ...ruled, gridColumn: `${NOTE.c} / span ${NOTE.w}`, gridRow: `${NOTE.r} / span ${NOTE.h}` }}
            >
              {note}
            </div>
          ) : null}
          {empties.map((k) => (
            <div
              key={k}
              className={cell}
              style={{ ...ruled, gridColumn: (k % COLS) + 1, gridRow: Math.floor(k / COLS) + 1 }}
            >
            </div>
          ))}
        </div>
      </DragCanvas>
    </>
  );
}
