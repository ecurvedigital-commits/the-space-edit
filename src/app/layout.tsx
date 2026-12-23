import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import IntroLoader from "@/components/layout/IntroLoader";

// Didone-style serif to echo the TSE monogram; a geometric sans to echo the "SPACE EDIT" wordmark.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Interior Design Studio`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "The Space Edit — interior design studio" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  icons: { apple: "/brand/apple-icon.png" },
};

export const viewport: Viewport = { themeColor: "#5c0409", colorScheme: "light" };

const schema = {
  "@context": "https://schema.org",
  "@type": "InteriorDesigner",
  name: site.name,
  alternateName: site.legalName,
  slogan: site.tagline,
  description: site.description,
  url: site.url,
  logo: `${site.url}/brand/logo-square.png`,
  image: `${site.url}/og.jpg`,
  ...(site.phone && { telephone: site.phone }),
  ...(site.email && { email: site.email }),
  ...(site.city && { address: { "@type": "PostalAddress", addressLocality: site.city, streetAddress: site.address || undefined } }),
  ...(site.serviceArea && { areaServed: site.serviceArea }),
  ...(site.instagram && { sameAs: [`https://instagram.com/${site.instagram}`] }),
};

// Hide the intro before first paint if it has already played this visit.
const introScript = `try{if(sessionStorage.getItem('tse-intro-seen')==='1')document.documentElement.classList.add('intro-seen')}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${jost.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </head>
      <body className="theme-light min-h-dvh">
        <IntroLoader />
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
