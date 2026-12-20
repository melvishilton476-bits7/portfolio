"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * "Where does the missing layer belong?" as an exploded isometric stack:
 * the dispatch board on top, the missing layer in the middle (dashed, empty),
 * the truck makers at the bottom. Modelled on a layered-platform explainer:
 * the options sit down the left, the one being read lights its layer in blue
 * while every layer above it lifts away, a leader line runs from the label to
 * the layer, and the option's reason sits on the right.
 *
 * In view, it steps through the three options once and stops on the chosen
 * one, "Sit in the middle", where the dashed layer fills in. Hover or click
 * takes over. Reduced motion: the chosen option, still.
 */

const BLUE = "#ff6600"; // the page's orange
const BLUE_FILL = "#fff0e6";
const BLUE_EDGE = "#ffb380";
const INK = "#32404f";

type Layer = "board" | "middle" | "makers";

const OPTIONS = [
  {
    head: "Replace the dispatch board.",
    body: "Orders and billing already live there.",
    layer: "board" as Layer,
  },
  {
    head: "Sit in the middle.",
    body: "Pull orders from the board, put every maker’s trucks into one record, and sync status back.",
    layer: "middle" as Layer,
    chosen: true,
  },
  {
    head: "Build inside one truck maker’s portal.",
    body: "Breaks as soon as a carrier runs two makers.",
    layer: "makers" as Layer,
  },
];
const CHOSEN = 1;
/** Auto-play order: the two rejected options, then the chosen one. */
const SEQUENCE = [0, 2, 1];

const LAYERS: Layer[] = ["board", "middle", "makers"];
const GAP = 58; // px between resting layers, on screen
const LIFT = 54; // px the layers above the lit one rise
const STEP_MS = 2600;

export default function LayerStack() {
  const [active, setActive] = useState(0);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const plates = useRef<Record<Layer, HTMLDivElement | null>>({ board: null, middle: null, makers: null });
  const [line, setLine] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null);

  // Step through once when it comes into view, ending on the chosen option.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = box.current;
    if (!el) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || touched.current) return;
        io.disconnect();
        if (reduced) return setActive(CHOSEN);
        let i = 0;
        setActive(SEQUENCE[0]);
        const next = () => {
          if (touched.current || i >= SEQUENCE.length - 1) return;
          i += 1;
          setActive(SEQUENCE[i]);
          timer = window.setTimeout(next, STEP_MS);
        };
        timer = window.setTimeout(next, STEP_MS);
      },
      { threshold: reduced ? 0 : 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const pick = (i: number) => {
    touched.current = true;
    setActive(i);
  };

  // The leader line: from the lit label to the lit layer, re-measured every
  // frame while the layers move.
  const measure = useCallback(() => {
    const host = box.current;
    const lab = labels.current[active];
    const plate = plates.current[OPTIONS[active].layer];
    if (!host || !lab || !plate || window.innerWidth < 768) return setLine(null);
    const h = host.getBoundingClientRect();
    const l = lab.getBoundingClientRect();
    const p = plate.getBoundingClientRect();
    // End on the centre of the lit plate's top face (its projected box's centre).
    const y = p.top + p.height / 2 - h.top; // the label sits level with its plate, so the line runs flat
    setLine({ x1: l.right - h.left + 12, y1: y, x2: p.left + p.width / 2 - h.left, y2: y });
  }, [active]);

  useLayoutEffect(() => {
    let raf = 0;
    const until = performance.now() + 800;
    const tick = () => {
      measure();
      if (performance.now() < until) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const lit = OPTIONS[active].layer;
  const litIndex = LAYERS.indexOf(lit);
  const ease = "transform 700ms cubic-bezier(0.22,1,0.36,1), background-color 400ms, border-color 400ms, opacity 400ms";

  return (
    <div ref={box} className="relative grid grid-cols-1 gap-6 md:grid-cols-[180px_minmax(0,1fr)] md:items-center md:gap-8">
      {/* Options, down the left. From md up each label rides level with its
          own plate (the plate's centre: its top + 75px), lifting with it. */}
      <ol className="relative z-10 m-0 flex list-none flex-col gap-7 p-0 md:block md:h-[300px]" aria-label="Where the missing layer could sit">
        {OPTIONS.map((o, i) => {
          const on = i === active;
          const li = LAYERS.indexOf(o.layer);
          const y = 40 + li * GAP - (li < litIndex ? LIFT : 0) + 75;
          return (
            <li
              key={o.head}
              className="md:absolute md:left-0 md:top-[var(--y)] md:-translate-y-1/2 motion-reduce:![transition:none]"
              style={{ ["--y" as string]: `${y}px`, transition: "top 700ms cubic-bezier(0.22,1,0.36,1)" }}
            >
              <button
                ref={(el) => {
                  labels.current[i] = el;
                }}
                type="button"
                onMouseEnter={() => pick(i)}
                onFocus={() => pick(i)}
                onClick={() => pick(i)}
                aria-pressed={on}
                className="block text-left text-[13px] leading-[19px] transition-colors"
                style={{ color: on ? INK : "rgba(50,64,79,0.4)" }}
              >
                {o.head.replace(/\.$/, "")}
              </button>
            </li>
          );
        })}
      </ol>

      {/* The stack. */}
      <div className="relative mx-auto h-[300px] w-full max-w-[300px]" aria-hidden>
        {LAYERS.map((layer, i) => {
          const isLit = layer === lit;
          const above = i < litIndex;
          const y = 40 + i * GAP - (above ? LIFT : 0);
          const empty = layer === "middle" && !isLit;
          return (
            <div
              key={layer}
              className="absolute left-1/2 top-0 motion-reduce:![transition:none]"
              style={{ transform: `translate(-50%, ${y}px)`, transition: ease, zIndex: 10 - i }}
            >
              <div
                ref={(el) => {
                  plates.current[layer] = el;
                }}
                className="relative h-[150px] w-[150px] cursor-pointer [transform-style:preserve-3d]"
                style={{ transform: "rotateX(58deg) rotateZ(-45deg)" }}
                onMouseEnter={() => pick(OPTIONS.findIndex((o) => o.layer === layer))}
                onClick={() => pick(OPTIONS.findIndex((o) => o.layer === layer))}
              >
                {/* Thickness: the same plate, pushed down a few px. */}
                <span
                  className="absolute inset-0 rounded-[10px]"
                  style={{
                    transform: "translateZ(-7px)",
                    background: isLit ? BLUE_EDGE : empty ? "transparent" : "#e3e5e8",
                    border: empty ? "none" : `1px solid ${isLit ? BLUE : "rgba(50,64,79,0.25)"}`,
                    transition: ease,
                  }}
                />
                <div
                  className="absolute inset-0 rounded-[10px] p-3"
                  style={{
                    background: isLit ? BLUE_FILL : empty ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.92)",
                    border: `1px ${empty ? "dashed" : "solid"} ${isLit ? BLUE : empty ? "rgba(50,64,79,0.35)" : "rgba(50,64,79,0.28)"}`,
                    opacity: !isLit && litIndex > i ? 0.7 : 1,
                    transition: ease,
                  }}
                >
                  <Face layer={layer} lit={isLit} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* The lit option's reason: one line under the diagram, fading between options. */}
      <p
        key={active}
        aria-live="polite"
        className="relative z-10 m-0 animate-[fadeIn_400ms_ease] text-center text-[13px] leading-[19px] md:col-span-2"
        style={{ color: OPTIONS[active].chosen ? INK : "rgba(50,64,79,0.6)" }}
      >
        {OPTIONS[active].body}
      </p>

      {line ? (
        <svg aria-hidden className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible">
          <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} stroke={INK} strokeOpacity={0.55} strokeWidth={1} />
          <rect x={line.x2 - 2.5} y={line.y2 - 2.5} width={5} height={5} fill="#fff" stroke={INK} strokeOpacity={0.7} />
        </svg>
      ) : null}
    </div>
  );
}

/** What is printed on each layer's top face. */
function Face({ layer, lit }: { layer: Layer; lit: boolean }) {
  const ink = lit ? BLUE : "rgba(50,64,79,0.55)";
  const cell = `1px solid ${lit ? BLUE_EDGE : "rgba(50,64,79,0.18)"}`;
  if (layer === "board") {
    // A dispatch board: a header bar and rows of loads.
    return (
      <div className="flex h-full flex-col gap-[5px]">
        <span className="h-[10px] w-1/2 rounded-[2px]" style={{ background: lit ? BLUE_EDGE : "rgba(50,64,79,0.15)" }} />
        {[0, 1, 2, 3, 4].map((r) => (
          <span key={r} className="h-[12px] w-full rounded-[2px]" style={{ border: cell }} />
        ))}
      </div>
    );
  }
  if (layer === "middle") {
    // The missing layer: empty until it is chosen, then one record.
    return lit ? (
      <div className="flex h-full items-center justify-center">
        <span className="flex size-[60px] items-center justify-center rounded-full" style={{ border: `1.5px solid ${BLUE}`, background: "#fff" }}>
          <span className="size-[14px] rounded-full" style={{ background: BLUE }} />
        </span>
      </div>
    ) : (
      <div className="flex h-full items-center justify-center font-mono text-[18px]" style={{ color: ink }}>
        ?
      </div>
    );
  }
  // Truck makers: three portals; the second-maker problem lights only one.
  return (
    <div className="grid h-full grid-cols-3 gap-[6px]">
      {[0, 1, 2].map((m) => (
        <span
          key={m}
          className="rounded-[4px]"
          style={{
            border: lit && m === 0 ? `1.5px solid ${BLUE}` : cell,
            background: lit && m === 0 ? "#fff" : lit ? "rgba(255,255,255,0.5)" : "transparent",
            opacity: lit && m !== 0 ? 0.55 : 1,
          }}
        />
      ))}
    </div>
  );
}
