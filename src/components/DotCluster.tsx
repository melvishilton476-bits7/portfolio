/**
 * A small cluster of painted dots joined by cobalt lines, the "molecule"
 * marks that float round the work card. Each dot carries the same roughen-
 * edges boil as the asterisks and hands (feTurbulence → feDisplacementMap,
 * seed stepping ~7fps), so it reads painted rather than drawn with a compass.
 * `.asterisk-boil` lets globals.css drop the filter under reduced motion.
 */

export const DOT = {
  rust: "#d97149",
  pink: "#ecbfcb",
  sage: "#8daa8f",
  mustard: "#f0cf55",
  blue: "#93aed6",
} as const;

const COBALT = "#1a3cff";

export type Cluster = {
  w: number;
  h: number;
  dots: { x: number; y: number; color: string }[];
  links: [number, number][];
};

/** Rust over pink, a short vertical stem. */
export const PAIR_V: Cluster = {
  w: 30,
  h: 82,
  dots: [
    { x: 15, y: 15, color: DOT.rust },
    { x: 15, y: 67, color: DOT.pink },
  ],
  links: [[0, 1]],
};

/** Pink to rust on a rising diagonal. */
export const PAIR_D: Cluster = {
  w: 74,
  h: 70,
  dots: [
    { x: 15, y: 55, color: DOT.pink },
    { x: 59, y: 15, color: DOT.rust },
  ],
  links: [[0, 1]],
};

/** Sage → mustard → blue: a dogleg, like the reference's lower group. */
export const TRIO: Cluster = {
  w: 70,
  h: 112,
  dots: [
    { x: 15, y: 15, color: DOT.sage },
    { x: 53, y: 47, color: DOT.mustard },
    { x: 53, y: 97, color: DOT.blue },
  ],
  links: [
    [0, 1],
    [1, 2],
  ],
};

export default function DotCluster({
  cluster,
  boilId,
  className = "",
}: {
  cluster: Cluster;
  /** Unique per instance: filter ids are document-scoped. */
  boilId: string;
  className?: string;
}) {
  const { w, h, dots, links } = cluster;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      aria-hidden
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id={boilId} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={2} seed={4} result="noise">
            <animate
              attributeName="seed"
              dur="1.8s"
              calcMode="discrete"
              values="4;9;2;7;11;1;6;12;3;8;5;10"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={3.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g className="asterisk-boil" filter={`url(#${boilId})`}>
        {links.map(([a, b], i) => (
          <line
            key={i}
            x1={dots[a].x}
            y1={dots[a].y}
            x2={dots[b].x}
            y2={dots[b].y}
            stroke={COBALT}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        ))}
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={13} fill={d.color} />
        ))}
      </g>
    </svg>
  );
}
