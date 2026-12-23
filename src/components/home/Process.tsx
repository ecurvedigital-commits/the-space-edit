"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { process } from "@/data/site";
import LineIcon, { type IconName } from "@/components/ui/LineIcon";
import { SplitHeading } from "@/components/motion/Reveal";

gsap.registerPlugin(ScrollTrigger);
const useIso = typeof window !== "undefined" ? useLayoutEffect : () => {};
const icons: IconName[] = ["consult", "concept", "cube", "execution", "key"];

/** Consult → Concept → 3D Design → Execution → Handover, on a gold line that draws as you scroll. */
export default function Process() {
  const root = useRef<HTMLElement>(null);

  useIso(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("all", () => {
      const q = gsap.utils.selector(el);
      gsap.fromTo(q("[data-line-x]"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: q("[data-steps]")[0], start: "top 75%", end: "bottom 55%", scrub: 0.6 } });
      gsap.fromTo(q("[data-line-y]"), { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: q("[data-steps]")[0], start: "top 70%", end: "bottom 60%", scrub: 0.6 } });
      q("[data-pstep]").forEach((s, i) => {
        gsap.from(s, { opacity: 0, y: 30, duration: 0.9, ease: "power3.out", delay: (i % 5) * 0.06, scrollTrigger: { trigger: s, start: "top 85%", once: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="process-title" className="relative overflow-hidden theme-light py-28 blueprint md:py-40">
      <div className="absolute inset-0 bg-gradient-to-b from-surface via-surface/80 to-surface" />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <p className="eyebrow mb-5 text-brand">How we work</p>
        <SplitHeading className="display max-w-[16ch] text-[clamp(2.4rem,5vw,4.8rem)]">
          <span id="process-title">Five steps, one clear path.</span>
        </SplitHeading>

        <ol data-steps className="relative mt-20 grid gap-12 pl-10 md:grid-cols-5 md:gap-8 md:pl-0 md:pt-16">
          {/* the drawn line: horizontal on desktop, vertical on phones */}
          <span aria-hidden className="absolute left-0 right-0 top-[1.15rem] hidden h-px bg-fg/10 md:block" />
          <span data-line-x aria-hidden className="absolute left-0 right-0 top-[1.15rem] hidden h-px origin-left bg-accent md:block" />
          <span aria-hidden className="absolute bottom-0 left-[0.6rem] top-0 w-px bg-fg/10 md:hidden" />
          <span data-line-y aria-hidden className="absolute bottom-0 left-[0.6rem] top-0 w-px origin-top bg-accent md:hidden" />

          {process.map((p, i) => (
            <li key={p.step} data-pstep data-icon-host className="relative">
              <span aria-hidden className="absolute -left-10 top-1 h-3 w-3 rounded-full border border-accent bg-ink md:-top-[3.35rem] md:left-0" />
              <LineIcon name={icons[i]} className="h-12 w-12 text-accent" />
              <p className="eyebrow mt-6 text-[0.62rem] text-fg/50">Step {String(i + 1).padStart(2, "0")}</p>
              <h3 className="display mt-2 text-3xl md:text-4xl">{p.step}</h3>
              <p className="mt-3 max-w-xs text-fg/70">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
