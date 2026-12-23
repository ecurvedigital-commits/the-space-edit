"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const nav = [
  { href: "/work", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu when the route changes (adjust state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const overHero = pathname === "/" && !scrolled && !open;
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,padding] duration-700 ${
        overHero ? "theme-dark border-b border-transparent bg-transparent py-5" : `theme-light border-b border-line bg-surface/90 backdrop-blur-md ${scrolled ? "py-3" : "py-5"}`
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-ink focus:p-3">
        Skip to content
      </a>
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 md:px-10">
        <Link href="/" aria-label="The Space Edit — home" className="flex items-center gap-3">
          {/* The logo as supplied, cropped to its own gold ring. */}
          <Image
            src="/brand/logo-square.png"
            alt=""
            width={1090}
            height={1090}
            priority
            sizes="56px"
            className={`rounded-full transition-[width,height] duration-700 ${scrolled ? "h-11 w-11" : "h-14 w-14"}`}
          />
          <span className="hidden flex-col leading-none sm:flex">
            <span className="eyebrow text-[0.62rem] text-brand">The</span>
            <span className="font-sans text-[0.95rem] tracking-[0.34em] text-accent-soft">SPACE EDIT</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-10 md:flex">
          {nav.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active ? "page" : undefined}
                className={`eyebrow group relative py-2 transition-colors ${active ? "text-accent-soft" : "text-fg/75 hover:text-accent-soft"}`}
              >
                {n.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px bg-accent transition-[width] duration-500 ${active ? "w-full" : "w-0 group-hover:w-full"}`}
                />
              </Link>
            );
          })}
          <Link href="/contact#enquiry" className="btn btn-wine !px-5 !py-3">
            Book a consultation
          </Link>
        </nav>

        <button
          type="button"
          className="relative z-50 flex h-11 w-11 items-center justify-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className={`absolute h-px w-7 bg-accent transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-1.5"}`} />
          <span className={`absolute h-px w-7 bg-accent transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-1.5"}`} />
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-0 top-0 z-40 flex h-dvh flex-col justify-between px-6 pb-10 pt-28 transition-[clip-path] duration-700 ease-[cubic-bezier(.22,1,.36,1)] md:hidden blueprint theme-wine ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-2">
          {[{ href: "/", label: "Home" }, ...nav].map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              className="display border-b border-line py-4 text-5xl text-fg transition-colors hover:text-accent"
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/contact#enquiry" className="btn btn-wine justify-center">
          Book a consultation
        </Link>
      </div>
    </header>
  );
}
