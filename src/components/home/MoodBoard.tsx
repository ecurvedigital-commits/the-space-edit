"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { getProject, materials, renderSrc } from "@/data/projects";
import { SplitHeading } from "@/components/motion/Reveal";

/** Material board. Every swatch is cropped from the studio's own renders. */
export default function MoodBoard() {
  const [active, setActive] = useState(0);
  const m = materials[active];
  const project = getProject(m.used);
  const cover = project?.renders[0];

  return (
    <section aria-labelledby="mood-title" className="relative overflow-hidden theme-cream">
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 py-28 md:grid-cols-12 md:px-10 md:py-40">
        <div className="md:col-span-5">
          <p className="eyebrow mb-5 text-brand">Material & mood</p>
          <SplitHeading className="display text-[clamp(2.4rem,4.6vw,4.4rem)]">
            <span id="mood-title">Touch the materials before you choose them.</span>
          </SplitHeading>
          <p className="mt-6 max-w-md text-muted">
            Stone, wood, fabric and metal, picked to work together. Tap a swatch to see it up close and the room it lives in.
          </p>

          <ul className="mt-12 grid grid-cols-4 gap-3 sm:gap-4" aria-label="Materials">
            {materials.map((x, i) => (
              <li key={x.key}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  className={`group relative block aspect-square w-full overflow-hidden rounded-full border-2 transition-[transform,border-color] duration-500 ${
                    i === active ? "scale-100 border-wine" : "scale-90 border-transparent hover:scale-95"
                  }`}
                  aria-label={x.name}
                  aria-pressed={i === active}
                >
                  <Image src={`/materials/${x.key}.webp`} alt="" fill sizes="96px" className="object-cover" />
                </button>
                <span className="mt-2 block text-center text-[0.7rem] leading-tight text-muted">{x.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative md:col-span-7">
          <div className="grid h-full grid-cols-2 gap-4 md:grid-cols-5 md:grid-rows-[1fr_auto]">
            <div key={m.key} className="relative col-span-2 min-h-[300px] overflow-hidden md:col-span-3 md:min-h-[360px] animate-[mood-in_.8s_cubic-bezier(.22,1,.36,1)_both]">
              <Image src={`/materials/${m.key}.webp`} alt={`${m.name} swatch`} fill sizes="(min-width: 768px) 35vw, 60vw" className="object-cover" />
            </div>
            <div className="col-span-2 grid grid-cols-2 gap-4 md:flex md:flex-col">
              {cover && (
                <Link href={`/work/${project!.slug}`} className="group relative block min-h-40 flex-1 overflow-hidden">
                  <Image key={cover.file} src={renderSrc(cover.file)} alt={cover.alt} fill sizes="25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="viz-tag absolute left-2 top-2 !text-[0.55rem]">3D visualisation</span>
                </Link>
              )}
              <div className="theme-wine p-5">
                <p className="eyebrow text-[0.6rem] text-brand">Used in</p>
                <p className="display mt-1 text-2xl">{project?.title}</p>
              </div>
            </div>
            <div className="col-span-2 flex items-end justify-between border-t md:col-span-5 border-line pt-5">
              <div>
                <p className="display text-4xl">{m.name}</p>
                <p className="mt-1 text-muted">{m.note}</p>
              </div>
              <p className="display text-5xl text-muted/40">{String(active + 1).padStart(2, "0")}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
