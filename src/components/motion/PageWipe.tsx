"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";

let firstPaint = true;
const useIso = typeof window !== "undefined" ? useLayoutEffect : () => {};

/** Soft wine-coloured panel that lifts away when a new page arrives. */
export default function PageWipe({ children }: { children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useIso(() => {
    const p = panel.current;
    const c = content.current;
    if (!p || !c) return;
    if (firstPaint) {
      firstPaint = false;
      gsap.set(p, { display: "none" });
      return;
    }
    const tl = gsap.timeline();
    tl.set(p, { display: "block", yPercent: 0 })
      // clearProps: a leftover transform would break pinned sections below.
      .from(c, { y: 40, opacity: 0, duration: 0.9, ease: "power3.out", clearProps: "transform,opacity" }, 0.25)
      .to(p, { yPercent: -100, duration: 0.85, ease: "expo.inOut" }, 0.05)
      .set(p, { display: "none" });
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <>
      <div ref={panel} aria-hidden className="pointer-events-none fixed inset-0 z-[90] bg-wine">
        <div className="absolute inset-x-0 bottom-0 h-px bg-accent/70" />
      </div>
      <div ref={content}>{children}</div>
    </>
  );
}
