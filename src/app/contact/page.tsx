import type { Metadata } from "next";
import { site, whatsappHref } from "@/data/site";
import PageHeader from "@/components/PageHeader";
import EnquirySection from "@/components/EnquirySection";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book a consultation with The Space Edit. Tell us about your home or workspace.",
};

export default function ContactPage() {
  const wa = whatsappHref();
  const items = [
    site.phone && { k: "Phone", v: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    wa && { k: "WhatsApp", v: "Send a message", href: wa },
    site.email && { k: "Email", v: site.email, href: `mailto:${site.email}` },
    site.instagram && { k: "Instagram", v: `@${site.instagram}`, href: `https://instagram.com/${site.instagram}` },
    (site.address || site.city) && { k: "Studio", v: site.address || site.city },
    site.serviceArea && { k: "We work across", v: site.serviceArea },
  ].filter(Boolean) as { k: string; v: string; href?: string }[];

  return (
    <>
      <PageHeader eyebrow="Contact" title="Tell us about your space." intro="A short form, a quick call, and then a first consultation. No obligation." />
      {items.length > 0 && (
        <section className="theme-light pb-20">
          <dl className="mx-auto grid max-w-[1600px] gap-10 px-5 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
            {items.map((it) => (
              <div key={it.k} className="border-t border-line pt-6">
                <dt className="eyebrow text-[0.62rem] text-brand">{it.k}</dt>
                <dd className="display mt-3 text-3xl">
                  {it.href ? (
                    <a href={it.href} className="hover:text-accent-soft" {...(it.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {it.v}
                    </a>
                  ) : (
                    it.v
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <EnquirySection heading="Start with a few details." />
    </>
  );
}
