"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, renderSrc, roomLabels, typeLabels } from "@/data/projects";
import { SplitHeading } from "@/components/motion/Reveal";
import ViewCursor from "@/components/ui/ViewCursor";

gsap.registerPlugin(ScrollTrigger);
const useIso = typeof window !== "undefined" ? useLayoutEffect : () => {};

// Asymmetric editorial layout: [grid column classes, aspect, vertical offset]
const layout = [
  ["md:col-span-7", "aspect-[4/3]", ""],
  ["md:col-span-5 md:mt-48", "aspect-[4/5]", ""],
  ["md:col-span-5 md:col-start-2 md:-mt-28", "aspect-[4/5]", ""],
  ["md:col-span-6 md:mt-32", "aspect-[4/3]", ""],
  ["md:col-span-6 md:col-start-4", "aspect-[16/11]", ""],
  ["md:col-span-4 md:col-start-9 md:-mt-40", "aspect-[4/5]", ""],
];

export default function FeaturedProjects({ limit = 6, title = true }: { limit?: number; title?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useIso(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mm.add("all", () => {
      el.querySelectorAll<HTMLElement>("[data-card]").forEach((card) => {
        const media = card.querySelector("[data-media]");
        const img = card.querySelector("[data-img]");
        gsap.fromTo(media, { clipPath: "inset(18% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "expo.out", duration: 1.4, scrollTrigger: { trigger: card, start: "top 85%", once: true } });
        if (!reduce) gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="featured-title" className="relative theme-light py-28 md:py-40">
      {title && (
        <div className="mx-auto mb-20 flex max-w-[1600px] flex-col justify-between gap-8 px-5 md:flex-row md:items-end md:px-10">
          <div>
            <p className="eyebrow mb-5 text-brand">Selected work</p>
            <SplitHeading className="display text-[clamp(2.6rem,6vw,6rem)]">
              <span id="featured-title">Rooms we have edited.</span>
            </SplitHeading>
          </div>
          <Link href="/work" className="btn btn-line self-start md:self-auto">
            All projects
          </Link>
        </div>
      )}

      <ul className="mx-auto grid max-w-[1600px] gap-x-10 gap-y-20 px-5 md:grid-cols-12 md:px-10">
        {projects.slice(0, limit).map((p, i) => {
          const [col, aspect] = layout[i % layout.length];
          const cover = p.renders[0];
          return (
            <li key={p.slug} data-card className={col}>
              <Link
                href={`/work/${p.slug}`}
                className="group block"
                data-view-cursor
                onMouseEnter={(e) => e.currentTarget.querySelector("video")?.play().catch(() => {})}
                onMouseLeave={(e) => e.currentTarget.querySelector("video")?.pause()}
              >
                <div data-media className={`relative overflow-hidden bg-ink-3 ${aspect}`}>
                  <div data-img className="absolute inset-0">
                    <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]">
                      <Image src={renderSrc(cover.file)} alt={cover.alt} fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" />
                      {/* walkthrough plays on hover */}
                      <video
                        className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                        muted
                        loop
                        playsInline
                        preload="none"
                        aria-hidden
                        tabIndex={-1}
                      >
                        <source src={`/video/walk-${p.slug}.webm`} type="video/webm" />
                        <source src={`/video/walk-${p.slug}.mp4`} type="video/mp4" />
                      </video>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-ink/0 transition-colors duration-700 group-hover:bg-ink/20" />
                  <span className="viz-tag absolute left-3 top-3">3D visualisation</span>
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-6 border-b border-line pb-5">
                  <div>
                    <h3 className="display text-3xl transition-colors group-hover:text-accent-soft md:text-4xl">{p.title}</h3>
                    <p className="mt-2 text-sm text-fg/60">{p.summary}</p>
                  </div>
                  <p className="eyebrow shrink-0 text-right text-[0.6rem] text-brand">
                    {roomLabels[p.room]}
                    <br />
                    {typeLabels[p.type]}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <ViewCursor scope={root} />
    </section>
  );
}
