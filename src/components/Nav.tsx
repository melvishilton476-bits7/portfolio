"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Home, User, Gamepad2, PenLine, ArrowDownToLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { RandomLetterSwap } from "./ui/random-letter-swap";

/* Root-relative, not bare hashes: the nav renders on case-study routes too,
   where a bare "#about" would resolve against /work/<slug> and go nowhere. The
   leading slash sends it back to the home page and then to the anchor. */
/** The résumé PDF, served from public/. */
const RESUME = "/MelvisHilton_Resume.pdf";

/** Home is a plain "/", so the address bar never picks up a "#top". Already on
 *  the home page, the link would go nowhere, so it scrolls back up instead and
 *  drops any leftover hash (a "#work" from "Back to all work"). */
function toTopIfHome(e: React.MouseEvent, pathname: string) {
  if (pathname !== "/") return;
  e.preventDefault();
  if (window.location.hash) window.history.replaceState(window.history.state, "", "/");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

const NAV_ITEMS = [
  { name: "Home", url: "/", icon: Home },
  { name: "About", url: "/about", icon: User },
  { name: "Playground", url: "/playground", icon: Gamepad2 },
  { name: "Blogs", url: "/blogs", icon: PenLine },
];

/**
 * Top navigation — a bordered bar with registration dots on its corners, the
 * logo emblem, and a sliding periwinkle underline marking the active item.
 * Fixed to the top, sm and up (labels collapse to icons below md). Phones get
 * a separate plain text row instead (see the <header> below). Labels run the letter-swap hover effect; the underline is keyed off
 * click state, not hover, so the two never interact.
 *
 * Deliberately one component rather than a generic ui/ primitive taking an
 * `items` prop: there is one nav and one item list, so the list lives here as
 * a local const and there are no props to thread.
 */
export default function Nav() {
  const pathname = usePathname();
  /* Items that are real routes (About) light up from the URL; the rest are
     anchors on the home page, where there is no path to key off, so they stay
     click-driven. Deriving from the pathname matters on arrival — landing on
     /about directly, or hitting back, has to mark About active without a click
     that never happened. */
  const routeActive = NAV_ITEMS.find(
    (item) => item.url.startsWith("/") && !item.url.includes("#") && pathname === item.url,
  );
  const [clickedTab, setClickedTab] = useState(NAV_ITEMS[0].name);
  const activeTab = routeActive ? routeActive.name : clickedTab;
  const [visible, setVisible] = useState(true);

  // Reveal on scroll-up, hide on scroll-down — always shown near the very top.
  // A single pixel of upward motion is NOT enough: we accumulate upward
  // distance (in px) and only reveal once it crosses REVEAL_PX, so a stray
  // jitter or momentum bounce is ignored and it takes a deliberate flick up to
  // bring the bar in. Any downward scroll hides it immediately and resets the
  // accumulator.
  //
  // Once revealed away from the top, the bar auto-hides after IDLE_MS of no
  // scrolling — otherwise it lingers forever the moment you stop. Every scroll
  // reschedules the timer, hovering the bar pauses it (so it can't vanish out
  // from under a click), and near the top it stays pinned with no timer.
  const REVEAL_PX = 80;
  const TOP_PX = 40;
  const IDLE_MS = 5000;
  const upAccum = useRef(0);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hovering = useRef(false);
  const { scrollY } = useScroll();

  const clearIdle = () => {
    if (idleTimer.current) {
      clearTimeout(idleTimer.current);
      idleTimer.current = null;
    }
  };
  const scheduleIdle = () => {
    clearIdle();
    idleTimer.current = setTimeout(() => {
      // Don't disappear while the pointer is on the bar; onMouseLeave will
      // restart the countdown once the cursor moves off.
      if (hovering.current) return;
      setVisible(false);
    }, IDLE_MS);
  };

  useMotionValueEvent(scrollY, "change", (current) => {
    const delta = current - (scrollY.getPrevious() ?? 0);

    if (current < TOP_PX) {
      // Pinned open near the top — no idle countdown here.
      upAccum.current = 0;
      clearIdle();
      setVisible(true);
      return;
    }

    if (delta > 0) {
      // Scrolling down: hide and forget any banked upward distance.
      upAccum.current = 0;
      clearIdle();
      setVisible(false);
    } else if (delta < 0) {
      // Scrolling up: bank the distance; reveal only past the threshold, then
      // (re)arm the idle timer so a pause after revealing hides it again.
      upAccum.current += -delta;
      if (upAccum.current > REVEAL_PX) {
        setVisible(true);
        scheduleIdle();
      }
    }
  });

  useEffect(() => clearIdle, []);

  // The bar hides by sliding up off the top. Horizontal centring stays on the
  // CSS `translate` utility, so framer's `y` composes without fighting it.
  const hiddenY = -96;

  /** The bar's own box, dots and all, so the resume button beside it reads as
   *  a second piece of the same nav. */
  const dots = (
    <>
      <span aria-hidden className="pointer-events-none absolute left-0 top-0 size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-btn-dark" />
      <span aria-hidden className="pointer-events-none absolute right-0 top-0 size-[5px] translate-x-1/2 -translate-y-1/2 rounded-full bg-btn-dark" />
      <span aria-hidden className="pointer-events-none absolute bottom-0 left-0 size-[5px] -translate-x-1/2 translate-y-1/2 rounded-full bg-btn-dark" />
      <span aria-hidden className="pointer-events-none absolute bottom-0 right-0 size-[5px] translate-x-1/2 translate-y-1/2 rounded-full bg-btn-dark" />
    </>
  );

  return (
    <>
    {/* Phones: a plain text row that stays at the top. Page names in sentence
        case, the current one in periwinkle, the rest muted; the résumé as an
        icon on the right. No box, no dots: just a hairline under it. */}
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/[0.06] bg-white/90 backdrop-blur-sm sm:hidden">
      <nav aria-label="Main" className="flex h-12 items-center gap-4 px-5">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.name;
          return (
            <Link
              key={item.name}
              href={item.url}
              onClick={(e) => {
                setClickedTab(item.name);
                if (item.url === "/") toTopIfHome(e, pathname);
              }}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "py-2 text-[14px] tracking-[-0.01em] transition-colors",
                isActive ? "text-[#8581ff]" : "text-neutral-400",
              )}
            >
              {item.name}
            </Link>
          );
        })}
        <a href={RESUME} download aria-label="Download résumé (PDF)" className="ml-auto p-2 -mr-2 text-neutral-400">
          <ArrowDownToLine size={16} strokeWidth={1.75} />
        </a>
      </nav>
    </header>

    {/* Resume: its own small bar at the top right, level with the main one,
        hiding and returning with it. sm and up. */}
    <motion.div
      initial={false}
      animate={{ y: visible ? 0 : -96, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className={cn("fixed right-6 top-0 z-50 hidden pt-6 sm:block lg:right-10", !visible && "pointer-events-none")}
    >
      <a
        href={RESUME}
        download
        aria-label="Download résumé (PDF)"
        className="group relative flex h-[43px] items-center gap-2 border border-[#d9d9d9] bg-white px-5 text-[12px] font-light uppercase tracking-[-0.08em] text-neutral-900 transition-colors hover:text-[#8581ff]"
      >
        {dots}
        <RandomLetterSwap label="Resume" staggerDuration={0.025} transition={{ duration: 0.6, type: "spring" }} />
        <ArrowDownToLine size={14} strokeWidth={1.75} className="transition-transform duration-300 group-hover:translate-y-[2px]" />
      </a>
    </motion.div>

    <motion.div
      initial={false}
      animate={{ y: visible ? 0 : hiddenY, opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      onMouseEnter={() => {
        hovering.current = true;
        clearIdle();
      }}
      onMouseLeave={() => {
        hovering.current = false;
        if (scrollY.get() >= TOP_PX) scheduleIdle();
      }}
      className={cn(
        "fixed top-0 left-1/2 -translate-x-1/2 z-50 hidden pt-6 sm:block",
        !visible && "pointer-events-none",
      )}
    >
      {/* <nav>, not <div>: this is the site's primary navigation, so it needs to
          be a landmark screen-reader users can jump to. aria-label distinguishes
          it from the footer's nav, which is also a landmark. */}
      <nav
        aria-label="Main"
        className="relative flex items-center gap-5 border border-[#d9d9d9] bg-white px-3 h-[43px] sm:gap-[52px] sm:px-6"
      >
        {/* Registration dots centred on the four corners — blueprint marks that
            echo the hero's crop-dots. */}
        {dots}

        {/* Logo emblem — desktop only; mobile keeps the icon bar clean.
            Root-relative so it returns home from a case-study route too. */}
        <Link href="/" onClick={(e) => toTopIfHome(e, pathname)} aria-label="Home" className="hidden shrink-0 sm:block">
          <Image src="/nav-logo.svg" alt="" width={19} height={17} unoptimized className="h-[17px] w-[19px]" />
        </Link>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.name;

          return (
            <Link
              key={item.name}
              href={item.url}
              onClick={(e) => {
                setClickedTab(item.name);
                if (item.url === "/") toTopIfHome(e, pathname);
              }}
              className={cn(
                "relative cursor-pointer px-1 py-2 font-light uppercase transition-colors",
                "text-[12px] tracking-[-0.08em]",
                isActive ? "text-[#8581ff]" : "text-neutral-900",
              )}
            >
              <RandomLetterSwap
                label={item.name}
                className="hidden md:inline-flex"
                staggerDuration={0.025}
                transition={{ duration: 0.6, type: "spring" }}
              />
              <span className="md:hidden">
                <Icon size={18} strokeWidth={2} />
              </span>
              {/* The active-tab indicator — untouched by the letter-swap hover
                  effect above; it's a sibling keyed off click state, not hover. */}
              {isActive && (
                <motion.span
                  layoutId="nav-underline"
                  className="absolute inset-x-1 -bottom-0.5 h-[1.5px] bg-[#8581ff]"
                  initial={false}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          );
        })}

      </nav>
    </motion.div>
    </>
  );
}
