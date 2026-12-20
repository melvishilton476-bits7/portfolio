import { StreetSection, type SideProject } from "./SideStreets";

/**
 * NEXT STOPS — the two projects a reader is sent on to from the foot of a case
 * study, built as the home page's Side Streets grid so the way out of one
 * project looks like the way in to the rest.
 *
 * Always the two that follow the current one in the order below, wrapping
 * round, so every study points somewhere different and no study points at
 * itself. The order is the home page's: Zenxo, Haulspace, Strota, Draw the Line,
 * then Titan. (Nagarhole is hidden for now.)
 */

const STOPS: { slug: string; project: SideProject }[] = [
  {
    slug: "zenxo-strategy-builder",
    project: {
      title: "ZENXO | BUILDER",
      blurb: "A visual strategy builder for Indian options traders — a canvas beside the form it replaced.",
      href: "/work/zenxo-strategy-builder",
      thumb: "/case/zenxo/thumb.webp",
      thumbPosition: "center 38%",
      thumbAlt: "Two traders at a monitor showing the Zenxo results page.",
    },
  },
  {
    slug: "haulspace",
    project: {
      title: "HAULSPACE | FREIGHT OPS",
      blurb: "One live fleet for the three desks that keep driverless trucks moving, from a broken-down truck to a freed dock.",
      href: "/work/haulspace",
      thumb: "/case/haulspace/thumb.jpg",
      thumbPosition: "left top",
      thumbAlt: "The Haulspace Terminal Manager home, a yard map with a dock clash, on an orange dot-matrix ground.",
    },
  },
  {
    slug: "strota",
    project: {
      title: "STROTA | FIELD NEWS",
      blurb: "A field-to-desk app for reporters: one home for a breaking story, from the first voice note to the draft.",
      href: "/work/strota",
      thumb: "/case/strota/thumb.webp",
      thumbAlt: "A phone on a sunlit desk showing Strota's Stories screen.",
    },
  },
  {
    slug: "draw-the-line",
    project: {
      title: "DRAW THE LINE | WORKSHOP",
      blurb: "A two-day anti-bullying workshop for 33 government-school students, run with Going to School.",
      href: "/work/draw-the-line",
      thumb: "/case/draw-the-line/card.webp",
      thumbAlt: "The Draw the Line logo over a school corridor with students walking away down it",
    },
  },
  {
    slug: "titan-rebrand",
    project: {
      title: "TITAN | REBRAND",
      blurb: "A conceptual rebrand of Titan, India’s iconic eyewear brand, reimagined for the athletic market.",
      href: "/work/titan-rebrand",
      thumb: "/case/titan/thumb.webp",
      thumbPosition: "center 35%",
      thumbAlt: "A figure in goggles catching an ember reflection, the TITAN lockup across it.",
    },
  },
];

export default function NextStops({ current }: { current: string }) {
  const at = STOPS.findIndex((s) => s.slug === current);
  const next = [1, 2].map((k) => STOPS[(at + k + STOPS.length) % STOPS.length].project);
  return <StreetSection id="next-stops" title="NEXT STOPS" lead="Not done" tail="yet?" projects={next} />;
}
