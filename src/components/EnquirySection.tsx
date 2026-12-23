import Image from "next/image";
import { site, whatsappHref } from "@/data/site";
import EnquiryForm from "@/components/EnquiryForm";
import LineIcon from "@/components/ui/LineIcon";
import { SplitHeading } from "@/components/motion/Reveal";

export default function EnquirySection({ heading = "Let’s edit your space." }: { heading?: string }) {
  const wa = whatsappHref();
  return (
    <section id="enquiry" aria-labelledby="enquiry-title" className="relative scroll-mt-24 overflow-hidden theme-wine">
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[38%] lg:block" aria-hidden>
        <Image src="/renders/foyer-arch-01.webp" alt="" fill sizes="38vw" className="object-cover opacity-25 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/60 to-transparent" />
      </div>
      <div className="relative mx-auto grid max-w-[1600px] gap-16 px-5 py-28 md:px-10 md:py-40 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow mb-5 text-brand">Book a consultation</p>
          <SplitHeading className="display text-[clamp(2.6rem,5vw,4.8rem)]">
            <span id="enquiry-title">{heading}</span>
          </SplitHeading>
          <p className="mt-6 max-w-sm text-fg/75">
            Tell us a little about your home or workspace. We will reply within one working day to plan a first conversation.
          </p>
          <ul className="mt-10 space-y-5 text-fg/80">
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 hover:text-accent-soft" data-icon-host>
                  <LineIcon name="whatsapp" className="h-9 w-9 text-accent" /> Chat on WhatsApp
                </a>
              </li>
            )}
            {site.phone && (
              <li>
                <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="flex items-center gap-4 hover:text-accent-soft" data-icon-host>
                  <LineIcon name="phone" className="h-9 w-9 text-accent" /> {site.phone}
                </a>
              </li>
            )}
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-accent-soft">
                  {site.email}
                </a>
              </li>
            )}
          </ul>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <EnquiryForm />
        </div>
      </div>
    </section>
  );
}
