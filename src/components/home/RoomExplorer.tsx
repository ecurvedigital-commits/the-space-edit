"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { allRenders, renderSrc, roomLabels, roomsWithWork, type Room } from "@/data/projects";
import { SplitHeading } from "@/components/motion/Reveal";

/** Tabs by room, built only from rooms that have renders. */
export default function RoomExplorer() {
  const [room, setRoom] = useState<Room>(roomsWithWork[0]);
  const [shot, setShot] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = allRenders.filter((r) => r.room === room);
  const current = list[Math.min(shot, list.length - 1)];

  const select = (r: Room) => {
    setRoom(r);
    setShot(0);
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = roomsWithWork.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : -1;
    if (next < 0) return;
    e.preventDefault();
    select(roomsWithWork[next]);
    tabs.current[next]?.focus();
  };

  return (
    <section aria-labelledby="rooms-title" className="relative theme-wine py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="mb-14 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <p className="eyebrow mb-5 text-brand">Room explorer</p>
            <SplitHeading className="display text-[clamp(2.4rem,5vw,4.8rem)]">
              <span id="rooms-title">Walk through, room by room.</span>
            </SplitHeading>
          </div>
          <div role="tablist" aria-label="Rooms" className="flex flex-wrap gap-x-8 gap-y-3 md:col-span-6 md:justify-end">
            {roomsWithWork.map((r, i) => (
              <button
                key={r}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`tab-${r}`}
                aria-selected={room === r}
                aria-controls="room-panel"
                tabIndex={room === r ? 0 : -1}
                onClick={() => select(r)}
                onKeyDown={(e) => onKey(e, i)}
                className={`eyebrow relative py-2 transition-colors ${room === r ? "text-accent-soft" : "text-fg/55 hover:text-fg"}`}
              >
                {roomLabels[r]}
                <span className={`absolute -bottom-0.5 left-0 h-px bg-accent transition-[width] duration-500 ${room === r ? "w-full" : "w-0"}`} />
              </button>
            ))}
          </div>
        </div>

        <div id="room-panel" role="tabpanel" aria-labelledby={`tab-${room}`} className="grid gap-6 md:grid-cols-12">
          <div className="relative md:col-span-9">
            <div className="relative aspect-[16/11] overflow-hidden bg-ink-3 shadow-[0_40px_120px_-40px_rgba(0,0,0,.8)]">
              {list.map((r, i) => (
                <div
                  key={r.file}
                  className="absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]"
                  style={{ opacity: r.file === current.file ? 1 : 0, transform: r.file === current.file ? "scale(1)" : "scale(1.04)" }}
                  aria-hidden={r.file !== current.file}
                >
                  <Image src={renderSrc(r.file)} alt={r.alt} fill sizes="(min-width: 768px) 70vw, 100vw" className="object-cover" loading={i === 0 ? "eager" : "lazy"} />
                </div>
              ))}
              <span className="viz-tag absolute left-3 top-3">3D visualisation</span>
            </div>
            <div className="mt-5 flex items-baseline justify-between gap-6">
              <p className="max-w-xl text-sm text-fg/65">{current.alt}.</p>
              <Link href={`/work/${current.project.slug}`} className="eyebrow shrink-0 text-[0.65rem] text-brand hover:text-accent-soft">
                {current.project.title} →
              </Link>
            </div>
          </div>
          <ul className="flex gap-3 overflow-x-auto pb-2 md:col-span-3 md:grid md:grid-cols-2 md:content-start md:overflow-visible" aria-label="Views in this room">
            {list.map((r, i) => (
              <li key={r.file} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setShot(i)}
                  aria-label={`View ${i + 1}: ${r.alt}`}
                  aria-current={r.file === current.file}
                  className={`relative block h-24 w-32 overflow-hidden border transition-[border-color,opacity] md:h-24 md:w-full ${
                    r.file === current.file ? "border-accent opacity-100" : "border-transparent opacity-55 hover:opacity-100"
                  }`}
                >
                  <Image src={renderSrc(r.file)} alt="" fill sizes="240px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
