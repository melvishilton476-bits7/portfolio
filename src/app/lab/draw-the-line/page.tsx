import type { Metadata } from "next";
import Image from "next/image";
import Toc from "../zenxo/Toc";
import PixelStrip from "@/components/case/PixelStrip";
import { BoilDefs } from "@/components/case/BoiledArt";
import BystanderFlow from "@/components/case/BystanderFlow";
import CaseVideo from "@/components/case/CaseVideo";
import CaseYouTube from "@/components/case/CaseYouTube";
import ScenarioCycle from "@/components/case/ScenarioCycle";
import WordCardKit from "@/components/case/WordCardKit";
import ScaleToFit from "@/components/lab/ScaleToFit";
import { TiltCard } from "@/components/ui/tilt-card";
import {
  BODY_FONT,
  COL,
  HEAD,
  WIDE,
  Frame,
  Meta,
  P,
  Row,
  Section,
  Shot,
  Statement,
  Subsection,
  toneStyle,
  type Tone,
} from "@/components/lab/LabKit";

/**
 * LAB — Draw the Line in the Rachel Chen layout (see LabKit). Not linked
 * anywhere and kept out of search; compare against /work/draw-the-line.
 *
 * The frames take the workshop's own ground, its graph paper, at a finer cell:
 *   GAP   — the grid on a warm tint: what the students lacked, and the
 *           evidence for it (the problem side);
 *   MADE  — the grid on a violet tint: what we built (the solution side);
 *   PAPER — the plain grid, for the workshop's drawings.
 * Violet appears only in the tags. The hand-drawn art keeps its line boil.
 */

export const metadata: Metadata = {
  title: "Draw the Line (layout study)",
  robots: { index: false, follow: false },
};

/** Graph paper as a tileable texture: a hairline on two edges of each cell. */
const svgUrl = (svg: string) => `url("data:image/svg+xml;utf8,${svg.replace(/</g, "%3C").replace(/>/g, "%3E")}")`;

/** Dot paper, as on the live page's kit sheet: a small grey dot every 16px. */
function dots(alpha = 0.28, cell = 16) {
  return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='${cell}' height='${cell}'><circle cx='${cell / 2}' cy='${cell / 2}' r='0.9' fill='rgb(23,23,23)' fill-opacity='${alpha}'/></svg>`);
}

/** The live page's drawing board: faint hairlines every 80px with a small
 *  darker cross where they meet. */
function crosses(cell = 80) {
  const c = cell, h = 6;
  return svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='${c}' height='${c}'><path d='M${c - 0.5} 0V${c}M0 ${c - 0.5}H${c}' stroke='rgb(23,23,23)' stroke-opacity='0.05' fill='none'/><path d='M${c - 0.5} 0V${h}M${c - 0.5} ${c - h}V${c}M0 ${c - 0.5}H${h}M${c - h} ${c - 0.5}H${c}' stroke='rgb(23,23,23)' stroke-opacity='0.22' fill='none'/></svg>`);
}

const VIOLET_TAG = "#4b1fb8"; // the page's #6a00ff, darkened to read as text
const GAP: Tone = { bg: "#f4f4f2", tag: "#7a5f00" };
const MADE: Tone = { bg: "#f4f4f2", texture: dots(0.3), size: "16px 16px", tag: VIOLET_TAG };
const PAPER: Tone = { bg: "#fafafa", texture: crosses(), size: "80px 80px", tag: VIOLET_TAG };
/** Plain white, for the five-steps strip (its drawings are on white). */
const WHITE: Tone = { bg: "#ffffff", tag: VIOLET_TAG };
const VIOLET = "106,0,255";

const SECTIONS = [
  { id: "context", label: "Context" },
  { id: "research", label: "Research" },
  { id: "what-we-made", label: "What we made" },
  { id: "every-role", label: "Every role" },
  { id: "matching", label: "The matching game" },
  { id: "word-cards", label: "The word-card game" },
  { id: "outcomes", label: "Outcomes" },
  { id: "reflection", label: "Reflection" },
];

/** The two gaps, each drawn by the workshop's own hand. */
const GAPS = [
  {
    src: "/case/draw-the-line/research/sensing.svg",
    w: 241,
    h: 89,
    alt: "One figure pointing and jeering at another while a third looks on, startled",
    quote: "“That’s not fair.”",
    mark: "They already had this.",
  },
  {
    src: "/case/draw-the-line/research/weight.svg",
    w: 212,
    h: 144,
    alt: "A figure standing under a rain cloud while a second figure looks on, puzzled",
    quote: "“What does it do to them?”",
    mark: "Missing: the weight.",
  },
  {
    src: "/case/draw-the-line/research/response.svg",
    w: 177,
    h: 133,
    alt: "A small figure sitting on top of a large, blank speech bubble",
    quote: "“What do I say?”",
    mark: "Missing: the words.",
  },
] as const;

const ARTIFACTS = [
  {
    tag: "01 / Students freeze the skit themselves",
    body: "The class claps to freeze a scene the instant they spot bullying. They caught it fast, so the rest of the workshop could spend its time on the weight and the response.",
    media: { kind: "image", src: "/case/draw-the-line/skit.webp", alt: "Two facilitators acting a skit at the front of the classroom, the class watching" },
  },
  {
    tag: "02 / The theory, right after the skit",
    body: "Five minutes on what bullying is and what to do, after they’d caught it live, so it named something they had just felt.",
    media: { kind: "video", src: "/case/draw-the-line/video/explainer.mp4", label: "The five-minute animated explainer on what bullying is and what to do" },
  },
  {
    tag: "03 / The bystander game",
    body: "The Day 2 centrepiece: arrange word cards into a spoken response, ring a bell, act it out.",
    media: { kind: "video", src: "/case/draw-the-line/video/bystander-game-cut.mp4", label: "Students arranging word cards into a sentence" },
  },
  {
    tag: "04 / Situations drawn as comic panels",
    body: "Twelve panels and twelve written responses, split across the class and paired at the front.",
    media: { kind: "video", src: "/case/draw-the-line/video/scenario-cards-cut.mp4", label: "A student holding a scenario card drawn as a comic panel" },
  },
] as const;

const LIMITS = [
  "Short, light scenes",
  "Roles went to volunteers",
  "Nobody played themselves",
  "Anything personal went into a sealed box, opened the next day",
] as const;

const OUTCOMES = [
  {
    value: "30+",
    label: "raised a hand to respond on Day 2. On Day 1, none did.",
    art: [
      { src: "/case/draw-the-line/hands/hand-1.svg", w: 178, h: 641 },
      { src: "/case/draw-the-line/hands/hand-2.svg", w: 188, h: 563 },
      { src: "/case/draw-the-line/hands/hand-3.svg", w: 206, h: 631 },
    ],
  },
  {
    value: "14 of 33",
    label: "later told us they had bullied someone.",
    art: [{ src: "/case/draw-the-line/hands/admitted.svg", w: 117, h: 131 }],
  },
  {
    value: "31 of 33",
    label: "said they now understood how it feels to be bullied.",
    art: [{ src: "/case/draw-the-line/hands/understood.svg", w: 53, h: 56 }],
  },
] as const;

/** A drawing set in a cell, boiled. Sized to a shared share of the cell so
 *  the three read at one weight. */
function Drawn({ src, w, h, alt, filter, box = "62%" }: { src: string; w: number; h: number; alt: string; filter: string; box?: string }) {
  return (
    <Image
      src={src}
      alt={alt}
      width={w}
      height={h}
      unoptimized
      className="max-h-full max-w-full object-contain"
      style={{ width: box, height: box, filter: `url(#${filter})` }}
    />
  );
}

const HAIR = "after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-['']";

export default function DrawTheLineLab() {
  return (
    <main className={`flex-1 bg-white pb-40 ${BODY_FONT}`}>
      <Toc items={SECTIONS} name="Draw the Line" />

      <div className={`${WIDE} pt-[240px]`}>
        <div className="relative">
          <PixelStrip rgb={VIOLET} />
          <TiltCard effect="evade" scale={1.01} tiltLimit={4} perspective={1600} glare={0.06}>
            <div className={`relative aspect-[1469/829] w-full overflow-hidden bg-[#e9e6df] ${HAIR}`}>
              <Image src="/case/draw-the-line/hero-bg.png" alt="" fill priority sizes="933px" className="object-cover" />
              <Image
                src="/case/draw-the-line/hero-lockup.png"
                alt="Draw the Line"
                width={1208}
                height={1208}
                priority
                className="absolute left-1/2 top-1/2 h-auto w-[40%] -translate-x-1/2 -translate-y-1/2"
              />
            </div>
          </TiltCard>
        </div>
      </div>

      <header className={`${COL} pt-10`}>
        <h1 className="font-display m-0 text-[36px] font-normal leading-[1.15] text-[#32404f]" style={HEAD}>
          A two-day workshop that gave students the weight of bullying, and the words for it
        </h1>
        <Meta
          items={[
            { label: "Role", values: ["Research lead", "Facilitation"] },
            { label: "Timeline", values: ["4 months, ran 2025", "With Going to School"] },
            { label: "Team", values: ["Five students", "33 students in the room"] },
          ]}
        />
      </header>

      <Section id="context" label="Context">
        <Statement>The bullying reaching these students happens in person, in front of everyone.</Statement>
        <P className="mt-5">
          Childline India has cited that roughly two-thirds of schoolchildren report having faced bullying. We ran this
          with Going to School, an NGO that runs programmes in government schools: 33 students, Grades 8 to 10, one
          room, two days.
        </P>
        <Shot tag="The classroom as we found it: one mixed Grade 8 to 10 cohort" ratio={915 / 475} className="mt-8">
          <Image
            src="/case/draw-the-line/classroom.webp"
            alt="Students at desks in a government-school classroom, watching something at the front of the room"
            fill
            sizes="(min-width: 768px) 696px, 100vw"
            className="object-cover"
          />
        </Shot>
      </Section>

      <Section id="research" label="Research">
        <Statement>
          They could already tell something was unfair. They couldn&rsquo;t name what it did, or what to do about it.
        </Statement>
        <P className="mt-5">
          To learn where students already stood, we held open conversations, not a survey, with seven students, three
          parents and two teachers, and read the research on school bullying.
        </P>
        {/* Rachel's "Why Tomo" block: one band of drawings, the words under each. */}
        <BoilDefs id="lab-research" count={GAPS.length} scale={2} />
        <ol className="m-0 mt-8 grid list-none grid-cols-1 gap-y-10 p-0 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-0">
          {GAPS.map((g, i) => (
            <li key={g.src} className="flex min-w-0 flex-col">
              <div className="flex aspect-square w-full items-center justify-center" style={toneStyle(PAPER)}>
                <Drawn src={g.src} w={g.w} h={g.h} alt={g.alt} filter={`boil-lab-research-${i}`} box={g.h / g.w < 0.5 ? "78%" : "62%"} />
              </div>
              <span className="mt-5 text-[15px] leading-[22.5px] text-[#32404f] sm:pr-5">{g.quote}</span>
              <span className="mt-1 text-[15px] leading-[22.5px] sm:pr-5" style={{ color: i === 0 ? "rgba(50,64,79,0.6)" : GAP.tag }}>
                {g.mark}
              </span>
            </li>
          ))}
        </ol>
        <P className="mt-10">
          So we didn&rsquo;t design to teach definitions. We designed to carry that instinct into an understanding of
          the harm, and to put a response in their hands.
        </P>
      </Section>

      <Section id="what-we-made" label="What we made">
        <Statement>Four artifacts, each one putting students inside a bullying moment.</Statement>
        <P className="mt-5">
          Every activity casts a student into a role, as the bystander, the target or the one who acted, so the feeling
          is theirs rather than described. Day 1 carries the instinct into understanding; Day 2 turns it into a
          rehearsed response.
        </P>
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2">
          {ARTIFACTS.map((a) => (
            <figure key={a.tag} className="m-0 flex min-w-0 flex-col">
              <div className={`relative aspect-[508/347] w-full overflow-hidden bg-[#e9e6df] ${HAIR}`}>
                {a.media.kind === "video" ? (
                  <CaseVideo src={a.media.src} label={a.media.label} />
                ) : (
                  <Image src={a.media.src} alt={a.media.alt} fill sizes="(min-width: 768px) 330px, 100vw" className="object-cover" />
                )}
              </div>
              <figcaption className="mt-5">
                <span className="block text-[15px] leading-[22.5px] text-[#32404f]">{a.tag}</span>
                <span className="mt-1 block text-[15px] leading-[22.5px] text-[#32404f]/60">{a.body}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <P className="mt-10">A fifth instrument, an anonymous sealed box, sat alongside these for research and safeguarding.</P>
      </Section>

      <Section id="every-role" label="Every role">
        <Statement>Most sessions tell students what bullying is. We had them stand in every role instead.</Statement>
        <div className="mt-8">
          <Row
            title="The one watching, the one targeted, the one doing it."
            body="Most sessions cover the types, a zero-tolerance rule and a pledge. Students already knew the rules. Being inside the situation is what made them think."
          >
            <div className={`relative aspect-[480/380] w-full overflow-hidden ${HAIR}`}>
              <Image
                src="/case/draw-the-line/in-role.webp"
                alt="Students mid-activity, one with both arms raised and cheering while the others laugh"
                fill
                sizes="(min-width: 768px) 420px, 100vw"
                className="object-cover"
              />
            </div>
          </Row>
        </div>

        <Frame tone={GAP} tag="Problem: most bystanders watch" className="mt-10">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            <div className="flex flex-col">
              <span className="text-[15px] leading-[22.5px] text-[#32404f]">Bullying with other students watching</span>
              <span className="font-display mt-4 text-[72px] leading-none text-[#32404f]" style={HEAD}>
                88%
              </span>
              <span className="mt-4 text-[13px] leading-[19px] text-[#32404f]/60">Across 306 episodes filmed on school playgrounds.</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] leading-[22.5px] text-[#32404f]">What those watching did</span>
              <div className="mt-4 flex flex-col gap-4">
                {(
                  [
                    { title: "Stepped in", value: 19, base: "of episodes", fill: "#32404f" },
                    { title: "When they did, it worked", value: 57, base: "of interventions", fill: VIOLET_TAG },
                  ] as const
                ).map((b) => (
                  <div key={b.title}>
                    <div className="flex items-baseline justify-between text-[15px] leading-[22.5px]">
                      <span className="text-[#32404f]/80">{b.title}</span>
                      <span style={{ color: b.fill }}>{b.value}%</span>
                    </div>
                    <div className="relative mt-1.5 h-[6px] w-full bg-[#32404f]/10" role="img" aria-label={`${b.value}% ${b.base}`}>
                      <div className="absolute inset-y-0 left-0" style={{ width: `${b.value}%`, background: b.fill }} />
                    </div>
                    <span className="mt-1 block text-[13px] leading-[19px] text-[#32404f]/60">{b.base}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <span className="text-[13px] leading-[19px] text-[#32404f]/50">
            Hawkins, Pepler &amp; Craig (2001), Social Development. Toronto, Grades 1 to 6.
          </span>
        </Frame>

        <Subsection label="The limits we held to">
          <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
            {LIMITS.map((l, i) => (
              <li key={l} className="flex gap-3 text-[15px] leading-[22.5px] text-[#32404f]">
                <span className="text-[#32404f]/45">0{i + 1}</span>
                {l}
              </li>
            ))}
          </ul>
          <P className="mt-5">The cost: only volunteers took roles, so part of the room watched each scene from the audience.</P>
        </Subsection>
      </Section>

      <Section id="matching" label="The matching game">
        <Statement>A card in every hand, so the room had to come forward instead of raise it.</Statement>
        <P className="mt-5">
          Asked on Day 1 how they would respond, no one raised a hand. So the next game handed the answers out: comic
          panels to half the class, written responses to the other half, paired up by walking to the front. The room is
          on its feet before anyone has to be brave.
        </P>
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2">
          {(
            [
              { side: "scene", title: "A / The situation", body: "A comic panel of a bullying moment, handed to half the class." },
              { side: "response", title: "B / The response", body: "A written reply, handed to the other half. Each student finds the card that answers theirs." },
            ] as const
          ).map((o) => (
            <figure key={o.side} className="m-0 flex min-w-0 flex-col">
              <div className={`relative w-full overflow-hidden p-5 ${HAIR}`} style={toneStyle(MADE)}>
                <div className="relative w-full overflow-hidden bg-[#d9d9d9]" style={{ aspectRatio: "351 / 217" }}>
                  <ScenarioCycle side={o.side} />
                </div>
              </div>
              <figcaption className="mt-5">
                <span className="block text-[15px] leading-[22.5px] text-[#32404f]">{o.title}</span>
                <span className="mt-1 block text-[15px] leading-[22.5px] text-[#32404f]/60">{o.body}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <P className="mt-10">
          The cost: a matched answer is a handed answer. It shows a student can recognise a good response, not produce
          one cold. The next game was built to close that gap.
        </P>
      </Section>

      <Section id="word-cards" label="The word-card game">
        <Statement>From picking a response to saying one in their own mouth.</Statement>
        <P className="mt-5">
          Facilitators freeze a scene; each group rearranges a set of word cards into a twelve-to-fifteen word response,
          rings a bell, and acts it out. The words are given, but the sentence has to be assembled and spoken: a middle
          step between choosing an answer and inventing one.
        </P>
        <Frame tone={WHITE} tag="One round, in five steps" className="mt-8">
          <ScaleToFit width={1000}>
            <BystanderFlow />
          </ScaleToFit>
        </Frame>
        <Frame tone={MADE} tag="Solution: the packet, and the cards dealt into a sentence" className="mt-5">
          <ScaleToFit width={1100}>
            <WordCardKit />
          </ScaleToFit>
        </Frame>
        <figure className="m-0 mt-12">
          <span className="block text-[15px] leading-[22.5px]" style={{ color: VIOLET_TAG }}>
            Built by one group, from the word cards
          </span>
          <blockquote lang="hi-Latn" className="font-display m-0 mt-3 text-[24px] leading-[1.3] text-[#32404f]" style={HEAD}>
            &ldquo;Kisi aur ka rang dekh kar aisa behave karna bilkul sahi nahi hai.&rdquo;
          </blockquote>
          <figcaption className="mt-3 text-[15px] leading-[22.5px] text-[#32404f]/60">
            Treating someone differently because of their skin colour is not okay at all.
          </figcaption>
        </figure>
        <Subsection label="The two days, as they ran">
          <div className="mt-4">
            <CaseYouTube
              id="iF7S1nw-4GY"
              title="Draw the Line — two-day anti-bullying workshop documentation"
              poster="/case/draw-the-line/card.webp"
              posterAlt="The Draw the Line identity over a school corridor"
            />
          </div>
        </Subsection>
      </Section>

      <Section id="outcomes" label="Outcomes">
        <Statement>The direction was unmistakable in the room, even if two days can&rsquo;t prove it lasts.</Statement>
        <P className="mt-5">
          Measured by facilitator-led conversation and a show of hands over the two days, plus individual and
          small-group conversations afterwards.
        </P>
        <ol className="m-0 mt-8 grid list-none grid-cols-1 gap-y-10 p-0 sm:grid-cols-3 sm:gap-x-3 sm:gap-y-0">
          {OUTCOMES.map((o, i) => (
            <li key={o.value} className="flex min-w-0 flex-col">
              <BoilDefs id={`lab-out-${i}`} count={o.art.length} />
              <div className="relative aspect-square w-full" style={toneStyle(PAPER)}>
                <div className="absolute inset-[22%] flex items-center justify-center gap-[6%]">
                  {o.art.map((a, k) => (
                    <Image
                      key={a.src}
                      src={a.src}
                      alt=""
                      aria-hidden
                      width={a.w}
                      height={a.h}
                      unoptimized
                      className="max-w-full w-auto object-contain"
                      style={{
                        height: `${(a.h / Math.max(...o.art.map((x) => x.h))) * 100}%`,
                        filter: `url(#boil-lab-out-${i}-${k})`,
                      }}
                    />
                  ))}
                </div>
              </div>
              <span className="font-display mt-4 text-[24px] leading-[1.2] text-[#32404f]" style={HEAD}>
                {o.value}
              </span>
              <span className="mt-1 text-[15px] leading-[22.5px] text-[#32404f]/60 sm:pr-4">{o.label}</span>
            </li>
          ))}
        </ol>
        <P className="mt-10">
          The one that stayed with me came later, in smaller conversations after class. Fourteen students, talking
          through situations they&rsquo;d been in, told me they had bullied someone and hadn&rsquo;t understood until
          now that it was wrong, or how it landed. No names, nothing traceable. It came from a real conversation, not a
          raised hand, which is why it counts.
        </P>
        <figure className="m-0 mt-10">
          <blockquote className="font-display m-0 text-[24px] leading-[1.3] text-[#32404f]" style={HEAD}>
            &ldquo;I didn&rsquo;t even know there were types of bullying. I wondered to myself, have I ever bullied
            someone unknowingly?&rdquo;
          </blockquote>
          <figcaption className="mt-3 text-[15px] leading-[22.5px] text-[#32404f]/60">
            A student, in the open classroom after the workshop.
          </figcaption>
        </figure>

        <Subsection label="What we left behind">
          <div className="mt-4">
            <Row
              title="A kit the NGO can run again."
              body="The whole workshop, its activities and every asset now sit with Going to School as a blueprint for other schools."
            >
              <div className={`relative aspect-[652/367] w-full overflow-hidden ${HAIR}`}>
                <Image
                  src="/case/draw-the-line/packet-dieline.webp"
                  alt="The dieline for one round's sealed packet, laid out flat with its fold lines"
                  fill
                  sizes="(min-width: 768px) 420px, 100vw"
                  className="object-cover"
                />
              </div>
            </Row>
          </div>
        </Subsection>
      </Section>

      <Section id="reflection" label="Reflection">
        <Statement>Keeping it alive in one classroom is the harder problem.</Statement>
        <P className="mt-5">
          The handover points outward, to the next school, not inward to these thirty-three. Nothing was left in this
          classroom to keep the shift alive: no brief for their teachers, no student group, and a two-day peak
          won&rsquo;t survive an unchanged room on its own.
        </P>
        <Subsection label="Next time">
          <P className="mt-3">
            Leave something small and self-sustaining with the cohort, and follow up a month later so there is at least
            one measurement taken cold. What travelled is the set of decisions behind the numbers: carrying an instinct
            into understanding, scaffolding the response instead of handing out a menu, and protecting what students
            trusted us with.
          </P>
        </Subsection>
      </Section>
    </main>
  );
}
