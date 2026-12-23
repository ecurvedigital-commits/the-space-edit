"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * A round "View" cursor that follows the pointer over any element marked
 * [data-view-cursor] inside `scope`. Fine pointers only; the normal cursor
 * stays visible for touch and keyboard users.
 */
export default function ViewCursor({ scope }: { scope: React.RefObject<HTMLElement | null> }) {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scope.current;
    const d = dot.current;
    if (!el || !d) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const xTo = gsap.quickTo(d, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(d, "y", { duration: 0.45, ease: "power3" });
    const onMove = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const over = (e.target as HTMLElement).closest("[data-view-cursor]");
      gsap.to(d, { scale: over ? 1 : 0, opacity: over ? 1 : 0, duration: 0.35, ease: "power3.out", overwrite: "auto" });
    };
    const onLeave = () => gsap.to(d, { scale: 0, opacity: 0, duration: 0.3 });
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [scope]);

  return (
    <div
      ref={dot}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-40 -ml-12 -mt-12 flex h-24 w-24 scale-0 items-center justify-center rounded-full bg-accent text-on-accent opacity-0"
    >
      <span className="eyebrow text-[0.65rem]">View</span>
    </div>
  );
}
