"use client";

import Phone, { PHONE_RATIO, viewportToPhone } from "@/components/case/strota/Phone";
import { untilFirstScroll } from "@/components/case/strota/timeline";
import { elbowPath } from "@/components/case/strota/geometry";
import { VIEWS } from "@/components/case/strota/views";
import type { View } from "@/components/case/strota/timeline";

/**
 * LAB — How it works in two of Rachel's ways of showing screens (her OpenAI
 * page):
 *   - the first moment as an annotated frame, the inputs drawn as pills whose
 *     lines run into the phone (her "Audio / Location / Calendar" device);
 *   - the next four as zoomed-in frames in pairs, a title and one grey line
 *     under each (her "Insight" pairs).
 * Each phone plays its pass once when it comes into view (click to replay).
 */

type Step = { time: string; title: string; body: string; call: [string, string]; view: View; alt: string };

const STEPS: Step[] = [
  {
    time: "7:42 PM · In the field",
    title: "The first update takes one screen, not four apps.",
    body: "Voice first, media one tap below, beat and urgency as taps. Urgent news reaches the desk in under ten seconds, without a form.",
    call: ["A form gives the desk clean data and loses the reporter.", "So voice comes first, and structure is added by tapping."],
    view: untilFirstScroll(VIEWS.firstSignal),
    alt: "First Signal: a voice note recorded and sent with its beat and urgency",
  },
  {
    time: "8:10 PM · The story grows",
    title: "Every update lands in the story, not in a chat.",
    body: "Once sent, a signal becomes a story. Updates, photos, audio and a senior reporter’s notes collect in its Field Log.",
    call: ["Chats are organised by people, so one story gets split across every conversation.", "So the story, not the conversation, is the container."],
    view: VIEWS.fieldLog,
    alt: "The Field Log: updates, photos and a senior's note gathered under one story",
  },
  {
    time: "9:30 PM · Before the draft",
    title: "Checks happen in the field, while gaps can still be filled.",
    body: "Verification is the Field Log’s third tab, not a step after the draft.",
    call: ["At the desk, a missing number means another call to a reporter who has already left.", "So verification happens in the field, inside the log."],
    view: VIEWS.verification,
    alt: "Verification: the story's checks and their progress, inside the log",
  },
  {
    time: "10:15 PM · Filing",
    title: "The draft builds itself from the log.",
    body: "A completeness check reads the same log and names exactly what’s missing before the draft goes to the CMS. Nothing gets typed twice.",
    call: ["Every fact was already captured once, in the field.", "So the draft is written from the log, and the check names what’s missing."],
    view: VIEWS.draftsFiling,
    alt: "Drafts and filing: a draft assembled from the log, with a completeness check",
  },
  {
    time: "Throughout · Safety",
    title: "Safety stays in the reporter’s hands.",
    body: "The emergency signal, live location and check-ins sit one screen from the work, and the reporter controls what the bureau sees.",
    call: ["Bureau Chiefs need to know reporters are safe. Reporters don’t want to feel watched.", "So every tracking setting belongs to the reporter."],
    view: VIEWS.safety,
    alt: "Safety: the emergency signal, live location and who can see it",
  },
];

/* ── The annotated first moment ─────────────────────────────────────── */

/** The stage the annotation is drawn on, in its own units. */
const SW = 1000;
const SH = 600;
const PH_H = 540;
const PH_W = PH_H * PHONE_RATIO;
const PH_X = 560 - PH_W / 2;
const PH_Y = (SH - PH_H) / 2;

/** What leaves the field in one update, and where it sits on First Signal
 *  (viewport px; the record button is the timeline's own tap point). */
const INPUTS = [
  { label: "Voice note", desc: "Recorded, transcribed, sent", y: 274 },
  { label: "Photos and files", desc: "One tap below the voice", y: 465 },
  { label: "Beat", desc: "Tapped, not typed", y: 640 },
] as const;

const PILL_X = 30;
const PILL_W = 270;
const PILL_H = 44;
const PILL_YS = [150, 300, 450];

/** The phone's lift off the dotted ground. */
const SHADOW = "drop-shadow-[0_18px_32px_rgba(23,23,23,0.14)]";

function Annotated({ step, ground, tag }: { step: Step; ground: React.CSSProperties; tag: string }) {
  const pins = INPUTS.map((inp, i) => {
    const f = viewportToPhone({ x: 0, y: inp.y });
    return { ...inp, py: PILL_YS[i], ty: PH_Y + f.y * PH_H };
  });
  return (
    <figure className="m-0 flex flex-col">
      <div
        className="relative w-full overflow-hidden max-sm:!aspect-[5/6] after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-['']"
        style={{ ...ground, aspectRatio: `${SW} / ${SH}` }}
      >
        {/* The live page's notes: a number, a title and a grey line, joined to
            the phone by an elbowed grey connector with a ring node at each end. */}
        <svg aria-hidden viewBox={`0 0 ${SW} ${SH}`} className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block">
          {pins.map((p) => {
            const x1 = PILL_X + PILL_W, x2 = PH_X + 18;
            return (
              <g key={p.label}>
                <path d={elbowPath(x1, p.py, x2, p.ty, x1 + 60)} fill="none" stroke="#8a8a8a" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                {[[x1, p.py], [x2, p.ty]].map(([cx, cy]) => (
                  <circle key={cx} cx={cx} cy={cy} r={3} fill="#fff" stroke="#171717" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                ))}
              </g>
            );
          })}
        </svg>
        {pins.map((p, i) => (
          <div
            key={p.label}
            className="font-display absolute hidden -translate-y-1/2 pr-3 text-right sm:block"
            style={{ left: `${(PILL_X / SW) * 100}%`, top: `${(p.py / SH) * 100}%`, width: `${(PILL_W / SW) * 100}%` }}
          >
            <p className="m-0 flex items-baseline justify-end gap-2.5">
              <span className="type-caption text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[0.9375rem] font-medium leading-[1.3] text-ink">{p.label}</span>
            </p>
            <p className="type-caption-prose m-0 mt-[3px] text-ink-muted">{p.desc}</p>
          </div>
        ))}
        <div
          className="absolute max-sm:!left-1/2 max-sm:!top-[6%] max-sm:!w-[44%] max-sm:-translate-x-1/2"
          style={{ left: `${(PH_X / SW) * 100}%`, top: `${(PH_Y / SH) * 100}%`, width: `${(PH_W / SW) * 100}%` }}
        >
          <Phone view={step.view} mode="once" alt={step.alt} sizes="400px" className={SHADOW} />
        </div>
      </div>
      <Caption step={step} tag={tag} />
    </figure>
  );
}

/* ── The zoomed pairs ─────────────────────────────────────────────────── */

function Zoomed({ step, ground, tag }: { step: Step; ground: React.CSSProperties; tag: string }) {
  return (
    <figure className="m-0 flex min-w-0 flex-col">
      <div
        className="relative flex aspect-[5/6] w-full items-start justify-center overflow-hidden pt-[9%] after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_0_1px_rgba(50,64,79,0.1)] after:content-['']"
        style={ground}
      >
        <div className="w-[78%] shrink-0">
          <Phone view={step.view} mode="once" alt={step.alt} sizes="500px" className={SHADOW} />
        </div>
      </div>
      <Caption step={step} tag={tag} />
    </figure>
  );
}

/** Rachel's caption: a title, one grey line. The time leads in the tag colour;
 *  the grey line is the call, the reason behind the screen. */
function Caption({ step, tag }: { step: Step; tag: string }) {
  return (
    <figcaption className="mt-5">
      <span className="block text-[15px] leading-[22.5px]" style={{ color: tag }}>
        {step.time}
      </span>
      <span className="mt-1 block text-[15px] leading-[22.5px] text-[#32404f]">{step.title}</span>
      <span className="mt-1 block text-[15px] leading-[22.5px] text-[#32404f]/60">
        {step.call[0]} {step.call[1]}
      </span>
    </figcaption>
  );
}

export default function Steps({ ground, tag }: { ground: React.CSSProperties; tag: string }) {
  const [first, ...rest] = STEPS;
  return (
    <div className="mt-8 flex flex-col gap-12">
      <Annotated step={first} ground={ground} tag={tag} />
      <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2">
        {rest.map((s) => (
          <Zoomed key={s.time} step={s} ground={ground} tag={tag} />
        ))}
      </div>
    </div>
  );
}
