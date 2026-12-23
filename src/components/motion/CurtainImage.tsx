"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
const useIso = typeof window !== "undefined" ? useLayoutEffect : () => {};

/**
 * Image that opens like a curtain when it enters view, then drifts slowly
 * (a gentle parallax zoom) while it is on screen.
 */
export default function CurtainImage({
  src,
  alt,
  sizes = "100vw",
  className = "",
  imgClassName = "",
  priority = false,
  tag = true,
  direction = "up",
  video,
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Show the "3D visualisation" label. */
  tag?: boolean;
  direction?: "up" | "left" | "right";
  /** Optional looping video (path without extension; .webm + .mp4 + -poster.webp expected). */
  video?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useIso(() => {
    const el = wrap.current;
    const img = inner.current;
    if (!el || !img) return;
    const from =
      direction === "left" ? "inset(0% 100% 0% 0%)" : direction === "right" ? "inset(0% 0% 0% 100%)" : "inset(100% 0% 0% 0%)";
    const mm = gsap.matchMedia();
    mm.add("all", () => {
      gsap.fromTo(
        el,
        { clipPath: from },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 85%", once: true } },
      );
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(img, { scale: 1.18 }, { scale: 1.02, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
    });
    return () => mm.revert();
  }, [direction]);

  return (
    <div ref={wrap} className={`relative overflow-hidden bg-ink-3 ${className}`}>
      <div ref={inner} className="absolute inset-0 will-change-transform">
        {video ? (
          <video
            className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
            autoPlay
            muted
            loop
            playsInline
            preload={priority ? "auto" : "metadata"}
            poster={`${video}-poster.webp`}
            aria-label={alt}
          >
            <source src={`${video}.webm`} type="video/webm" />
            <source src={`${video}.mp4`} type="video/mp4" />
          </video>
        ) : (
          <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${imgClassName}`} />
        )}
      </div>
      {tag && <span className="viz-tag absolute left-3 top-3 z-10">3D visualisation</span>}
    </div>
  );
}
