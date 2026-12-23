import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, lineSrc, projects, renderSrc, roomLabels, typeLabels } from "@/data/projects";
import CurtainImage from "@/components/motion/CurtainImage";
import { SplitHeading, FadeIn } from "@/components/motion/Reveal";
import EnquirySection from "@/components/EnquirySection";

// Every project page is prerendered from generateStaticParams and the whole page depends on
// the slug, so a shared navigation shell would add nothing: allow a blocking route.
export const instant = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: `${p.summary} A ${roomLabels[p.room].toLowerCase()} design by The Space Edit (3D visualisation).`,
    openGraph: { images: [{ url: renderSrc(p.renders[0].file), alt: p.renders[0].alt }] },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  const [cover, ...rest] = p.renders;

  const facts = [
    ["Room", roomLabels[p.room]],
    ["Type", typeLabels[p.type]],
    p.location && ["Location", p.location],
    p.area && ["Area", p.area],
    p.year && ["Year", p.year],
    ["Status", p.kind === "visualisation" ? "3D visualisation" : "Completed"],
  ].filter(Boolean) as [string, string][];

  return (
    <article>
      <header className="relative theme-light pt-36 md:pt-44">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <Link href="/work" className="eyebrow text-[0.62rem] text-brand hover:text-accent-soft">
            ← All work
          </Link>
          <SplitHeading as="h1" immediate afterIntro className="display mt-8 max-w-[14ch] text-[clamp(3rem,8vw,7.5rem)]">
            {p.title}
          </SplitHeading>
          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-line pt-8 sm:grid-cols-3 lg:grid-cols-6">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="eyebrow text-[0.6rem] text-fg/45">{k}</dt>
                <dd className="mt-2 text-fg/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mx-auto mt-14 max-w-[1600px] px-5 md:px-10">
          <CurtainImage src={renderSrc(cover.file)} alt={`Walkthrough: ${cover.alt}`} priority video={`/video/walk-${p.slug}`} className="aspect-[16/10] w-full" sizes="100vw" />
        </div>
      </header>

      <section className="theme-light py-24 md:py-36">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 md:grid-cols-12 md:px-10">
          <div className="md:col-span-3">
            <p className="eyebrow text-brand">The brief</p>
          </div>
          <FadeIn className="md:col-span-6">
            <p className="display text-[clamp(1.6rem,2.6vw,2.4rem)] leading-snug text-fg/90">{p.brief}</p>
          </FadeIn>
          <FadeIn className="md:col-span-3" delay={0.1}>
            <p className="eyebrow mb-5 text-brand">Materials</p>
            <ul className="space-y-3 text-fg/75">
              {p.materials.map((m) => (
                <li key={m} className="border-b border-line pb-3">
                  {m}
                </li>
              ))}
            </ul>
            <p className="eyebrow mb-4 mt-10 text-brand">Palette</p>
            <ul className="flex gap-2" aria-label="Colour palette">
              {p.palette.map((c) => (
                <li key={c} className="h-10 w-10 rounded-full border border-fg/10" style={{ background: c }} title={c}>
                  <span className="sr-only">{c}</span>
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>
      </section>

      {rest.length > 0 && (
        <section aria-label="More views" className="theme-light pb-24 md:pb-36">
          <ul className="mx-auto grid max-w-[1600px] gap-8 px-5 md:grid-cols-12 md:gap-10 md:px-10">
            {rest.map((r, idx) => (
              <li key={r.file} className={idx % 3 === 0 ? "md:col-span-7" : idx % 3 === 1 ? "md:col-span-5 md:mt-40" : "md:col-span-8 md:col-start-3"}>
                <CurtainImage src={renderSrc(r.file)} alt={r.alt} className="aspect-[6/5] w-full" sizes="(min-width: 768px) 60vw, 100vw" direction={idx % 2 ? "left" : "up"} />
                <p className="mt-4 text-sm text-fg/55">{r.alt}.</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="plan-title" className="theme-cream py-24 md:py-36">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 md:grid-cols-12 md:px-10">
          <div className="md:col-span-4">
            <p className="eyebrow mb-5 text-brand">The plan</p>
            <h2 id="plan-title" className="display text-5xl">
              Drawn first.
            </h2>
            <p className="mt-5 max-w-sm text-muted">
              Every view starts as a line drawing like this one. It fixes proportions, sight lines and joinery before any material is chosen.
            </p>
            {/* TODO: add the project's real floor plan (e.g. /public/plans/<slug>.svg) and show it here. */}
          </div>
          <FadeIn className="md:col-span-8">
            <div className="relative overflow-hidden bg-ink" style={{ aspectRatio: `${cover.width}/${cover.height}` }}>
              <Image src={lineSrc(cover.file)} alt={`Concept line drawing of the ${p.title}`} fill sizes="(min-width: 768px) 65vw, 100vw" className="object-cover" />
            </div>
          </FadeIn>
        </div>
      </section>

      <nav aria-label="Next project" className="relative overflow-hidden theme-dark">
        <Link href={`/work/${next.slug}`} className="group relative block">
          <div className="absolute inset-0">
            <Image src={renderSrc(next.renders[0].file)} alt="" fill sizes="100vw" className="object-cover opacity-35 transition-[opacity,transform] duration-[1.2s] group-hover:scale-105 group-hover:opacity-50" />
          </div>
          <div className="relative mx-auto max-w-[1600px] px-5 py-32 md:px-10 md:py-48">
            <p className="eyebrow text-brand">Next project</p>
            <p className="display mt-6 text-[clamp(2.8rem,7vw,6.5rem)] transition-colors group-hover:text-accent-soft">{next.title} →</p>
          </div>
        </Link>
      </nav>

      <EnquirySection heading="Want a room like this?" />
    </article>
  );
}
