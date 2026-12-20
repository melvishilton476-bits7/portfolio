/**
 * The three builder directions as schematic sketches: each one is cropped to
 * the single idea it stands for, instead of a full-screen wireframe shrunk to
 * a thumbnail.
 *
 *   A: one long form, the same leg block repeated down a scroll.
 *   B: the strategy as a node graph that fills the frame.
 *   C: a narrow form beside a canvas, with one field lit up in both.
 *
 * The one accent per tile marks the thing to look at. The boil filter comes
 * from <DirectionBoilDefs>, so these keep the "unresolved proposal" wobble
 * the full wireframes had.
 */

const INK = "#32404f";
const LINE = "#d9d9e0";
const FILL = "#f2f2f5";

type Variant = "form" | "canvas" | "split";

function Window({ children }: { children: React.ReactNode }) {
  return (
    <>
      <rect x="0.5" y="0.5" width="319" height="239" rx="8" fill="white" stroke={LINE} />
      {[14, 24, 34].map((cx) => (
        <circle key={cx} cx={cx} cy="12" r="2.6" fill={LINE} />
      ))}
      <line x1="0" y1="24.5" x2="320" y2="24.5" stroke={LINE} />
      {children}
    </>
  );
}

/** One leg's worth of form: a heading and two fields. */
function LegBlock({ x, y, w, accent }: { x: number; y: number; w: number; accent?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w * 0.34} height="5" rx="2" fill={accent ?? INK} opacity={accent ? 1 : 0.55} />
      <rect x={x} y={y + 11} width={w} height="13" rx="3" fill="white" stroke={LINE} />
      <rect x={x} y={y + 29} width={w * 0.62} height="13" rx="3" fill="white" stroke={LINE} />
    </g>
  );
}

function Node({ x, y, w = 46, accent, label }: { x: number; y: number; w?: number; accent?: string; label?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="22" rx="5" fill={accent ? accent : "white"} fillOpacity={accent ? 0.16 : 1} stroke={accent ?? "#b4b6c4"} strokeWidth={1.2} />
      {label !== false ? <rect x={x + 7} y={y + 9} width={w * 0.5} height="4" rx="2" fill={accent ?? INK} opacity={accent ? 0.9 : 0.35} /> : null}
    </g>
  );
}

const edge = (x1: number, y1: number, x2: number, y2: number) =>
  `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;

function Graph({ ox, accent, shared }: { ox: number; accent: string; shared?: boolean }) {
  // Entry → three legs → exit, laid out left to right from ox.
  const legs = [62, 112, 162];
  return (
    <g>
      {legs.map((y) => (
        <path key={`a${y}`} d={edge(ox + 46, 123, ox + 72, y + 11)} stroke="#b4b6c4" strokeWidth={1.4} fill="none" />
      ))}
      {legs.map((y) => (
        <path key={`b${y}`} d={edge(ox + 118, y + 11, ox + 144, 123)} stroke="#b4b6c4" strokeWidth={1.4} fill="none" />
      ))}
      {shared
        ? legs.map((y) => (
            <path key={`s${y}`} d={`M${ox + 95} 208 L${ox + 95} ${y + 22}`} stroke={accent} strokeDasharray="3 3" strokeWidth={1.4} fill="none" />
          ))
        : null}
      <Node x={ox} y={112} />
      {legs.map((y, i) => (
        <Node key={y} x={ox + 72} y={y} accent={!shared && i === 1 ? accent : undefined} />
      ))}
      <Node x={ox + 144} y={112} />
      {shared ? <Node x={ox + 72} y={198} accent={accent} /> : null}
    </g>
  );
}

function Dots({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const out = [];
  for (let i = x + 8; i < x + w; i += 12) for (let j = y + 8; j < y + h; j += 12) out.push(<circle key={`${i}-${j}`} cx={i} cy={j} r="0.8" fill="#d6d6de" />);
  return <g>{out}</g>;
}

export default function ZenxoDirectionSketch({ variant, accent, index }: { variant: Variant; accent: string; index: number }) {
  return (
    <svg viewBox="-4 -4 328 248" className="block h-auto w-full" style={{ filter: `url(#zenxo-direction-boil-${index})` }} aria-hidden>
      <Window>
        {variant === "form" ? (
          <g>
            {/* One full-width column; the same leg block, again and again. */}
            <LegBlock x={70} y={40} w={180} />
            <LegBlock x={70} y={92} w={180} />
            <LegBlock x={70} y={144} w={180} />
            <LegBlock x={70} y={196} w={180} />
            <rect x="0" y="200" width="320" height="40" fill="url(#zds-fade)" />
            <rect x="300" y="34" width="4" height="196" rx="2" fill={FILL} />
            <rect x="300" y="34" width="4" height="34" rx="2" fill={accent} />
            <defs>
              <linearGradient id="zds-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="white" stopOpacity="0" />
                <stop offset="1" stopColor="white" />
              </linearGradient>
            </defs>
          </g>
        ) : null}
        {variant === "canvas" ? (
          <g>
            <Dots x={0} y={25} w={320} h={214} />
            <Graph ox={60} accent={accent} shared />
          </g>
        ) : null}
        {variant === "split" ? (
          <g>
            <rect x="0" y="25" width="104" height="214" fill="#fbfbfc" />
            <line x1="104.5" y1="25" x2="104.5" y2="240" stroke={LINE} />
            <LegBlock x={14} y={40} w={76} />
            <LegBlock x={14} y={92} w={76} accent={accent} />
            <LegBlock x={14} y={144} w={76} />
            <rect x="12" y="101" width="80" height="42" rx="4" fill="none" stroke={accent} />
            <Dots x={105} y={25} w={215} h={214} />
            <Graph ox={124} accent={accent} />
          </g>
        ) : null}
      </Window>
    </svg>
  );
}
