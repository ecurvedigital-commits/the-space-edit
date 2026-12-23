"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { getProject, lineSrc, renderSrc } from "@/data/projects";
import { SplitHeading, FadeIn } from "@/components/motion/Reveal";

/**
 * Layout ↔ lifestyle slider. Each pair is a concept line drawing and the 3D
 * visualisation made from it — not a real before/after photo. When you have real
 * before & after site photos, add them as pairs here and change the labels.
 */
const pairs = [
  { file: "bedroom-mural-01", project: "tree-mural-bedroom", w: 1315, h: 1197 },
  { file: "lounge-onyx-01", project: "onyx-lounge-bar", w: 1254, h: 1254 },
  { file: "bedroom-sage-03", project: "sage-blush-bedroom", w: 1254, h: 1254 },
];

export default function BeforeAfter() {
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const pair = pairs[idx];
  const project = getProject(pair.project);

  const move = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100)));
  }, []);

  return (
    <section aria-labelledby="ba-title" className="relative overflow-hidden theme-cream py-28 md:py-40">
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-4 md:pt-10">
          <p className="eyebrow mb-5 text-brand">Layout ↔ Lifestyle</p>
          <SplitHeading className="display text-[clamp(2.4rem,4.6vw,4.4rem)]">
            <span id="ba-title">Drag to see the edit.</span>
          </SplitHeading>
          <FadeIn>
            <p className="mt-6 max-w-sm text-fg/75">
              On the left, the drawing we plan from. On the right, the 3D visualisation of the same room. Nothing is guessed on site — you see it first.
            </p>
            <div className="mt-10 flex flex-wrap gap-3" role="group" aria-label="Choose a room">
              {pairs.map((p, i) => (
                <button
                  key={p.file}
                  type="button"
                  onClick={() => {
                    setIdx(i);
                    setPos(50);
                  }}
                  aria-pressed={i === idx}
                  className={`eyebrow border px-4 py-3 text-[0.65rem] transition-colors ${
                    i === idx ? "border-accent bg-accent text-on-accent" : "border-line text-fg/70 hover:border-accent/60 hover:text-accent-soft"
                  }`}
                >
                  {getProject(p.project)?.title}
                </button>
              ))}
            </div>
          </FadeIn>
        </div>

        <FadeIn className="md:col-span-8">
          <div
            ref={box}
            className="relative w-full cursor-ew-resize touch-pan-y select-none overflow-hidden border border-line has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-accent"
            style={{ aspectRatio: `${pair.w}/${pair.h}`, maxHeight: "82svh", marginInline: "auto" }}
            onPointerDown={(e) => {
              dragging.current = true;
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              move(e.clientX);
            }}
            onPointerMove={(e) => dragging.current && move(e.clientX)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            <Image src={renderSrc(pair.file)} alt={project?.renders.find((r) => r.file === pair.file)?.alt ?? ""} fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
              <Image src={lineSrc(pair.file)} alt="" fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
            </div>
            <span className="theme-dark eyebrow absolute left-4 top-4 bg-ink/70 px-3 py-2 text-[0.6rem] text-accent-soft">Layout · line drawing</span>
            <span className="viz-tag absolute right-4 top-4">Lifestyle · 3D visualisation</span>

            <div className="pointer-events-none absolute inset-y-0 w-px bg-accent" style={{ left: `${pos}%` }}>
              <div className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full theme-dark border border-accent bg-ink/80 text-accent backdrop-blur">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                  <path d="M9 6l-5 6 5 6M15 6l5 6-5 6" />
                </svg>
              </div>
            </div>

            <label className="sr-only" htmlFor="ba-range">
              Compare layout drawing and finished visualisation
            </label>
            <input
              id="ba-range"
              type="range"
              min={0}
              max={100}
              value={Math.round(pos)}
              onChange={(e) => setPos(Number(e.target.value))}
              className="absolute inset-x-0 bottom-0 h-full w-full cursor-ew-resize opacity-0"
              style={{ pointerEvents: "none" }}
            />
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
