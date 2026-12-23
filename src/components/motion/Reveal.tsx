"use client";

import { useLayoutEffect, useRef, type ReactNode, type ElementType } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { introPlays, INTRO_DELAY } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger, SplitText);

const useIso = typeof window !== "undefined" ? useLayoutEffect : () => {};

/** Heading that reveals line by line as it scrolls into view. */
export function SplitHeading({
  as = "h2",
  children,
  className = "",
  delay = 0,
  immediate = false,
  afterIntro = false,
}: {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Play on mount instead of on scroll (for heroes). */
  immediate?: boolean;
  /** Wait for the intro loader to lift first. */
  afterIntro?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useIso(() => {
    const el = ref.current;
    if (!el) return;
    const wait = delay + (afterIntro && introPlays() ? INTRO_DELAY : 0);
    const mm = gsap.matchMedia();
    mm.add("all", () => {
      let split: SplitText | undefined;
      const ctx = gsap.context(() => {
        split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit(self) {
            return gsap.from(self.lines, {
              yPercent: 110,
              opacity: 0,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.09,
              delay: wait,
              scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
            });
          },
        });
      }, el);
      return () => {
        split?.revert();
        ctx.revert();
      };
    });
    return () => mm.revert();
  }, [delay, immediate, afterIntro]);

  const Tag = as;
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

/** Fade + rise on scroll, for paragraphs, cards and small blocks. */
export function FadeIn({
  children,
  className = "",
  delay = 0,
  y = 28,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: ElementType;
}) {
  const ref = useRef<HTMLElement>(null);
  useIso(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mm.add("all", () => {
      gsap.from(el, {
        y: reduce ? 0 : y,
        opacity: 0,
        duration: 1,
        delay,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });
    return () => mm.revert();
  }, [delay, y]);
  const Tag = as;
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
