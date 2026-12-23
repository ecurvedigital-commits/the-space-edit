"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lineSrc, renderSrc } from "@/data/projects";
import { SplitHeading } from "@/components/motion/Reveal";

gsap.registerPlugin(ScrollTrigger);
const useIso = typeof window !== "undefined" ? useLayoutEffect : () => {};

const FILE = "bedroom-linen-01";
const W = 1375;
const H = 1144;

const steps = [
  { n: "01", title: "The empty room", text: "Every project starts with a bare shell. We measure it, walk it and learn how the light moves." },
  { n: "02", title: "The layout", text: "Lines first. Where the bed goes, how you move, what you see when you walk in." },
  { n: "03", title: "Furniture & materials", text: "Forms and finishes arrive: linen panels, a walnut screen, marble underfoot." },
  { n: "04", title: "Light", text: "Cove light, pendants and daylight, layered so the room changes from morning to night." },
  { n: "05", title: "The styled room", text: "Art, textiles and the last small things. The edit is done, and the room is yours." },
];

/** A plain one-point-perspective outline of this room: the "empty shell". */
function Shell({ className = "" }: { className?: string }) {
  const c = { stroke: "#E3C08A", strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" as const };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} fill="none" aria-hidden preserveAspectRatio="xMidYMid slice">
      <rect data-shell x="300" y="118" width="835" height="755" {...c} />
      <line data-shell x1="0" y1="0" x2="300" y2="118" {...c} />
      <line data-shell x1={W} y1="0" x2="1135" y2="118" {...c} />
      <line data-shell x1="0" y1={H} x2="300" y2="873" {...c} />
      <line data-shell x1={W} y1={H} x2="1135" y2="873" {...c} />
      <line data-shell x1="1160" y1="140" x2="1160" y2="905" {...c} strokeDasharray="6 8" />
      <line data-shell x1="180" y1="1010" x2="1200" y2="1010" {...c} strokeDasharray="2 10" />
      <text x="320" y="105" fill="#E3C08A" fontSize="22" letterSpacing="6" fontFamily="var(--font-jost)">
        BED WALL · 4.20 M
      </text>
    </svg>
  );
}

function Layers({ stage }: { stage?: number }) {
  // `stage` is used for the static (mobile / reduced-motion) frames; the pinned version animates these layers.
  const s = stage ?? 0;
  const show = (from: number) => (stage === undefined ? undefined : { opacity: s >= from ? 1 : 0 });
  return (
    <>
      <div className="absolute inset-0 blueprint" />
      <Shell className="absolute inset-0 h-full w-full" />
      <div data-layer="lines" className="absolute inset-0" style={stage === undefined ? undefined : { opacity: s >= 2 && s < 3 ? 1 : s >= 3 ? 0.25 : 0 }}>
        <Image src={lineSrc(FILE)} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div data-layer="grey" className="absolute inset-0" style={show(3)}>
        <Image src={renderSrc(FILE)} alt="" fill sizes="100vw" className="object-cover [filter:grayscale(1)_contrast(1.05)_brightness(.92)]" />
      </div>
      <div data-layer="colour" className="absolute inset-0" style={show(4)}>
        <Image src={renderSrc(FILE)} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div data-layer="dim" className="absolute inset-0 bg-ink" style={stage === undefined ? { opacity: 0 } : { opacity: s === 4 ? 0.45 : 0 }} />
      <div
        data-layer="glow"
        className="absolute inset-0 mix-blend-screen"
        style={{
          background:
            "radial-gradient(40% 30% at 50% 14%, rgba(255,190,110,.55), transparent 70%), radial-gradient(10% 18% at 29% 45%, rgba(255,200,130,.5), transparent 70%), radial-gradient(10% 18% at 36% 41%, rgba(255,200,130,.45), transparent 70%)",
          opacity: stage === undefined ? 0 : s === 4 ? 1 : s === 5 ? 0.25 : 0,
        }}
      />
    </>
  );
}

export default function TheEdit() {
  const root = useRef<HTMLElement>(null);

  useIso(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const q = gsap.utils.selector(el);
      const shell = Array.from(el.querySelectorAll<SVGGeometryElement>("[data-pinned] [data-shell]"));
      shell.forEach((l) => {
        const len = l.getTotalLength();
        gsap.set(l, { strokeDasharray: len, strokeDashoffset: len });
      });
      const texts = q("[data-step]");
      const bars = q("[data-bar]");
      gsap.set(texts, { opacity: 0, y: 30 });
      gsap.set(texts[0], { opacity: 1, y: 0 });
      gsap.set(q("[data-pinned] [data-layer=lines]"), { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(q("[data-pinned] [data-layer=grey], [data-pinned] [data-layer=colour]"), { opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: q("[data-pin-wrap]")[0],
          start: "top top",
          end: "+=420%",
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          onUpdate: (st) => {
            const idx = Math.min(steps.length - 1, Math.floor(st.progress * steps.length * 0.999));
            bars.forEach((b, i) => b.classList.toggle("is-on", i <= idx));
          },
        },
      });

      const swap = (from: number, to: number, at: number) => {
        tl.to(texts[from], { opacity: 0, y: -30, duration: 0.3 }, at).to(texts[to], { opacity: 1, y: 0, duration: 0.3 }, at + 0.2);
      };

      // 1 → empty shell draws
      tl.to(shell, { strokeDashoffset: 0, duration: 1, stagger: 0.05 }, 0);
      // 2 → layout lines wipe in
      swap(0, 1, 1);
      tl.to(q("[data-pinned] [data-layer=lines]"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 1.1);
      // 3 → furniture & materials (in grey)
      swap(1, 2, 2.2);
      tl.to(q("[data-pinned] [data-layer=grey]"), { opacity: 1, duration: 0.9 }, 2.3).to(shell, { opacity: 0.2, duration: 0.6 }, 2.3);
      // 4 → light: colour comes in under a dim veil, the glow switches on
      swap(2, 3, 3.3);
      tl.to(q("[data-pinned] [data-layer=colour]"), { opacity: 1, duration: 0.6 }, 3.4)
        .fromTo(q("[data-pinned] [data-layer=dim]"), { opacity: 0.55 }, { opacity: 0.4, duration: 0.6 }, 3.4)
        .to(q("[data-pinned] [data-layer=glow]"), { opacity: 1, duration: 0.6 }, 3.5);
      // 5 → styled, full daylight
      swap(3, 4, 4.4);
      tl.to(q("[data-pinned] [data-layer=dim]"), { opacity: 0, duration: 0.6 }, 4.5)
        .to(q("[data-pinned] [data-layer=glow]"), { opacity: 0.25, duration: 0.6 }, 4.5)
        .to(shell, { opacity: 0, duration: 0.4 }, 4.5)
        .to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} aria-labelledby="edit-title" className="theme-dark relative">
      {/* Tablet & desktop: full-screen, pinned, scroll-scrubbed story */}
      <div data-pin-wrap className="relative hidden h-[100svh] overflow-hidden md:block">
        <div
          data-pinned
          className="absolute inset-0"
          role="img"
          aria-label="A bedroom shown in five stages: empty outline, layout drawing, furniture in grey, lighting, and the finished styled room"
        >
          <Layers />
        </div>
        {/* shade for the type */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 to-transparent" />

        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-between px-10 pb-14 pt-28">
          <div>
            <p className="eyebrow text-gold">The Edit</p>
            <h2 id="edit-title" className="display mt-3 max-w-[14ch] text-[clamp(2rem,3.4vw,3.4rem)] text-fg">
              How an empty room becomes a home.
            </h2>
          </div>
          <div className="relative h-[34vh] max-w-md">
            {steps.map((st, i) => (
              <div key={st.n} data-step className="absolute inset-x-0 bottom-0" style={{ opacity: i === 0 ? 1 : 0 }}>
                <p className="display gold-text text-[clamp(4rem,8vw,8rem)] leading-none">{st.n}</p>
                <h3 className="display mt-3 text-5xl">{st.title}</h3>
                <p className="mt-4 text-lg text-fg/80">{st.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* step rail */}
        <ol className="absolute right-10 top-1/2 hidden -translate-y-1/2 flex-col gap-5 lg:flex" aria-hidden>
          {steps.map((st) => (
            <li key={st.n} data-bar className="group flex items-center justify-end gap-4 text-fg/40 transition-colors duration-500 [&.is-on]:text-gold-soft">
              <span className="eyebrow text-[0.58rem]">{st.title}</span>
              <span className="h-px w-8 bg-current transition-[width] duration-500 group-[.is-on]:w-14" />
            </li>
          ))}
        </ol>
        <span className="viz-tag absolute bottom-14 right-10">3D visualisation</span>
      </div>

      {/* Phones: the same five stages as a simple sequence */}
      <div className="px-5 pb-24 pt-24 md:hidden">
        <p className="eyebrow mb-4 text-gold">The Edit</p>
        <SplitHeading as="h2" className="display text-[2.6rem]">
          How an empty room becomes a home.
        </SplitHeading>
        <ol className="mt-12 grid gap-14">
          {steps.map((st, i) => (
            <li key={st.n}>
              <div className="relative overflow-hidden border border-line" style={{ aspectRatio: `${W}/${H}` }}>
                <Layers stage={i + 1} />
              </div>
              <p className="display gold-text mt-6 text-5xl">{st.n}</p>
              <h3 className="display mt-2 text-4xl">{st.title}</h3>
              <p className="mt-3 text-fg/75">{st.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
