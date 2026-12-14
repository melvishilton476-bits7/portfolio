import type { CSSProperties } from "react";
import FadeImage from "./FadeImage";
import Placeholder from "./Placeholder";
import HatchCell from "./HatchCell";
import DashRule from "./DashRule";
import RevealText from "./RevealText";
import ShapeSwap from "./ShapeSwap";

/**
 * SIDE STREETS — the second projects showcase (Figma node 488:448). Where
 * "Sights to See" is a pinned, one-at-a-time carousel, this is a calm, static
 * 2×2 grid you scroll through: a "keep wandering" archive of more work.
 *
 * It reuses the site's blueprint vocabulary end to end — full-bleed dashed
 * rules, diagonal-hatch intersection cells with black corner dots, periwinkle
 * registration squares, and crop-mark + dot corners around each title. Each
 * row is a relative band: two cards on top (title → image), then a shared
 * footer band (blurb + a dark "View Project" bar with a dotted accent tab)
 * bracketed by dashed rules with hatch cells at the centre gutter and bleeding
 * off both viewport edges.
 *
 * Desktop (lg+) is the full blueprint grid; below lg it degrades to a clean
 * single-column stack with the decoration dropped (responsive-first, no
 * horizontal overflow — the section clips its own bleed).
 */

const PURPLE = "#8581ff";

/**
 * The archive proper — work that isn't one of the three flagship case studies
 * pinned above in "Sights to See". Most of it leaves the site outright
 * (Behance).
 *
 * Deliberately disjoint from "Sights to See" itself, though: repeating those
 * three below would have turned the second showcase into a louder copy of the
 * first rather than more work.
 */
export type SideProject = {
  title: string;
  /** One line saying what the thing IS — the medium first ("a zine", "chocolate
   *  packaging", "a brand film"), then who it was for and what it argues. Not a
   *  pull-quote: a card in an archive is often the only thing a reader sees of
   *  a project, and a line of atmosphere leaves them unable to say what they
   *  just looked at. */
  blurb: string;
  href: string;
  /** Cover art. Without one the card keeps its Placeholder. */
  thumb?: string;
  thumbAlt?: string;
  /** object-position for art whose subject is not in the middle. */
  thumbPosition?: string;
  /** Opens off-site, so the link needs a new tab and rel="noopener". */
  external?: boolean;
};

const PROJECTS: SideProject[] = [
  {
    // Covers come from each project's own Behance cover, re-cut at full
    // resolution: the og:image tag serves 808px, but the cover URL encodes the
    // crop it was made with (base64 "crop,W,H,x,y"), so the same region taken
    // out of the original artboard is ~3x the detail at the same framing.
    title: "MUMBAI EK | TRANSIT",
    blurb:
      "A transit app for Mumbai — train, metro, bus, taxi and rickshaw, routed against one map.",
    href: "https://www.behance.net/gallery/226991227/Mumbai-Ek-Mobile-App",
    external: true,
    thumb: "/work/mumbai-ek.webp",
    thumbAlt:
      "The Mumbai Ek app on a phone: a map with train, metro, bus, taxi and rickshaw filters and saved places beneath it, beside the app's orange arrow mark.",
  },
  {
    title: "WHERE IS GOD? | ZINE",
    blurb:
      "A zine on the search for God in spectacle and ritual — the harder the looking, the more elusive the divine.",
    href: "https://www.behance.net/gallery/227052149/Where-is-god-Zine",
    external: true,
    thumb: "/work/where-is-god.webp",
    thumbAlt:
      "A shrink-wrapped zine on an orange ground, its cover a drawing of a tiered temple roof under the words WHERE IS GOD?, with the title set beneath it.",
  },
  {
    title: "MIRZAM | PACKAGING",
    blurb:
      "Chocolate packaging for Mirzam — a bar box built like a Kashmiri houseboat, carrying the Spice Route to the lake.",
    href: "https://www.behance.net/gallery/247571517/Mirzam-Kashmiri-Houseboat-Chocolate-Packaging",
    external: true,
    thumb: "/work/mirzam.webp",
    thumbAlt:
      "Sage-green Mirzam chocolate bars, each carrying a stamp illustration of a houseboat on a Kashmiri lake, with a paisley-embossed bar and a tin beside them.",
  },
];

/** Two per row, derived rather than written out: the grid is a growing
 *  archive, and a hand-listed pairing silently drops any project added past
 *  the last line of it. An odd count leaves the final row half full, which the
 *  Row renderer handles. */
const pairUp = (projects: SideProject[]) =>
  projects.reduce<SideProject[][]>((rows, p, i) => {
    if (i % 2 === 0) rows.push([p]);
    else rows[rows.length - 1].push(p);
    return rows;
  }, []);

/** Crop-mark + nested-dot corners at the four corners of a *card-width* title
 *  frame — the brackets sit on the project image's left/right edges (the frame
 *  spans the full card width, matching Figma node 488:705) with the title
 *  centred between them, rather than hugging the text. */
function TitleCorners() {
  // Each corner is one wrapper (bracket + its nested dot) pinned to the frame
  // corner. On hover of the parent card (`group`) the wrapper slides inward, so
  // the whole crop-mark frame tightens toward the title — the same gesture as
  // the hero CTA brackets. Bracket stroke is a mid-grey (darker than before);
  // the dot stays the canonical #171717.
  const B = "block h-2.5 w-2.5 border-[#8a8a8a]";
  const D = "absolute size-[3.5px] rounded-full bg-[#171717]";
  const W = "pointer-events-none absolute transition-transform duration-300 ease-out";
  return (
    <>
      {/* TL */}
      <span aria-hidden className={`${W} left-0 top-0 group-hover:translate-x-[6px] group-hover:translate-y-[6px]`}>
        <span className={`${B} border-l border-t`} />
        <span className={`${D} left-0 top-0 translate-x-[4px] translate-y-[4px]`} />
      </span>
      {/* TR */}
      <span aria-hidden className={`${W} right-0 top-0 group-hover:-translate-x-[6px] group-hover:translate-y-[6px]`}>
        <span className={`${B} border-r border-t`} />
        <span className={`${D} right-0 top-0 -translate-x-[4px] translate-y-[4px]`} />
      </span>
      {/* BL */}
      <span aria-hidden className={`${W} bottom-0 left-0 group-hover:translate-x-[6px] group-hover:-translate-y-[6px]`}>
        <span className={`${B} border-b border-l`} />
        <span className={`${D} bottom-0 left-0 translate-x-[4px] -translate-y-[4px]`} />
      </span>
      {/* BR */}
      <span aria-hidden className={`${W} bottom-0 right-0 group-hover:-translate-x-[6px] group-hover:-translate-y-[6px]`}>
        <span className={`${B} border-b border-r`} />
        <span className={`${D} bottom-0 right-0 -translate-x-[4px] -translate-y-[4px]`} />
      </span>
    </>
  );
}

/** A small periwinkle square pair — one filled, one outlined, tucked corner-to-
 *  corner in a 20px box. `variant` picks which diagonal the pair sits on so the
 *  four header clusters mirror across both axes. Each square carries the same
 *  scatter animation as the hero periwinkles — a load entrance then a sparse
 *  flicker loop (accent-flicker-a/-b), staggered by `enter`. Desktop only. */
function Cluster({ variant, className, enter }: { variant: "tl" | "bl" | "tr" | "br"; className: string; enter: string }) {
  const filled: CSSProperties = {}; // painted by .mosaic-fill
  const outline: CSSProperties = { border: `1px solid ${PURPLE}` };
  // [style, cornerClasses, flickerClass] for the two squares per variant.
  const layout: Record<typeof variant, [CSSProperties, string, string][]> = {
    tl: [[outline, "right-0 top-0", "accent-flicker-a"], [filled, "left-0 bottom-0", "accent-flicker-b"]],
    bl: [[filled, "left-0 top-0", "accent-flicker-b"], [outline, "right-0 bottom-0", "accent-flicker-a"]],
    tr: [[outline, "left-0 top-0", "accent-flicker-a"], [filled, "right-0 bottom-0", "accent-flicker-b"]],
    br: [[filled, "right-0 top-0", "accent-flicker-b"], [outline, "left-0 bottom-0", "accent-flicker-a"]],
  };
  // Box is exactly twice the square, so the two squares meet corner-to-corner
  // at the centre point (no overlap, no gap).
  return (
    <span aria-hidden className={`pointer-events-none size-[20px] ${className}`}>
      {layout[variant].map(([style, corner, flicker], i) => (
        <span
          key={i}
          className={`absolute size-[10px] ${corner} ${flicker} ${style === filled ? "mosaic-fill" : ""}`}
          style={{ ...style, ["--enter" as string]: enter } as CSSProperties}
        />
      ))}
    </span>
  );
}

/** Card top half — the title (with crop corners) and the project still. */
function CardHead({ p }: { p: SideProject }) {
  return (
    <div className="flex flex-col">
      {/* Title frame — a card-width crop-mark rectangle (brackets on the
          image's left/right edges) with the title centred inside, sitting just
          above the project still. */}
      <div className="relative mb-5 py-1.5">
        <TitleCorners />
        {/* type-subheading is the h3 tier — it already carries this size, so no
            inline font-size override is needed to hold it under the h2. */}
        <h3 className="type-subheading text-ink-alt text-center uppercase">
          {p.title}
        </h3>
      </div>
      {/* The still sits on an ink slab, the same frame the featured card in
          Sights to See gives its thumbnail — a mount, not a hairline. The
          padding is equal on all four sides here, where the featured card
          leaves its foot deep to carry the quote: this card's blurb lives
          below the frame, so a deep foot would just look like a mistake. */}
      {/* The still is a way in too, not just the bar below it: a reader
          reaches for the picture first. Kept out of the tab order and the
          accessibility tree, where "View Project" is already the one control,
          so a keyboard or screen-reader user meets each project once. */}
      <a
        href={p.href}
        {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        tabIndex={-1}
        aria-hidden
        data-cursor="View project"
        className="block bg-ink p-[clamp(10px,1.6vw,18px)]"
      >
        {p.thumb ? (
          // Fixed 388:216 box with the art cropped to fill it, so all four read
          // at one size whatever shape their source asset is — the same rule the
          // featured card uses.
          <div className="relative w-full overflow-hidden" style={{ aspectRatio: "388 / 216" }}>
            <FadeImage
              src={p.thumb}
              alt={p.thumbAlt ?? p.title}
              fill
              sizes="(min-width: 1024px) 44vw, 92vw"
              className="object-cover"
              style={{ objectPosition: p.thumbPosition }}
            />
          </div>
        ) : (
          <Placeholder label={p.title} ratio={388 / 216} variant="dark" className="border-0" />
        )}
      </a>
    </div>
  );
}

/** Where the footer band starts drawing. The shared default (-18% / 35%)
 *  suits a band that IS the thing on screen; this one sits at the foot of a
 *  440px card row, so by the time it cleared that line the row had scrolled
 *  most of the way up and the band drew late, high on the screen. Firing as
 *  soon as a sliver is in view (6% up from the bottom edge) lets it finish
 *  while the reader's eye is still arriving at it. The blurb observes its own
 *  paragraph inside the same band, so it takes the same line — otherwise its
 *  stricter default would bring it in even later than the rules around it. */
const BAND_TRIGGER = { threshold: 0.1, rootMargin: "0px 0px -6% 0px" } as const;

/** Card footer — the blurb and the dark "View Project" bar with its dotted
 *  accent tab. Fixed height so the desktop band decoration lines up. */
function CardFoot({ p }: { p: SideProject }) {
  return (
    <div className="flex flex-col">
      {/* Blurb bounces in as the band rules start drawing. The
          flex wrapper keeps the vertical centring within the fixed 72px band;
          RevealText renders a normal text-centred <p> so words wrap cleanly. */}
      {/* 72px, not 60 + a 12px gap above the button: the band's dashed top
          rule sits on this box's top edge, so the old gap left the text 9px
          under the rule and 21px over the button. Same total height (72 + 40),
          so the band decoration still lines up. */}
      <div className="flex h-[72px] items-center justify-center px-6">
        <RevealText
          text={p.blurb}
          className="type-body-sm text-center text-ink-muted"
          {...BAND_TRIGGER}
        />
      </div>
      <a
        href={p.href}
        {...(p.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="btn-bracket relative flex h-10 w-full"
      >
        <span className="type-caption">
          View Project{p.external ? <span className="sr-only"> (opens on Behance in a new tab)</span> : null}
        </span>
      </a>
    </div>
  );
}

/** Desktop-only decoration for a row's footer band: dashed rules top and
 *  bottom, a hatch cell filling the centre gutter, and hatch cells bleeding
 *  off each viewport edge. Anchored to the bottom of the row (both cards are
 *  equal height, so the buttons — and this band — align). */
function BandDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[113px] lg:block">
      <DashRule edge="top" {...BAND_TRIGGER} />
      <DashRule edge="bottom" {...BAND_TRIGGER} />
      {/* Edge cells — each fills the whole outer margin, from the viewport edge
          right up to the card's outer edge (the decor box is the page-container,
          so its 0 / 100% sit on the outer card edges), putting corner dots on
          those edges. They bleed off-screen (clipped by the section). The three
          cells draw in with a small left-to-right stagger (delay). */}
      <HatchCell
        {...BAND_TRIGGER}
        className="absolute hidden lg:block"
        delay={0}
        style={{ left: "calc(50% - 50vw)", width: "calc(50vw - 50%)", top: 0, height: 113 }}
      />
      {/* Centre-gutter cell — fills the gap between the two image columns, so
          its inner edges (and corner dots) land on the cards' inner edges. */}
      <HatchCell
        {...BAND_TRIGGER}
        className="absolute hidden lg:block"
        delay={90}
        style={{ left: "50%", top: 0, height: 113, width: "var(--gut)", transform: "translateX(-50%)" }}
      />
      <HatchCell
        {...BAND_TRIGGER}
        className="absolute hidden lg:block"
        delay={180}
        style={{ left: "100%", width: "calc(50vw - 50%)", top: 0, height: 113 }}
      />
    </div>
  );
}

/** The card that holds an odd row's empty column: no project yet, just the
 *  a selection box spinning through shapes — a new one is being built. Same anatomy as a
 *  project card (crop-marked title, ink mount, blurb, bar) so the grid reads
 *  as four, but the bar is a status, not a link. */
function UpcomingCard() {
  return (
    <article aria-label="A new project, in progress" className="group relative z-10 flex flex-col">
      <div className="flex flex-col">
        <div className="relative mb-5 py-1.5">
          <TitleCorners />
          <h3 className="type-subheading text-shimmer text-center uppercase">
            IN THE WORKS
            {/* Loading dots: they appear one by one inside the same shimmer
                (see .loading-dots in globals.css). */}
            <span aria-hidden className="loading-dots">
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </span>
          </h3>
        </div>
        <div className="bg-ink p-[clamp(10px,1.6vw,18px)]">
          <div className="relative w-full overflow-hidden" style={{ aspectRatio: "388 / 216" }}>
            <ShapeSwap className="absolute inset-0" />
          </div>
        </div>
      </div>
      <div className="mt-auto pt-[clamp(28px,3vw,52px)]">
        <div className="flex flex-col">
          <div className="flex h-[72px] items-center justify-center px-6">
            <RevealText
              text="Something new is taking shape. It lands here when it's ready."
              className="type-body-sm text-center text-ink-muted"
              {...BAND_TRIGGER}
            />
          </div>
          <div aria-hidden className="btn-bracket pointer-events-none relative flex h-10 w-full">
            <span className="type-caption text-ink-muted">In progress</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function Row({ pair, upcoming = false }: { pair: SideProject[]; upcoming?: boolean }) {
  return (
    <div
      className="relative grid grid-cols-1 gap-y-12 lg:grid-cols-[1fr_var(--gut)_1fr] lg:gap-y-0"
      style={{ ["--gut" as string]: "clamp(2rem, 12vw, 15rem)" } as CSSProperties}
    >
      <BandDecor />
      {/* Each card is an <article> — a self-contained project unit, matching how
          the Work section wraps its tickets. `group` so hovering anywhere on it
          tightens the title's crop-mark brackets (see TitleCorners). */}
      <article className="group relative z-10 flex flex-col">
        <CardHead p={pair[0]} />
        <div className="mt-auto pt-[clamp(28px,3vw,52px)]">
          <CardFoot p={pair[0]} />
        </div>
      </article>
      {/* Gutter spacer — desktop only */}
      <div aria-hidden className="hidden lg:block" />
      {pair[1] ? (
        <article className="group relative z-10 flex flex-col">
          <CardHead p={pair[1]} />
          <div className="mt-auto pt-[clamp(28px,3vw,52px)]">
            <CardFoot p={pair[1]} />
          </div>
        </article>
      ) : upcoming ? (
        <UpcomingCard />
      ) : (
        // An odd project count: hold the column so the row's band decoration
        // still spans the full grid rather than collapsing to one card's width.
        <div aria-hidden />
      )}
    </div>
  );
}

/** The section shell, shared with the case studies' "Next Stops": the same
 *  header, clusters and two-up rows, under whatever title it is given. */
export function StreetSection({
  id,
  title,
  lead,
  tail,
  projects,
  upcoming = false,
}: {
  id: string;
  title: string;
  /** The subtitle's two halves: a muted word, then the darker rest. */
  lead: string;
  tail: string;
  projects: SideProject[];
  /** Fill an odd row's empty column with the in-progress card. */
  upcoming?: boolean;
}) {
  return (
    <section
      id={id}
      aria-label={title}
      className="relative overflow-x-clip bg-background py-24 sm:py-32"
    >
      {/* Section-opening full-bleed dashed rule. */}
      <DashRule edge="top" />

      <div className="page-container">
        {/* Header — left-aligned, with periwinkle square-pair clusters
            (corner-to-corner) hugging the title's left and right ends, an upper
            and a lower pair on each side, mirrored across both axes. */}
        <header className="mb-16 sm:mb-20">
          <div className="relative inline-block">
            <Cluster variant="tl" enter="0.2s" className="absolute left-0 -top-[22px] hidden lg:block" />
            {/* The lower pair clears the tagline by the same ~8px the upper
                pair leaves above the heading's capitals: -28px puts the 20px
                box 8px under the tagline's line box. */}
            <Cluster variant="bl" enter="0.5s" className="absolute left-0 -bottom-[28px] hidden lg:block" />
            <Cluster variant="tr" enter="0.35s" className="absolute -right-[23px] -top-[22px] hidden lg:block" />
            <Cluster variant="br" enter="0.65s" className="absolute -right-[23px] -bottom-[28px] hidden lg:block" />
            {/* The left mark sits flush on the text's left edge (0) while the
                right mark sits 46px past its right edge — the pair aren't
                symmetric around the text. Shifting the text right by half
                that gap (23px, lg+ only — the marks are decorative and hidden
                below lg) centers it between the two, without moving either
                mark: the right mark's own offset is trimmed to match (46→23)
                so it lands back at its original spot once the text's shift
                grows this box by the same 23px. */}
            <h2 className="type-heading text-ink-alt lg:ml-[23px]">{title}</h2>
            <p className="type-tagline mt-3 lg:ml-[23px]">
              <span className="text-ink-muted">{lead}</span>{" "}
              <span className="text-ink-alt">{tail}</span>
            </p>
          </div>
        </header>

        <div className="flex flex-col gap-16 sm:gap-24 lg:gap-0">
          {pairUp(projects).map((pair, i) => (
            <div key={i} className={i > 0 ? "lg:mt-24" : ""}>
              <Row pair={pair} upcoming={upcoming} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function SideStreets() {
  return <StreetSection id="side-streets" title="SIDE STREETS" lead="Keep" tail="wandering." projects={PROJECTS} upcoming />;
}
