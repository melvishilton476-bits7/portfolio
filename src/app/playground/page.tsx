import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import TitleBand from "@/components/TitleBand";
import Game from "@/components/game/Game";
import MoleFigure from "@/components/game/MoleFigure";
import FigmaTitle from "@/components/playground/FigmaTitle";
import Showcase, { Piece, type ShowItem } from "@/components/playground/Showcase";

/* The two tells. Sampled from the design, and the same periwinkle the rest of
   the site accents with — the friendly one wears the brand colour. */
const PET = "#8581ff";
const PEST = "#f00010";

/**
 * /playground — a real route rather than an anchor on the home page.
 *
 * THE GAME IS NOT ALLOWED TO COST THE REST OF THE SITE ANYTHING, which is the
 * reason for the shape of this file. App Router splits a chunk per route, so
 * everything under components/game only ships to a visitor who comes here — but
 * that only holds while the boundary runs one way. Nothing outside this route
 * may import from components/game, not even a constant for a headline number:
 * one shared import and the bundler merges the two chunks. And any link to this
 * page from elsewhere carries `prefetch={false}`, because App Router prefetches
 * a static route in full the moment its link enters the viewport, which would
 * pull the whole game down for people who only scrolled past it.
 *
 * The page itself is a server component. Only the arena is client-side; the
 * heading, the instructions and the legend below are static HTML, so the
 * section is readable and complete before any script arrives.
 */
export const metadata: Metadata = pageMeta({
  title: "Playground",
  description:
    "Small things Melvis Hilton made that are worth a look on their own (a motion reel, a loading screen, an interaction), and Pixel Pests & Pixel Pets, a sixty-second whack-a-mole.",
  path: "/playground",
});

/** The small things up top. Clips live in public/playground/: the reel is
 *  the showreel cut down to 640 × 360, Focal Schools' loader is recorded off
 *  its live page, and Willxo is a screen recording of the page scrolling. */
const SHOWCASE: ShowItem[] = [
  {
    kind: "Showreel",
    title: "Motion reel",
    video: "/playground/showreel.mp4",
    poster: "/playground/showreel.jpg",
    scale: 1.15,
    ratio: 16 / 9,
  },
  {
    kind: "Loading screen",
    title: "Focal Schools",
    url: "focal-schools.vercel.app",
    video: "/playground/focal-loading.mp4",
    poster: "/playground/focal-loading.jpg",
    ratio: 16 / 9,
  },
  {
    kind: "Interaction",
    title: "Willxo · the ball of sand",
    url: "willxo-site-one.vercel.app",
    // A screen recording of the page itself (not just its canvas), scrolled
    // from just above the ball through all three steps: the sand morphs and
    // the cards slide in.
    video: "/playground/willxo-site.mp4",
    poster: "/playground/willxo-site.jpg",
    scale: 1.12,
    ratio: 16 / 9,
  },
  {
    kind: "Interaction",
    title: "Zenxo · the X factor",
    url: "zenxo.ai",
    // Melvis's own screen recording: from the "Imagine where your strategy"
    // fill, through the builder cards, to the ZENXO light bars.
    video: "/playground/zenxo-site.mp4",
    poster: "/playground/zenxo-site.jpg",
    ratio: 960 / 496,
    scale: 1.2,
  }
];

/** One half of the legend: the character, then what to do about it.
 *
 *  Set in the sans at caps, not the mono the scoreboard uses — the design puts
 *  these in the page's own voice, and the mono is reserved for the instrument
 *  readings (score, clock) where the fixed advance is doing a job. */
function Tell({
  kind,
  name,
  verb,
  rest,
}: {
  kind: "pet" | "pest";
  name: string;
  verb: string;
  rest: string;
}) {
  return (
    <div className="flex items-start justify-center gap-5">
      <MoleFigure
        kind={kind}
        className="shrink-0"
        style={{ ["--mole-w" as string]: "clamp(48px, min(4.6vw, 8.5vh), 66px)" }}
      />
      <div className="type-note pt-1">
        <p style={{ color: kind === "pet" ? PET : PEST }}>{name}</p>
        <p className="text-ink-muted mt-2">
          <span className="font-medium text-ink">{verb}</span> {rest}
        </p>
      </div>
    </div>
  );
}

/** The instruction line and the two tells — everything you need before the
 *  first mole and nothing you need after it. Rendered on the server and handed
 *  to <Game> as a prop, which is what lets a client component decide when to
 *  show it without a line of it landing in the client bundle. */
function Brief() {
  return (
      <div className="page-container">
        {/* Set in caps as drawn. The two coloured phrases are the tell,
            and they are also the only two things on the line that are not
            grey, so the eye lands on them before it reads the sentence. */}
        <p className="type-note text-ink-alt mx-auto mt-8 max-w-[31rem] text-center leading-relaxed">
          WHACK AS MANY{" "}
          <span className="font-medium" style={{ color: PEST }}>
            PIXEL PESTS
          </span>{" "}
          IN 1 MINUTE.{" "}
          {/* Breaks where the design breaks, but only once there is a line
              wide enough to hold the first half. */}
          <br className="hidden sm:inline" />
          DON&rsquo;T HARM THE{" "}
          <span className="font-medium" style={{ color: PET }}>
            PIXEL PETS
          </span>
          . ALL THE BEST, COMRADE.
        </p>

        {/* The two characters side by side, split by the same dashed
            hairline the rest of the site divides things with. Colour is the
            reliable tell — the names are one letter apart on purpose. */}
        <div className="mx-auto mt-9 grid max-w-[54rem] gap-8 sm:grid-cols-2 sm:gap-0">
          <Tell kind="pet" name="PIXEL PETS" verb={"DON\u2019T"} rest="WHACK THEM" />
          <div className="sm:border-l sm:border-dashed sm:border-[rgba(23,23,23,0.16)]">
            <Tell kind="pest" name="PIXEL PESTS" verb="ALWAYS" rest="WHACK THEM !" />
          </div>
        </div>
      </div>
  );
}

export default function PlaygroundPage() {
  return (
    <>
      <Nav />
      <main className="flex-1 overflow-x-clip">
        {/* SMALL THINGS, NOT CASE STUDIES. The page opens on the pieces that
            are worth a look on their own; the game follows. The title is set
            as a selected Figma frame, in the top left. */}
        <section aria-labelledby="playground-title" className="page-container pt-12 pb-24 md:pt-32 md:pb-32">
          {/* Title and its line top left; the first piece takes the top right,
              the rest follow in a row underneath. */}
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <FigmaTitle id="playground-title">Playground</FigmaTitle>
              <p className="type-note text-ink-muted mt-6 max-w-[24rem]">
                Small things I made that are worth a look on their own. Not case studies, just the fun bits.
              </p>
            </div>
            <Piece item={SHOWCASE[0]} n={1} />
          </div>
          <div className="mt-6 lg:-mt-10">
            <Showcase items={SHOWCASE.slice(1)} from={2} />
          </div>
        </section>

        {/* ONE SCREEN, NOT A STACK OF PADDINGS. The header, the instruction
            line and the legend take the height they need off the top; the
            arena is the only thing that grows, so the ground band lands on the
            bottom edge of the viewport at any height instead of the section
            adding up to whatever its margins happen to total.

            Desktop only: below md the nav is fixed to the BOTTOM of the screen,
            where a full-height section would run the ground straight underneath
            it. There the section just flows at its natural height. */}
        <section
          aria-labelledby="game-title"
          className="relative flex flex-col pt-12 md:min-h-svh md:pt-16"
        >
          <TitleBand>
            <h2
              id="game-title"
              className="type-heading text-ink-hero text-center"
            >
              FIGHT BAD DESIGN WITH ME
            </h2>
          </TitleBand>

          <Game brief={<Brief />} />
        </section>

      </main>
      <Footer />
    </>
  );
}
