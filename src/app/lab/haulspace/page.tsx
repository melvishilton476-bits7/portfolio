import type { Metadata } from "next";
import type { ReactNode } from "react";
import Toc from "../zenxo/Toc";
import PixelStrip from "@/components/case/PixelStrip";
import LayerStack from "@/components/case/haulspace/LayerStack";
import { NotesOpener } from "@/components/case/haulspace/SideNav";
import {
  AlertBeforeAfter,
  BreakdownMap,
  MissingLayer,
  Pending,
  RolesTable,
  SketchAcceptAll,
  SketchAutoAssign,
  SketchOneClick,
  SketchScore,
  SlackFlow,
  SpeedTrust,
  Tag,
} from "@/components/case/haulspace/LabDiagrams";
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
  Statement,
  Sub,
  Subsection,
  Tiles,
  grain,
  type Tone,
} from "@/components/lab/LabKit";

/**
 * LAB — Haulspace in the Rachel Chen layout (see LabKit). Not linked anywhere
 * and kept out of search; compare against /work/haulspace.
 *
 * Copy is haulspace-case-study-finalestofthelest.md verbatim. The frames take the
 * markdown's own three colours as grounds:
 *   ROAD  — a warm asphalt-grey with grain, amber tag: the problem frames
 *           (the missing layer, a breakdown);
 *   FLEET — a pale control-room blue on a dot grid, blue tag: Haulspace's
 *           own answers;
 *   PLAIN — a light grey with grain, grey tag: context and rejected ideas.
 * Lime appears only in the SPEED / TRUST chips.
 *
 * The GIFs, the research collage and the recordings are dashed slots at their
 * final shape, to swap for the exports when they land.
 */

export const metadata: Metadata = {
  title: "Haulspace (layout study)",
  robots: { index: false, follow: false },
};

/** Set when the prototype is deployed. */
const PROTOTYPE_URL = "";

const svgUrl = (svg: string) => `url("data:image/svg+xml;utf8,${svg.replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
/** A faint blue dot every 16px, like a dispatch map's grid. */
const GRID = svgUrl(
  `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16'><circle cx='8' cy='8' r='0.9' fill='rgb(58,99,240)' fill-opacity='0.28'/></svg>`,
);

const ROAD: Tone = { bg: "#f6f1e8", texture: grain(0.07), tag: "#8a5a00" };
/** Isometric triangle grid (orange hairlines, small rings at the joins) on cream: the missing-layer frame. */
const ISO_SVG = (() => {
  const c = "%23d4572e";
  const h = 32.33;
  const lines = [
    "M0 0V64.66", "M28 0V64.66",
    `M0 0L56 ${h}`, `M0 ${h}L56 ${2 * h}`, `M0 ${h}L56 0`, `M0 ${2 * h}L56 ${h}`,
    `M-28 ${h / 2}L28 ${h * 1.5}`, `M28 ${-h / 2}L84 ${h / 2}`,
  ].join(" ");
  const rings = [[0, 0], [56, 0], [0, h], [56, h], [0, 2 * h], [56, 2 * h], [28, h / 2], [28, h * 1.5]]
    .map(([x, y]) => `<circle cx='${x}' cy='${y}' r='2.2'/>`).join("");
  return `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='56' height='64.66'><g fill='none' stroke='${c}' stroke-opacity='0.22' stroke-width='0.8'><path d='${lines}'/>${rings}</g></svg>")`;
})();
const ISO: Tone = { bg: "#ffffff", tag: "#b8461f" }; // grid parked: texture: ISO_SVG, size: "56px 64.66px"
const FLEET: Tone = { bg: "#eef2fc", texture: GRID, size: "16px 16px", tag: "#2a46b8" };
const PLAIN: Tone = { bg: "#f4f4f3", texture: grain(0.05), tag: "rgba(50,64,79,0.6)" };
const BLUE_RGB = "58,99,240";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "solution", label: "Solution" },
  { id: "problem", label: "Problem" },
  { id: "opportunity", label: "Opportunity" },
  { id: "direction", label: "Direction" },
  { id: "principles", label: "Principles" },
  { id: "loads", label: "Loads" },
  { id: "breakdown", label: "Breakdown" },
  { id: "yard", label: "Yard" },
  { id: "design-code", label: "Design × Code" },
  { id: "reflection", label: "Reflection" },
];

/** The three research findings, one card each. */
const FINDINGS = [
  {
    label: "Ownership",
    head: "The trucks are being handed to carriers.",
    body: (
      <>
        Truck makers are moving from running their own trucks to selling them.
        <Ref n={2} /> Once a carrier owns the truck, every idle hour is the carrier&rsquo;s problem.
      </>
    ),
  },
  {
    label: "Tools",
    head: "Dispatch software stops at booking.",
    body: (
      <>
        Carriers can already book and track a driverless load.
        <Ref n={3} /> Planning the day, handling a breakdown and readying the yard still happen in spreadsheets and on
        the phone.
      </>
    ),
  },
  {
    label: "The yard",
    head: "The handoff lives in someone’s head.",
    body: "The highway leg and the last mile sit in separate systems. When the local driver runs late, a truck that never needs to rest sits idle.",
  },
];



/** The four core flows, each a short loop to come. */
const FLOWS = [
  {
    n: "01",
    file: "01-approve",
    title: "Approve a load",
    body: "Pick the right truck for each order, with the reasons shown.",
    clip: "suggestion with reasons → Approve → row slides away",
  },
  {
    n: "02",
    file: "02-breakdown",
    title: "Handle a breakdown",
    body: "When a truck stops, re-plan every affected delivery at once.",
    clip: "Truck 47 stops → fault pre-selected → mechanic sent → re-plan appears on the Orchestrator’s screen",
  },
  {
    n: "03",
    file: "03-dock",
    title: "Fix a dock clash",
    body: "Catch two trucks headed for one dock before they arrive.",
    clip: "clash flagged on the yard map → Move to Dock 5",
  },
  {
    n: "04",
    file: "04-charge",
    title: "Send a truck to charge",
    body: "Move a driverless truck only once the bay is confirmed clear.",
    clip: "confirm bay → “Bay clear · No people detected” → Send to charge",
  },
] as const;

/** A footnote marker, down to the notes at the foot of the page. */
function Ref({ n }: { n: number }) {
  return (
    <sup className="ml-px leading-none">
      <a href={`#note-${n}`} aria-label={`Note ${n}`} className="text-[11px] text-[#32404f]/45 no-underline hover:text-[#32404f]">
        {n}
      </a>
    </sup>
  );
}

/** A second statement inside the same section. */
function Then({ children }: { children: ReactNode }) {
  return <Statement className="!mt-20">{children}</Statement>;
}

/** Tiles of exports still to come. */
function PendingTiles({ tags, what, ratio }: { tags: string[]; what: string; ratio: number }) {
  return (
    <Tiles
      className="mt-8"
      ratio={ratio}
      items={tags.map((t) => ({
        tag: t,
        tone: PLAIN,
        label: `${what}: ${t} (to come)`,
        node: (
          <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-[13px] leading-[19px] text-[#32404f]/45">
            {what}
          </span>
        ),
      }))}
    />
  );
}

/** Sources pinned across one canvas, overlapping like a research wall. [file, left%, top%, width%, z] */
const SOURCES: [string, number, number, number, number, string][] = [
  ["aurora-mcleod", 3, 12, 34, 2, "Aurora and McLeod Software announce a TMS for self-driving trucks"],
  ["kodiak-hero", 33, 6, 32, 3, "Kodiak: one system, three industries"],
  ["aurora-charger", 64, 10, 33, 2, "Charger Logistics and Aurora scale to 500 trucks"],
  ["why-autonomy", 6, 44, 30, 4, "Why autonomy: skilled people are hard to find"],
  ["kodiak-platform", 34, 38, 31, 5, "Kodiak: the platform behind every deployment"],
  ["robot-figure", 70, 40, 24, 4, "Autonomous trucking programs and how far they run without a driver"],
  ["trimble", 4, 70, 31, 6, "Trimble on the gap between interest and automation"],
  ["kodiak-roles", 37, 66, 30, 6, "Kodiak open roles: safety drivers"],
  ["robot-training", 64, 64, 33, 5, "Autonomous trucking companies in operation, October 2026"],
];

function SourceCollage() {
  return (
    <figure className="m-0 mt-8 flex flex-col gap-3">
    <Frame tone={PLAIN} bleed label="Collage of sources: truck makers, dispatch software and autonomy job listings">
      <div className="relative w-full" style={{ aspectRatio: "16 / 11" }}>
        {SOURCES.map(([f, l, t, w, z, alt]) => (
          <img
            key={f}
            src={`/case/haulspace/sources/${f}.jpg`}
            alt={alt}
            className="absolute h-auto outline outline-1 -outline-offset-1 outline-[rgba(50,64,79,0.1)]"
            style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, zIndex: z }}
          />
        ))}
      </div>
    </Frame>
    <figcaption className="text-[15px] leading-[22.5px] text-[#32404f]/60">
      Truck makers, dispatch software and autonomy job listings
    </figcaption>
    </figure>
  );
}

/** A core-flow recording reused in its deep-dive section: same file, so it is only downloaded once. */
function FlowClip({ file, label }: { file: string; label: string }) {
  return (
    <video
      src={`/case/haulspace/flows/${file}.mp4`}
      poster={`/case/haulspace/flows/${file}.jpg`}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      aria-label={label}
      className="block h-auto w-full shadow-[0_8px_24px_rgba(42,70,184,0.16),0_2px_6px_rgba(42,70,184,0.10)]"
    />
  );
}

function Src({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-[#32404f] underline decoration-[#32404f]/25 underline-offset-2 hover:decoration-[#32404f]">
      {children}
    </a>
  );
}

/**
 * A full-window screenshot set on the orange matrix ground: inset from the
 * top left so the whole sidebar shows, bleeding off the right and bottom.
 */
function OnGround({ src, ratio, label }: { src: string; ratio: string; label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative w-full overflow-hidden bg-white after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-['']"
      style={{ aspectRatio: ratio }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/case/haulspace/ground.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="absolute left-[7%] top-[10%] w-[100%] max-w-none rounded-tl-[10px] shadow-[0_0_0_1px_rgba(50,64,79,0.08),0_12px_40px_rgba(50,64,79,0.12)]"
      />
    </div>
  );
}

export default function HaulspaceLab() {
  return (
    <main className={`flex-1 bg-white pb-40 ${BODY_FONT} [&_figure_*]:[font-family:var(--font-geist)]`}>
      <Toc items={SECTIONS} name="Haulspace" />
      <NotesOpener detailsId="notes" />

      {/* The hero: the Terminal Manager's home, full window (a looping GIF
          across all three roles may replace it). */}
      <div className={`${WIDE} pt-[240px]`}>
        <div className="relative">
          <PixelStrip rgb={BLUE_RGB} />
          <TiltCard effect="evade" scale={1.01} tiltLimit={4} perspective={1600} glare={0.06}>
            <OnGround
              src="/case/haulspace/hero.jpg"
              ratio="16/9"
              label="The Terminal Manager's Haulspace home: the yard map with a dock clash for Truck 66 and a suggested move to Dock 5"
            />
          </TiltCard>
        </div>
      </div>

      <header className={`${COL} pt-10`}>
        <h1 className="font-display m-0 text-[36px] font-normal leading-[1.15] text-[#32404f]" style={HEAD}>
          Keeping driverless freight moving
        </h1>
        <Meta
          items={[
            { label: "Collaborators", values: ["Solo"] },
            { label: "Timeline", values: ["Sep 2026 – present"] },
            { label: "Scope", values: ["UX Research", "Product Design", "React Prototype"] },
          ]}
        />
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          {PROTOTYPE_URL ? (
            <a
              href={PROTOTYPE_URL}
              target="_blank"
              rel="noreferrer"
              className="bg-[#32404f] px-4 py-2 text-[15px] leading-[22.5px] text-white transition-opacity hover:opacity-85"
            >
              Try the live prototype →
            </a>
          ) : (
            <span className="border border-dashed border-[#32404f]/25 px-4 py-2 text-[15px] leading-[22.5px] text-[#32404f]/55">
              Live prototype, link to come
            </span>
          )}
          <span className="text-[15px] leading-[22.5px] text-[#32404f]/45">Last updated December 2026</span>
        </div>
      </header>

      {/* ── OVERVIEW ──────────────────────────────────────────────────── */}
      <Section id="overview" label="Overview">
        <Statement>Self-driving trucks can run 20 hours a day...</Statement>
        <P className="mt-5">
          Nearly double the 11 hours a human driver is allowed.
          <Ref n={1} /> Carriers get far more out of every truck.
        </P>
        <Tiles
          className="mt-8"
          items={[
            ["Hauling loads", "hauling", "A driverless truck hauling a container"],
            ["Charging", "charging", "The truck plugged into a charger"],
            ["Arriving at the yard", "yard", "Containers stacked at the yard as the truck arrives"],
          ].map(([tag, f, alt]) => ({
            tag,
            tone: PLAIN,
            label: alt,
            node: <img src={`/case/haulspace/tiles/${f}.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />,
          }))}
        />

        <Then>...but everything around them still expects a driver.</Then>
        <P className="mt-5">
          Truck makers build the driving technology, then hand daily operations back to the carrier, who is left with
          driver-era dispatch software, spreadsheets and phone calls.
        </P>
        <Frame tone={PLAIN} className="mt-8">
          <MissingLayer />
        </Frame>

        <Subsection label="My role">
          <Statement>So I designed the layer in the middle.</Statement>
          <P className="mt-5">
            A self-initiated concept. I led the research, designed the flows for three desk roles (the Fleet
            Orchestrator, who assigns loads; the Remote Operator, who handles stopped trucks; and the Terminal Manager,
            who runs the yard), and built a React prototype where all three share one live state.
          </P>
        </Subsection>
      </Section>

      {/* ── SOLUTION ──────────────────────────────────────────────────── */}
      <Section id="solution" label="Solution">
        <Statement>Introducing Haulspace</Statement>
        <P className="mt-5">
          The phone call to the driver, rebuilt as software. Haulspace reads what every truck reports, turns it into a
          proposal with its reason attached, and asks a person to approve it.
        </P>
        <P className="mt-4">
          AI ranks the trucks, spots the likely fault and drafts the recovery plan. It never makes the final call, and
          it never drives. In the prototype these proposals are scripted. In the product, this is where the model sits.
        </P>
        <figure className="m-0 mt-8">
          <video
            src="/case/haulspace/solution.mp4"
            poster="/case/haulspace/solution-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Haulspace walkthrough: truck reports, Haulspace proposes, a person approves"
            className="block aspect-[1920/988] w-full bg-[#f5f6f8] outline outline-1 -outline-offset-1 outline-[rgba(50,64,79,0.1)]"
          />
        </figure>

        <Sub>Core flows</Sub>
        {/* Four short loops, 5–8 s each, no sound. Big, one per row inside the text column (Rachel Chen's PokerGPT scale): the clip
            on the left, its title and line sitting at the bottom on the right. */}
        <div className="mt-8 flex flex-col gap-14">
          {FLOWS.map((f) => (
            <figure key={f.n} className="m-0 grid grid-cols-1 items-end gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] sm:gap-8">
              <video
                src={`/case/haulspace/flows/${f.file}.mp4`}
                poster={`/case/haulspace/flows/${f.file}.jpg`}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`${f.title}: ${f.clip}`}
                className="block h-auto w-full outline outline-1 -outline-offset-1 outline-[rgba(50,64,79,0.1)]"
              />
              <figcaption className="flex flex-col">
                <span className="text-[13px] leading-[19px] text-[#32404f]/45">{f.n}</span>
                <span className="text-[15px] leading-[22.5px] text-[#32404f]">{f.title}</span>
                <span className="text-[15px] leading-[22.5px] text-[#32404f]/60">{f.body}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      {/* ── PROBLEM ───────────────────────────────────────────────────── */}
      <Section id="problem" label="Problem">
        <Statement>Removing the driver didn&rsquo;t remove the work.</Statement>
        <P className="mt-5">
          I looked at how driverless freight is run today: truck maker announcements, dispatch software integrations,
          and job listings at autonomy companies.
        </P>
        <SourceCollage />

        {FINDINGS.map((f) => (
          <Subsection key={f.label} label={f.label}>
            <Sub className="!mt-3">{f.head}</Sub>
            <P className="mt-3">{f.body}</P>
          </Subsection>
        ))}
      </Section>

      {/* ── OPPORTUNITY ───────────────────────────────────────────────── */}
      <Section id="opportunity" label="Opportunity">
        <Statement>The jobs already exist. The tools don&rsquo;t.</Statement>
        <P className="mt-5">
          Waymo and Aurora already staff remote advisers, dispatchers and terminal operators.
          <Ref n={4} />
          <Ref n={5} /> Once carriers own the trucks, these become their people, with nothing built for them.
        </P>
        <Frame tone={PLAIN} className="mt-8">
          <RolesTable />
        </Frame>
      </Section>

      {/* ── DIRECTION ─────────────────────────────────────────────────── */}
      <Section id="direction" label="Direction">
        <Statement>Why sit in the middle?</Statement>
        <P className="mt-5">I weighed three places the missing layer could live.</P>
        <Frame tone={PLAIN} className="mt-8">
          <div className="px-1 py-6 md:px-3">
            <LayerStack />
          </div>
        </Frame>
      </Section>

      {/* ── PRINCIPLES ────────────────────────────────────────────────── */}
      <Section id="principles" label="Principles">
        <Statement>But without a driver, who do you trust?</Statement>
        <P className="mt-5">
          Today, when something goes wrong, the driver calls dispatch and they work it out. A driverless truck has no
          one to call, so someone at a desk approves far more often than before.
        </P>
        <P className="mt-4">
          Every screen had to answer one question: <span className="text-[#32404f]">how fast can someone trust an AI&rsquo;s proposal?</span> It
          depends on what a wrong call costs.
        </P>
        <Frame tone={PLAIN} className="mt-8">
          <SpeedTrust />
        </Frame>
        <Sub className="!mt-10">Go fast where a call can be undone. Slow down where it can&rsquo;t.</Sub>
      </Section>
      {/* ── ASSIGNING LOADS ───────────────────────────────────────────── */}
      <Section id="loads" label="Assigning loads" aside={<Tag>SPEED &gt; CHECKS</Tag>}>
        <Statement>How do you approve a truck you didn&rsquo;t pick?</Statement>
        <P className="mt-5">
          The most frequent call. Charge, hours left and maintenance all change which truck is right. A wrong pick can
          be undone, so speed wins, as long as people can approve without stopping to check.
        </P>
        <div className="mt-8 flex flex-col gap-4">
          <Row title="Exploration 1: Auto-assign" body="Fastest, but dispatchers won’t stand behind a choice they can’t explain.">
            <Frame tone={PLAIN}>
              <SketchAutoAssign />
            </Frame>
          </Row>
          <Row title="Exploration 2: A ranked score" body="“92%” doesn’t say whether the truck is short on charge or on time, so people check anyway. It’s the usual problem with AI confidence scores: a number without a reason.">
            <Frame tone={PLAIN}>
              <SketchScore />
            </Frame>
          </Row>
        </div>
        <Sub>Solution: Approve with the math shown</Sub>
        <P className="mt-3">
          The reason sits beside the suggestion. Checking takes a glance, approving takes one tap, and Undo makes that
          speed safe.
        </P>
        <Frame tone={FLEET} tag="Solution: ORD-2041" className="mt-8">
          <FlowClip file="01-approve" label="Approving ORD-2041 with its reasons visible, then Undo" />
        </Frame>
      </Section>

      {/* ── HANDLING A BREAKDOWN ──────────────────────────────────────── */}
      <Section id="breakdown" label="Handling a breakdown" aside={<Tag>CLARITY &gt; DETAIL</Tag>}>
        <Statement>Truck 47 stops on the highway. Now what?</Statement>
        <P className="mt-5">
          It&rsquo;s urgent, and there&rsquo;s no driver on the phone. Three people at three desks have to act on what
          the truck reported.
        </P>
        <Frame tone={PLAIN} className="mt-8">
          <BreakdownMap />
        </Frame>

        <Sub>Decision 1: Every alert arrives with its answer.</Sub>
        <P className="mt-3">
          A bare &ldquo;Truck 47 stopped&rdquo; makes three people solve the same problem from scratch. Instead, each
          gets a proposal: the Remote Operator a likely fault and who to send, the Orchestrator one plan for all three
          orders, the Terminal Manager just &ldquo;Dock 5 freed&rdquo;.
        </P>
        <Frame tone={FLEET} tag="Before → after" className="mt-8">
          <AlertBeforeAfter />
        </Frame>

        <Sub>Decision 2: Let the slack decide who answers.</Sub>
        <P className="mt-3">
          A driver used to just wait out a full yard. Now Haulspace checks the delivery&rsquo;s slack. If the wait
          fits, the Remote Operator settles it in one tap. If not, the Orchestrator re-plans.
        </P>
        <Frame tone={FLEET} tag="Who answers" className="mt-8">
          <SlackFlow />
        </Frame>
      </Section>

      {/* ── PREPARING THE YARD ────────────────────────────────────────── */}
      <Section id="yard" label="Preparing the yard" aside={<Tag>TRUST &gt; SPEED</Tag>}>
        <Statement>The truck is on time. Is the yard ready?</Statement>
        <P className="mt-5">The far end of the scale. Here, some calls physically move a truck with no one in the cab.</P>

        <div className="mt-8">
          <Row title="Exploration: Accept every dock" body="An Accept button on every truck. After the first few, people pressed it without reading.">
            <Frame tone={PLAIN}>
              <SketchAcceptAll />
            </Frame>
          </Row>
        </div>
        <Sub>Solution: Speak up only on a clash</Sub>
        <P className="mt-3">Docks count as accepted. A fix appears only when two trucks want the same dock.</P>
        <Frame tone={FLEET} tag="Solution: the yard map" className="mt-8">
          <FlowClip file="03-dock" label="Truck 66 clashes with Truck 14 on Dock 1, moved to Dock 5" />
        </Frame>

        <div className="mt-16">
          <Row title="Exploration: One click to move a truck" body="Fast, until a bay only looks free and a driverless truck drives into it.">
            <Frame tone={PLAIN}>
              <SketchOneClick />
            </Frame>
          </Row>
        </div>
        <Sub>Solution: Two people and the truck agree before it moves</Sub>
        <P className="mt-3">
          The Terminal Manager confirms the bay is clear. The truck&rsquo;s Remote Operator then gets the request
          alongside the truck&rsquo;s own report: its sensors see the bay empty, with no people nearby. Only then can
          they send it. One extra click, in the one place it can&rsquo;t be undone.
        </P>
        <Frame tone={FLEET} tag="Solution: Charger C2 for Truck 68" className="mt-8">
          <FlowClip file="04-charge" label="Confirming Charger C2, bay clear, send to charge" />
        </Frame>
      </Section>

      {/* ── DESIGN × CODE ─────────────────────────────────────────────── */}
      <Section id="design-code" label="Design × Code">
        <Statement>Building it caught what mockups hid.</Statement>
        <P className="mt-5">
          All three roles share one live state, so a change on one screen has to make sense on the other two. Code
          showed me a stopped truck still ticking forward as if it were moving, a mismatch no static frame would have
          caught.
        </P>
        <div className="mt-8 flex flex-col gap-4">
          {(
            [
              ["operator", "Remote Operator", "Truck 47 stops here first. The fix picked here moves every ETA downstream."],
              ["orchestrator", "Fleet Orchestrator", "The re-plan lands already drafted, read from the same live state."],
              ["terminal", "Terminal Manager", "The held dock frees up the moment the plan changes."],
            ] as const
          ).map(([img, role, line]) => (
            <Row key={img} title={role} body={line}>
              <OnGround src={`/case/haulspace/screens/${img}-full.jpg`} ratio="4/3" label={`${role} home screen`} />
            </Row>
          ))}
        </div>
        {PROTOTYPE_URL ? (
          <a href={PROTOTYPE_URL} target="_blank" rel="noreferrer" className="mt-4 inline-block text-[15px] leading-[22.5px] text-[#2a46b8] hover:underline">
            Open the prototype →
          </a>
        ) : null}
      </Section>

      {/* ── REFLECTION ────────────────────────────────────────────────── */}
      <Section id="reflection" label="Reflection">
        <Statement>What I learned</Statement>
        <Sub className="!mt-8">Without a driver, trust has to come from the screen.</Sub>
        <P className="mt-3">There&rsquo;s no phone call to settle doubts, so every proposal carries its own reason.</P>
        <Sub>Match the friction to the cost of being wrong.</Sub>
        <P className="mt-3">Friction everywhere taught people to stop reading. Friction in one place kept them reading.</P>

        <Subsection label="Next">
          <P className="mt-3">Shift handovers for Remote Operators, and the yard crew&rsquo;s phone app.</P>
        </Subsection>

        {/* Notes and sources, collapsed by default; a footnote marker opens
            it (NotesOpener). */}
        <details id="notes" className="group mt-16 border-t border-[#32404f]/10 pt-5">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[15px] leading-[22.5px] text-[#32404f]/55 hover:text-[#32404f] [&::-webkit-details-marker]:hidden">
            <span>Notes and sources</span>
            <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
          </summary>
          <ol className="m-0 mt-5 flex flex-col gap-3 pl-5 text-[13px] leading-[19px] text-[#32404f]/60">
            <li id="note-1" className="scroll-mt-40">
              11-hour limit:{" "}
              <Src href="https://www.fmcsa.dot.gov/regulations/hours-service/summary-hours-service-regulations">
                Summary of Hours of Service Regulations, FMCSA
              </Src>
              . 20-hour expectation:{" "}
              <Src href="https://www.act-news.com/news/aurora-ceo-200-driverless-trucks-planned/">
                Aurora CEO: 200+ driverless trucks planned as Sun Belt expansion accelerates, ACT News, Feb 2026
              </Src>
              .
            </li>
            <li id="note-2" className="scroll-mt-40">
              Carriers owning trucks under Driver-as-a-Service from 2027:{" "}
              <Src href="https://www.investing.com/news/transcripts/aurora-at-goldman-sachs-conference-driverless-trucking-shifts-to-scale-93CH-4897020">
                Aurora at Goldman Sachs conference, Investing.com, Sep 2026
              </Src>
              ;{" "}
              <Src href="https://finance.yahoo.com/technology/ai/articles/aurora-plans-30-000-driverless-192727729.html">
                Aurora plans 30,000 driverless trucks as carriers weigh cost, Yahoo Finance, Sep 2026
              </Src>
              .
            </li>
            <li id="note-3" className="scroll-mt-40">
              Booking, dispatching and tracking driverless loads in the dispatch board:{" "}
              <Src href="https://www.nasdaq.com/press-release/mcleod-software-completes-integration-aurora-driver-ahead-schedule-unlocking">
                McLeod Software completes integration with the Aurora Driver, press release, Jan 2026
              </Src>
              ;{" "}
              <Src href="https://www.truckinginfo.com/news/mcleod-tms-can-now-directly-manage-aurora-driverless-trucks">
                McLeod TMS can now directly manage Aurora driverless trucks, HDT, Jan 2026
              </Src>
              .
            </li>
            <li id="note-4" className="scroll-mt-40">
              Waymo remote assistance:{" "}
              <Src href="https://waymo.com/blog/shorts/advice-not-control-the-role-of-remote-assistance/">
                Advice, not control: the role of Remote Assistance in Waymo&rsquo;s operations, Waymo, Feb 17, 2026
              </Src>
              .
            </li>
            <li id="note-5" className="scroll-mt-40">
              Aurora&rsquo;s Command Center, Fleet Dispatch and Terminal Operator roles:{" "}
              <Src href="https://aurora.tech/newsroom/what-do-self-driving-vehicles-mean-for-jobs-and-the-economy">
                What do self-driving vehicles mean for jobs and the economy?, Aurora
              </Src>
              .
            </li>
          </ol>
          <p className="m-0 mt-5 text-[13px] leading-[19px] text-[#32404f]/45">All links checked 14 Dec 2026.</p>
        </details>
      </Section>
    </main>
  );
}
