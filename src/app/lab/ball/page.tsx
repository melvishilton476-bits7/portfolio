import type { Metadata } from "next";
import BallLab from "./BallLab";

/**
 * /lab/ball — a scratch stage for the pixel ball (components/PixelBall.tsx),
 * drawn with the hero ring's machinery. Not linked anywhere, kept out of search.
 */
export const metadata: Metadata = {
  title: "Pixel Pokéball (lab)",
  robots: { index: false, follow: false },
};

export default function BallLabPage() {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center px-5 py-20">
      <BallLab />
    </main>
  );
}
