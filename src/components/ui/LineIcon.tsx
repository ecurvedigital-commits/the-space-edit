"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * One consistent set of thin-line icons (1.5px, brand gold, transparent).
 * They draw themselves when scrolled into view and replay on hover of the
 * nearest [data-icon-host]. Built as inline SVG rather than Lottie: a few
 * hundred bytes each, no player, no licence to track.
 */
export type IconName =
  | "sofa"
  | "lamp"
  | "chair"
  | "bed"
  | "kitchen"
  | "plant"
  | "roller"
  | "tape"
  | "blueprint"
  | "cube"
  | "key"
  | "phone"
  | "whatsapp"
  | "tick"
  | "consult"
  | "concept"
  | "execution";

const L = { pathLength: 200 } as const;

const icons: Record<IconName, ReactNode> = {
  sofa: (
    <>
      <path {...L} d="M10 30V22a4 4 0 0 1 4-4h36a4 4 0 0 1 4 4v8" />
      <path {...L} d="M6 30a4 4 0 0 1 8 0v6h36v-6a4 4 0 0 1 8 0v12H6z" />
      <path {...L} d="M12 42v5M52 42v5M32 22v14" />
    </>
  ),
  lamp: (
    <>
      <path {...L} d="M22 10h20l6 16H16z" />
      <path {...L} d="M32 26v26M24 54h16" />
      <path className="glow-on" stroke="currentColor" d="M20 32l-4 6M32 32v7M44 32l4 6" />
    </>
  ),
  chair: (
    <>
      <path {...L} d="M20 10h24v22H20z" />
      <path {...L} d="M16 32h32v8H16zM20 40l-2 14M44 40l2 14" />
    </>
  ),
  bed: (
    <>
      <path {...L} d="M8 46V18M56 46V30H8" />
      <path {...L} d="M8 34h48M14 30v-6h14v6M8 46h48" />
    </>
  ),
  kitchen: (
    <>
      <rect {...L} x="10" y="26" width="44" height="26" />
      <path {...L} d="M10 36h44M32 26v26M20 31h4M40 31h4" />
      <path {...L} d="M18 18c0-4 4-4 4-8M30 18c0-4 4-4 4-8" />
    </>
  ),
  plant: (
    <>
      <path {...L} d="M22 40h20l-3 14H25z" />
      <g className="sway">
        <path {...L} d="M32 40V22M32 30c-8 0-12-6-12-12 8 0 12 5 12 12zM32 26c6 0 10-5 10-10-7 0-10 4-10 10z" />
      </g>
    </>
  ),
  roller: (
    <>
      <rect {...L} x="12" y="10" width="34" height="12" rx="2" />
      <path {...L} d="M46 16h6v12H30v8M28 36h4v18h-4z" />
    </>
  ),
  tape: (
    <>
      <circle {...L} cx="26" cy="30" r="16" />
      <circle {...L} cx="26" cy="30" r="5" />
      <path {...L} d="M26 46h30v-8M34 46v-4M42 46v-4M50 46v-4" />
    </>
  ),
  blueprint: (
    <>
      <rect {...L} x="8" y="10" width="48" height="40" />
      <path {...L} d="M8 30h20v20M28 10v10M40 30v20M40 38h16M28 30h4" />
    </>
  ),
  cube: (
    <>
      <path {...L} d="M32 8l22 12v24L32 56 10 44V20z" />
      <path {...L} d="M10 20l22 12 22-12M32 32v24" />
    </>
  ),
  key: (
    <>
      <circle {...L} cx="20" cy="32" r="10" />
      <path {...L} d="M30 32h26M46 32v8M54 32v6" />
    </>
  ),
  phone: (
    <>
      <path {...L} d="M18 8h8l4 12-6 4a30 30 0 0 0 16 16l4-6 12 4v8a4 4 0 0 1-4 4C28 50 14 36 14 12a4 4 0 0 1 4-4z" />
    </>
  ),
  whatsapp: (
    <>
      <path {...L} d="M12 52l3-11a21 21 0 1 1 8 8z" />
      <path {...L} d="M24 22c0 10 8 18 18 18l3-5-6-3-3 3c-3-1-6-4-7-7l3-3-3-6z" />
    </>
  ),
  tick: (
    <>
      <circle {...L} cx="32" cy="32" r="22" />
      <path {...L} d="M21 33l8 8 14-17" />
    </>
  ),
  consult: (
    <>
      <path {...L} d="M10 14h30v20H22l-8 6v-6h-4z" />
      <path {...L} d="M44 24h10v20h-4v6l-8-6H30v-6" />
    </>
  ),
  concept: (
    <>
      <path {...L} d="M10 10h20v20H10zM34 10h20v20H34zM10 34h20v20H10z" />
      <circle {...L} cx="44" cy="44" r="10" />
    </>
  ),
  execution: (
    <>
      <path {...L} d="M8 54h48M14 54V30h36v24M14 30l18-16 18 16" />
      <path {...L} d="M26 54V40h12v14" />
    </>
  ),
};

export default function LineIcon({
  name,
  className = "w-12 h-12",
  label,
}: {
  name: IconName;
  className?: string;
  /** Accessible name; icons are decorative when omitted. */
  label?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const play = () => {
      svg.classList.remove("is-drawing");
      void svg.getBoundingClientRect(); // restart the CSS animation
      svg.classList.add("is-drawing");
    };
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (play(), io.disconnect())),
      { threshold: 0.6 },
    );
    io.observe(svg);
    const host = svg.closest("[data-icon-host]");
    host?.addEventListener("mouseenter", play);
    return () => {
      io.disconnect();
      host?.removeEventListener("mouseenter", play);
    };
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`icon-draw ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ ["--len" as string]: 200 }}
    >
      {icons[name]}
    </svg>
  );
}
