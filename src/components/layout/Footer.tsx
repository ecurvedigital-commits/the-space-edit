import Image from "next/image";
import Link from "next/link";
import { site, services, whatsappHref } from "@/data/site";

export default function Footer() {
  const wa = whatsappHref();
  const contact = [
    site.phone && { label: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    site.email && { label: site.email, href: `mailto:${site.email}` },
    wa && { label: "WhatsApp", href: wa },
    site.instagram && { label: `@${site.instagram}`, href: `https://instagram.com/${site.instagram}` },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="relative overflow-hidden border-t border-line theme-dark">
      <div className="mx-auto grid max-w-[1600px] gap-14 px-5 py-20 md:grid-cols-12 md:px-10 md:py-28">
        <div className="md:col-span-5">
          {/* Logo exactly as supplied, on the same black it was made on. */}
          <Image src="/brand/logo.webp" alt="The Space Edit — From layout to lifestyle" width={1444} height={1089} sizes="320px" className="w-64 md:w-80" />
        </div>

        <div className="md:col-span-2">
          <p className="eyebrow mb-5 text-brand">Studio</p>
          <ul className="space-y-3 text-fg/80">
            {[["/work", "Work"], ["/services", "Services"], ["/about", "About"], ["/contact", "Contact"]].map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="transition-colors hover:text-accent-soft">{l}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-2">
          <p className="eyebrow mb-5 text-brand">Services</p>
          <ul className="space-y-3 text-fg/80">
            {services.filter((s) => s.show).map((s) => (
              <li key={s.slug}>
                <Link href={`/services#${s.slug}`} className="transition-colors hover:text-accent-soft">{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <p className="eyebrow mb-5 text-brand">Talk to us</p>
          {contact.length > 0 ? (
            <ul className="space-y-3 text-fg/80">
              {contact.map((c) => (
                <li key={c.href}>
                  <a href={c.href} className="transition-colors hover:text-accent-soft" {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-fg/70">Tell us about your space and we will get back to you.</p>
          )}
          {(site.city || site.address) && <p className="mt-5 text-fg/60">{site.address || site.city}</p>}
          <Link href="/contact#enquiry" className="btn btn-line mt-8">Start a project</Link>
        </div>
      </div>
      <div className="rule mx-5 md:mx-10" />
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-5 py-8 text-sm text-fg/50 md:flex-row md:justify-between md:px-10">
        <p>© {site.copyrightYear} {site.legalName}. All rights reserved.</p>
        <p>Images on this site are 3D visualisations unless marked otherwise.</p>
      </div>
    </footer>
  );
}
