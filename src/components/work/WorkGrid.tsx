"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { projects, renderSrc, roomLabels, typeLabels, type ProjectType, type Room } from "@/data/projects";
import ViewCursor from "@/components/ui/ViewCursor";

type RoomFilter = Room | "all";
type TypeFilter = ProjectType | "all";

export default function WorkGrid() {
  const [room, setRoom] = useState<RoomFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const root = useRef<HTMLElement>(null);

  // Only offer filters that have work behind them.
  const rooms = useMemo(() => (Object.keys(roomLabels) as Room[]).filter((r) => projects.some((p) => p.room === r || p.renders.some((x) => x.room === r))), []);
  const types = useMemo(() => (Object.keys(typeLabels) as ProjectType[]).filter((t) => projects.some((p) => p.type === t)), []);

  const list = projects.filter(
    (p) => (room === "all" || p.room === room || p.renders.some((r) => r.room === room)) && (type === "all" || p.type === type),
  );

  const chip = (on: boolean) =>
    `eyebrow border px-4 py-2.5 text-[0.62rem] transition-colors ${on ? "border-accent bg-accent text-on-accent" : "border-line text-fg/70 hover:border-accent/60 hover:text-accent-soft"}`;

  return (
    <section ref={root} className="theme-light pb-32">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="flex flex-col gap-6 border-b border-line pb-10 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by room">
            <button type="button" className={chip(room === "all")} aria-pressed={room === "all"} onClick={() => setRoom("all")}>
              All rooms
            </button>
            {rooms.map((r) => (
              <button key={r} type="button" className={chip(room === r)} aria-pressed={room === r} onClick={() => setRoom(r)}>
                {roomLabels[r]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
            {(["all", ...types] as TypeFilter[]).map((t) => (
              <button key={t} type="button" className={chip(type === t)} aria-pressed={type === t} onClick={() => setType(t)}>
                {t === "all" ? "All types" : typeLabels[t]}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-8 text-sm text-fg/50" aria-live="polite">
          {list.length} {list.length === 1 ? "project" : "projects"}
        </p>

        <ul className="mt-10 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <li key={p.slug} className={`animate-[mood-in_.9s_cubic-bezier(.22,1,.36,1)_both] ${i % 3 === 1 ? "lg:mt-20" : ""}`} style={{ animationDelay: `${i * 60}ms` }}>
              <Link href={`/work/${p.slug}`} className="group block" data-view-cursor>
                <div className="relative aspect-[4/5] overflow-hidden bg-ink-3">
                  <Image
                    src={renderSrc(p.renders[0].file)}
                    alt={p.renders[0].alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105"
                  />
                  <span className="viz-tag absolute left-3 top-3">3D visualisation</span>
                  <span className="theme-dark eyebrow absolute bottom-3 right-3 bg-ink/70 px-3 py-2 text-[0.58rem] text-fg/80">
                    {p.renders.length} {p.renders.length === 1 ? "view" : "views"}
                  </span>
                </div>
                <h2 className="display mt-6 text-3xl transition-colors group-hover:text-accent-soft">{p.title}</h2>
                <p className="mt-2 text-sm text-fg/60">{p.summary}</p>
                <p className="eyebrow mt-4 text-[0.6rem] text-brand">
                  {roomLabels[p.room]} · {typeLabels[p.type]}
                  {p.location ? ` · ${p.location}` : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <ViewCursor scope={root} />
    </section>
  );
}
