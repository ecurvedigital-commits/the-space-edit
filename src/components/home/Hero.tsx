"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SplitHeading } from "@/components/motion/Reveal";
import { getProject } from "@/data/projects";
import { introPlays, INTRO_DELAY } from "@/lib/intro";

const useIso = typeof window !== "undefined" ? useLayoutEffect : () => {};

/**
 * The hero reel video (public/video/hero-*.mp4|webm), made from these renders in
 * this order: slow camera push-ins with soft crossfades. SEG is each shot's length.
 */
const SEG = 2.72;
const reel = [
  { file: "lounge-onyx-01", project: "onyx-lounge-bar" },
  { file: "bedroom-mural-01", project: "tree-mural-bedroom" },
  { file: "foyer-arch-01", project: "arched-foyer" },
  { file: "bedroom-sage-03", project: "sage-blush-bedroom" },
  { file: "bedroom-linen-01", project: "linen-walnut-bedroom" },
];
export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // keep the caption in step with the room on screen
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const onTime = () => setI(Math.min(reel.length - 1, Math.floor((v.currentTime + 0.45) / SEG) % reel.length));
    v.addEventListener("timeupdate", onTime);
    v.play().catch(() => setPaused(true)); // autoplay blocked (e.g. data saver): show the poster
    return () => v.removeEventListener("timeupdate", onTime);
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  useIso(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("all", () => {
      const delay = introPlays() ? INTRO_DELAY : 0.2;
      gsap.from("[data-hero-fade]", { opacity: 0, y: 24, duration: 1, ease: "power3.out", stagger: 0.12, delay: delay + 0.5 });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to("[data-hero-media]", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => mm.revert();
  }, []);

  const current = getProject(reel[i].project);

  return (
    <section ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden theme-dark" aria-label="Introduction">
      <div data-hero-media className="absolute inset-0">
        <video
          ref={video}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/video/hero-16x9-poster.webp"
          aria-label="A slow walk through five rooms designed by The Space Edit (3D visualisations)"
        >
          <source src="/video/hero-9x16.webm" type="video/webm" media="(max-width: 767px)" />
          <source src="/video/hero-9x16.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/video/hero-16x9.webm" type="video/webm" />
          <source src="/video/hero-16x9.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Shade for legibility, darker at the bottom-left where the type sits */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/55" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/10 to-transparent" />

      {/* Blueprint frame lines */}
      <div aria-hidden className="pointer-events-none absolute inset-5 border border-accent/15 md:inset-10" />
      <div aria-hidden className="pointer-events-none absolute left-5 right-5 top-1/2 hidden h-px bg-accent/10 md:left-10 md:right-10 md:block" />

      <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-16 md:px-10 md:pb-24">
        <p data-hero-fade className="eyebrow mb-6 text-brand">
          Interior design studio
        </p>
        <SplitHeading as="h1" immediate afterIntro delay={0.4} className="display max-w-[13ch] text-[clamp(3.1rem,8.6vw,8.4rem)] text-fg">
          From layout <em className="text-accent-soft">to lifestyle.</em>
        </SplitHeading>
        <p data-hero-fade className="mt-7 max-w-md text-lg text-fg/80">
          We take a bare room and edit it, line by line, into a home that fits the way you live.
        </p>
        <div data-hero-fade className="mt-10 flex flex-wrap gap-4">
          <Link href="/contact#enquiry" className="btn btn-wine">
            Book a consultation
          </Link>
          <Link href="/work" className="btn btn-line">
            View our work
          </Link>
        </div>
      </div>

      {/* Reel controls */}
      <div data-hero-fade className="absolute bottom-7 right-24 z-10 flex items-center gap-5 md:bottom-12 md:right-32">
        <div className="hidden text-right md:block">
          <p className="viz-tag">3D visualisation</p>
          <p className="mt-2 text-sm text-fg/70">{current?.title}</p>
        </div>
        <div className="flex items-center gap-2" role="group" aria-label="Hero video">
          {reel.map((s, idx) => (
            <button
              key={s.file}
              type="button"
              onClick={() => {
                if (video.current) video.current.currentTime = idx * SEG + 0.05;
                setI(idx);
              }}
              aria-label={`Jump to room ${idx + 1}: ${getProject(s.project)?.title}`}
              aria-current={idx === i}
              className="group flex h-8 items-center"
            >
              <span className={`block h-px transition-all duration-700 ${idx === i ? "w-10 bg-accent" : "w-5 bg-fg/40 group-hover:bg-fg"}`} />
            </button>
          ))}
          <button
            type="button"
            onClick={toggle}
            className="eyebrow ml-3 text-[0.6rem] text-fg/60 hover:text-accent"
            aria-label={paused ? "Play video" : "Pause video"}
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>
      </div>
    </section>
  );
}
