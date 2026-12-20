import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { Geist } from "next/font/google";
import Toc from "./Toc";
import MotionCards from "./MotionCards";
import PixelStrip from "@/components/case/PixelStrip";
import { DirectionBoilDefs } from "@/components/case/ZenxoDirection";
import ZenxoDirectionSketch from "@/components/case/ZenxoDirectionSketch";
import ZenxoFunnel from "@/components/case/ZenxoFunnel";

/** The three directions explored, as on the live case study (short copy). */
const DIRECTIONS = [
  { letter: "A", label: "Editor only", src: "/case/zenxo/directions/editor-only.svg", alt: "Wireframe: a single full-width form column, no canvas", note: "Familiar, but can’t show a rule shared across legs.", tint: "#f6e6da", accent: "#e08a52", variant: "form" },
  { letter: "B", label: "Canvas-led", src: "/case/zenxo/directions/canvas-led.svg", alt: "Wireframe: a full-frame canvas of connected nodes, form as a side panel", note: "Honest model, but a node editor is a lot to learn.", tint: "#dcefec", accent: "#3f9e91", variant: "canvas" },
  { letter: "C", label: "Live canvas", src: "/case/zenxo/directions/editor-led.svg", alt: "Wireframe: the form as a narrow column with the canvas beside it", note: "The form traders know, mirrored live as a graph.", tint: "#e7e6ff", accent: "#8581ff", variant: "split", shipped: true },
] as const;
import { TiltCard } from "@/components/ui/tilt-card";
import CaseVideo, { cropRatio } from "@/components/case/CaseVideo";

/** Same crop as the live case study (src/case-studies/zenxo.tsx). */
const ZENBOT_CROP = { x: 100, y: 90, w: 1400, h: 700, sw: 1600, sh: 900 } as const;
import CardShots from "./CardShots";
// Shared with every lab case study so the hero and column match across them.
import { COL, WIDE } from "@/components/lab/LabKit";

/**
 * LAB — the Zenxo case study set in Rachel Chen's grid language
 * (rachelchen.tech/projects/figma), kept in Melvis's own type (Space Grotesk)
 * and visuals. A preview to compare against /work/zenxo-strategy-builder; not
 * linked anywhere and kept out of search.
 *
 * Her grid, measured at 1470 wide:
 *   - one centred text column, 696 px: title, statements, body, most images;
 *   - a wider plate, 933 px, only for the opening film;
 *   - three-up rows of 219 px tiles (19 px gutters) inside the 696 column;
 *   - a meta row of three label-over-value columns under the title;
 *   - each section: a small muted label, a large statement, body, visual.
 * Her type steps, in this site's face: 36 title, 28 statement, 18 sub-head,
 * 15 / 22.5 for everything else, with hierarchy carried by ink opacity
 * (100 / 80 / 55 / 40 / 25) rather than size or weight. No bold, no caps.
 */

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "Zenxo (layout study)",
  robots: { index: false, follow: false },
};

const HEAD = { letterSpacing: "-0.04em" } as const;

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "solution", label: "Solution" },
  { id: "results", label: "Results page" },
  { id: "card", label: "Dashboard card" },
  { id: "motion", label: "Motion" },
  { id: "outcome", label: "Outcome" },
  { id: "reflection", label: "Reflection" },
];

function Label({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[15px] leading-[22.5px] text-[#32404f]/55">{children}</p>;
}
function Statement({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display m-0 mt-3 text-[28px] font-normal leading-[1.2] text-[#32404f]" style={HEAD}>
      {children}
    </h2>
  );
}
function P({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`m-0 text-[15px] leading-[22.5px] text-[#32404f]/80 ${className}`}>{children}</p>;
}
function Vid({ src, label, className = "" }: { src: string; label: string; className?: string }) {
  return <video className={`block w-full ${className}`} src={src} autoPlay muted loop playsInline preload="metadata" aria-label={label} />;
}
function Cap({ children }: { children: ReactNode }) {
  return <figcaption className="mt-2 text-[15px] leading-[22.5px] text-[#32404f]/55">{children}</figcaption>;
}
function Section({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section id={id} className={`${COL} scroll-mt-28 pt-[80px]`}>
      <hr aria-hidden className="m-0 mb-[60px] h-px border-0 bg-[#32404f]/10" />
      <Label>{label}</Label>
      {children}
    </section>
  );
}

export default function ZenxoLab() {
  return (
    <main className={`${geist.variable} flex-1 bg-white pb-40 [&_:is(p,figcaption,li,a,span):not(figure_div_*)]:[font-family:var(--font-geist)]`}>
      <Toc items={SECTIONS} />

      {/* The opening film, wider than the column. */}
      <div className={`${WIDE} pt-[240px]`}>
        <div className="relative">
          <PixelStrip />
        {/* Same hover tilt as the live case study's hero (CaseHero). */}
        <TiltCard effect="evade" scale={1.01} tiltLimit={4} perspective={1600} glare={0.06}>
          <Image src="/case/zenxo/thumb.webp" alt="Zenxo" width={1866} height={1050} sizes="933px" priority className="block h-auto w-full" />
        </TiltCard>
        </div>
      </div>

      <header className={`${COL} pt-10`}>
        <h1 className="font-display m-0 text-[36px] font-normal leading-[1.15] text-[#32404f]" style={HEAD}>
          A visual strategy builder for options traders
        </h1>
        <div className="mt-8 grid grid-cols-3 gap-x-[19px]">
          <div>
            <Label>Team</Label>
            <P className="mt-1 text-[#32404f]">2 PMs, 3 designers</P>
            <P className="text-[#32404f]">10 engineers</P>
          </div>
          <div>
            <Label>Timeline</Label>
            <P className="mt-1 text-[#32404f]">May – Aug 2026</P>
            <P className="text-[#32404f]">Shipped</P>
          </div>
          <div>
            <Label>Scope</Label>
            <P className="mt-1 text-[#32404f]">Interaction design</P>
            <P className="text-[#32404f]">Design systems</P>
            <P className="text-[#32404f]">Motion</P>
          </div>
        </div>
      </header>

      <Section id="overview" label="Overview">
        <Statement>We fixed the form, and you still couldn&rsquo;t see your own strategy.</Statement>
        <P className="mt-5">
          Indian retail traders build multi-leg options strategies (several buy and sell positions that work as one) and
          backtest them against years of market data before risking real money.
        </P>
        <div className="relative mt-4 aspect-[696/392] overflow-hidden bg-[#f3f3f3]">
          <Image
            src="/case/zenxo/old-form-strip.webp"
            alt="The previous Zenxo builder: nine configuration sections stacked in one scrolling column"
            fill
            sizes="696px"
            className="object-cover object-top"
          />
        </div>
        <div className="mt-[80px] border-t border-[#32404f]/10 pt-[60px]">
          <Label>My role</Label>
          <Statement>I owned the visual language and co-designed the builder</Statement>
          <P className="mt-5">
            I designed the login flow, the live strategy card, the colour system and all of the motion, and co-designed
            the strategy builder and the results page with two other designers, working with the PMs and engineers from
            first sketches to ship.
          </P>
        </div>
      </Section>

      <Section id="problem" label="Problem">
        <Statement>A form can only list settings. It can&rsquo;t hold a rule that belongs to three legs at once.</Statement>
        <P className="mt-5">
          The first build put everything into 9 form sections on one scroll: 25 controls before you&rsquo;d described a
          single leg. The traders on our team said it plainly: there&rsquo;s no structure here, and you can&rsquo;t see
          your own strategy.
        </P>
      </Section>

      <Section id="solution" label="Solution">
        <Statement>A strategy builder that shows you the strategy you&rsquo;re building.</Statement>
        <P className="mt-5">
          We laid the strategy out the way it runs: entries on top, legs across the middle, exits beneath, with the form
          beside it, so every setting has a place you can see.
        </P>
        <DirectionBoilDefs count={3} />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {DIRECTIONS.map((d, i) => (
            <figure key={d.label} className="m-0 flex flex-col gap-3">
              <div
                className="relative flex aspect-square items-center px-[9%] shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)]"
                style={{ background: d.tint }}
                role="img"
                aria-label={d.alt}
              >
                <ZenxoDirectionSketch variant={d.variant} accent={d.accent} index={i} />
              </div>
              <figcaption className="flex items-center gap-2 text-[15px] leading-[22.5px] text-[#32404f]/60">
                {d.letter} · {d.label}
                {"shipped" in d ? <span className="rounded-full bg-[#e7e6ff] px-2 text-[12px] leading-[18px] text-[#5f5ae6]">Shipped</span> : null}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-10 overflow-hidden bg-[#f7f7f5]">
          <Vid src="/case/zenxo/video/product-showcase.mp4?v=3" label="The Zenxo strategy builder, filled out step by step" />
        </div>
        <div className="mt-6 flex flex-col gap-10">
          <figure className="m-0">
            <div className="overflow-hidden bg-[#f7f7f5]">
              <Image src="/case/zenxo/feature-affordance.png" alt="The builder's node affordances" width={1392} height={870} sizes="696px" className="block h-auto w-full" />
            </div>
            <Cap>Every rule shows where it attaches.</Cap>
          </figure>
          <figure className="m-0">
            <div className="overflow-hidden bg-[#f7f7f5]">
              <Vid src="/case/zenxo/video/dark-mode.mp4?v=4" label="The builder switching to its dark theme" className="h-auto" />
            </div>
            <Cap>One accent, carried into dark mode.</Cap>
          </figure>
          <figure className="m-0">
            {/* Cropped past the recorder's macOS window and its burned-in
                caption, with the live case study's crop. */}
            <div className="relative overflow-hidden bg-[#f7f7f5]" style={{ aspectRatio: String(cropRatio(ZENBOT_CROP)) }}>
              <CaseVideo src="/case/zenxo/video/zenbot.mp4?v=3" crop={ZENBOT_CROP} label="Zenbot building a strategy from a sentence" />
            </div>
            <Cap>Zenbot drafts a strategy from a sentence.</Cap>
          </figure>
        </div>
      </Section>

      <Section id="results" label="Results page">
        <Statement>Results need to guide your next step, so we built the page as a path.</Statement>
        <P className="mt-5">
          The old page had 21 panels at the same weight. I sat with traders one at a time and re-ranked the same numbers
          into the order they read them in: the verdict first, the curve on the first screen, the detail after.
        </P>
        <div className="mt-6 flex flex-col gap-10">
          <figure className="m-0">
            <div className="overflow-hidden bg-[#f7f7f5]">
              <Image src="/case/zenxo/results-before.webp" alt="The old results page" width={1392} height={870} sizes="696px" className="block h-auto w-full" />
            </div>
            <Cap>Before: win rate leads.</Cap>
          </figure>
          <figure className="m-0">
            <div className="bg-[#f7f7f5] px-6 py-10">
              <ZenxoFunnel />
            </div>
            <Cap>Priorities differed, but the shape held: the order traders read a result in.</Cap>
          </figure>
          <figure className="m-0">
            <div className="overflow-hidden bg-[#f7f7f5]">
              <Vid src="/case/zenxo/video/results-after.mp4?v=1" label="The redesigned results page" className="h-auto" />
            </div>
            <Cap>After: the verdict at display size.</Cap>
          </figure>
        </div>
      </Section>

      <Section id="card" label="Dashboard card">
        <Statement>The dashboard card had the same problem, just smaller.</Statement>
        <P className="mt-5">Everything sat at one weight. The redesign trades density for rank: the verdict first, then what it rests on.</P>
        <CardShots />
      </Section>

      <Section id="motion" label="Motion">
        <Statement>Motion reports instead of reassuring.</Statement>
        <P className="mt-5">A backtest names the stage it&rsquo;s on, so a slow run and a stuck run look different. If nothing is happening, nothing moves. And one accent colour is rationed: orange only ever means &ldquo;act here&rdquo;.</P>
        <MotionCards />
      </Section>

      <Section id="outcome" label="Outcome">
        <Statement>Zenxo is live, and a shared rule is finally a thing you can see.</Statement>
        <P className="mt-5">
          The rebuilt builder and the new results page both shipped, replacing the 9-section scroll. A timed task
          comparison against the old build projects a substantial drop in time to a first backtest.
        </P>
      </Section>

      <Section id="reflection" label="Reflection">
        <Statement>Learn the domain, just not in the middle of execution.</Statement>
        <P className="mt-5">
          I didn&rsquo;t know how F&amp;O worked, and the team paid for me learning it. Understanding what I was designing
          for is the thing that made the work good. I&rsquo;d do it again; I&rsquo;d just rather not pay for it with
          someone else&rsquo;s schedule.
        </P>
      </Section>
    </main>
  );
}
