import { Fragment, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Check, Clock } from "lucide-react";

/**
 * Haulspace's diagrams, drawn in code rather than exported, so they stay sharp
 * and reflow from a laptop down to a phone. Each one is a flat card in one of
 * the page's four tones:
 *
 *   amber — a problem frame (the missing layer, a breakdown)
 *   blue  — Haulspace's own answer
 *   grey  — context and rejected options
 *   lime  — the SPEED / TRUST tags, which are the page's running scale
 *
 * Flows read left to right from sm up and top to bottom on a phone.
 */

export const BLUE = "#3a63f0";
const BLUE_BG = "#f1f4fe";
export const AMBER = "#d98a0b";
const AMBER_BG = "#fdf5e6";
const GREY_BG = "#f5f5f5";
export const LIME = "#c6f36b";

const CAPTION = "type-caption uppercase tracking-[0.12em]";

/* ── Pieces ───────────────────────────────────────────────────────────── */

/** The SPEED > CHECKS style chip. */
export function Tag({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap px-2 py-1 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.06em] text-ink ${className}`}
      style={{ background: LIME }}
    >
      {children}
    </span>
  );
}

/** A titled, tinted frame. */
export function Frame({
  tone,
  title,
  children,
  className = "",
}: {
  tone: "amber" | "blue" | "grey";
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const t =
    tone === "amber"
      ? { border: AMBER, bg: AMBER_BG }
      : tone === "blue"
        ? { border: BLUE, bg: BLUE_BG }
        : { border: "rgba(23,23,23,0.1)", bg: GREY_BG };
  return (
    <figure
      className={`m-0 rounded-[4px] border p-5 sm:p-8 ${className}`}
      style={{ borderColor: t.border, background: t.bg }}
    >
      {title ? (
        <figcaption className={`${CAPTION} mb-6`} style={{ color: tone === "grey" ? "var(--color-ink-muted)" : t.border }}>
          {title}
        </figcaption>
      ) : null}
      {children}
    </figure>
  );
}

/** One box in a flow. `empty` draws the dashed hole the page keeps pointing at. */
function Node({ children, empty = false, accent }: { children?: ReactNode; empty?: boolean; accent?: string }) {
  return (
    <div
      className="flex min-h-[72px] flex-1 items-center justify-center rounded-[3px] px-4 py-4 text-center text-[0.9375rem] leading-snug text-ink"
      style={{
        background: empty ? "transparent" : "#fff",
        border: `1px ${empty ? "dashed" : "solid"} ${accent ?? (empty ? "rgba(23,23,23,0.35)" : "rgba(23,23,23,0.12)")}`,
      }}
    >
      {children}
    </div>
  );
}

function Arrow() {
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center text-ink-muted">
      <ArrowRight className="hidden size-4 sm:block" strokeWidth={1.5} />
      <ArrowDown className="size-4 sm:hidden" strokeWidth={1.5} />
    </span>
  );
}

/** Boxes joined by arrows: a row from sm up, a column on a phone. */
function Flow({ children }: { children: ReactNode[] }) {
  return (
    <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
      {children.map((c, i) => (
        <Fragment key={i}>
          {i > 0 ? <Arrow /> : null}
          {c}
        </Fragment>
      ))}
    </div>
  );
}

/* ── Overview ─────────────────────────────────────────────────────────── */

export function MissingLayer() {
  return (
    <Frame tone="amber" title="The missing layer">
      <Flow>
        {[
          <Node key="a">Existing dispatch board</Node>,
          <Node key="b" empty accent={AMBER}>
            <span className={`${CAPTION} text-ink-muted`}>empty</span>
          </Node>,
          <Node key="c">Multiple truck makers</Node>,
        ]}
      </Flow>
    </Frame>
  );
}

const ROLES = [
  { name: "Fleet Orchestrator", does: "approves plans and fixes risks" },
  { name: "Remote Operator", does: "answers stopped trucks" },
  { name: "Terminal Manager", does: "runs the yard" },
] as const;

export function ThreeRoles() {
  return (
    <Frame tone="blue" title="Haulspace: one fleet, three roles">
      <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3">
        {ROLES.map((r) => (
          <li key={r.name} className="rounded-[3px] border border-black/[0.08] bg-white p-5">
            <p className="m-0 text-[1rem] font-medium leading-snug text-ink">{r.name}</p>
            <p className="m-0 mt-1.5 type-caption-prose text-ink-muted">{r.does}</p>
          </li>
        ))}
      </ul>
    </Frame>
  );
}

/* ── Research ─────────────────────────────────────────────────────────── */

export function TheGap() {
  return (
    <Frame tone="grey">
      <Flow>
        {[
          <Node key="a">Truck maker</Node>,
          <Node key="b" empty>
            <span className="font-display text-[1.5rem] leading-none text-ink-muted">?</span>
          </Node>,
          <Node key="c">Dispatch board</Node>,
        ]}
      </Flow>
    </Frame>
  );
}

export function OwnershipTimeline() {
  const points = [
    { when: "Today", what: "the truck maker runs it" },
    { when: "2027", what: "the carrier owns it" },
  ] as const;
  return (
    <Frame tone="grey">
      <ol className="relative m-0 grid list-none grid-cols-2 gap-6 p-0 pt-7">
        {/* The line the two dates sit on. */}
        <span aria-hidden className="absolute left-[6px] right-[6px] top-[5px] h-px bg-black/25" />
        {points.map((p, i) => (
          <li key={p.when} className={`relative ${i === 1 ? "text-right" : ""}`}>
            <span
              aria-hidden
              className={`absolute -top-[26px] size-[11px] rounded-full border ${i === 1 ? "right-0" : "left-0"}`}
              style={{ background: i === 1 ? AMBER : "#fff", borderColor: i === 1 ? AMBER : "#171717" }}
            />
            <p className="m-0 font-display text-[1.5rem] leading-none tracking-[-0.02em] text-ink">{p.when}</p>
            <p className="m-0 mt-2 type-caption-prose text-ink-muted">{p.what}</p>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

export function SolvedSplit() {
  const cols = [
    { head: "Solved", items: ["book", "dispatch", "track"], done: true },
    { head: "Nobody owns it", items: ["plan", "break down", "yard"], done: false },
  ] as const;
  return (
    <Frame tone="grey">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {cols.map((c) => (
          <div
            key={c.head}
            className="rounded-[3px] bg-white p-5"
            style={{ border: `1px ${c.done ? "solid" : "dashed"} ${c.done ? "rgba(23,23,23,0.12)" : AMBER}` }}
          >
            <p className={`${CAPTION} m-0`} style={{ color: c.done ? "var(--color-ink-muted)" : AMBER }}>
              {c.head}
            </p>
            <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
              {c.items.map((it) => (
                <li
                  key={it}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.875rem] text-ink"
                  style={{ background: c.done ? GREY_BG : AMBER_BG }}
                >
                  {c.done ? <Check aria-hidden className="size-3.5 text-ink-muted" strokeWidth={2} /> : null}
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Frame>
  );
}

export function YardHandoff() {
  return (
    <Frame tone="grey">
      <Flow>
        {[
          <Node key="a">Truck arriving on time</Node>,
          <Node key="b">Yard</Node>,
          <div key="idle" className="flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[0.8125rem] text-ink" style={{ background: AMBER_BG, border: `1px solid ${AMBER}` }}>
            <Clock aria-hidden className="size-3.5" style={{ color: AMBER }} strokeWidth={2} />
            idle
          </div>,
          <Node key="c" empty>Local driver still on the way</Node>,
        ]}
      </Flow>
    </Frame>
  );
}

const STAFF = [
  ["Remote Operator", "Remote Assistance", "Command Center Specialists"],
  ["Fleet Orchestrator", "Dispatchers", "Fleet Dispatch Specialists"],
  ["Terminal Manager", "Maintenance technicians (loosest match)", "Terminal Operators"],
] as const;

export function RolesTable() {
  return (
    <Frame tone="grey" className="!p-0 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr>
              {["Haulspace role", "Waymo", "Aurora"].map((h, i) => (
                <th
                  key={h}
                  scope="col"
                  className={`${CAPTION} px-5 pb-3 pt-6 font-normal sm:px-8`}
                  style={{ color: i === 0 ? BLUE : "var(--color-ink-muted)" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STAFF.map(([ours, waymo, aurora]) => (
              <tr key={ours} className="border-t border-black/[0.08]">
                <th scope="row" className="px-5 py-4 text-[0.9375rem] font-medium text-ink sm:px-8">
                  {ours}
                </th>
                <td className="px-5 py-4 text-[0.9375rem] text-ink sm:px-8">{waymo}</td>
                <td className="px-5 py-4 text-[0.9375rem] text-ink sm:px-8">{aurora}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}

/* ── Direction ────────────────────────────────────────────────────────── */

const OPTIONS = [
  { head: "Replace the dispatch board.", body: "Orders and billing already live there." },
  { head: "Build inside one truck maker’s portal.", body: "It breaks when a carrier buys from a second maker." },
  {
    head: "Sit in the middle.",
    body: "Pull orders from the board, put every maker’s trucks in one record, sync status back.",
    chosen: true,
  },
] as const;

export function DirectionOptions() {
  return (
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {OPTIONS.map((o) => {
        const chosen = "chosen" in o;
        return (
          <li
            key={o.head}
            className="flex items-start justify-between gap-4 rounded-[4px] p-5 sm:p-6"
            style={{
              background: chosen ? BLUE_BG : GREY_BG,
              border: `${chosen ? 1.5 : 1}px solid ${chosen ? BLUE : "rgba(23,23,23,0.08)"}`,
            }}
          >
            <p className="m-0 text-[0.9375rem] leading-[1.6] text-ink">
              <span className="font-medium">{o.head}</span>{" "}
              <span className={chosen ? "text-ink" : "text-ink-muted"}>{o.body}</span>
            </p>
            {chosen ? (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full text-white" style={{ background: BLUE }}>
                <Check aria-label="Chosen" className="size-3.5" strokeWidth={2.5} />
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

const SCALE = [
  { what: "A load needs a truck", cost: "Undo is one tap away", tag: "SPEED > CHECKS", tint: "#e7f8d2" },
  { what: "A truck breaks down", cost: "It changes three plans", tag: "CLARITY > DETAIL", tint: AMBER_BG },
  { what: "A truck moves in the yard", cost: "No one in the cab to stop it", tag: "TRUST > SPEED", tint: BLUE_BG },
] as const;

export function SpeedTrust() {
  return (
    <Frame tone="grey" title={<span className="flex w-full justify-between"><span>Speed</span><span aria-hidden>←——→</span><span>Trust</span></span>}>
      <ol className="relative m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-3 sm:gap-8">
        {/* The line joining the tiles, behind them. */}
        <span aria-hidden className="absolute inset-x-[16%] top-1/2 hidden h-px bg-black/25 sm:block" />
        {SCALE.map((s) => (
          <li key={s.what} className="relative flex flex-col gap-3 rounded-[3px] border border-black/[0.08] p-5" style={{ background: s.tint }}>
            <p className="m-0 text-[1rem] font-medium leading-snug text-ink">{s.what}</p>
            <p className="m-0 type-caption-prose text-ink-muted">“{s.cost}”</p>
            <Tag className="mt-auto self-start">{s.tag}</Tag>
          </li>
        ))}
      </ol>
    </Frame>
  );
}

/* ── Explorations ─────────────────────────────────────────────────────── */

/** Rejected options: small grey cards, struck through by a label rather than
 *  by a line, so they still read. */
export function Explorations({ items }: { items: readonly { label: string; title: string; body: string }[] }) {
  return (
    <div className={`grid grid-cols-1 gap-3 ${items.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {items.map((it) => (
        <div key={it.title} className="rounded-[4px] border border-black/[0.08] p-5 sm:p-6" style={{ background: GREY_BG }}>
          <p className={`${CAPTION} m-0 text-ink-muted`}>{it.label}</p>
          <h4 className="m-0 mt-3 text-[1rem] font-medium leading-snug text-ink">{it.title}</h4>
          <p className="m-0 mt-2 type-caption-prose text-ink-muted">{it.body}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Breakdown ────────────────────────────────────────────────────────── */

const ASKS = [
  { who: "Orchestrator", q: "Which deliveries are late?" },
  { who: "Terminal Manager", q: "Is the dock still held?" },
  { who: "Remote Operator", q: "Who goes to the truck?" },
] as const;

export function BreakdownMap() {
  return (
    <Frame tone="amber" title="One breakdown, three desks">
      <div className="flex flex-col items-center">
        <div
          className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[1rem] font-medium text-ink"
          style={{ border: `1.5px solid ${AMBER}` }}
        >
          <span aria-hidden className="size-2 rounded-full" style={{ background: AMBER }} />
          Truck 47 · stopped
        </div>
        {/* Branches: a trunk down, a bar across, a drop to each desk. */}
        <div aria-hidden className="hidden h-6 w-px bg-black/25 sm:block" />
        <div aria-hidden className="hidden h-px w-2/3 bg-black/25 sm:block" />
        <ul className="m-0 mt-4 grid w-full list-none grid-cols-1 gap-3 p-0 sm:mt-0 sm:grid-cols-3 sm:gap-6">
          {ASKS.map((a) => (
            <li key={a.who} className="flex flex-col items-center">
              <span aria-hidden className="hidden h-6 w-px bg-black/25 sm:block" />
              <div className="w-full rounded-[3px] border border-black/[0.1] bg-white p-4 text-center">
                <p className={`${CAPTION} m-0 text-ink-muted`}>{a.who}</p>
                <p className="m-0 mt-2 text-[0.9375rem] italic leading-snug text-ink">{a.q}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

export function AlertBeforeAfter() {
  return (
    <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-[minmax(0,0.8fr)_auto_minmax(0,1.2fr)] sm:items-center">
      <div className="rounded-[4px] border border-black/[0.08] p-5" style={{ background: GREY_BG }}>
        <p className={`${CAPTION} m-0 text-ink-muted`}>Before</p>
        <p className="m-0 mt-3 text-[1rem] font-medium text-ink">Truck 47 stopped</p>
      </div>
      <Arrow />
      <div className="rounded-[4px] p-5" style={{ background: BLUE_BG, border: `1.5px solid ${BLUE}` }}>
        <p className={`${CAPTION} m-0`} style={{ color: BLUE }}>After</p>
        <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0 text-[0.9375rem] leading-snug text-ink">
          <li>
            <span className="text-ink-muted">Likely:</span> steering fault
          </li>
          <li className="font-medium">Send mechanic, arrives 08:55</li>
          <li className="text-ink-muted">Tow as fallback</li>
        </ul>
      </div>
    </div>
  );
}

export function SlackFlow() {
  return (
    <Frame tone="grey">
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <Node>Yard full</Node>
        <Arrow />
        <Node accent={AMBER}>Slack check</Node>
        <Arrow />
        <div className="flex flex-[1.6] flex-col gap-3">
          {(
            [
              ["fits", "one tap", "SPEED"],
              ["doesn’t fit", "re-plan", "TRUST"],
            ] as const
          ).map(([when, then, tag]) => (
            <div key={when} className="flex items-center justify-between gap-3 rounded-[3px] border border-black/[0.12] bg-white px-4 py-3">
              <p className="m-0 text-[0.9375rem] text-ink">
                <span className="text-ink-muted">{when}:</span> {then}
              </p>
              <Tag>{tag}</Tag>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}
