import type { Metadata } from "next";
import type React from "react";
import Image from "next/image";
import Toc from "../zenxo/Toc";
import Steps from "./Steps";
import ScaleToFit from "@/components/lab/ScaleToFit";
import { FiveWhys } from "@/components/case/strota/Diagrams";
import PixelStrip from "@/components/case/PixelStrip";
import Phone from "@/components/case/strota/Phone";
import { fromTop } from "@/components/case/strota/timeline";
import { VIEWS } from "@/components/case/strota/views";
import { TiltCard } from "@/components/ui/tilt-card";
import { BODY_FONT, COL, HEAD, WIDE, Frame, Meta, P, Row, Section, Statement, Subsection, type Tone } from "@/components/lab/LabKit";

/**
 * LAB — Strota in the Rachel Chen layout (see LabKit). Not linked anywhere and
 * kept out of search; compare against /work/strota.
 *
 * The frames take Strota's own ground:
 *   PAPER  — a warm newsprint tint, plain: the problem, the research and the
 *            outcome;
 *   GROUND — the solution frame's own sunlit wash from the Figma file: the
 *            product itself.
 * Strota's orange appears only in the tags. The hand-drawn insight
 * illustrations are left out: frames are a texture or a tint, never artwork.
 */

export const metadata: Metadata = {
  title: "Strota (layout study)",
  robots: { index: false, follow: false },
};

const TAG = "#a8551c"; // Strota's #e8792b, darkened to read as text
const PAPER: Tone = { bg: "#f8f4ee", tag: TAG };
const GROUND: Tone = {
  bg: "#f8ecdd",
  texture: "url(/case/strota/solution-ground.jpg)",
  size: "cover",
  position: "50% 33%",
  tag: TAG,
};
const ORANGE = "232,121,43";

const SECTIONS = [
  { id: "problem", label: "Problem" },
  { id: "research", label: "Research" },
  { id: "root-cause", label: "Root cause" },
  { id: "solution", label: "Solution" },
  { id: "how-it-works", label: "How it works" },
  { id: "outcome", label: "Outcome" },
  { id: "reflection", label: "Reflection" },
];

const CHANNELS = [
  ["WhatsApp", "The voice note"],
  ["Camera roll", "The photos"],
  ["Phone call", "The urgency"],
  ["Email", "The brief"],
  ["Notes", "The extra context"],
] as const;

const NUMBERS = [
  ["8", "interviews with reporters, editors and bureau staff"],
  ["6", "national and regional newsrooms, including HT, NDTV and TOI"],
  ["4", "newsroom tools reviewed, including Wolftech and AP ENPS"],
] as const;

const INSIGHTS = [
  {
    tag: "01 / Before the CMS",
    img: "/case/strota/diagrams/illustration-pile.png",
    alt: "A hand reaching up out of a heap of loose papers",
    saw: "Newsroom systems work once a story is structured, not while it’s being gathered.",
    meant: "The gap sits before publishing, not at it.",
  },
  {
    tag: "02 / Chat is the system",
    img: "/case/strota/diagrams/illustration-chat.png",
    alt: "A phone open on an office chat, message bubbles spilling out of it",
    saw: "Voice notes, photos and updates live in WhatsApp and calls that nobody else can see.",
    meant: "A new home has to be as quick as a chat, or reporters won’t leave the chat.",
  },
  {
    tag: "03 / Lost in switching",
    img: "/case/strota/diagrams/illustration-switching.png",
    alt: "A figure with many arms juggling a phone, a laptop, notes and a chart",
    saw: "Under pressure, information arrives scattered and time goes on moving between apps.",
    meant: "The problem isn’t a missing tool. It’s the gaps between tools.",
  },
] as const;

const CORE = [
  {
    title: "One update instead of four",
    body: "The voice note, photos, beat and urgency go in once and reach the desk together.",
    view: fromTop(VIEWS.firstSignal),
    alt: "First Signal",
    bg: "/case/strota/core-bg-bike.jpg",
    turn: 0,
  },
  {
    title: "Verification in the field",
    body: "Duplicates and key numbers get checked before the story leaves the reporter.",
    view: fromTop(VIEWS.verification),
    alt: "Verification",
    bg: "/case/strota/core-bg-hill.jpg",
    turn: 0,
  },
  {
    title: "A draft from the log",
    body: "The field log becomes a first draft, with a check for what is still missing.",
    view: fromTop(VIEWS.draftsFiling),
    alt: "Drafts and filing",
    bg: "/case/strota/core-bg-wheat.jpg",
    turn: 0,
  },
  {
    title: "Safety the reporter controls",
    body: "Live location, check-ins and an emergency signal, switched on by the reporter.",
    view: fromTop(VIEWS.safety),
    alt: "Safety",
    bg: "/case/strota/core-bg-shore.jpg",
    turn: 0,
  },
] as const;

/** The insight drawings' ground: a light peach with the same dot grid. */
const PEACH_DOTS: React.CSSProperties = {
  backgroundColor: "#fdf6ef",
  backgroundImage: "radial-gradient(rgba(23,23,23,0.13) 1px, transparent 1px)",
  backgroundSize: "16px 16px",
};

/** The How-it-works ground: plain white with a fine dot grid. */
const DOTS: React.CSSProperties = {
  backgroundColor: "#ffffff",
  backgroundImage: "radial-gradient(rgba(23,23,23,0.13) 1px, transparent 1px)",
  backgroundSize: "16px 16px",
};

/** A white card on a frame: the one surface the diagrams use. */
const CARD = "border border-solid border-[#32404f]/10 bg-white";

export default function StrotaLab() {
  return (
    <main className={`flex-1 bg-white pb-40 ${BODY_FONT}`}>
      <Toc items={SECTIONS} name="Strota" />

      <div className={`${WIDE} pt-[240px]`}>
        <div className="relative">
          <PixelStrip rgb={ORANGE} />
          <TiltCard effect="evade" scale={1.01} tiltLimit={4} perspective={1600} glare={0.06}>
            <div className="relative aspect-[1672/941] w-full overflow-hidden bg-[#f8ecdd] after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-['']">
              <Image
                src="/case/strota/hero.jpg"
                alt="The Strota Stories screen on a phone, lying on a sunlit wooden desk beside a keyboard"
                fill
                priority
                sizes="933px"
                className="object-cover"
              />
            </div>
          </TiltCard>
        </div>
      </div>

      <header className={`${COL} pt-10`}>
        <h1 className="font-display m-0 text-[36px] font-normal leading-[1.15] text-[#32404f]" style={HEAD}>
          Giving a breaking story one home before it reaches the CMS
        </h1>
        <Meta
          items={[
            { label: "Role", values: ["Main designer, reporter app", "Research with the team"] },
            { label: "Timeline", values: ["3 months, college project", "Concept, Figma prototype"] },
            { label: "Team", values: ["Harsh, Kush and me in design", "Jahnvi and Arnav in research"] },
          ]}
        />
      </header>

      <Section id="problem" label="Problem">
        <Statement>Reporters weren&rsquo;t short of tools. They were losing time moving between them.</Statement>
        <P className="mt-5">
          A story breaks at 7:42 PM as a reporter&rsquo;s voice note. By morning it&rsquo;s in print. In between, its
          pieces live across WhatsApp, the camera roll, email, phone calls and notes.
        </P>
        <Frame tone={PAPER} tag="Problem: one story, five channels, no shared record" className="mt-8">
          <div className="flex flex-col items-center">
            <div className={`${CARD} flex w-full max-w-[260px] flex-col items-center px-4 py-3 text-center`}>
              <span className="text-[15px] leading-[22.5px] text-[#32404f]">A story breaks</span>
              <span className="text-[15px] leading-[22.5px] text-[#32404f]/55">7:42 PM</span>
            </div>
            <span aria-hidden className="h-6 w-px bg-[#32404f]/25" />
            <ul className="m-0 grid w-full list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-5">
              {CHANNELS.map(([name, carries]) => (
                <li key={name} className={`${CARD} flex flex-col items-center px-2 py-3 text-center`}>
                  <span className="text-[15px] leading-[22.5px] text-[#32404f]">{name}</span>
                  <span className="text-[13px] leading-[19px] text-[#32404f]/55">{carries}</span>
                </li>
              ))}
            </ul>
          </div>
        </Frame>
      </Section>

      <Section id="research" label="Research">
        <Statement>We watched how newsrooms work under pressure.</Statement>
        <P className="mt-5">
          The project started with Khabar Lahariya, a rural newsroom we came across through the documentary Writing With
          Fire. It made us ask what any newsroom needs when the reporting happens in the field.
        </P>
        <dl className="m-0 mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-5">
          {NUMBERS.map(([n, what]) => (
            <div key={what} className="flex flex-col gap-1">
              <dt className="font-display text-[44px] leading-none text-[#32404f]" style={HEAD}>
                {n}
              </dt>
              <dd className="m-0 text-[15px] leading-[22.5px] text-[#32404f]/60">{what}</dd>
            </div>
          ))}
        </dl>
        <P className="mt-10">
          What they said, again and again: &ldquo;We use WhatsApp.&rdquo; &ldquo;Calls take time.&rdquo; &ldquo;We
          lose files.&rdquo;
        </P>

        <Subsection label="What it added up to">
          {/* One continuous band of drawings, the words under each. */}
          <ol className="m-0 mt-5 grid list-none grid-cols-1 gap-y-10 p-0 sm:grid-cols-3 sm:gap-y-0">
            {INSIGHTS.map((ins) => (
              <li key={ins.tag} className="flex min-w-0 flex-col">
                <div className="relative aspect-square w-full" style={PEACH_DOTS}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ins.img} alt={ins.alt} className="absolute inset-[18%] h-[64%] w-[64%] object-contain mix-blend-multiply" />
                </div>
                <span className="mt-5 text-[15px] leading-[22.5px] text-[#32404f] sm:pr-5">{ins.meant}</span>
                <span className="mt-1 text-[15px] leading-[22.5px] text-[#32404f]/60 sm:pr-5">{ins.saw}</span>
              </li>
            ))}
          </ol>
        </Subsection>
      </Section>

      <Section id="root-cause" label="Root cause">
        <Statement>Each why led to the next, and all of them pointed at the same gap.</Statement>
        <P className="mt-5">
          We started from one complaint: a breaking story is stressful to coordinate from the field. Five whys later we
          were looking at the tools, not the reporters.
        </P>
        <Frame tone={PAPER} tag="Five whys" className="mt-8">
          <ScaleToFit width={900}>
            <FiveWhys />
          </ScaleToFit>
        </Frame>
        <Subsection label="How might we">
          <P className="mt-3">
            Give a story one home before it reaches the CMS, without slowing down the reporter who has to feed it?
          </P>
        </Subsection>
      </Section>

      <Section id="solution" label="Solution">
        <Statement>One home for the story, from the first signal to the draft.</Statement>
        <P className="mt-5">
          A phone app for field reporters and a dashboard for the desk they report to. It connects what reporters
          already use instead of adding a sixth place to look: it links to Slack and Media Cloud, and the finished draft
          goes to the newsroom&rsquo;s existing CMS.
        </P>
        {/* Core flows, Rachel's OpenAI layout: one phone per square tile,
            the words bottom right. Grounds: blurred bike, blurred hill,
            blurred wheat field, blurred shoreline. */}
        <div className="mt-8 flex flex-col gap-4">
          {CORE.map((c) => (
            <Row key={c.title} title={c.title} body={c.body}>
              <Frame tone={GROUND} bleed label={c.alt}>
                <Image src={c.bg} alt="" fill sizes="(min-width: 768px) 560px, 100vw" className="object-cover" style={{ rotate: `${c.turn}deg` }} />
                <div className="relative flex aspect-square w-full items-center justify-center">
                  <div className="w-[42%]">
                    <Phone view={c.view} mode="loop" alt={c.alt} sizes="300px" />
                  </div>
                </div>
              </Frame>
            </Row>
          ))}
        </div>
      </Section>

      <Section id="how-it-works" label="How it works">
        <Statement>One story, followed from the field to the draft.</Statement>
        <P className="mt-5">
          A story breaks at 7:42 PM. We designed from the reporter up, junior first, then senior, then the Bureau Chief,
          because everything the desk sees starts with something a reporter puts in. Here is where that story goes.
        </P>
        <Steps ground={DOTS} tag={TAG} />
      </Section>

      <Section id="outcome" label="Outcome">
        <Statement>The 7:42 PM voice note finally has one place to live.</Statement>
        <P className="mt-5">
          A Figma prototype across three roles: the junior reporter&rsquo;s app, senior reporter screens and the Bureau
          Chief dashboard. The voice note reaches the Bureau Chief&rsquo;s queue with its photos, beat and urgency
          attached, and every later update joins the same story until the draft goes to the CMS.
        </P>
        {/* Two frames side by side, words under each (Rachel's OpenAI
            "Insight" pairs): the whole phone, then the same story close up. */}
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2">
          {(
            [
              {
                view: VIEWS.firstSignal,
                title: "7:42 PM · Recorded",
                body: "The voice note leaves the field with its beat and urgency attached.",
                alt: "First Signal, the voice note recorded",
                close: false,
                bg: "/case/strota/core-bg-bike.jpg",
              },
              {
                view: VIEWS.fieldLog,
                title: "8:10 PM · Inside its story",
                body: "The same note, now one entry in the story's Field Log, with every update after it.",
                alt: "Field Log, the same note inside its story",
                close: true,
                bg: "/case/strota/core-bg-shore.jpg",
              },
            ] as const
          ).map((o) => (
            <figure key={o.title} className="m-0 flex min-w-0 flex-col">
              <div
                className={`relative flex aspect-[5/6] w-full justify-center overflow-hidden after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-[''] ${o.close ? "items-start pt-[9%]" : "items-center"}`}
              >
                {/* The Core-flows photo grounds, reused. */}
                <Image src={o.bg} alt="" fill sizes="(min-width: 640px) 460px, 100vw" className="object-cover" />
                <div className={`relative ${o.close ? "w-[78%] shrink-0" : "w-[42%]"}`}>
                  <Phone view={o.view} mode="static" alt={o.alt} sizes="500px" />
                </div>
              </div>
              <figcaption className="mt-5">
                <span className="block text-[15px] leading-[22.5px] text-[#32404f]">{o.title}</span>
                <span className="mt-1 block text-[15px] leading-[22.5px] text-[#32404f]/60">{o.body}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section id="reflection" label="Reflection">
        <Statement>Ask how it could work, not why it won&rsquo;t.</Statement>
        <P className="mt-5">
          Most of the shift on this project was mindset. While we built pages, every one of us was at some point the
          person explaining why something wouldn&rsquo;t work. There are always plenty of people to play that part.
          Asking how we can make it work is the harder route, and it&rsquo;s what moves a team forward.
        </P>
        <Subsection label="Next time">
          <P className="mt-3">
            Be the first to act. Each time we argued why something wouldn&rsquo;t work, taking the other side would
            have moved us further, faster. Next time I want to take that role early and try the idea before arguing
            against it.
          </P>
        </Subsection>
      </Section>
    </main>
  );
}
