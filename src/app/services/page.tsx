import type { Metadata } from "next";
import { services } from "@/data/site";
import { renderSrc } from "@/data/projects";
import PageHeader from "@/components/PageHeader";
import CurtainImage from "@/components/motion/CurtainImage";
import { FadeIn } from "@/components/motion/Reveal";
import LineIcon from "@/components/ui/LineIcon";
import Process from "@/components/home/Process";
import EnquirySection from "@/components/EnquirySection";

export const metadata: Metadata = {
  title: "Services",
  description: "Residential interiors, commercial interiors and photoreal 3D visualisation by The Space Edit.",
};

const images: Record<string, { file: string; alt: string; video?: string }> = {
  residential: { file: "bedroom-mural-04", alt: "Bedroom with a tree mural, upholstered headboard and two-tone curtains", video: "/video/walk-tree-mural-bedroom" },
  commercial: { file: "office-cabin-01", alt: "Executive cabin with walnut storage and a marble-topped desk", video: "/video/walk-executive-cabin" },
  "3d-visualisation": { file: "bedroom-linen-01", alt: "The same bedroom shown from day to night as the lighting changes", video: "/video/daynight-linen" },
  "modular-kitchen": { file: "bedroom-linen-02", alt: "" },
  turnkey: { file: "foyer-arch-01", alt: "Foyer with bronze-framed arches and a chandelier" },
};

export default function ServicesPage() {
  const list = services.filter((s) => s.show);
  return (
    <>
      <PageHeader eyebrow="Services" title="What we do, and how." intro="From the first measured drawing to the final styled room, we design spaces you can see before they are built." />

      <section className="theme-light pb-24">
        <ul className="mx-auto max-w-[1600px] space-y-28 px-5 md:space-y-40 md:px-10">
          {list.map((s, i) => {
            const img = images[s.slug];
            return (
              <li key={s.slug} id={s.slug} className="grid scroll-mt-28 gap-10 md:grid-cols-12 md:items-center" data-icon-host>
                <div className={`md:col-span-7 ${i % 2 ? "md:order-2" : ""}`}>
                  {img && <CurtainImage src={renderSrc(img.file)} alt={img.alt} video={img.video} className="aspect-[5/4] w-full" sizes="(min-width: 768px) 58vw, 100vw" direction={i % 2 ? "right" : "left"} />}
                </div>
                <FadeIn className={`md:col-span-4 ${i % 2 ? "md:col-start-2" : "md:col-start-9"}`}>
                  <LineIcon name={s.icon} className="h-14 w-14 text-accent" />
                  <p className="eyebrow mt-8 text-fg/50">0{i + 1}</p>
                  <h2 className="display mt-3 text-5xl">{s.title}</h2>
                  <p className="mt-5 text-lg text-fg/75">{s.summary}</p>
                  <ul className="mt-8 space-y-3">
                    {s.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-4 border-b border-line pb-3 text-fg/80">
                        <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </FadeIn>
              </li>
            );
          })}
        </ul>
      </section>

      <Process />
      <EnquirySection />
    </>
  );
}
