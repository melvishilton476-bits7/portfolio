import type { CSSProperties, ReactNode } from "react";

/**
 * LAB KIT — the case-study layout from rachelchen.tech, shared by every
 * /lab page so the frame stays identical and only the project's own
 * colours change.
 *
 * Her rules, as read off her Notion and OpenAI pages:
 *   - one centred column (6 of 12 fluid grid columns, 696px floor); the hero
 *     runs wider at 933px, growing only once the column passes it;
 *   - every section: hairline, a 15px grey label, a 28px statement, body;
 *   - every visual sits in ONE frame: 20px padding, a 1px inner hairline,
 *     square corners, no shadow. The frame is a texture or a plain tint,
 *     never artwork, and its look comes from the project itself;
 *   - the frame's tag sits inside it, top-left, 15px, in a darker shade of
 *     the frame ("Problem: …", "Solution: …", "01 / …");
 *   - tiles (sets of three or more) carry their tag underneath instead;
 *   - an exploration with a sentence of its own gets the 60/40 row.
 * Type: Space Grotesk for headings (36 / 28 / 18), Geist for the rest at
 * 15 / 22.5, hierarchy carried by ink opacity rather than weight or caps.
 */

export const INK = "#32404f";
/* Widths follow her 12-column fluid grid (16px gutters, 24px page margin):
   the text column is 6 columns wide, centred: 696 on a 1440 laptop, ~920 on
   a 1920 monitor, never below 696. The hero holds at 933 (Zenxo's, the
   reference) and only grows once the column outgrows it (~2000px+), so it
   is never narrower than the text beneath it. */
export const COL = "mx-auto w-full max-w-[696px] px-5 md:px-0 xl:max-w-none xl:w-[max(696px,calc(50%_-_32px))]";
export const WIDE = "mx-auto w-full max-w-[933px] px-5 md:px-0 xl:max-w-none xl:w-[max(933px,calc(50%_-_32px))]";
export const HEAD: CSSProperties = { letterSpacing: "-0.04em" };

/** Everything that isn't a heading reads in Geist. The variable is set by the
 *  root layout. */
export const BODY_FONT = "[&_:is(p,figcaption,li,a,span,dd,dt):not(figure_div_*)]:[font-family:var(--font-geist)]";

/** The frame's inner hairline, drawn over the artwork so it frames edge to
 *  edge content too. */
const HAIRLINE = "after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-['']";

/** A frame's look: its ground (a colour, optionally a texture over it) and
 *  the tag colour that reads on that ground. */
export type Tone = {
  bg: string;
  texture?: string;
  tag: string;
  /** For a photographic texture: CSS background-size and -position (a noise
   *  texture tiles at 220px by default). */
  size?: string;
  position?: string;
};

/** Film grain, as a tileable noise. `alpha` is the grain's strength; `light`
 *  makes the specks white, for dark grounds. */
export function grain(alpha = 0.18, light = false, freq = 0.9) {
  const c = light ? 1 : 0;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${c}  0 0 0 0 ${c}  0 0 0 0 ${c}  0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>`;
  return `url("data:image/svg+xml;utf8,${svg.replace(/"/g, "'").replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
}

export function toneStyle(tone: Tone): CSSProperties {
  return {
    backgroundColor: tone.bg,
    backgroundImage: tone.texture,
    backgroundSize: tone.size ?? (tone.texture ? "220px 220px" : undefined),
    backgroundPosition: tone.position,
  };
}

export function Label({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`m-0 text-[15px] leading-[22.5px] text-[#32404f]/55 ${className}`}>{children}</p>;
}

export function Statement({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={`font-display m-0 mt-3 text-[28px] font-normal leading-[1.2] text-[#32404f] text-pretty ${className}`} style={HEAD}>
      {children}
    </h2>
  );
}

/** An 18px sub-heading inside a section ("Decision 1: …"). */
export function Sub({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={`font-display m-0 mt-12 text-[18px] font-normal leading-[1.4] text-[#32404f] ${className}`} style={{ letterSpacing: "-0.02em" }}>
      {children}
    </h3>
  );
}

export function P({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`m-0 text-[15px] leading-[22.5px] text-[#32404f]/80 ${className}`}>{children}</p>;
}

export function Section({ id, label, aside, children }: { id: string; label: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className={`${COL} relative scroll-mt-28 pt-[80px]`}>
      {/* The rail: a hairline in the left gutter, continuous from section to
          section, with a black dot level with each divider. Wide screens only;
          the dividers themselves stay inside the column. */}
      <hr aria-hidden className="m-0 mb-[60px] h-px border-0 bg-[#32404f]/10" />
      {aside ? (
        // A section that carries a marker of its own (Haulspace's speed/trust
        // tags) sets it on the label's line, right-aligned.
        <div className="flex items-center justify-between gap-4">
          <Label>{label}</Label>
          {aside}
        </div>
      ) : (
        <Label>{label}</Label>
      )}
      {children}
    </section>
  );
}

/** A named part inside a section, with its own small label. */
export function Subsection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-16">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

/** The three label-over-value columns under the title. */
export function Meta({ items }: { items: { label: string; values: string[] }[] }) {
  return (
    <dl className="m-0 mt-8 grid grid-cols-1 gap-x-[19px] gap-y-5 sm:grid-cols-3">
      {items.map((m) => (
        <div key={m.label} className="flex flex-col gap-1">
          <dt className="text-[15px] leading-[22.5px] text-[#32404f]/55">{m.label}</dt>
          <dd className="m-0">
            {m.values.map((v) => (
              <span key={v} className="block text-[15px] leading-[22.5px] text-[#32404f]">
                {v}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * One visual in one frame. `tag` sits top-left inside it. `bleed` drops the
 * padding for artwork that should run to the hairline.
 */
export function Frame({
  tone,
  tag,
  children,
  className = "",
  bleed = false,
  label,
}: {
  tone: Tone;
  tag?: ReactNode;
  children: ReactNode;
  className?: string;
  bleed?: boolean;
  /** Accessible name when the frame's contents are decorative. */
  label?: string;
}) {
  return (
    <figure
      className={`relative m-0 flex w-full flex-col gap-5 overflow-hidden ${bleed ? "" : "p-5"} ${HAIRLINE} ${className}`}
      style={toneStyle(tone)}
      aria-label={label}
    >
      {tag ? (
        <figcaption className={`text-left text-[15px] leading-[22.5px] ${bleed ? "absolute left-5 top-4 z-10" : ""}`} style={{ color: tone.tag }}>
          {tag}
        </figcaption>
      ) : null}
      {children}
    </figure>
  );
}

/**
 * A photograph that is its own frame: it runs edge to edge under the
 * hairline, and its caption sits underneath, like a tile's.
 */
export function Shot({ tag, ratio, children, className = "" }: { tag: ReactNode; ratio: number; children: ReactNode; className?: string }) {
  return (
    <figure className={`m-0 flex w-full flex-col gap-3 ${className}`}>
      <div className={`relative w-full overflow-hidden ${HAIRLINE}`} style={{ aspectRatio: String(ratio) }}>
        {children}
      </div>
      <figcaption className="text-[15px] leading-[22.5px] text-[#32404f]/60">{tag}</figcaption>
    </figure>
  );
}

/**
 * A set of tiles, tag under each. `ratio` is width / height; `cols` is the
 * column count from `sm` up (two below it, so a phone still compares).
 */
export function Tiles({
  items,
  cols = 3,
  ratio = 1,
  className = "",
}: {
  items: { tag: ReactNode; tone: Tone; node: ReactNode; label?: string; pad?: string }[];
  cols?: 2 | 3;
  ratio?: number;
  className?: string;
}) {
  return (
    <div className={`grid gap-x-5 gap-y-6 ${cols === 3 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"} ${className}`}>
      {items.map((it, i) => (
        <figure key={i} className="m-0 flex min-w-0 flex-col gap-3">
          <div
            className={`relative w-full overflow-hidden ${HAIRLINE} ${it.pad ?? ""}`}
            style={{ ...toneStyle(it.tone), aspectRatio: String(ratio) }}
            role={it.label ? "img" : undefined}
            aria-label={it.label}
          >
            {it.node}
          </div>
          <figcaption className="text-[15px] leading-[22.5px] text-[#32404f]/60">{it.tag}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/**
 * The exploration row: the frame at 60%, a title and one sentence beside it
 * aligned to its foot. On a phone the words come first.
 */
export function Row({ title, body, children }: { title: ReactNode; body?: ReactNode; children: ReactNode }) {
  const words = (
    <>
      <p className="m-0 text-[15px] leading-[22.5px] text-[#32404f]">{title}</p>
      {body ? <p className="m-0 mt-1 text-[15px] leading-[22.5px] text-[#32404f]/60">{body}</p> : null}
    </>
  );
  return (
    <div className="my-4 grid w-full grid-cols-1 md:grid-cols-[60%_auto] md:items-end md:gap-8">
      <div className="flex flex-col pb-4 md:hidden">{words}</div>
      {children}
      <div className="hidden flex-col md:flex">{words}</div>
    </div>
  );
}
