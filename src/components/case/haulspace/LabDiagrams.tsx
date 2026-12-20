import { Fragment, type ReactNode } from "react";

/**
 * Haulspace's diagrams for the Rachel Chen layout (/lab/haulspace). Each one
 * is the CONTENTS of a LabKit <Frame>: the frame supplies the ground and the
 * tag, these supply white cards on it.
 *
 * The kit's rules hold here too: one ink (#32404f), hierarchy by its opacity,
 * 15/22.5 for words and 13/19 for small print, no bold, no capitals. The only
 * colours are Haulspace's own: amber marks a problem, blue marks Haulspace's
 * answer, and lime is the SPEED / TRUST chip the page runs on.
 *
 * Flows read left to right from sm up and top to bottom on a phone.
 */

export const AMBER = "#c9820a";
export const BLUE = "#3a63f0";
export const LIME = "#c6f36b";

const CARD = "border border-solid border-[#32404f]/10 bg-white";
const WORD = "text-[15px] leading-[22.5px] text-[#32404f]";
const SMALL = "text-[13px] leading-[19px] text-[#32404f]/55";

/* ── Pieces ───────────────────────────────────────────────────────────── */

/** The page's speed/trust chip: `SPEED > CHECKS`. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap px-2 py-[3px] text-[12px] leading-[16px] tracking-[0.04em] text-[#32404f] ${className}`}
      style={{ background: LIME }}
    >
      {children}
    </span>
  );
}

function Box({ children, sub, dashed = false, accent, small = false, className = "" }: { children?: ReactNode; sub?: ReactNode; dashed?: boolean; accent?: string; small?: boolean; className?: string }) {
  return (
    <div
      className={`flex min-h-[64px] flex-1 flex-col items-center justify-center px-3 py-3 text-center ${dashed ? "" : "bg-white"} ${className}`}
      style={{ border: `1px ${dashed ? "dashed" : "solid"} ${accent ?? (dashed ? "rgba(50,64,79,0.3)" : "rgba(50,64,79,0.1)")}` }}
    >
      {children ? <span className={small ? "text-[13px] leading-[19px] text-[#32404f]" : WORD}>{children}</span> : null}
      {sub ? <span className={SMALL}>{sub}</span> : null}
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center text-[15px] leading-none text-[#32404f]/35">
      <span className="hidden sm:inline">→</span>
      <span className="sm:hidden">↓</span>
    </span>
  );
}

function Flow({ children }: { children: ReactNode[] }) {
  return (
    <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
      {children.map((c, i) => (
        <Fragment key={i}>
          {i > 0 ? <Arrow /> : null}
          {c}
        </Fragment>
      ))}
    </div>
  );
}

/** A visual still to be exported (a GIF, a recording, a collage): a dashed
 *  white slot at the asset's final shape. */
export function Pending({ children, ratio = 16 / 9, className = "" }: { children: ReactNode; ratio?: number; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`${typeof children === "string" ? children : "Visual"} (to come)`}
      className={`flex w-full items-center justify-center border border-dashed border-[#32404f]/20 bg-white/70 p-6 text-center ${className}`}
      style={{ aspectRatio: String(ratio) }}
    >
      <span className={`${SMALL} max-w-[420px]`}>{children}</span>
    </div>
  );
}

/* ── Overview ─────────────────────────────────────────────────────────── */

/* Missing layer (Figma Resume 246:7): three plates on a measuring ruler; the
   middle one is an empty dashed outline. */
const ORANGE = "#ff6600";
/** Ruler ticks: a long tick every 24px, a short one every 4px, like the Figma ruler. */
const ticks = (flip: boolean, c = "#a7a7a7") => ({
  backgroundImage: [
    `repeating-linear-gradient(to right, ${c} 0 1px, transparent 1px 24px)`,
    `repeating-linear-gradient(to right, ${c} 0 1px, transparent 1px 4px)`,
  ].join(","),
  backgroundSize: "100% 9px, 100% 5px",
  backgroundPosition: flip ? "0 0, 0 0" : "0 100%, 0 100%",
  backgroundRepeat: "no-repeat",
});

function Plate({ kind, children }: { kind: "solid" | "empty"; children?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <div aria-hidden className="h-[9px] w-full" style={ticks(false)} />
      <div
        className="relative flex aspect-[243/93] w-full items-center justify-center rounded-[2px] p-1.5"
        style={kind === "empty" ? { border: `1px dashed ${ORANGE}` } : { background: ORANGE }}
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-[2px] px-2 text-center text-[13px] leading-[19px]"
          style={{ border: `0.5px solid ${kind === "solid" ? "#fcdca8" : ORANGE}`, color: kind === "solid" ? "#efefef" : "#4b4b4b" }}
        >
          {children}
        </div>
      </div>
      <div aria-hidden className="h-[9px] w-full" style={ticks(true)} />
    </div>
  );
}

function Link({ dashed }: { dashed?: boolean }) {
  return (
    <div aria-hidden className="w-4 shrink-0 self-center sm:w-6" style={{ borderTop: `1px ${dashed ? "dashed" : "solid"} ${ORANGE}` }} />
  );
}

export function MissingLayer() {
  return (
    <div
      role="img"
      aria-label="Existing dispatch board, then an empty dashed slot: the missing layer, then multiple truck makers"
      className="relative px-6 py-14 sm:px-10"
    >
      <div className="mx-auto flex max-w-[560px] items-stretch">
        <Plate kind="solid">Existing dispatch board</Plate>
        <Link />
        <Plate kind="empty">The missing layer.</Plate>
        <Link dashed />
        <Plate kind="solid">Multiple truck makers</Plate>
      </div>
    </div>
  );
}

const ROLES = [
  { name: "Fleet Orchestrator", does: "approves plans and fixes risks" },
  { name: "Remote Operator", does: "answers stopped trucks" },
  { name: "Terminal Manager", does: "runs the yard" },
] as const;

export function ThreeRoles() {
  return (
    <ul className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 sm:grid-cols-3">
      {ROLES.map((r) => (
        <li key={r.name} className={`${CARD} flex flex-col px-4 py-3`}>
          <span className={WORD}>{r.name}</span>
          <span className={SMALL}>{r.does}</span>
        </li>
      ))}
    </ul>
  );
}

/* ── Research ─────────────────────────────────────────────────────────── */

/** The gap as a puzzle (after Figma: Resume / 213:90), redrawn as clean single-line pieces so it can be
 *  styled: two grey pieces, and the missing one between them, white with a marching orange outline,
 *  turning to find its fit. Edge types: 1 tab out, -1 blank in. Order: top, right, bottom, left. */
type Edges = [number, number, number, number];
const PIECES: { key: string; edges: Edges; label: string; missing?: boolean }[] = [
  { key: "a", edges: [1, 1, -1, 1], label: "Truck maker" },
  { key: "b", edges: [1, -1, 1, -1], label: "?", missing: true },
  { key: "c", edges: [-1, -1, 1, 1], label: "Dispatch board" },
];

function piecePath(edges: Edges) {
  const S = 100;
  const corners: [number, number][] = [[0, 0], [S, 0], [S, S], [0, S]];
  let d = "M0 0";
  edges.forEach((type, i) => {
    const [ax, ay] = corners[i];
    const [bx, by] = corners[(i + 1) % 4];
    const dx = (bx - ax) / S, dy = (by - ay) / S;
    const nx = dy * type, ny = -dx * type; // outward normal, flipped for blanks
    const p = (t: number, h: number) => `${(ax + dx * S * t + nx * S * h).toFixed(1)} ${(ay + dy * S * t + ny * S * h).toFixed(1)}`;
    d += ` L${p(0.37, 0)} C${p(0.45, 0)} ${p(0.3, 0.24)} ${p(0.5, 0.24)} C${p(0.7, 0.24)} ${p(0.55, 0)} ${p(0.63, 0)} L${p(1, 0)}`;
  });
  return d + "Z";
}

export function TheGap() {
  return (
    <div
      className="mx-auto grid w-full max-w-[380px] grid-cols-3 items-start gap-10 py-8"
      role="img"
      aria-label="Truck maker and dispatch board as puzzle pieces, with the missing piece between them still turning to find its fit"
    >
      {PIECES.map((p) => (
        <div key={p.key} className="flex min-w-0 flex-col items-center gap-3">
          <svg viewBox="-28 -28 156 156" className={`block w-full overflow-visible ${p.missing ? "gap-piece" : ""}`}>
            <path
              d={piecePath(p.edges)}
              fill="#ffffff"
              stroke={p.missing ? "#F6521C" : "#ADADAD"}
              strokeWidth={1.5}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
              strokeDasharray={p.missing ? "5 4" : undefined}
              className={p.missing ? "gap-march" : undefined}
            />
          </svg>
          <span className="whitespace-nowrap text-[15px] leading-[22.5px] text-[#32404f]/60">{p.label}</span>
        </div>
      ))}
    </div>
  );
}

export function OwnershipTimeline() {
  return (
    <div className={`${CARD} px-5 pb-4 pt-6`}>
      <div className="relative h-[11px]">
        <span aria-hidden className="absolute inset-x-[5px] top-[5px] h-px bg-[#32404f]/25" />
        <span aria-hidden className="absolute left-0 top-0 size-[11px] rounded-full border border-[#32404f] bg-white" />
        <span aria-hidden className="absolute right-0 top-0 size-[11px] rounded-full" style={{ background: AMBER }} />
      </div>
      <div className="mt-3 flex justify-between gap-6">
        <div className="flex flex-col">
          <span className={WORD}>Today</span>
          <span className={SMALL}>the truck maker runs it</span>
        </div>
        <div className="flex flex-col text-right">
          <span className={WORD}>2027</span>
          <span className={SMALL}>the carrier owns it</span>
        </div>
      </div>
    </div>
  );
}

export function SolvedSplit() {
  const cols = [
    { head: "Solved", items: ["book", "dispatch", "track"], open: false },
    { head: "Nobody owns it", items: ["plan", "break down", "yard"], open: true },
  ] as const;
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {cols.map((c) => (
        <div
          key={c.head}
          className="flex flex-col bg-white px-4 py-3"
          style={{ border: `1px ${c.open ? "dashed" : "solid"} ${c.open ? AMBER : "rgba(50,64,79,0.1)"}` }}
        >
          <span className={WORD}>{c.head}</span>
          <span className={SMALL}>{c.items.join(" · ")}</span>
        </div>
      ))}
    </div>
  );
}

export function YardHandoff() {
  return (
    <Flow>
      {[
        <Box key="a">Truck arriving on time</Box>,
        <Box key="b">Yard</Box>,
        <span
          key="idle"
          className="flex shrink-0 items-center justify-center gap-1.5 self-center bg-white px-2.5 py-1 text-[13px] leading-[19px] text-[#32404f]"
          style={{ border: `1px solid ${AMBER}` }}
        >
          <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={AMBER} strokeWidth="1.2">
            <circle cx="6" cy="6" r="5" />
            <path d="M6 3.2V6l1.8 1.2" strokeLinecap="round" />
          </svg>
          idle
        </span>,
        <Box key="c" dashed>
          Local driver still on the way
        </Box>,
      ]}
    </Flow>
  );
}

const STAFF = [
  ["Remote Operator", "Remote Assistance", "Command Center Specialists"],
  ["Fleet Orchestrator", "Dispatchers", "Fleet Dispatch Specialists"],
  ["Terminal Manager", "Maintenance technicians (loosest match)", "Terminal Operators"],
] as const;

export function RolesTable() {
  return (
    <div className={`${CARD} overflow-x-auto`}>
      <table className="w-full min-w-[480px] border-collapse text-left">
        <thead>
          <tr>
            {["Haulspace role", "Waymo", "Aurora"].map((h, i) => (
              <th key={h} scope="col" className="px-4 pb-2 pt-3 text-[13px] font-normal leading-[19px]" style={{ color: i === 0 ? BLUE : "rgba(50,64,79,0.55)" }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {STAFF.map(([ours, waymo, aurora]) => (
            <tr key={ours} className="border-t border-[#32404f]/10">
              <th scope="row" className="px-4 py-2.5 text-[13px] font-normal leading-[19px] text-[#32404f]">
                {ours}
              </th>
              <td className="px-4 py-2.5 text-[13px] leading-[19px] text-[#32404f]/70">{waymo}</td>
              <td className="px-4 py-2.5 text-[13px] leading-[19px] text-[#32404f]/70">{aurora}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Direction ────────────────────────────────────────────────────────── */

const OPTIONS = [
  { head: "Replace the dispatch board.", body: "Orders and billing already live there." },
  { head: "Build inside one truck maker’s portal.", body: "Breaks as soon as a carrier runs two makers." },
  { head: "Sit in the middle.", body: "Pull orders from the board, put every maker’s trucks into one record, and sync status back.", chosen: true },
] as const;

export function DirectionOptions() {
  return (
    <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
      {OPTIONS.map((o) => {
        const chosen = "chosen" in o;
        return (
          <li
            key={o.head}
            className="flex items-start justify-between gap-4 bg-white px-4 py-3"
            style={{ border: `1px solid ${chosen ? BLUE : "rgba(50,64,79,0.1)"}`, boxShadow: chosen ? `inset 0 0 0 1px ${BLUE}` : undefined }}
          >
            <span className="flex flex-col">
              <span className={WORD}>{o.head}</span>
              <span className={chosen ? "text-[15px] leading-[22.5px] text-[#32404f]/80" : "text-[15px] leading-[22.5px] text-[#32404f]/55"}>{o.body}</span>
            </span>
            {chosen ? (
              <span className="mt-0.5 shrink-0 text-[15px] leading-[22.5px]" style={{ color: BLUE }} aria-label="Chosen">
                ✓
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

const SCALE = [
  { what: "A load needs a truck", cost: "Undo is one tap away", tag: "SPEED > CHECKS" },
  { what: "A truck breaks down", cost: "It changes three plans", tag: "CLARITY > DETAIL" },
  { what: "A truck moves in the yard", cost: "No one in the cab to stop it", tag: "TRUST > SPEED" },
] as const;

/** Figma Resume 252:959–961, in scale order. */
const SCALE_ART = ["/case/haulspace/scale/1.svg?v=2", "/case/haulspace/scale/2.svg?v=2", "/case/haulspace/scale/3.png"];

export function SpeedTrust() {
  return (
    <div className="flex flex-col items-center px-2 py-8">
      <p className="m-0 text-center text-[13px] leading-[19px] tracking-[0.08em] text-[#32404f]/55 uppercase">What a wrong call costs</p>
      <ol className="m-0 mt-8 grid w-full max-w-[640px] list-none grid-cols-1 gap-8 p-0 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:gap-0">
        {SCALE.map((s, i) => (
          <Fragment key={s.what}>
            {i > 0 ? <span aria-hidden className="hidden h-px w-6 self-start bg-[#32404f] sm:mt-[52px] sm:block md:w-10" /> : null}
            <li className="flex flex-col items-center text-center">
              <img src={SCALE_ART[i]} alt="" width={104} height={109} className="block h-[109px] w-[104px]" />
              <span className="mt-4 text-[15px] leading-[22.5px] text-[#32404f]">{s.what}</span>
              <span className="text-[13px] leading-[19px] text-[#32404f]/55">&ldquo;{s.cost}&rdquo;</span>
              <Tag className="mt-3">{s.tag}</Tag>
              <span className="sr-only">{i + 1} of 3, from speed to trust</span>
            </li>
          </Fragment>
        ))}
      </ol>
    </div>
  );
}

/* ── Explorations: a sketch of each rejected idea ─────────────────────── */

function Btn({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "solid" }) {
  return (
    <span
      className="shrink-0 px-2 py-0.5 text-[13px] leading-[19px]"
      style={
        tone === "solid"
          ? { background: "#32404f", color: "#fff" }
          : { border: "1px solid rgba(50,64,79,0.2)", color: "#32404f" }
      }
    >
      {children}
    </span>
  );
}

function Line({ left, right, faded = false }: { left: ReactNode; right: ReactNode; faded?: boolean }) {
  return (
    <div className={`${CARD} flex items-center justify-between gap-3 px-3 py-2 ${faded ? "opacity-50" : ""}`}>
      <span className="min-w-0 truncate text-[13px] leading-[19px] text-[#32404f]">{left}</span>
      {right}
    </div>
  );
}

/** Exploration 1: the truck is chosen, and nothing says why. */
export function SketchAutoAssign() {
  return (
    <div className="flex flex-col gap-2">
      <Line left="ORD-2041 · Truck 52" right={<span className={SMALL}>Assigned</span>} />
      <Line left="Why this truck?" right={<span className={SMALL}>—</span>} faded />
    </div>
  );
}

/** Exploration 2: a score with nothing behind it. */
export function SketchScore() {
  return (
    <div className="flex flex-col gap-2">
      <Line left="ORD-2041 · Truck 52" right={<span className="text-[15px] leading-[22.5px] text-[#32404f]">92%</span>} />
      <Line left="Short on charge, or on time?" right={<span className={SMALL}>?</span>} faded />
    </div>
  );
}

/** An Accept on every dock. */
export function SketchAcceptAll() {
  return (
    <div className="flex flex-col gap-2">
      {["Truck 66 · Dock 1", "Truck 14 · Dock 3", "Truck 68 · Dock 4"].map((t, i) => (
        <Line key={t} left={t} right={<Btn tone={i === 0 ? "solid" : "plain"}>Accept</Btn>} faded={i === 2} />
      ))}
    </div>
  );
}

/** One click and the truck drives. */
export function SketchOneClick() {
  return (
    <div className="flex flex-col gap-2">
      <Line left="Truck 68 → Charger C2" right={<Btn tone="solid">Move</Btn>} />
      <Line left="Bay looks free" right={<span className={SMALL}>unchecked</span>} faded />
    </div>
  );
}

/* ── Breakdown ────────────────────────────────────────────────────────── */

const ASKS = [
  { who: "Orchestrator", q: "Which deliveries are late?" },
  { who: "Terminal Manager", q: "Is the dock still held?" },
  { who: "Remote Operator", q: "Who goes to the truck?" },
] as const;

/* Breakdown (Figma Resume 247:556): the stopped truck on top, a bus down to
   three square desk cards, each with its illustration and its question. */
const DESKS = [
  { who: "Orchestrator", q: "Which deliveries are late?", img: "orchestrator", flip: true },
  { who: "Terminal Manager", q: "Is the dock still held?", img: "terminal", flip: false },
  { who: "Remote Operator", q: "Who goes to the truck?", img: "operator", flip: false },
];

export function BreakdownMap() {
  const line = `1px solid ${ORANGE}`;
  return (
    <div
      role="img"
      aria-label="Truck 47 stopped. Orchestrator: which deliveries are late? Terminal Manager: is the dock still held? Remote Operator: who goes to the truck?"
      className="relative px-6 py-12 sm:px-10"
    >
      <div className="mx-auto flex max-w-[560px] flex-col items-center">
        {/* The stopped truck. */}
        <div className="w-[46%] min-w-[180px] rounded-[2px] p-1.5" style={{ border: `1px dashed ${ORANGE}` }}>
          <div className="flex items-center justify-center gap-2.5 rounded-[2px] py-3" style={{ border: `0.5px solid ${ORANGE}` }}>
            <span aria-hidden className="size-[8px] rounded-[1px]" style={{ background: ORANGE, border: "0.5px solid #fcdca8" }} />
            <span className="text-[13px] leading-[19px] text-[#4b4b4b]">Truck 47 stopped</span>
          </div>
        </div>
        {/* The bus: a drop from the truck, a bar from the first card's centre to
            the last's, a drop to each card. Rulers sit above the bar. */}
        <div aria-hidden className="relative hidden h-[64px] w-full sm:block">
          <span className="absolute left-1/2 top-0 h-[32px]" style={{ borderLeft: line }} />
          <span className="absolute left-[calc(100%/6)] right-[calc(100%/6)] top-[32px]" style={{ borderTop: line }} />
          {["calc(100%/6)", "50%", "calc(500%/6)"].map((x) => (
            <span key={x} className="absolute top-[32px] h-[32px]" style={{ left: x, borderLeft: line }} />
          ))}
          <span className="absolute left-[calc(100%/6+8px)] top-[14px] h-[9px] w-[calc(100%/3-24px)]" style={ticks(false)} />
          <span className="absolute right-[calc(100%/6+8px)] top-[14px] h-[9px] w-[calc(100%/3-24px)]" style={ticks(false)} />
        </div>
        <ul className="m-0 mt-4 grid w-full list-none grid-cols-1 gap-4 p-0 sm:mt-0 sm:grid-cols-3">
          {DESKS.map((d) => (
            <li key={d.who} className="relative flex aspect-square flex-col rounded-[2px] p-[9%]" style={{ background: ORANGE }}>
              <span aria-hidden className="block h-[9px] w-[40%]" style={ticks(false, "#fcdca8")} />
              <span className="flex flex-1 items-center">
                <img
                  src={`/case/haulspace/desks/${d.img}.png`}
                  alt=""
                  className="block h-auto max-h-[70px] w-auto max-w-[62%] opacity-[0.85]"
                  style={d.flip ? { transform: "scaleY(-1)" } : undefined}
                />
              </span>
              <span className="text-[15px] font-medium leading-[20px] tracking-[-0.03em] text-white">{d.who}</span>
              <span className="text-[11px] leading-[16px] text-white/85">{d.q}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AlertBeforeAfter() {
  return (
    <div className="grid grid-cols-1 items-stretch gap-2.5 sm:grid-cols-[minmax(0,0.8fr)_auto_minmax(0,1.2fr)] sm:items-center">
      <div className={`${CARD} flex flex-col px-4 py-3`}>
        <span className={SMALL}>Before</span>
        <span className="text-[13px] leading-[19px] text-[#32404f]">Truck 47 stopped</span>
      </div>
      <Arrow />
      <div className="flex flex-col bg-white px-4 py-3" style={{ border: `1px solid ${BLUE}` }}>
        <span className="text-[13px] leading-[19px]" style={{ color: BLUE }}>
          After
        </span>
        <span className="text-[13px] leading-[19px] text-[#32404f]">Likely: steering fault</span>
        <span className="text-[13px] leading-[19px] text-[#32404f]">Send mechanic, arrives 08:55</span>
        <span className="text-[13px] leading-[19px] text-[#32404f]/55">Tow as fallback</span>
      </div>
    </div>
  );
}

export function SlackFlow() {
  return (
    <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
      <Box small>Yard full</Box>
      <Arrow />
      <Box small accent={AMBER}>Slack check</Box>
      <Arrow />
      <div className="flex flex-[1.5] flex-col gap-2.5">
        {(
          [
            ["Fits", "one tap", "SPEED"],
            ["Doesn’t fit", "re-plan", "TRUST"],
          ] as const
        ).map(([when, then, tag]) => (
          <div key={when} className={`${CARD} flex items-center justify-between gap-3 px-4 py-2.5`}>
            <span className="whitespace-nowrap text-[13px] leading-[19px] text-[#32404f]">
              <span className="text-[#32404f]/55">{when}:</span> {then}
            </span>
            <Tag>{tag}</Tag>
          </div>
        ))}
      </div>
    </div>
  );
}
