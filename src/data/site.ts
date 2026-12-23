/**
 * ─────────────────────────────────────────────────────────────
 *  STUDIO DETAILS — edit this one file to update the whole site.
 *  Anything marked TODO is a placeholder that still needs a real value.
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  name: "The Space Edit",
  legalName: "Studio Space Edit",
  /** Taken from the logo. */
  tagline: "From layout to lifestyle",
  description:
    "The Space Edit is an interior design studio. We plan, design and visualise homes and workspaces — from the first layout to the finished, lived-in room.",

  /** TODO: your live domain, used for SEO, sitemap and social previews. */
  url: "https://thespaceedit.example",

  /** TODO: city and the areas you serve. Leave empty to hide. */
  city: "",
  serviceArea: "",

  /**
   * TODO: WhatsApp number in international format, digits only (e.g. "919876543210").
   * While empty, the WhatsApp button opens the enquiry form instead.
   */
  whatsapp: "",
  whatsappMessage:
    "Hello The Space Edit, I saw your work on the website and would like to discuss a project.",

  /** TODO: shown in the footer and contact page when filled in. */
  phone: "",
  email: "",
  instagram: "", // handle without @, e.g. "thespaceedit"
  address: "",

  copyrightYear: 2026,
};

export function whatsappHref(message: string = site.whatsappMessage) {
  if (!site.whatsapp) return null;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export type Service = {
  slug: string;
  title: string;
  icon: "sofa" | "blueprint" | "kitchen" | "cube" | "key";
  summary: string;
  points: string[];
  /** Set to false to hide a service you do not offer. */
  show: boolean;
};

/**
 * Services. Residential, commercial and 3D visualisation are shown because the
 * supplied renders show that work. TODO: confirm, and switch `show` on for the
 * others only if you offer them.
 */
export const services: Service[] = [
  {
    slug: "residential",
    title: "Residential interiors",
    icon: "sofa",
    summary:
      "Bedrooms, living rooms and full homes, planned around how you really live.",
    points: ["Space planning", "Wall panelling and ceilings", "Furniture and soft furnishing", "Lighting design"],
    show: true,
  },
  {
    slug: "commercial",
    title: "Commercial interiors",
    icon: "blueprint",
    summary:
      "Offices, cabins, lobbies and lounges that feel calm, look sharp and work hard.",
    points: ["Cabins and workstations", "Reception and lobby", "Lounges and bars", "Brand-led detailing"],
    show: true,
  },
  {
    slug: "3d-visualisation",
    title: "3D visualisation",
    icon: "cube",
    summary:
      "See your room before a single wall is touched. Photoreal views of every corner.",
    points: ["Photoreal renders", "Material and colour options", "Multiple views per room", "Changes before you build"],
    show: true,
  },
  {
    slug: "modular-kitchen",
    title: "Modular kitchens",
    icon: "kitchen",
    summary: "Kitchens planned to the centimetre, with storage that makes sense.",
    points: ["Layout planning", "Shutter and hardware selection", "Appliance integration"],
    show: false, // TODO: set true if offered
  },
  {
    slug: "turnkey",
    title: "Turnkey execution",
    icon: "key",
    summary: "We manage the build from first site visit to the day we hand you the keys.",
    points: ["Site supervision", "Vendor management", "Quality checks", "Handover"],
    show: false, // TODO: set true if offered
  },
];

export const process = [
  { step: "Consult", text: "We visit or call, listen, measure and understand your brief and budget." },
  { step: "Concept", text: "A layout, a mood board and a material direction for every room." },
  { step: "3D Design", text: "Photoreal views of your space, refined with you until it feels right." },
  { step: "Execution", text: "Drawings, materials and site work, checked at every stage." },
  { step: "Handover", text: "A finished, styled space — ready for you to live in." },
] as const;

/**
 * Client reviews. Only add real reviews, with the client's permission.
 * The Reviews section stays hidden while this list is empty.
 */
export const reviews: { quote: string; name: string; project?: string }[] = [];
