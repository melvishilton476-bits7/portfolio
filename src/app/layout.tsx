import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono, Inter, Geist } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/Cursor";
import SmoothScroll from "@/components/SmoothScroll";
import EdgeBlur from "@/components/EdgeBlur";

/* Primary display + body typeface used across the site. */
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

/* Monospace accent — e.g. the "SEE" in the section heading.
   No `weight` on purpose: it loads as the variable font (100–800). Asked for
   400 and 500 alone, Google sometimes answers with "/l/font?kit=…&skey=…"
   file addresses that Next can't read, and the whole Vercel build fails. */
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

/* Reading voice: sentences that explain something (the hero intro, card
   descriptions, section taglines). Used through the .type-intro / -tagline /
   -body-sm / -small classes, never loaded per component. */
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

/* Small UI / navigation text. */
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

/* Written to be the line Google shows under the name. Google picks its own
   snippet when this doesn't cover the search, and it had been lifting the
   Titan card's copy; naming the lead work here gives it the right sentence. */
const description =
  "Melvis Hilton, a product designer in Mumbai who builds and simplifies systems that put people first. Work includes Zenxo, a visual strategy builder for options traders, and Strota, a newsroom app for reporters in the field.";

export const metadata: Metadata = {
  metadataBase: new URL("https://melvishilton.com"),
  // Pages set a short title ("About") and the template adds the name.
  title: { default: "Melvis Hilton — Designer who can Simplify", template: "%s — Melvis Hilton" },
  description,
  applicationName: "Melvis Hilton",
  authors: [{ name: "Melvis Hilton", url: "https://melvishilton.com" }],
  creator: "Melvis Hilton",
  keywords: ["Melvis Hilton", "product designer", "UX designer", "interaction design", "portfolio", "Mumbai"],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Melvis Hilton — Designer who can Simplify",
    description,
    url: "/",
    siteName: "Melvis Hilton",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Melvis Hilton — Designer who can Simplify",
    description,
  },
  // Google Search Console ownership check (public by design: it only proves
  // the site is ours, it grants nothing).
  verification: { google: "tSLFtqCry-N48dc0k-ZanwycTb_zYBUC0qC10_g80yI" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${inter.variable} ${geist.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-ink">
        <SmoothScroll />
        {children}
        <EdgeBlur />
        {/* Last in the body and fixed at the top of the stack, so it paints
            over everything without joining any section's stacking context. */}
        <Cursor />
      </body>
    </html>
  );
}
