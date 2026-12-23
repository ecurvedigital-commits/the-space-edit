import type { Metadata } from "next";
import Image from "next/image";
import { renderSrc } from "@/data/projects";
import PageHeader from "@/components/PageHeader";
import CurtainImage from "@/components/motion/CurtainImage";
import { FadeIn, SplitHeading } from "@/components/motion/Reveal";
import MoodBoard from "@/components/home/MoodBoard";
import EnquirySection from "@/components/EnquirySection";

export const metadata: Metadata = {
  title: "About",
  description: "The Space Edit is an interior design studio. We edit spaces — from layout to lifestyle.",
};

const values = [
  { t: "Layout first", d: "Good rooms start with good plans. We fix how a space works before we decide how it looks." },
  { t: "See it before you build it", d: "Photoreal 3D views of every room, so decisions are made on screen, not on site." },
  { t: "Edited, not crowded", d: "Fewer, better things. Every material, light and object has to earn its place." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader eyebrow="About the studio" title="We edit spaces." intro="The Space Edit is an interior design studio built on one idea: a room should be planned like a layout and lived in like a lifestyle." />

      <section className="theme-light pb-28 md:pb-40">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-5 md:grid-cols-12 md:px-10">
          <div className="md:col-span-6">
            <CurtainImage src={renderSrc("bedroom-linen-03")} alt="Bedroom corner with a cream sofa, arc lamp and a gallery wall" className="aspect-[4/5] w-full" sizes="(min-width: 768px) 50vw, 100vw" />
          </div>
          <div className="md:col-span-5 md:col-start-8 md:pt-24">
            <SplitHeading className="display text-[clamp(2.2rem,4vw,3.8rem)]">From layout to lifestyle.</SplitHeading>
            <FadeIn>
              <p className="mt-8 text-lg text-fg/75">
                Our name says how we work. We take a space as it is — bare walls, awkward corners, good light and bad — and we edit it. We move what should move, keep what is worth keeping, and add only what makes the room better to live in.
              </p>
              <p className="mt-5 text-lg text-fg/75">
                Every project is drawn, then visualised in 3D, then refined with you until it feels right. Only then do we build.
              </p>
              {/* TODO: add the founder / team story, studio photo and any real credentials here. */}
            </FadeIn>
          </div>
        </div>
      </section>

      <section aria-labelledby="values-title" className="theme-cream py-28 blueprint-ivory md:py-40">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <p className="eyebrow mb-5 text-brand">What we believe</p>
          <h2 id="values-title" className="sr-only">
            What we believe
          </h2>
          <ul className="grid gap-px bg-fg/10 md:grid-cols-3">
            {values.map((v, i) => (
              <li key={v.t} className="bg-surface p-8 md:p-12">
                <FadeIn delay={i * 0.08}>
                  <p className="display text-6xl text-accent">0{i + 1}</p>
                  <h3 className="display mt-8 text-4xl">{v.t}</h3>
                  <p className="mt-4 text-muted">{v.d}</p>
                </FadeIn>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative h-[70svh] overflow-hidden theme-wine" aria-hidden>
        <Image src={renderSrc("lounge-onyx-01")} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#f6efe4] via-transparent to-[#ece0cc]" />
      </section>

      <MoodBoard />
      <EnquirySection />
    </>
  );
}
