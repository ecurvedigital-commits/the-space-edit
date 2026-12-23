"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { introPlays } from "@/lib/intro";

/**
 * Under-2-second intro: a room outline draws itself in gold, the logo appears,
 * then the curtain lifts. Plays once per visit (session) and can be skipped.
 * An inline script in <head> hides it before paint on repeat page loads.
 */
export default function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Not playing (already seen, or reduced motion): CSS already hides it — see globals.css.
    if (!introPlays()) return;
    document.documentElement.classList.add("intro-playing");
    window.__lenis?.stop();

    const lines = el.querySelectorAll<SVGGeometryElement>("[data-draw]");
    lines.forEach((l) => {
      const len = l.getTotalLength();
      gsap.set(l, { strokeDasharray: len, strokeDashoffset: len });
    });

    const finish = () => {
      document.documentElement.classList.remove("intro-playing");
      window.__lenis?.start();
      setDone(true);
    };

    tl.current = gsap
      .timeline({ onComplete: finish })
      .to(lines, { strokeDashoffset: 0, duration: 0.85, ease: "power2.inOut", stagger: 0.04 })
      .to("[data-room]", { opacity: 0.18, duration: 0.3 }, "-=0.1")
      .fromTo("[data-logo]", { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, "<")
      .to(el, { yPercent: -100, duration: 0.6, ease: "expo.inOut" }, "+=0.15");

    return () => {
      tl.current?.kill();
      document.documentElement.classList.remove("intro-playing");
      window.__lenis?.start();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      id="intro-loader"
      role="presentation"
      className="theme-dark fixed inset-0 z-[100] flex items-center justify-center bg-ink"
    >
      <svg data-room viewBox="0 0 400 300" className="absolute w-[min(88vw,760px)]" fill="none" aria-hidden>
        <g stroke="#E3C08A" strokeWidth="0.8" vectorEffect="non-scaling-stroke">
          {/* one-point perspective room: back wall, floor & ceiling edges */}
          <rect data-draw x="125" y="85" width="150" height="120" />
          <line data-draw x1="0" y1="0" x2="125" y2="85" />
          <line data-draw x1="400" y1="0" x2="275" y2="85" />
          <line data-draw x1="0" y1="300" x2="125" y2="205" />
          <line data-draw x1="400" y1="300" x2="275" y2="205" />
          {/* window and door */}
          <rect data-draw x="150" y="108" width="44" height="58" />
          <rect data-draw x="226" y="140" width="30" height="65" />
          {/* floor plan tick marks */}
          <line data-draw x1="60" y1="255" x2="340" y2="255" strokeDasharray="2 4" />
        </g>
      </svg>
      <div data-logo className="relative w-[min(64vw,420px)] opacity-0">
        <Image src="/brand/logo.webp" alt="The Space Edit" width={1444} height={1089} priority sizes="420px" />
      </div>
      <button
        type="button"
        onClick={() => tl.current?.progress(1)}
        className="eyebrow absolute bottom-8 right-8 text-accent/80 transition-colors hover:text-accent-soft"
      >
        Skip intro
      </button>
    </div>
  );
}
