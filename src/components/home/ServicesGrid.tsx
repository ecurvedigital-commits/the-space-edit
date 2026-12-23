import Link from "next/link";
import { services } from "@/data/site";
import LineIcon from "@/components/ui/LineIcon";
import { SplitHeading, FadeIn } from "@/components/motion/Reveal";

export default function ServicesGrid() {
  const list = services.filter((s) => s.show);
  return (
    <section aria-labelledby="services-title" className="relative theme-light blueprint-ivory">
      <div className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 md:py-40">
        <div className="grid gap-8 md:grid-cols-12">
          <p className="eyebrow text-brand md:col-span-3">What we do</p>
          <div className="md:col-span-9">
            <SplitHeading className="display max-w-[18ch] text-[clamp(2.4rem,5vw,4.8rem)]">
              <span id="services-title">Design that is planned, seen and then built.</span>
            </SplitHeading>
          </div>
        </div>

        <ul className={`mt-20 grid gap-px bg-fg/10 ${list.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {list.map((s, i) => (
            <li key={s.slug} className="bg-surface">
              <FadeIn delay={i * 0.08} className="h-full">
                <Link
                  href={`/services#${s.slug}`}
                  data-icon-host
                  className="group relative flex h-full flex-col p-8 transition-colors duration-500 hover:bg-wine hover:text-[#f8ecdc] md:p-12"
                >
                  <div className="flex items-start justify-between">
                    <LineIcon name={s.icon} className="h-14 w-14 text-accent transition-colors group-hover:text-[#e3c08a]" />
                    <span className="display text-2xl text-muted/60 transition-colors group-hover:text-[#e3c08a]/70">0{i + 1}</span>
                  </div>
                  <h3 className="display mt-16 text-4xl">{s.title}</h3>
                  <p className="mt-4 max-w-sm text-muted transition-colors group-hover:text-[#f8ecdc]/80">{s.summary}</p>
                  <span className="eyebrow mt-10 inline-flex items-center gap-3 text-[0.65rem] text-brand transition-colors group-hover:text-[#e3c08a]">
                    Learn more
                    <span className="h-px w-8 bg-current transition-[width] duration-500 group-hover:w-14" />
                  </span>
                </Link>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
