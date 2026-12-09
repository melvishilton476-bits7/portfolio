import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import AboutIntro from "@/components/about/AboutIntro";
import Journey from "@/components/about/Journey";
import FunGrid from "@/components/about/FunGrid";

/**
 * /about-lab — a scratch copy of /about for trying the Figma redraw's top half
 * (950:4224) without touching the live page. Only the intro is forked; the
 * journey and the fun grid are the real components, so whatever survives here
 * can be carried back by swapping one import.
 *
 * Not linked from anywhere and kept out of search.
 */
export const metadata: Metadata = {
  title: "About (lab) — Melvis Hilton",
  robots: { index: false, follow: false },
};

export default function AboutLabPage() {
  return (
    <>
      <Nav />
      <main className="flex-1 overflow-x-clip">
        <AboutIntro />
        <div className="mt-28 sm:mt-36">
          <Journey />
        </div>
        <div className="mt-28 sm:mt-36">
          <FunGrid />
        </div>
      </main>
      <Footer />
    </>
  );
}
