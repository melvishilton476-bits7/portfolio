import HeroStickyFit from "./HeroStickyFit";
import HeroHead from "./HeroHead";
import HeroHalo from "./HeroHalo";
import SelectedName from "./SelectedName";
import StackRow from "./StackRow";
import HeroAccents from "./HeroAccents";
import EngineerDecode from "./EngineerDecode";
import { Geist } from "next/font/google";

const geist = Geist({ subsets: ["latin"] });

/**
 * Hero — headline, lead, tech-stack row, and the "Take a tour" CTA.
 * The central graphic and stack icons are placeholders pending real assets.
 * Structure kept animation-friendly (stable wrappers) for GSAP later.
 *
 * Sticky and behind the Work slab (z-0): it pins to the top and holds still
 * while "Sights to See" scrolls up and over it like a card being pulled
 * across. Bounded by the group wrapper in page.tsx, so it unsticks once Work
 * ends rather than lingering behind later sections.
 */
export default function Hero() {
  return (
    <section
      className="page-container sticky top-0 z-0 flex min-h-screen flex-col justify-center pt-24 sm:pt-32"
      id="top"
      // Names the region. A <section> without an accessible name is announced
      // as an anonymous "region", which tells a screen-reader user nothing —
      // naming it makes the page's four areas navigable.
      aria-label="Introduction"
    >
      {/* Scattered blueprint accents behind everything — periwinkle squares,
          a lime block, a corner bracket, plus-marks and two rules bracketing
          the headline. See globals.css → HERO ACCENTS. */}
      <HeroAccents />
      <HeroStickyFit targetId="top" />

      <div className="mx-auto flex max-w-[720px] -translate-y-[30px] flex-col items-center text-center">
        {/* The central hero animation (public/hero-animation.gif, the figure
            in the office chair) is out for now; the file stays, so it can come
            back as an <Image> here. This empty box holds its exact footprint
            (same width clamp, same 1024:576 shape, same margin), because the
            hero's dashed rules and hatch cells are placed to frame the
            headline where it sat with the animation above it. */}
        <div className="relative mb-8 aspect-[1024/576] w-[clamp(220px,40vw,360px)]">
          {/* The head that turns to the cursor. The ring (HeroRing.tsx) and
              the cartoon portrait (BoilFace.tsx) are parked, not deleted. */}
          {/* Sun parked while the halo is tried (same palette, they merged):
              <HeroSun className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-[62%] -translate-x-1/2 -translate-y-1/2" /> */}
          <HeroHead className="pointer-events-none absolute left-1/2 top-1/2 z-[1] aspect-[705/930] h-[32%] -translate-x-1/2 -translate-y-1/2" />
          {/* The halo: the ring's band made level and thin, in the sun's
              indigo, with code running round it. Back half behind the head,
              front half across it; placed with left/top calc, not translate,
              so the head (z-[1]) can sit between its two layers. Square:
              56% of the box's height is 31.5% of its 1024:576 width. */}
          <HeroHalo className="pointer-events-none absolute left-[calc(50%-15.75%)] top-[calc(50%-28%-36px)] h-[56%] w-[31.5%]" />
        </div>

        {/* Greeting — matches the lead's size (same type-lead token) rather
            than a smaller eyebrow; keeps its own darker ink colour and weight
            since it still reads first, just no longer at a different scale. */}
        <p className={`${geist.className} mb-3 text-lead font-normal leading-[1.4] tracking-[-0.015em] text-ink`}>
          Hello, I am Melvis,
        </p>

        {/* Headline — the selection motif rides DESIGNER. DESIGNER and
            ENGINEER share the base display weight; the connecting words
            ("A", "who can") are a lighter weight so the two roles stand out. */}
        <div className="relative w-full">
          {/* aria-label pins the accessible name to the clean sentence. Without
              it the name is computed from the subtree, which pulls in the decode
              effect's duplicate word and the leader glyph — it announced as
              "A DESIGNER who can ↗ENGINEERENGINEER". An explicit label on the
              heading wins over name-from-content outright. */}
          <h1
            className="type-display text-ink-hero text-balance"
            aria-label="A DESIGNER who can SIMPLIFY"
          >
            <span className="font-light" style={{ fontWeight: 300 }}>
              A
            </span>{" "}
            <SelectedName>
              <span className="text-ink">DESIGNER</span>
            </SelectedName>{" "}
            <span className="font-light" style={{ fontWeight: 300 }}>
              who can
            </span>{" "}
            {/* ENGINEER decodes in on load — grey glyphs scramble and lock to
                black one slot at a time, then the periwinkle box + arrow leader
                draw in. The box still hugs the word (relative wrapper + em-inset
                border) so it tracks it at any width. See EngineerDecode.tsx. */}
            <EngineerDecode />
          </h1>
        </div>

        {/* Lead */}
        <p
          className={`${geist.className} mt-6 max-w-[494px] text-balance text-lead font-normal leading-[1.45] tracking-[-0.015em] text-[rgba(50,64,79,0.6)]`}
        >
          I help build and simplify systems that
          <br />
          put people first and work brilliantly.
        </p>

        {/* Stack row — icons/circles unchanged; the "My Stack" label is
            dropped per the reference. */}
        <div className="mt-8 flex flex-col items-center">
          <StackRow />
        </div>

        {/* CTA — the site's solid button, on its own (no outer crop marks:
            those belong to the bracketed style). */}
        <div className="relative mt-11 inline-block">
          <a
            href="#work"
            className="btn-solid"
          >
            <span className="type-label font-medium" style={{ fontSize: "0.9375rem" }}>
              Take a tour
            </span>
            <span aria-hidden className="leading-none" style={{ fontSize: "1rem" }}>
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
