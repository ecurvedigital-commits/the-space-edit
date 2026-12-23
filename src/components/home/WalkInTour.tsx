"use client";

/* eslint-disable @next/next/no-img-element -- the tour swaps and preloads full renders itself */
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { getStop, START, stops, tourRooms, type Hotspot, type PanoHotspot } from "@/data/tour";
import { getProject, renderSrc } from "@/data/projects";
import Pano360 from "@/components/home/Pano360";

/**
 * Walk-in tour. A 3D door swings open onto the foyer; inside, move the mouse
 * (or drag) to look around, and tap the gold markers to walk to the next room.
 * Every view is one of the studio's real renders.
 */
export default function WalkInTour() {
  const root = useRef<HTMLElement>(null);
  const cam = useRef<HTMLDivElement>(null); // look-around layer
  const scene = useRef<HTMLDivElement>(null); // walk (zoom-through) layer
  const door = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  const [stopId, setStopId] = useState(START);
  const [moving, setMoving] = useState(false);
  const [trail, setTrail] = useState<string[]>([]);
  const look = useRef({ x: 0, y: 0 });
  const inPano = useRef(false);
  const lookApply = useRef<() => void>(() => {});
  const stop = getStop(stopId);
  const nextSpots: (Hotspot | PanoHotspot)[] = stop.pano ? stop.pano.hotspots : stop.hotspots;
  const project = getProject(stop.project);

  // preload the rooms one step away
  useEffect(() => {
    inPano.current = !!stop.pano;
    look.current = { x: 0, y: 0 };
    lookApply.current();
  }, [stop]);

  useEffect(() => {
    stop.hotspots.forEach((h) => {
      const i = new window.Image();
      i.src = renderSrc(getStop(h.to).file);
    });
  }, [stop]);

  // ── look around: mouse position or finger drag pans across the whole room, with a little depth ──
  useEffect(() => {
    const el = root.current;
    const c = cam.current;
    if (!el || !c) return;
    const xTo = gsap.quickTo(c, "x", { duration: 1.1, ease: "power3" });
    const yTo = gsap.quickTo(c, "y", { duration: 1.1, ease: "power3" });
    const ryTo = gsap.quickTo(c, "rotationY", { duration: 1.4, ease: "power3" });
    const rxTo = gsap.quickTo(c, "rotationX", { duration: 1.4, ease: "power3" });
    // how far the room can slide before an edge shows
    const range = () => {
      const f = c.querySelector<HTMLElement>("[data-frame]");
      return {
        x: f ? Math.max(0, (f.offsetWidth - el.clientWidth) / 2) : 0,
        y: f ? Math.max(0, (f.offsetHeight - el.clientHeight) / 2) : 0,
      };
    };
    const apply = () => {
      if (inPano.current) {
        gsap.to(c, { x: 0, y: 0, rotationX: 0, rotationY: 0, duration: 0.6, overwrite: "auto" });
        return;
      }
      const { x, y } = look.current;
      const r = range();
      xTo(-x * r.x);
      yTo(-y * r.y);
      ryTo(x * 4);
      rxTo(-y * 2.5);
    };
    lookApply.current = apply;
    let dragging = false;
    let touched = false;
    let sx = 0,
      sy = 0,
      ox = 0,
      oy = 0;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const r = range();
        // 1:1 with the finger: drag right → the room moves right
        look.current.x = clamp(ox - (e.clientX - sx) / Math.max(1, r.x));
        look.current.y = clamp(oy - (e.clientY - sy) / Math.max(1, r.y || 1e9));
      } else if (fine) {
        const b = el.getBoundingClientRect();
        look.current.x = ((e.clientX - b.left) / b.width) * 2 - 1;
        look.current.y = ((e.clientY - b.top) / b.height) * 2 - 1;
      } else return;
      apply();
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("button,a")) return;
      dragging = true;
      touched = true;
      drift.kill();
      sx = e.clientX;
      sy = e.clientY;
      ox = look.current.x;
      oy = look.current.y;
    };
    const onUp = () => (dragging = false);
    const onLeave = () => {
      if (!fine) return; // on touch, keep where the visitor left the view
      look.current = { x: 0, y: 0 };
      apply();
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    const onResize = () => apply();
    window.addEventListener("resize", onResize);
    // gentle idle drift on touch screens, so the room feels alive and hints that it pans
    const drift = gsap.to(look.current, {
      x: 0.6,
      duration: 5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
      onUpdate: () => !dragging && !fine && !touched && apply(),
    });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      drift.kill();
    };
  }, []);

  // ── open the door ──
  const open = useCallback(() => {
    if (opened || !door.current || !scene.current) return;
    setOpened(true);
    const d = door.current;
    gsap
      .timeline({ defaults: { ease: "power3.inOut" } })
      .to(d.querySelector("[data-glow]"), { opacity: 1, scaleX: 3, duration: 0.6 }, 0)
      .to(d.querySelector("[data-leaf=l]"), { rotationY: -108, duration: 1.7 }, 0.25)
      .to(d.querySelector("[data-leaf=r]"), { rotationY: 108, duration: 1.7 }, 0.25)
      .fromTo(scene.current, { scale: 1.35, filter: "brightness(1.5) blur(2px)" }, { scale: 1, filter: "brightness(1) blur(0px)", duration: 2.4, ease: "power2.out" }, 0.3)
      .to(d, { scale: 2.6, opacity: 0, duration: 1.5, ease: "power2.in" }, 0.9)
      .set(d, { display: "none" });
  }, [opened]);

  // open automatically when the tour scrolls well into view
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && open()), { threshold: 0.65 });
    io.observe(el);
    return () => io.disconnect();
  }, [open]);

  // ── walk to another room: push the camera through the hotspot, then arrive ──
  const walk = useCallback(
    (to: string, via?: Hotspot | PanoHotspot, goingBack = false) => {
      if (moving || to === stopId || !scene.current) return;
      if (!opened) open();
      setMoving(true);
      const s = scene.current;
      const ox = via && "x" in via ? via.x : 50;
      const oy = via && "y" in via ? via.y : 50;
      gsap
        .timeline({ onComplete: () => setMoving(false) })
        .set(s, { transformOrigin: `${ox}% ${oy}%` })
        .to(s, { scale: 1.9, opacity: 0, filter: "blur(6px)", duration: 0.85, ease: "power2.in" })
        .add(() => {
          setTrail((t) => (goingBack ? t.slice(0, -1) : [...t, stopId]));
          setStopId(to);
        })
        .set(s, { transformOrigin: "50% 50%", scale: 1.22 })
        .to(s, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.1, ease: "power3.out" }, "+=0.05");
    },
    [moving, stopId, opened, open],
  );

  const back = () => {
    const prev = trail[trail.length - 1];
    if (prev) walk(prev, undefined, true);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const i = stop.hotspots.length;
    if (!opened && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      open();
    } else if (e.key === "Backspace" && trail.length) {
      e.preventDefault();
      back();
    } else if (i && /^[1-9]$/.test(e.key) && Number(e.key) <= i) {
      const h = stop.hotspots[Number(e.key) - 1];
      walk(h.to, h);
    }
  };

  const fullscreen = () => {
    const el = root.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <section
      ref={root}
      id="tour"
      aria-labelledby="tour-title"
      aria-roledescription="virtual tour"
      tabIndex={-1}
      onKeyDown={onKey}
      className="theme-dark relative h-[100svh] min-h-[600px] touch-pan-y select-none overflow-hidden"
      style={{ perspective: "1400px" }}
    >
      {/* the room */}
      <div ref={cam} className="absolute inset-0 will-change-transform [transform-style:preserve-3d]">
        <div ref={scene} className="absolute inset-0 will-change-transform">
          {stop.pano ? (
            opened && <Pano360 key={stop.id} src={stop.pano.src} hotspots={stop.pano.hotspots} startYaw={stop.pano.startYaw} label={stop.room} onWalk={(to, h) => walk(to, h)} />
          ) : (
          <div
              data-frame
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 [--k:1.02] md:[--k:1.18]"
              style={{ width: `max(calc(100% * var(--k)), calc(100svh * var(--k) * ${stop.w / stop.h}))`, aspectRatio: `${stop.w}/${stop.h}` }}
            >
              <img key={stop.file} src={renderSrc(stop.file)} alt={`${stop.room} — 3D visualisation`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />
              {opened &&
                stop.hotspots.map((h, i) => (
                  <button
                    key={h.to + i}
                    type="button"
                    onClick={() => walk(h.to, h)}
                    className="group absolute z-10 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${h.x}%`, top: `${h.y}%` }}
                    aria-label={`Walk to: ${h.label}`}
                  >
                    <span className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-gold/30 [animation-duration:2.4s]" />
                    <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gold bg-ink/55 text-gold backdrop-blur-md transition-transform duration-500 group-hover:scale-110 group-focus-visible:scale-110">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                        <path d="M12 19V5M6 11l6-6 6 6" />
                      </svg>
                    </span>
                    <span className="eyebrow pointer-events-none absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap bg-ink/75 px-3 py-1.5 text-[0.58rem] text-gold-soft opacity-90 backdrop-blur transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                      {i + 1} · {h.label}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* vignette for legibility */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_55%,rgba(0,0,0,.65))]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-black/90 via-black/55 to-transparent md:h-56 md:via-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/70 to-transparent" />

      {/* ── the door ── */}
      <div ref={door} className="absolute inset-0 z-20 flex items-center justify-center bg-[#0b0705]" style={{ perspective: "1600px" }}>
        {/* wall with soft light wash and panel lines */}
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(227,192,138,.18),transparent_70%)]" />
        <div className="absolute inset-0 opacity-40 [background:repeating-linear-gradient(90deg,transparent_0_119px,rgba(227,192,138,.12)_119px_120px)]" />
        <div className="relative flex h-[56svh] items-stretch md:h-[74svh] border-[10px] border-[#2a1d14] shadow-[0_0_0_1px_rgba(227,192,138,.5),0_60px_160px_-40px_rgba(0,0,0,.9)]" style={{ aspectRatio: "0.62", transformStyle: "preserve-3d" }}>
          {/* light spilling through the gap */}
          <div data-glow className="pointer-events-none absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-gradient-to-b from-gold-soft via-gold to-gold-soft opacity-60 blur-[2px]" />
          {(["l", "r"] as const).map((side) => (
            <div
              key={side}
              data-leaf={side}
              className="relative h-full w-1/2 overflow-hidden [backface-visibility:hidden]"
              style={{ transformOrigin: side === "l" ? "left center" : "right center", transformStyle: "preserve-3d" }}
            >
              <div className="absolute inset-0 bg-[url('/materials/walnut.webp')] bg-cover bg-center brightness-[.8]" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/40" />
              {/* moulded panels with gold inlay */}
              <div className="absolute inset-x-[14%] top-[6%] h-[42%] border border-gold/50 shadow-[inset_0_0_30px_rgba(0,0,0,.35)]" />
              <div className="absolute inset-x-[14%] bottom-[6%] h-[42%] border border-gold/50 shadow-[inset_0_0_30px_rgba(0,0,0,.35)]" />
              {/* long brass pull, like the studio's wardrobes */}
              <div className={`absolute top-[30%] h-[40%] w-[7px] rounded-full bg-gradient-to-r from-[#8a6a3a] via-[#f0d9ae] to-[#a07a42] shadow-[0_4px_10px_rgba(0,0,0,.5)] ${side === "l" ? "right-[8%]" : "left-[8%]"}`} />
            </div>
          ))}
        </div>
        <div className="absolute bottom-[7svh] left-1/2 flex -translate-x-1/2 flex-col items-center gap-4 text-center">
          <button type="button" onClick={open} className="btn btn-line">
            Open the door
          </button>
          <p className="text-sm text-fg/60">or keep scrolling</p>
        </div>
      </div>

      {/* ── UI ── */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 mx-auto flex max-w-[1600px] items-start justify-between gap-4 px-5 pt-20 md:px-10 md:pt-28">
        <div>
          <p className="eyebrow text-gold">Walk-in tour</p>
          <h2 id="tour-title" className="display mt-2 text-[clamp(1.9rem,4.6vw,4.4rem)] md:mt-3">
            Step inside.
          </h2>
          <p className={`mt-2 max-w-xs text-sm text-fg/75 transition-opacity duration-700 md:text-base ${opened ? "opacity-100" : "opacity-0"}`}>
            <span className="md:hidden">Drag to look around. Tap a gold marker, or a room below, to walk on.</span>
            <span className="hidden md:inline">Move to look around. Tap a gold marker to walk to the next room.</span>
          </p>
        </div>
        <div className="pointer-events-auto flex gap-2">
          {trail.length > 0 && opened && (
            <button type="button" onClick={back} className="eyebrow shrink-0 border border-line bg-ink/50 px-3 py-2 text-[0.58rem] backdrop-blur hover:border-gold md:px-4 md:py-2.5" aria-label="Go back to the previous room">
              ← Back
            </button>
          )}
          <button type="button" onClick={fullscreen} className="eyebrow hidden border border-line bg-ink/50 px-4 py-2.5 text-[0.6rem] backdrop-blur hover:border-gold md:block">
            Full screen
          </button>
        </div>
      </div>

      <div className={`absolute inset-x-0 bottom-0 z-30 mx-auto max-w-[1600px] px-5 pb-5 transition-opacity duration-700 md:px-10 md:pb-10 ${opened ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-5">
          <div aria-live="polite" className="pr-16 md:pr-0">
            <span className="viz-tag !py-1 !text-[0.55rem] md:!py-[0.35rem] md:!text-[0.62rem]">3D visualisation</span>
            <p className="display mt-2 text-2xl leading-tight md:mt-3 md:text-4xl">{stop.room}</p>
            {project && (
              <Link href={`/work/${project.slug}`} className="eyebrow mt-1 inline-block text-[0.56rem] text-gold hover:text-gold-soft md:mt-2 md:text-[0.6rem]">
                From: {project.title} →
              </Link>
            )}
          </div>
          {/* phones: the next rooms as buttons, so nothing depends on finding a marker */}
          {nextSpots.length > 0 && (
            <div className="flex flex-wrap gap-2 md:hidden" role="group" aria-label="Walk to">
              {nextSpots.map((h) => (
                <button
                  key={h.to + h.label}
                  type="button"
                  onClick={() => walk(h.to, h)}
                  className="eyebrow flex items-center gap-2 border border-gold/70 bg-ink/60 px-3 py-2 text-[0.56rem] text-gold-soft backdrop-blur"
                >
                  <span aria-hidden>↑</span> {h.label}
                </button>
              ))}
            </div>
          )}
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 pr-20 [scrollbar-width:none] md:mx-0 md:px-0 md:pr-0" role="group" aria-label="Jump to a room">
            {tourRooms.map((r) => {
              const here = stopId === r.id || stopId.startsWith(r.id + "-");
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => walk(r.id)}
                  aria-pressed={here}
                  className={`eyebrow shrink-0 border px-3 py-2 text-[0.55rem] backdrop-blur transition-colors md:px-3.5 md:py-2.5 md:text-[0.58rem] ${
                    here ? "border-gold bg-gold text-ink" : "border-line bg-ink/45 text-fg/80 hover:border-gold/70"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="sr-only">
        Keyboard: press Enter to open the door, number keys 1 to {Math.max(...stops.map((s) => s.hotspots.length))} to walk through a marker, Backspace to go back.
      </p>
    </section>
  );
}
