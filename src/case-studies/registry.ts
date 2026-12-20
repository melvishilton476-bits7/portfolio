import type { ComponentType } from "react";
/* The Rachel Chen layout studies, built under /lab, are now the case studies
   themselves. Each renders its own <main> with its side contents list. The
   earlier compositions (./titan, ./zenxo, …) are no longer routed. */
import TitanCaseStudy from "@/app/lab/titan/page";
import ZenxoCaseStudy from "@/app/lab/zenxo/page";
import DrawTheLineCaseStudy from "@/app/lab/draw-the-line/page";
import StrotaCaseStudy from "@/app/lab/strota/page";
import HaulspaceCaseStudy from "@/app/lab/haulspace/page";

/**
 * Slug → case study. The dynamic route reads this for both its static params
 * and its per-page metadata, so adding the next case study is one entry here
 * plus its own composition file — no route changes.
 *
 * `title` / `description` feed <head>; `name` is the human label used in the
 * back-link and breadcrumbs.
 */
/* Nagarhole is hidden for now: no route, no sitemap entry, no Next Stops
   card. Its composition (./nagarhole) is kept; re-add its entry to bring it back. */
export type CaseStudy = {
  name: string;
  title: string;
  description: string;
  Component: ComponentType;
  /** A lab-layout study: it brings its own <main>, so the route mustn't wrap
   *  it in another. */
  lab?: boolean;
};

export const CASE_STUDIES: Record<string, CaseStudy> = {
  "titan-rebrand": {
    name: "Titan",
    title: "TITAN — Rebuilding a legacy name as performance eyewear",
    description:
      "A three-month self-directed brand build: identity, a custom typeface cut from Morgant, a material-derived colour system, collateral and campaign — all traced back to one thesis, that nature is the perfect design.",
    Component: TitanCaseStudy,
    lab: true,
  },
  "zenxo-strategy-builder": {
    name: "Zenxo",
    title: "ZENXO — A visual strategy builder for Indian options traders",
    description:
      "A canvas could show what a form never could. Keeping the form next to it is the reason traders actually learned it.",
    Component: ZenxoCaseStudy,
    lab: true,
  },
  "draw-the-line": {
    name: "Draw the Line",
    title: "Draw the Line — teaching 33 students to interrupt bullying in two days",
    description:
      "A two-day anti-bullying workshop with Going to School. These students already recognised bullying; what they lacked was a way to respond, so we designed for response, not awareness.",
    Component: DrawTheLineCaseStudy,
    lab: true,
  },
  strota: {
    name: "Strota",
    title: "STROTA — One home for a breaking story, from the field to the draft",
    description:
      "News doesn’t break in a CMS. It breaks in the field. Strota gives a story one home before it gets there.",
    Component: StrotaCaseStudy,
    lab: true,
  },
  haulspace: {
    name: "Haulspace",
    title: "HAULSPACE — Keeping driverless freight moving",
    description:
      "Self-driving trucks can run 20 hours a day, but everything around them still expects a driver. Haulspace is the layer in the middle: one live fleet for the three desks that keep it moving.",
    Component: HaulspaceCaseStudy,
    lab: true,
  },
};

export const CASE_STUDY_SLUGS = Object.keys(CASE_STUDIES);
