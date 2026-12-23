import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] flex-col items-start justify-center theme-light px-5 pt-32 blueprint md:px-10">
      <p className="eyebrow text-brand">404</p>
      <h1 className="display mt-6 text-[clamp(3rem,8vw,7rem)]">This room isn’t on the plan.</h1>
      <Link href="/" className="btn btn-line mt-10">
        Back to home
      </Link>
    </section>
  );
}
