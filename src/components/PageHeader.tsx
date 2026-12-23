import { SplitHeading, FadeIn } from "@/components/motion/Reveal";

export default function PageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="relative overflow-hidden theme-light pt-40 blueprint md:pt-52">
      <div className="absolute inset-0 bg-gradient-to-b from-surface/40 via-surface/80 to-surface" />
      <div className="relative mx-auto max-w-[1600px] px-5 pb-20 md:px-10 md:pb-28">
        <p className="eyebrow mb-6 text-brand">{eyebrow}</p>
        <SplitHeading as="h1" immediate afterIntro className="display max-w-[15ch] text-[clamp(3rem,8vw,7.5rem)]">
          {title}
        </SplitHeading>
        {intro && (
          <FadeIn delay={0.3}>
            <p className="mt-8 max-w-xl text-lg text-fg/75">{intro}</p>
          </FadeIn>
        )}
        <div className="rule mt-16" />
      </div>
    </section>
  );
}
