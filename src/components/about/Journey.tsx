import Image from "next/image";
import DashRule from "@/components/DashRule";
import HatchCell from "@/components/HatchCell";
import CropFrame from "@/components/CropFrame";
import GrowOnView from "@/components/GrowOnView";
import { Geist } from "next/font/google";

// Same face, size and greys as the bio above (AboutIntroLab).
const geist = Geist({ subsets: ["latin"] });

/**
 * "MY JOURNEY" — the places the work happened.
 *
 * It opens with the same banded heading as the page title and the photo wall,
 * which is what makes the three read as one page rather than as a header
 * followed by two lists. Each stop is then framed in its own crop marks: the
 * frame is doing the work the old dashed spine used to do, marking these as
 * separate exhibits, and it costs no vertical run of dead space between them.
 */

const STOPS = [
  {
    name: "Smart touch",
    logo: "/about/logo-smart-touch.webp",
    logoAlt: "Smart touch logo",
    dates: "2025 July - 2026 August",
    body: "Redesigned Zenxo's core interface from a multi-step form into a canvas-and-editor experience, and built both Zenxo and Willxo's websites end to end.",
    /* The Smart touch mark is drawn on white; the other is already a black
       plate, so a white tile behind it would show as a halo. */
    plate: true,
  },
  {
    name: "The Big Dumb Project",
    logo: "/about/logo-big-dumb.webp",
    logoAlt: "The Big Dumb Project logo",
    dates: "2025 July - 2026 August",
    body: "Made motion and static content within brand guidelines for clients including PUBG and Angel One, including building visuals during a live PUBG event.",
    plate: false,
  },
];

export default function Journey() {
  return (
    <section aria-labelledby="journey-title" className="relative">
      <div className="page-container relative">
        <div className="title-band relative flex items-center justify-center">
          <DashRule edge="top" />
          <DashRule edge="bottom" />
          <HatchCell
            className="absolute inset-y-0 hidden w-[48px] lg:block"
            style={{ right: "calc(50% + 138px)" }}
            delay={0}
          />
          <h2
            id="journey-title"
            className="type-heading text-ink-hero text-center font-light"
            style={{
              letterSpacing: "-0.08em",
            }}
          >
            MY JOURNEY
          </h2>
          <HatchCell
            className="absolute inset-y-0 hidden w-[48px] lg:block"
            style={{ left: "calc(50% + 138px)" }}
            delay={120}
          />
        </div>
      </div>

      <div className="page-container mt-20 lg:mt-24">
        <GrowOnView>
          {/* Two equal halves, each entry centred in its own. No column gap:
              the gap is what stopped a half from being a half — with 80px
              between them, column one ran 0 to (W-80)/2 and its centre sat
              short of the quarter line. The frames are content-width, so the
              air around them is the gutter now.

              Centring only at lg. Below it there is one column, and a
              max-content item in a narrower column overflows rather than
              centres. */}
          <ol className="grid gap-y-20 lg:grid-cols-2 lg:justify-items-center">
            {STOPS.map((stop) => (
              <li key={stop.name}>
                {/* The frame hugs the whole entry, not the title — these are
                    exhibits on a board, and marks around the heading alone
                    would leave the body copy outside the thing it belongs to.
                    Wider offsets than the default because a stop is a block,
                    not a caption.

                    IT TAKES ITS CONTENT'S WIDTH (w-fit), not the grid
                    column's. Filling the column, the frame ran 536px wide
                    while the copy stopped around 400, so the right-hand
                    brackets registered the edge of an invisible column 139px
                    past the last word — a crop mark marking nothing. It also
                    left the two entries' marks touching: 40px of offset either
                    side exactly consumed the 80px gutter, so the inner pair met
                    edge to edge and read as one 16px mark straddling the gap
                    rather than two frames closing.

                    Fit-content rather than a fixed cap, because the widest
                    thing in a stop is its title row, and a cap tight enough to
                    hug the prose wrapped the logo, name and dates onto three
                    lines. The two frames end up slightly different widths.
                    That is the honest result: they are exhibits of different
                    sizes, and marks that lie about where the work ends are
                    worth less than marks that are not perfectly aligned with
                    each other. */}
                <CropFrame as="div" x={40} y={25} className="w-fit">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                    <span
                      className={`relative block size-[37px] shrink-0 overflow-hidden rounded-[3px] ${
                        stop.plate
                          ? "bg-white shadow-[0px_1px_3.6px_0px_rgba(0,0,0,0.08)]"
                          : ""
                      }`}
                    >
                      <Image
                        quality={100}
                        src={stop.logo}
                        alt={stop.logoAlt}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </span>
                    {/* The site's h3 tier, not a size typed in here. It was
                        22px/500 inline, which made this the only h3 on the site
                        both larger and heavier than the tier ProjectCard and
                        Ticket use — and globals.css says out loud why the tier
                        is weight 400: a card title must never read heavier than
                        a section sub-heading. */}
                    <h3 className={`${geist.className} m-0 text-[18px] font-medium leading-none tracking-[-0.01em] text-ink`}>
                      {stop.name}
                    </h3>
                    {/* Hairline box, not a filled chip: the dates are a fact
                        filed beside the name, and anything with a fill would
                        outrank the logo sitting next to it. The rule is the
                        site's hairline — black at a quarter, the same one the
                        case-study callouts and the mark ladder are drawn with.
                        It was solid #000 at half a pixel, which made it the one
                        border on the site darker and thinner than every other
                        one, and the caption tier replaces a 9px that no token
                        backed and that sat below even the nav's 11px. */}
                    <span className={`${geist.className} flex h-[24px] items-center justify-center border border-black/15 px-2.5 text-[12px] whitespace-nowrap text-[rgba(50,64,79,0.55)]`}>
                      {stop.dates}
                    </span>
                  </div>
                  {/* The prose tier, not the caption one. .type-caption is
                      meta — it is what the dates chip beside the title is set
                      in — and three lines of running copy set in it read as a
                      footnote to a heading rather than as the entry itself.
                      .type-note is the 15px the bio above is set in, and this
                      is the same kind of writing.

                      The measure is held at about the same 54 characters it had
                      before rather than at the same pixel width: a cap that
                      does not move when the type grows silently narrows the
                      column, and 338px at 15px is a five-line stack of short
                      lines. */}
                  <p className={`${geist.className} mt-5 max-w-[420px] text-[15px] leading-[22.5px] tracking-[-0.005em] text-[rgba(50,64,79,0.55)]`}>
                    {stop.body}
                  </p>
                </CropFrame>
              </li>
            ))}
          </ol>
        </GrowOnView>
      </div>
    </section>
  );
}
