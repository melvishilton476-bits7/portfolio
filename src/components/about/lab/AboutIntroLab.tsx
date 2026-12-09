import DashRule from "@/components/DashRule";
import HatchCell from "@/components/HatchCell";
import GrowOnView from "@/components/GrowOnView";
import CropFrame from "@/components/CropFrame";
import { BLUE } from "../Polaroid";
import BeachStage, { StageNetwork } from "./BeachStage";
import { Geist } from "next/font/google";

// Body face for the bio, as on the work card and the Zenxo lab study.
const geist = Geist({ subsets: ["latin"] });

/**
 * The top of the About page: the title band, then the bio, the portrait and the
 * list of things I like, side by side.
 *
 * The band is the site's existing section-opener vocabulary, unchanged — two
 * full-bleed dashed rules with periwinkle hatch cells bookending the heading,
 * exactly as "Come have a seat!" opens Contact. Reusing it rather than
 * inventing an About-specific header is the point: a new page should arrive
 * looking like the same site.
 *
 * Below the band it is two columns: the print on the left, everything the page
 * has to say on the right. The source ran the prose either side of the
 * photograph, which reads beautifully as annotation and leaves a hole — the bio
 * is four lines against a print four hundred deep, so a third of the row was
 * white with nothing in it. One column of text down the right fills that height
 * with the words it already had.
 *
 * The print keeps the whole left track to itself because the composition is
 * WIDER than the card: the two face crops hang outside it either side, and
 * giving the stage its own column is what lets them do that without being
 * pushed off the page or into the prose. Below `lg` it collapses to one column,
 * portrait first — a face is a better thing to land on than six lines of prose.
 */


/* The two tracks, against the source's own 1137-wide page.
   The left one is the PRINT'S STAGE, not the card: 524 source px carrying the
   card's 279.7 plus the crops that overhang it, printed a fifth larger than the
   source drew it — 524 x 1.2 = 629. The right one takes what is left after a
   gutter, which lands the prose on a ~400px measure: long enough not to break
   the bio across six ragged lines, short enough to still read as a column.
   `fr`, so the proportion holds from 1024 up rather than drifting as the
   container grows. Written out literally in the class below rather than built
   from a constant — Tailwind reads source text, and a name assembled at runtime
   never reaches the stylesheet. */

export default function AboutIntroLab() {
  // Top clearance is only needed from md up: the nav is fixed to the top there
  // and to the BOTTOM below it, where this padding would just be an empty
  // screenful above the title.
  return (
    <section aria-labelledby="about-title" className="relative pt-12 md:pt-28">
      {/* ---- Title band ------------------------------------------------------
          One line now, not two, and the emphasis is carried in CAPS as well as
          weight: at 38px across a full container the old two-line setting left
          a hole under the second line that nothing filled. */}
      <div className="page-container relative">
        <div className="title-band relative flex items-center justify-center">
          <DashRule edge="top" />
          <DashRule edge="bottom" />
          {/* The cells sit hard against the title rather than out at the page
              edge, because the title is centred here — parked in the gutters
              they would read as two unrelated marks at the far sides of the
              screen instead of as brackets on the heading. Hidden below lg,
              where the heading wraps and there is no room beside it. */}
          {/* Hard against the title, which is now a single short word — the
              426px the old sentence needed would leave the cells stranded out
              in the gutters with nothing between them. */}
          <HatchCell className="absolute inset-y-0 hidden w-[48px] lg:block" style={{ right: "calc(50% + 120px)" }} delay={0} />
          <h1 id="about-title" className="type-heading text-ink-hero text-center">
            ABOUT
          </h1>
          <HatchCell className="absolute inset-y-0 hidden w-[48px] lg:block" style={{ left: "calc(50% + 120px)" }} delay={120} />
        </div>
      </div>

      {/* ---- Print · everything else ----------------------------------------
          The gutter is a track rather than a `gap` so the two halves keep the
          exact proportion above whatever the container does. */}
      <div className="page-container mt-10 lg:mt-16">
        {/* LAB: the Figma redraw (950:4224) — prose left, the beach print right.
            Tracks on the 1152 measure: 72 lead-in, 360 prose, 96 gutter, and
            the stage takes the rest at 624, a good third bigger than the
            redraw's 456. */}
        <GrowOnView className="grid gap-y-12 lg:grid-cols-[72fr_360fr_96fr_624fr] lg:gap-y-0">
          {/* The print leads on mobile and takes the left track on desktop. No
              overhang trickery any more: the track IS the stage, so the crops
              hang inside their own column and the left one lands flush with the
              content edge the rest of the page starts from. */}
          <div className="order-1 mx-auto w-full max-w-[430px] lg:order-none lg:col-start-4 lg:row-start-1 lg:max-w-[min(82%,calc((100svh-17rem)*0.744))] lg:self-start relative">
            <StageNetwork />
            <BeachStage />
          </div>

          {/* One column, centred against the print's height, spaced by the same
              rhythm throughout — bio, then the list, then the line that asks
              for a reply. Centred rather than spread edge to edge: `between`
              would open holes as large as the ones this layout was meant to
              close the moment the print grew taller than the words. */}
          <div className="order-2 flex flex-col gap-9 lg:order-none lg:col-start-2 lg:row-start-1 lg:justify-start lg:pt-6">
            {/* The line the title used to carry. It reads better here, next to
                the face it describes, than as a sentence stretched across a
                band — and it lets the band say the one word a page title
                should. Crop marks because it is a plate, not a paragraph: the
                same frame the "SIGHTS to SEE" caption wears. */}
            <CropFrame as="div" x={30} y={12}>
              {/* Leading is an inline style, not a `leading-` class: the
                  type-* utilities are declared after Tailwind's in globals.css
                  and set line-height themselves, so at equal specificity the
                  tier wins and the class silently does nothing. */}
              <p className="type-subheading" style={{ lineHeight: 1.5 }}>
                <span className="block" style={{ color: BLUE }}>
                  OBSESSIVE DESIGNER
                </span>
                <span className="text-ink-hero block">&amp; PROFESSIONAL FUN HAVER</span>
              </p>
            </CropFrame>

            {/* The bio as one tight block: 12px between paragraphs, as on
                Rachel Chen's about, rather than the column's 36px gap. */}
            <div className="flex flex-col gap-3">
              {/* Hierarchy by colour, not weight (as on Rachel Chen's about):
                  the lead statement in full ink, everything after it in muted
                  grey, the links lifted back to ink. All in Geist, regular. */}
              <p className={`${geist.className} text-[15px] leading-[22.5px] tracking-[-0.005em] text-ink`}>
                I like working with people, on products for people — and pushing the limits on how
                platforms and tech interact with them.
              </p>

              <div className={`${geist.className} text-[15px] leading-[22.5px] tracking-[-0.005em] text-[rgba(50,64,79,0.55)]`}>
                {/* One paragraph, no bullets: the likes run on as a single sentence. */}
                <p>
                  Outside of design and research, I like reading up on random biology, dribbling
                  past three people on the football pitch (on average), performing gluttony at
                  obscure restaurants, and watching one movie a week and calling myself a
                  cinephile.
                </p>
              </div>

              {/* Last in the column rather than centred under the whole row: it
                  is the end of what the page is saying, and it belongs to the
                  voice saying it. */}
              {/* External links carry rel="noreferrer" — target="_blank" hands
                  the new tab a window.opener back to this page without it. */}
              {/* Same type-note as the two blocks above it. It was a caption —
                  a smaller token — which read as a footnote to the column rather
                  than the last thing the column says. */}
              <p className={`${geist.className} text-[15px] leading-[22.5px] tracking-[-0.005em] text-[rgba(50,64,79,0.55)]`}>
                To befriend me or hire me, reach out on{" "}
                <a
                  href="https://www.linkedin.com/in/melvis-hilton-1b2982291"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink underline decoration-ink/30 underline-offset-[3px] transition-colors hover:decoration-ink"
                >
                  LinkedIn
                </a>
                ,{" "}
                <a
                  href="https://www.instagram.com/melvis_18_08_/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-ink underline decoration-ink/30 underline-offset-[3px] transition-colors hover:decoration-ink"
                >
                  Instagram
                </a>
                , or by{" "}
                <a
                  href="mailto:melvishilton476@gmail.com"
                  className="text-ink underline decoration-ink/30 underline-offset-[3px] transition-colors hover:decoration-ink"
                >
                  email
                </a>
                —can&rsquo;t wait to meet you!
              </p>
            </div>
          </div>
        </GrowOnView>
      </div>
    </section>
  );
}
