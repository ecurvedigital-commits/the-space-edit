import Link from "next/link";
import { whatsappHref } from "@/data/site";

function Glyph() {
  return (
    <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden fill="currentColor">
      <path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1.1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.6C28.7 8.6 23 3 16 3zm0 23.1c-2 0-3.9-.6-5.6-1.6l-.4-.2-4.1 1.2 1.3-4-.3-.4c-1.1-1.7-1.7-3.6-1.7-5.6C5.2 9.8 10 5.1 16 5.1s10.8 4.7 10.8 10.5S22 26.1 16 26.1zm5.9-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2s0-.5.1-.6l.5-.6c.2-.2.2-.4.3-.6s0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.8 1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.7 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z" />
    </svg>
  );
}

/** Floating WhatsApp button with a ready message. Falls back to the form until a number is set. */
export default function WhatsAppButton() {
  const href = whatsappHref();
  const cls =
    "theme-dark fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-accent/50 bg-ink text-accent shadow-[0_10px_40px_-10px_rgba(227,192,138,.45)] transition-[transform,background-color,color] duration-500 hover:-translate-y-1 hover:bg-accent hover:text-on-accent md:bottom-8 md:right-8";
  if (!href) {
    return (
      <Link href="/contact#enquiry" className={cls} aria-label="Send us an enquiry">
        <Glyph />
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls} aria-label="Chat with us on WhatsApp">
      <Glyph />
    </a>
  );
}
