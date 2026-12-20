import type { CSSProperties } from "react";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import SideStreets from "@/components/SideStreets";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { SITE_URL } from "@/lib/seo";

/** Who this site is about, for search engines: lets Google tie the name to
 *  the site and the profiles elsewhere (a knowledge-panel candidate). */
const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Melvis Hilton",
  url: SITE_URL,
  jobTitle: "Product Designer",
  description: "Designer who builds and simplifies systems that put people first.",
  address: { "@type": "PostalAddress", addressLocality: "Mumbai", addressCountry: "IN" },
  sameAs: [
    "https://www.linkedin.com/in/melvis-hilton-1b2982291",
    "https://www.instagram.com/melvis_18_08_/",
    "https://medium.com/@melvishilton476",
  ],
};

/* Rachel Chen's grid never caps: it grows with the window. Here the page
   frame holds its 1280px design width up to a 1440 laptop, then keeps the
   same share of the window (1280 / 1440) on anything wider, so a 1920
   monitor gets a ~1707px frame instead of empty margins. Scoped to the
   homepage through the variable every section's .page-container reads. */
const FLUID_FRAME = { "--container-page": "max(1280px, 88.889vw)", display: "contents" } as CSSProperties;

export default function Home() {
  return (
    <div style={FLUID_FRAME}>
      <script
        type="application/ld+json"
        // Static, site-authored JSON; nothing user-supplied goes in here.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }}
      />
      <Nav />
      <main className="page-enter flex-1">
        {/* Slide-over group: Work scrolls up and over the sticky Hero like a
            card. Wrapping them bounds Hero's stickiness to this group, so it
            unsticks when Work ends rather than showing through Contact. */}
        <div className="relative">
          <Hero />
          <Work />
        </div>
        <SideStreets />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
