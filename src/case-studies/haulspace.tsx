import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import CaseHero from "@/components/case/CaseHero";
import CaseKicker from "@/components/case/CaseKicker";
import Placeholder from "@/components/Placeholder";
import SideNav, { NotesOpener } from "@/components/case/haulspace/SideNav";
import {
  AlertBeforeAfter,
  BreakdownMap,
  DirectionOptions,
  Explorations,
  Frame,
  MissingLayer,
  OwnershipTimeline,
  RolesTable,
  SlackFlow,
  SolvedSplit,
  SpeedTrust,
  Tag,
  TheGap,
  ThreeRoles,
  YardHandoff,
} from "@/components/case/haulspace/Diagrams";

/**
 * HAULSPACE — the operations layer between driverless trucks and the dispatch
 * board: one live state shared by a Fleet Orchestrator, a Remote Operator and
 * a Terminal Manager.
 *
 * Copy is the case-study markdown (haulspace-case-study-finalest.md, last
 * updated December 2026) verbatim. Its 📍 VISUAL notes are built two ways:
 * the diagrams (flows, frames, the speed/trust scale, the roles table) are
 * drawn in code in haulspace/Diagrams.tsx; the GIFs, the research collage and
 * the screen recordings are <Placeholder>s at their final shape, to swap for
 * the exports when they land.
 *
 * Measure is 1000px rather than Strota's 1100 so the fixed section list fits
 * beside it on a 1280px laptop.
 */

/** Set when the prototype is deployed; until then the button reads as pending
 *  rather than linking nowhere. */
const PROTOTYPE_URL = "";

const MEASURE = "mx-auto w-full max-w-[1000px]";

const HEAD: React.CSSProperties = { fontWeight: 400, lineHeight: 1.3, letterSpacing: "-0.02em" };

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "research", label: "Research" },
  { id: "direction", label: "Direction" },
  { id: "loads", label: "Loads" },
  { id: "breakdown", label: "Breakdown" },
  { id: "yard", label: "Yard" },
  { id: "design-code", label: "Design × Code" },
  { id: "reflection", label: "Reflection" },
] as const;

/* ── Type ─────────────────────────────────────────────────────────────── */

function Body({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`m-0 text-pretty ${className}`}
      style={{ fontSize: "0.9375rem", lineHeight: 1.6, fontWeight: 300, color: "var(--color-ink)" }}
    >
      {children}
    </p>
  );
}

/** Heading left, body across from it. `label` is the small topic line some
 *  research findings open on (Ownership, Tools…). */
function Spread({ head, label, children, as = "h2" }: { head: ReactNode; label?: string; children?: ReactNode; as?: "h2" | "h3" }) {
  const H = as;
  return (
    <div className="grid grid-cols-1 items-start gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:gap-x-24">
      <div>
        {label ? <p className="type-caption m-0 mb-3 uppercase tracking-[0.14em] text-ink-muted">{label}</p> : null}
        <H
          className={`${as === "h2" ? "type-subheading" : "type-subheading-sm"} m-0 max-w-[480px] text-balance text-ink-alt`}
          style={HEAD}
        >
          {head}
        </H>
      </div>
      {children ? <div className="flex flex-col gap-4 lg:mt-1">{children}</div> : null}
    </div>
  );
}

/** A section's opening label, with the page's speed/trust tag beside it where
 *  the markdown gives one. */
function SectionHead({ children, tag }: { children: string; tag?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
      <CaseKicker>{children}</CaseKicker>
      {tag ? <Tag>{tag}</Tag> : null}
    </div>
  );
}

/** A footnote marker, linking down to the notes. */
function Ref({ n }: { n: number }) {
  return (
    <sup className="ml-px">
      <a href={`#note-${n}`} className="text-[0.7em] text-ink-muted no-underline hover:text-ink" aria-label={`Note ${n}`}>
        {n}
      </a>
    </sup>
  );
}

/** A section wrapper: anchor for the side nav, scroll margin under the nav. */
function Section({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`page-container ${className}`}>
      <section id={id} className={`${MEASURE} scroll-mt-24`}>
        {children}
      </section>
    </div>
  );
}

/** A visual that is still an export to come, framed the way the markdown asks. */
function Pending({ label, ratio = 16 / 9, tone }: { label: string; ratio?: number; tone?: "blue" | "amber" }) {
  const slot = <Placeholder label={label} ratio={ratio} className="rounded-[3px] bg-white" />;
  return tone ? <Frame tone={tone}>{slot}</Frame> : slot;
}

/* ── Page ─────────────────────────────────────────────────────────────── */

export default function HaulspaceCaseStudy() {
  return (
    <>
      <SideNav items={SECTIONS} />
      <NotesOpener detailsId="notes" />

      <CaseHero
        eyebrow="Product design · Haulspace · Concept, ongoing"
        title="HAULSPACE"
        dek="Keeping driverless freight moving"
        dekTone="ink"
        titleMarks
        fade={false}
        frameLabel="Hero GIF: one breakdown moving across Remote Operator, Fleet Orchestrator and Terminal Manager"
        image={{ ratio: 16 / 9 }}
        scope={["UX Research", "Product Design", "React Prototype"]}
        facts={[
          { label: "Collaborators", value: "Solo" },
          { label: "Timeline", value: "Sep 2026 – present" },
          { label: "Stage", value: "Concept · Ongoing" },
          { label: "Last updated", value: "December 2026" },
        ]}
      >
        <div className="mt-8 flex justify-center">
          {PROTOTYPE_URL ? (
            <a
              href={PROTOTYPE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-btn-dark px-5 py-3 text-[0.9375rem] text-white transition-opacity hover:opacity-85"
            >
              Try the live prototype <ArrowUpRight aria-hidden className="size-4" strokeWidth={1.75} />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 border border-dashed border-black/25 px-5 py-3 text-[0.9375rem] text-ink-muted">
              Live prototype · link coming soon
            </span>
          )}
        </div>
      </CaseHero>

      {/* ── OVERVIEW ──────────────────────────────────────────────────── */}
      <Section id="overview" className="pt-24 sm:pt-32">
        <SectionHead>Overview</SectionHead>
        <div className="mt-12">
          <Spread head="Self-driving trucks can run 20 hours a day...">
            <Body>
              Nearly double the 11 hours a human driver is allowed.
              <Ref n={1} /> Carriers get far more out of every truck.
            </Body>
          </Spread>
        </div>
        <ul className="m-0 mt-12 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-3">
          {["Hauling loads", "Charging", "Arriving at the yard"].map((c) => (
            <li key={c}>
              <Placeholder label={`Loop · ${c}`} ratio={1} className="rounded-[3px]" />
              <p className="type-caption m-0 mt-3 text-center uppercase tracking-[0.12em] text-ink-muted">{c}</p>
            </li>
          ))}
        </ul>

        <div className="mt-24">
          <Spread head="...but everything around them still expects a driver.">
            <Body>
              Truck makers build the driving technology, then hand daily operations back to the carrier, who is left
              with driver-era dispatch software, spreadsheets and phone calls.
            </Body>
          </Spread>
        </div>
        <div className="mt-12">
          <MissingLayer />
        </div>

        {/* My role */}
        <div className="mt-28">
          <SectionHead>My role</SectionHead>
          <div className="mt-12">
            <Spread head="So I designed the layer in the middle.">
              <Body>
                A self-initiated concept, still growing. I led the research, designed the flows for three desk roles,
                and built a React prototype where all three share one live state.
              </Body>
            </Spread>
          </div>
          <div className="mt-12">
            <ThreeRoles />
          </div>
        </div>
      </Section>

      {/* ── RESEARCH ──────────────────────────────────────────────────── */}
      <Section id="research" className="pt-28 sm:pt-36">
        <SectionHead>Research</SectionHead>
        <h2 className="type-subheading m-0 mt-12 max-w-[640px] text-balance text-ink-alt" style={HEAD}>
          Removing the driver didn’t remove the work.
        </h2>

        <div className="mt-14">
          <Spread as="h3" head="I looked at how driverless freight is run today...">
            <Body>Announcements from truck makers, dispatch software integrations, and job listings at autonomy companies.</Body>
          </Spread>
        </div>
        <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-3">
          {["Truck makers", "Dispatch software", "Autonomy job listings"].map((c) => (
            <li key={c}>
              <Placeholder label={`Collage · ${c}`} ratio={4 / 5} className="rounded-[3px]" />
              <p className="type-caption m-0 mt-3 text-center uppercase tracking-[0.12em] text-ink-muted">{c}</p>
            </li>
          ))}
        </ul>

        <div className="mt-20">
          <Spread as="h3" head="...and found the work falls between two players.">
            <Body>
              Truck makers build the driver. Dispatch software books and tracks the load. Neither owns what happens in
              between.
            </Body>
          </Spread>
        </div>
        <div className="mt-10">
          <TheGap />
        </div>

        {/* Four findings, each on its own rule. */}
        <div className="mt-24 border-t border-dashed border-black/20">
          {(
            [
              {
                label: "Ownership",
                head: "The trucks are being handed to carriers.",
                body: (
                  <>
                    Truck makers are moving from running their own trucks to selling them.
                    <Ref n={2} /> Once a carrier owns the truck, every idle hour is the carrier’s problem.
                  </>
                ),
                visual: <OwnershipTimeline />,
              },
              {
                label: "Tools",
                head: "Dispatch software stops at booking.",
                body: (
                  <>
                    Carriers can already book and track a driverless load.
                    <Ref n={3} /> Planning the day, handling a breakdown and readying the yard still happen in
                    spreadsheets and on the phone.
                  </>
                ),
                visual: <SolvedSplit />,
              },
              {
                label: "The yard",
                head: "The handoff lives in someone’s head.",
                body: (
                  <>
                    The highway leg and the last mile sit in separate systems. When the local driver runs late, a truck
                    that never needs to rest sits idle.
                  </>
                ),
                visual: <YardHandoff />,
              },
              {
                label: "People",
                head: "The jobs already exist. The tools don’t.",
                body: (
                  <>
                    Waymo and Aurora already staff remote advisers, dispatchers and terminal operators.
                    <Ref n={4} />
                    <Ref n={5} /> Once carriers own the trucks, these become their people, with nothing built for them.
                  </>
                ),
                visual: <RolesTable />,
              },
            ] as const
          ).map((f) => (
            <article key={f.label} className="border-b border-dashed border-black/20 py-14">
              <Spread label={f.label} head={f.head}>
                <Body>{f.body}</Body>
              </Spread>
              <div className="mt-10">{f.visual}</div>
            </article>
          ))}
        </div>
      </Section>

      {/* ── DIRECTION ─────────────────────────────────────────────────── */}
      <Section id="direction" className="pt-28 sm:pt-36">
        <SectionHead>Direction</SectionHead>
        <div className="mt-12">
          <Spread head="Where does the missing layer belong?" />
        </div>
        <div className="mt-10">
          <DirectionOptions />
        </div>

        <div className="mt-24">
          <Spread head="But without a driver, who do you trust?">
            <Body>
              Today, when something goes wrong, the driver calls dispatch and they work it out. A driverless truck has
              no one to call. The truck reports, Haulspace proposes, and someone at a desk approves, far more often
              than before.
            </Body>
            <Body>
              So every screen had to answer one question: <strong className="font-medium">how fast can someone trust this?</strong>{" "}
              It depends on what a wrong call costs.
            </Body>
          </Spread>
        </div>
        <div className="mt-12">
          <SpeedTrust />
        </div>
        <p className="m-0 mt-12 text-balance text-center font-display text-[1.25rem] leading-[1.5] tracking-[-0.02em] text-ink sm:text-[1.5rem]">
          Go fast where a call can be undone. Slow down where it can’t.
        </p>
      </Section>

      {/* ── ASSIGNING LOADS ───────────────────────────────────────────── */}
      <Section id="loads" className="pt-28 sm:pt-36">
        <SectionHead tag="SPEED > CHECKS">Assigning loads</SectionHead>
        <div className="mt-12">
          <Spread head="How do you approve a truck you didn’t pick?">
            <Body>
              The most frequent call. Charge, hours left and maintenance all change which truck is right. A wrong pick
              can be undone, so speed wins, as long as people can approve without stopping to check.
            </Body>
          </Spread>
        </div>
        <div className="mt-12">
          <Explorations
            items={[
              {
                label: "Exploration 1",
                title: "Auto-assign",
                body: "Fastest, but dispatchers won’t stand behind a choice they can’t explain.",
              },
              {
                label: "Exploration 2",
                title: "A ranked score",
                body: "“92%” doesn’t say whether the truck is short on charge or on time, so people check anyway.",
              },
            ]}
          />
        </div>
        <div className="mt-16">
          <Spread as="h3" label="Solution" head="Approve with the math shown">
            <Body>
              The reason sits beside the suggestion. Checking takes a glance, approving takes one tap, and Undo makes
              that speed safe.
            </Body>
          </Spread>
        </div>
        <div className="mt-10">
          <Pending
            tone="blue"
            label="GIF · ORD-2041: Truck 52 suggested → Approve → row slides right → Undo"
          />
        </div>
      </Section>

      {/* ── HANDLING A BREAKDOWN ──────────────────────────────────────── */}
      <Section id="breakdown" className="pt-28 sm:pt-36">
        <SectionHead tag="CLARITY > DETAIL">Handling a breakdown</SectionHead>
        <div className="mt-12">
          <Spread head="Truck 47 stops on the highway. Now what?">
            <Body>
              It’s urgent, and there’s no driver on the phone. Three people at three desks have to act on what the
              truck reported.
            </Body>
          </Spread>
        </div>
        <div className="mt-12">
          <BreakdownMap />
        </div>

        <div className="mt-20">
          <Spread as="h3" label="Decision 1" head="Every alert arrives with its answer.">
            <Body>
              A bare “Truck 47 stopped” makes three people solve the same problem from scratch. Instead, each gets a
              proposal: the Remote Operator a likely fault and who to send, the Orchestrator one plan for all three
              orders, the Terminal Manager just “Dock 5 freed”.
            </Body>
          </Spread>
        </div>
        <div className="mt-10">
          <AlertBeforeAfter />
        </div>

        <div className="mt-20">
          <Spread as="h3" label="Decision 2" head="Let the slack decide who answers.">
            <Body>
              A driver used to just wait out a full yard. Now Haulspace checks the delivery’s slack. If the wait fits,
              the Remote Operator settles it in one tap. If not, the Orchestrator re-plans.
            </Body>
          </Spread>
        </div>
        <div className="mt-10">
          <SlackFlow />
        </div>
      </Section>

      {/* ── PREPARING THE YARD ────────────────────────────────────────── */}
      <Section id="yard" className="pt-28 sm:pt-36">
        <SectionHead tag="TRUST > SPEED">Preparing the yard</SectionHead>
        <div className="mt-12">
          <Spread head="The truck is on time. Is the yard ready?">
            <Body>The far end of the scale. Here, some calls physically move a truck with no one in the cab.</Body>
          </Spread>
        </div>

        <div className="mt-14">
          <Explorations
            items={[{ label: "Exploration", title: "Accept every dock", body: "An Accept button on every truck. After the first few, people pressed it without reading." }]}
          />
        </div>
        <div className="mt-14">
          <Spread as="h3" label="Solution" head="Speak up only on a clash">
            <Body>Docks count as accepted. A fix appears only when two trucks want the same dock.</Body>
          </Spread>
        </div>
        <div className="mt-10">
          <Pending tone="blue" label="GIF · Yard map: Truck 66 due on Dock 1 while Truck 14 unloads → Move to Dock 5" />
        </div>

        <div className="mt-20">
          <Explorations
            items={[
              {
                label: "Exploration",
                title: "One click to move a truck",
                body: "Fast, until a bay only looks free and a driverless truck drives into it.",
              },
            ]}
          />
        </div>
        <div className="mt-14">
          <Spread as="h3" label="Solution" head="Two people and the truck agree before it moves">
            <Body>
              The Terminal Manager confirms the bay is clear. The truck’s Remote Operator then gets the request
              alongside the truck’s own report: its sensors see the bay empty, with no people nearby. Only then can they
              send it. One extra click, in the one place it can’t be undone.
            </Body>
          </Spread>
        </div>
        <div className="mt-10">
          <Pending
            tone="blue"
            label="GIF · Charger C2 for Truck 68: confirm → sensor check “Bay clear · No people detected” → Send to charge"
          />
        </div>
      </Section>

      {/* ── DESIGN × CODE ─────────────────────────────────────────────── */}
      <Section id="design-code" className="pt-28 sm:pt-36">
        <SectionHead>Design × Code</SectionHead>
        <div className="mt-12">
          <Spread head="Building it caught what mockups hid.">
            <Body>
              All three roles share one live state, so a change on one screen has to make sense on the other two. Code
              showed me a stopped truck still ticking forward as if it were moving, a mismatch no static frame would
              have caught.
            </Body>
          </Spread>
        </div>
        <ul className="m-0 mt-12 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-3">
          {["Remote Operator", "Fleet Orchestrator", "Terminal Manager"].map((r) => (
            <li key={r}>
              <Placeholder label={`Screen · ${r}`} ratio={16 / 10} className="rounded-[3px]" />
              <p className="type-caption m-0 mt-3 text-center uppercase tracking-[0.12em] text-ink-muted">{r}</p>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <Placeholder label="Recording · the full breakdown flow, 30–45 s" ratio={16 / 9} className="rounded-[3px]" />
          {PROTOTYPE_URL ? (
            <p className="m-0 mt-4 text-center">
              <a
                href={PROTOTYPE_URL}
                target="_blank"
                rel="noreferrer"
                className="type-caption inline-flex items-center gap-1.5 uppercase tracking-[0.12em] text-ink-muted hover:text-ink"
              >
                Open the prototype <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            </p>
          ) : null}
        </div>
      </Section>

      {/* ── REFLECTION ────────────────────────────────────────────────── */}
      <Section id="reflection" className="pt-28 sm:pt-36">
        <SectionHead>Reflection</SectionHead>
        <h2 className="type-subheading m-0 mt-12 text-ink-alt" style={HEAD}>
          What I learned
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-14">
          <div>
            <h3 className="type-subheading-sm m-0 text-ink-alt">Without a driver, trust has to come from the screen.</h3>
            <Body className="mt-3">There’s no phone call to settle doubts, so every proposal carries its own reason.</Body>
          </div>
          <div>
            <h3 className="type-subheading-sm m-0 text-ink-alt">Match the friction to the cost of being wrong.</h3>
            <Body className="mt-3">
              Friction everywhere taught people to stop reading. Friction in one place kept them reading.
            </Body>
          </div>
        </div>
        <p className="m-0 mt-14 border-t border-dashed border-black/20 pt-6 text-[0.9375rem] italic text-ink-muted">
          Next: shift handovers for Remote Operators, and the yard crew’s phone app.
        </p>

        {/* Notes and sources, collapsed by default. */}
        <details id="notes" className="group mt-16 border-y border-dashed border-black/20 py-5">
          <summary className="type-caption flex cursor-pointer list-none items-center justify-between uppercase tracking-[0.14em] text-ink-muted hover:text-ink [&::-webkit-details-marker]:hidden">
            Notes and sources
            <span aria-hidden className="text-[1rem] transition-transform group-open:rotate-45">+</span>
          </summary>
          <ol className="m-0 mt-6 flex flex-col gap-4 pl-5 type-caption-prose text-ink-muted">
            <li id="note-1" className="scroll-mt-28">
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
            <li id="note-2" className="scroll-mt-28">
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
            <li id="note-3" className="scroll-mt-28">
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
            <li id="note-4" className="scroll-mt-28">
              Waymo remote assistance:{" "}
              <Src href="https://www.thestar.com.my/tech/tech-news/2026/02/18/waymo-defends-use-of-remote-assistance-workers-in-robotaxi-operations">
                Waymo defends use of remote assistance workers, Reuters via The Star, Feb 2026
              </Src>
              ;{" "}
              <Src href="https://humanprogress.org/waymo-reveals-key-stat-70-people-oversee-its-3000-vehicle-fleet/">
                Key Waymo stat: 70 people oversee its 3,000-vehicle fleet, Human Progress
              </Src>
              . Waymo dispatchers and technicians:{" "}
              <Src href="https://www.nextgov.com/emerging-tech/2018/08/waymos-robot-cars-and-humans-who-tend-them/150791/">
                Waymo’s robot cars, and the humans who tend to them, Nextgov, Aug 2018
              </Src>
              .
            </li>
            <li id="note-5" className="scroll-mt-28">
              Aurora’s Command Center, Fleet Dispatch and Terminal Operator roles:{" "}
              <Src href="https://aurora.tech/newsroom/what-do-self-driving-vehicles-mean-for-jobs-and-the-economy">
                What do self-driving vehicles mean for jobs and the economy?, Aurora
              </Src>
              .
            </li>
          </ol>
          <p className="m-0 mt-6 type-caption italic text-ink-muted">All links checked 14 Dec 2026.</p>
        </details>
      </Section>

      <div aria-hidden className="pb-24 sm:pb-32" />
    </>
  );
}

function Src({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-ink underline decoration-black/25 underline-offset-2 hover:decoration-black">
      {children}
    </a>
  );
}
