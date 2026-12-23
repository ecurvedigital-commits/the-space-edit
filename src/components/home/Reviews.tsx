import { reviews } from "@/data/site";
import { FadeIn } from "@/components/motion/Reveal";

/** Real client reviews only. Hidden until `reviews` in data/site.ts has entries. */
export default function Reviews() {
  if (reviews.length === 0) return null;
  return (
    <section aria-labelledby="reviews-title" className="theme-cream py-28 md:py-40">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <p id="reviews-title" className="eyebrow mb-14 text-brand">
          Kind words
        </p>
        <ul className="grid gap-14 md:grid-cols-2">
          {reviews.map((r) => (
            <li key={r.name}>
              <FadeIn>
                <blockquote className="display text-3xl leading-snug md:text-4xl">“{r.quote}”</blockquote>
                <p className="eyebrow mt-6 text-[0.65rem] text-fg/60">
                  {r.name}
                  {r.project ? ` · ${r.project}` : ""}
                </p>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
