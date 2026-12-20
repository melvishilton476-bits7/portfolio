import type { Metadata } from "next";
import Image from "next/image";
import Toc from "../zenxo/Toc";
import PixelStrip from "@/components/case/PixelStrip";
import { BoilDefs } from "@/components/case/DirectionMark";
import GrowOnView from "@/components/GrowOnView";
import TitanConstruction from "@/components/case/TitanConstruction";
import { TiltCard } from "@/components/ui/tilt-card";
import {
  BODY_FONT,
  COL,
  HEAD,
  WIDE,
  Frame,
  Shot,
  Meta,
  P,
  Section,
  Statement,
  Sub,
  Subsection,
  Tiles,
  grain,
  type Tone,
} from "@/components/lab/LabKit";

/**
 * LAB — Titan in the Rachel Chen layout (see LabKit). Not linked anywhere and
 * kept out of search; compare against /work/titan-rebrand.
 *
 * The frames take Titan's own materials rather than a neutral grey:
 *   STEEL    — Steel Veil under film grain: the reference, the dead ends and
 *              the "before" (the problem side);
 *   OBSIDIAN — Obsidian Depth under white grain: what the brand became (the
 *              solution side);
 *   PLAIN    — a flat light grey for photographs that bring their own colour.
 * The grain is the hero film's, so every frame reads as the same stock.
 */

export const metadata: Metadata = {
  title: "Titan (layout study)",
  robots: { index: false, follow: false },
};

const STEEL: Tone = { bg: "#eff0f2", texture: grain(0.1), tag: "#4d545e" };
const OBSIDIAN: Tone = { bg: "#0b1117", texture: grain(0.09, true), tag: "rgba(240,243,247,0.62)" };
const PLAIN: Tone = { bg: "#f4f5f6", tag: "rgba(50,64,79,0.6)" };

/** The hero film's ember, sampled off the goggles. */
const EMBER = "236,96,38";

const SECTIONS = [
  { id: "context", label: "Context" },
  { id: "problem", label: "Problem" },
  { id: "starting-point", label: "Starting point" },
  { id: "turn", label: "The turn" },
  { id: "mark", label: "The mark" },
  { id: "typeface", label: "Typeface" },
  { id: "system", label: "System" },
  { id: "in-use", label: "In use" },
  { id: "campaign", label: "Campaign" },
  { id: "reflection", label: "Reflection" },
];

const REFERENCES = [
  { src: "/case/titan/reference-board/wrap-shades.webp", w: 736, h: 944, tag: "Wrap shades", alt: "Wraparound sport shades from the reference board" },
  { src: "/case/titan/reference-board/shield-visor.webp", w: 718, h: 920, tag: "Shield visor", alt: "A single-lens shield visor from the reference board" },
  { src: "/case/titan/reference-board/optical-frames.webp", w: 874, h: 1120, tag: "Optical frames", alt: "Everyday optical frames from the reference board" },
] as const;

/** Named for what each tried, not graded. */
const DIRECTIONS = [
  { tag: "01 / Eyes", alt: "Two narrow eye shapes, angled upward" },
  { tag: "02 / Head", alt: "A horned head reduced to a few strokes" },
  { tag: "03 / Brow and stem", alt: "A wide brow line with a stem dropping through the centre" },
  { tag: "04 / Wing", alt: "A single swept wing shape with stippled shading" },
  { tag: "05 / Monogram", alt: "A blocky monogram with an eye set into it" },
  { tag: "06 / Horned T", alt: "A compact T whose arms curl up like horns" },
] as const;

const IN_USE = [
  { src: "/case/titan/inuse/frames.webp", tag: "Frames", alt: "The frames worn close up, lenses caked in dust, the mark in white on the brow" },
  { src: "/case/titan/inuse/packaging.webp", tag: "Packaging", alt: "The black-to-amber goggle box standing on grey rock" },
  { src: "/case/titan/inuse/cards.webp", tag: "Business cards", alt: "Three business cards fanned on linen: amber, blue and the contact side" },
  { src: "/case/titan/inuse/idcard.webp", tag: "ID card", alt: "A staff ID card on an orange lanyard, the mark in an amber block" },
  { src: "/case/titan/inuse/letterhead.webp", tag: "Letterhead", alt: "The letterhead photographed at an angle, the mark in an amber block at its head" },
  { src: "/case/titan/system/printed-manual.webp", tag: "Printed manual", alt: "The printed brand manual held over a dark wood table" },
] as const;

/** A photo filling its tile or frame. */
function Fill({ src, alt, sizes, position }: { src: string; alt: string; sizes: string; position?: string }) {
  return <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" style={position ? { objectPosition: position } : undefined} />;
}

/** One line of type study: the T beside the wordmark. */
function TypeLine({ letter, word, alt, invert }: { letter: string; word: string; alt: string; invert?: boolean }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] items-center gap-5" role="img" aria-label={alt}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={letter} alt="" className="block h-auto w-full" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={word} alt="" className={`block h-auto w-full px-[6%] ${invert ? "invert" : ""}`} />
    </div>
  );
}

export default function TitanLab() {
  return (
    <main className={`flex-1 bg-white pb-40 ${BODY_FONT}`}>
      <Toc items={SECTIONS} name="Titan" />

      {/* The hero: the ember film still with the lockup on it. */}
      <div className={`${WIDE} pt-[240px]`}>
        <div className="relative">
          <PixelStrip rgb={EMBER} />
          <TiltCard effect="evade" scale={1.01} tiltLimit={4} perspective={1600} glare={0.06}>
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-black after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-['']">
              <Image src="/case/titan/hero-bg.webp" alt="" fill priority sizes="933px" className="object-cover" style={{ objectPosition: "50% 45%" }} />
              <Image
                src="/case/titan/hero-lockup.png"
                alt="TITAN"
                width={684}
                height={280}
                priority
                className="absolute left-1/2 top-1/2 h-auto w-[40%] -translate-x-1/2 -translate-y-1/2"
              />
            </div>
          </TiltCard>
        </div>
      </div>

      <header className={`${COL} pt-10`}>
        <h1 className="font-display m-0 text-[36px] font-normal leading-[1.15] text-[#32404f]" style={HEAD}>
          Rebuilding a legacy name as performance eyewear
        </h1>
        <Meta
          items={[
            { label: "Role", values: ["Solo, self-directed"] },
            { label: "Timeline", values: ["3 months, 2025"] },
            { label: "Scope", values: ["Identity and logo", "Custom type", "Colour system", "Campaign"] },
          ]}
        />
      </header>

      <Section id="context" label="Context">
        <Statement>The brief was open, so I gave Titan a problem it had never touched.</Statement>
        <P className="mt-5">
          I spent too long before a Travis Scott show looking for glasses I actually wanted to wear, and never found
          any. Titan already makes the glasses you wear every day. I kept wondering what the brand would look like if
          it went after something rougher.
        </P>
        <P className="mt-4">
          Performance is a segment Titan has never entered, and sport is where my head goes by default. This is what
          that move would look like: three months, start to finish, on my own.
        </P>
        <Tiles
          className="mt-8"
          ratio={0.78}
          items={REFERENCES.map((r) => ({
            tag: r.tag,
            tone: PLAIN,
            node: <Fill src={r.src} alt={r.alt} sizes="(max-width: 640px) 50vw, 220px" />,
          }))}
        />
      </Section>

      <Section id="problem" label="Problem">
        <Statement>Performance eyewear mostly shouts.</Statement>
        <P className="mt-5">
          Aggressive angles, loud colour, logos sized for a stadium. It reads as sport because it looks like sport, not
          because anything about it performs.
        </P>
        <P className="mt-4">
          I wanted a brand that stays calm and still holds up in conditions that don&rsquo;t care how it looks:
          precision, performance, protection.
        </P>
      </Section>

      <Section id="starting-point" label="Starting point">
        <Statement>I was stuck on the logo for weeks.</Statement>
        <P className="mt-5">
          It had to mean something and stay minimal, and those two kept pulling against each other. Anything meaningful
          got busy; anything minimal was just a shape. I had no reference: I was designing performance without looking
          at what performance is.
        </P>
        <BoilDefs count={DIRECTIONS.length} />
        <Tiles
          className="mt-8"
          ratio={4 / 3}
          items={DIRECTIONS.map((d, i) => ({
            tag: d.tag,
            tone: STEEL,
            label: d.alt,
            node: (
              <div className="absolute inset-0 m-[18%]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/case/titan/directions/direction-0${i + 1}.svg`}
                  alt=""
                  className="direction-boil h-full w-full object-contain"
                  style={{ filter: `url(#direction-boil-${i})` }}
                />
              </div>
            ),
          }))}
        />
      </Section>

      <Section id="turn" label="The turn">
        <Statement>I watched an eagle hunt on YouTube.</Statement>
        <P className="mt-5">
          Not research, just a video. The dive was clean, the correction mid-air was instant, and nothing was wasted.
          Nature doesn&rsquo;t separate form from function, because it was never given the option.
        </P>
        <Shot tag="An eagle dropping toward the water" ratio={1920 / 918} className="mt-8">
          <Fill src="/case/titan/eagle-spread.webp" alt="An eagle seen head-on, wings raised into a sharp arch as it drops toward the water" sizes="(min-width: 768px) 696px, 100vw" />
        </Shot>
        <Statement className="mt-12">That became the thesis: nature is the perfect design.</Statement>
      </Section>

      <Section id="mark" label="The mark">
        <Statement>I worked from the front of the head, not the silhouette in flight.</Statement>
        <P className="mt-5">
          A bird in flight would have made the mark about soaring, which isn&rsquo;t what eyewear should claim. Seen
          head-on, the brow ridge and outer eyes make two upward curves and the beak drops through the centre.
          Together they resolve into a T: the part of the animal that does the seeing.
        </P>
        <Tiles
          className="mt-8"
          cols={2}
          ratio={932 / 1145}
          items={[
            {
              tag: "Reference",
              tone: PLAIN,
              node: (
                <Fill
                  src="/case/titan/reference-eagle.webp"
                  alt="A golden eagle head-on, with the mark's axes and sight lines drawn over it"
                  sizes="(max-width: 640px) 100vw, 330px"
                />
              ),
            },
            {
              tag: "Construction",
              tone: OBSIDIAN,
              label: "The mark constructed from the eagle's brow, eyes and beak",
              // Draws once, the first time it's seen: the build IS the point.
              node: (
                <GrowOnView className="absolute inset-0 block">
                  <TitanConstruction />
                </GrowOnView>
              ),
            },
          ]}
        />
      </Section>

      <Section id="typeface" label="Typeface">
        <Statement>Nothing off the shelf worked under the mark, so I cut one.</Statement>
        <P className="mt-5">
          Sharp corners read cold against the mark&rsquo;s curves; rounded ones went soft and lost the engineering. I
          kept trying faces, expecting the next one to solve it. In the end I redrew Morgant with the mark&rsquo;s
          corner radius, and the wordmark stopped fighting the logo.
        </P>
        <Sub>Before → after</Sub>
        <div className="mt-4 flex flex-col gap-4">
          <Frame tone={STEEL} tag="Before: Morgant, as shipped">
            <TypeLine
              letter="/case/titan/type/letter-original.svg"
              word="/case/titan/type/wordmark-original.svg"
              alt="Morgant's T with a square outer corner, and TITAN set in unmodified Morgant"
            />
          </Frame>
          <Frame tone={OBSIDIAN} tag="After: the cut, sharing the mark's radius">
            <TypeLine
              letter="/case/titan/type/letter-custom.svg"
              word="/case/titan/type/wordmark-custom.svg"
              alt="The redrawn T with a rounded outer corner and chamfered join, and TITAN set in the custom cut"
              invert
            />
          </Frame>
        </div>
        <P className="mt-4 text-[#32404f]/60">The circles mark the two joins that moved.</P>
      </Section>

      <Section id="system" label="System">
        <Statement>The colours came from material, not from a swatch book.</Statement>
        <P className="mt-5">
          Obsidian Depth, Arctic Light and Steel Veil were photographed on stone and charred wood. Two gradients carry
          the two temperatures the brand works in: blue to white for clarity, black to orange for heat.
        </P>
        <Frame tone={PLAIN} tag="The palette on charred wood" className="mt-8">
          <div className="relative aspect-[4/3] w-full overflow-hidden">
            <Fill
              src="/case/titan/system/charred-wood.webp"
              alt="Obsidian Depth, Arctic Light and Steel Veil as chips over a photograph of charred wood"
              sizes="656px"
            />
          </div>
        </Frame>
        <Tiles
          className="mt-6"
          cols={2}
          ratio={4 / 3}
          items={[
            {
              tag: "Clarity",
              tone: PLAIN,
              node: (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/case/titan/system/gradient-clarity.svg"
                  alt="The clarity gradient, near-black through blue to near-white, with the mark on it"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ),
            },
            {
              tag: "Heat",
              tone: PLAIN,
              node: (
                <Image
                  src="/case/titan/system/gradient-heat.webp"
                  alt="The heat gradient, pale cream through orange to black, with the mark on it"
                  fill
                  sizes="(max-width: 640px) 100vw, 330px"
                  className="object-fill"
                />
              ),
            },
          ]}
        />
      </Section>

      <Section id="in-use" label="In use">
        <Statement>Frames, packaging, cards, an ID, a letterhead and a printed manual.</Statement>
        <P className="mt-5">
          Anything left theoretical would also have been left untested, so I built it out. The manual was printed, not
          exported, at the one shop I found with the paper I wanted, two hours away.
        </P>
        <Tiles
          className="mt-8"
          ratio={1}
          items={IN_USE.map((u) => ({
            tag: u.tag,
            tone: PLAIN,
            node: <Fill src={u.src} alt={u.alt} sizes="(max-width: 640px) 50vw, 220px" />,
          }))}
        />
      </Section>

      <Section id="campaign" label="Campaign">
        <Statement>Four faces. Mud, snow, heat, endurance.</Statement>
        <P className="mt-5">
          Each frame is shot on a person rather than a product. The line closes the image after the scene has done the
          work: a claim about dust and glare that an apex predator&rsquo;s design already guarantees.
        </P>
        <div className="mt-8 flex flex-col gap-6">
          <Shot tag="Nothing gets through: bus shelter" ratio={1600 / 1067}>
            <Fill
              src="/case/titan/campaign/bus-stop.webp"
              alt="The NOTHING GETS THROUGH poster lit in a bus shelter on a dark street"
              sizes="(min-width: 768px) 696px, 100vw"
            />
          </Shot>
          <Shot tag="Nothing gets through: building banner" ratio={16 / 10}>
            <Fill
              src="/case/titan/campaign/banner.webp"
              alt="The campaign as a fabric banner on a stone building, a mud-covered rider's eyes above the line"
              sizes="(min-width: 768px) 696px, 100vw"
              position="50% 55%"
            />
          </Shot>
        </div>
      </Section>

      <Section id="reflection" label="Reflection">
        <Statement>A thesis is worth more than a reference.</Statement>
        <P className="mt-5">
          Weeks of collecting shapes got me nowhere. One idea about how nature solves problems unlocked the mark, the
          palette, the line and the campaign in about a week.
        </P>
        <Subsection label="If I revisited it">
          <P className="mt-3">
            I&rsquo;d put that idea at the front of the manual instead of leaving it implicit on the logo page. Read
            cold, an eagle-derived mark looks like I picked an eagle because eagles look sharp.
          </P>
        </Subsection>
      </Section>
    </main>
  );
}
