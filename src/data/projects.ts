/**
 * ─────────────────────────────────────────────────────────────
 *  PROJECTS — add a project by dropping its images in /public/renders
 *  (and, optionally, a line drawing in /public/lines with the same name),
 *  then adding an entry below. Every page updates automatically.
 *
 *  `kind: "visualisation"` shows the label "3D visualisation".
 *  Only use `kind: "completed"` for real, finished, photographed work.
 *  Location, area and year stay hidden until filled in — never guess them.
 * ─────────────────────────────────────────────────────────────
 */

export type Room = "bedroom" | "living" | "entertainment" | "office" | "foyer" | "kitchen" | "dining";
export type ProjectType = "residential" | "commercial";

export type Render = {
  file: string; // file name without extension, in /public/renders (and /public/lines)
  alt: string;
  width: number;
  height: number;
  /** Set when this view shows a different room from the project's main one. */
  room?: Room;
};

export type Project = {
  slug: string;
  title: string;
  room: Room;
  type: ProjectType;
  kind: "visualisation" | "completed";
  summary: string;
  brief: string;
  materials: string[];
  palette: string[]; // hex swatches sampled from the renders
  renders: Render[];
  location?: string; // TODO per project
  area?: string; // TODO per project, e.g. "1,850 sq ft"
  year?: string; // TODO per project
};

export const roomLabels: Record<Room, string> = {
  living: "Living & lounge",
  bedroom: "Bedroom",
  entertainment: "Entertainment",
  office: "Office",
  foyer: "Foyer & lobby",
  kitchen: "Kitchen",
  dining: "Dining",
};

export const typeLabels: Record<ProjectType, string> = {
  residential: "Residential",
  commercial: "Commercial",
};

const sq = { width: 1254, height: 1254 };

export const projects: Project[] = [
  {
    slug: "linen-walnut-bedroom",
    title: "Linen & Walnut Bedroom",
    room: "bedroom",
    type: "residential",
    kind: "visualisation",
    summary: "Soft fabric panels, a walnut grid screen and warm cove light.",
    brief:
      "A quiet master bedroom built on texture. Full-height linen panels frame the bed, a walnut grid screen adds depth, and hidden cove lighting washes the walls in warm light. A curved lounge sofa and a gallery wall make a second, slower corner of the room.",
    materials: ["Linen fabric wall panels", "Walnut veneer grid screen", "Crema marble flooring", "Matte lacquer wardrobes", "Black pendant lights"],
    palette: ["#E9E1D4", "#C9B79C", "#8A6A4A", "#5B4632", "#1E1B18"],
    renders: [
      { file: "bedroom-linen-01", alt: "Bedroom with a curved upholstered bed, full-height linen wall panels, a walnut grid screen and twin black pendant lights", width: 1375, height: 1144 },
      { file: "bedroom-linen-02", alt: "Bedroom view showing tall handle-less wardrobes with walnut pulls, a lit display niche, a curved cream sofa and framed art", width: 1375, height: 1144 },
      { file: "bedroom-linen-03", alt: "Bedroom corner with a cream channel-tufted sofa, arc floor lamp and a gallery wall of five framed artworks under a picture light", width: 1375, height: 1144 },
    ],
  },
  {
    slug: "tree-mural-bedroom",
    title: "Tree Mural Bedroom",
    room: "bedroom",
    type: "residential",
    kind: "visualisation",
    summary: "Classic wall mouldings, a hand-drawn tree mural and a layered ceiling.",
    brief:
      "A calm, classic bedroom with a story on the wall. A sepia tree mural rises behind a wide panelled headboard, framed by soft wall mouldings. A layered cove ceiling, two-tone curtains with a brass band, a backlit wavy mirror and a walnut wardrobe complete the room.",
    materials: ["Wall mouldings in warm taupe", "Sepia tree mural", "Diana marble flooring", "Walnut veneer wardrobe", "Two-tone drapes with brass trim"],
    palette: ["#E6DACB", "#CDBBA5", "#8D7559", "#5E5249", "#3B332D"],
    renders: [
      { file: "bedroom-mural-01", alt: "Symmetrical bedroom with a tree mural above a wide upholstered headboard, wall mouldings, a layered cove ceiling and two-tone curtains", width: 1315, height: 1197 },
      { file: "bedroom-mural-02", alt: "Bedroom view with a floating TV unit, a backlit wavy mirror over a dresser, a leather pouffe and a geometric wooden wall art piece", width: 1314, height: 1197 },
      { file: "bedroom-mural-03", alt: "TV wall with classic mouldings, walnut panels, a floating marble-topped console with underglow and a backlit wavy mirror", width: 1315, height: 1197 },
      { file: "bedroom-mural-04", alt: "Angled view of the bed and tree mural with tall two-tone curtains and a walnut wardrobe", width: 1315, height: 1197 },
      { file: "bedroom-mural-05", alt: "Bedroom view from the bed towards the curtains, a walnut wardrobe with lit open shelves and the TV wall", width: 1315, height: 1197 },
    ],
  },
  {
    slug: "sage-blush-bedroom",
    title: "Sage & Blush Bedroom",
    room: "bedroom",
    type: "residential",
    kind: "visualisation",
    summary: "Arched niches, a gold-line floral mural and sage green joinery.",
    brief:
      "A gentle, light-filled bedroom with soft curves. A backlit arched niche holds a floral mural drawn in gold line, beside an arched mirror over a sage vanity. A floating study desk, a sculpted wall relief and taupe wardrobes with long brass pulls keep the room calm and useful.",
    materials: ["Textured lime-plaster finish", "Sage green lacquer", "Light oak tops", "Brushed brass pulls", "Bouclé upholstery"],
    palette: ["#EDE3D6", "#D9C6B4", "#B9A395", "#9FAE9A", "#C79A5A"],
    renders: [
      { file: "bedroom-sage-03", alt: "Bedroom with an arched backlit niche holding a gold-line floral mural, an arched mirror over a sage vanity and a quilted pouffe", ...sq },
      { file: "bedroom-sage-01", alt: "Study corner with floating oak shelves on metal rails, a sage green desk, a sculpted drape-style wall relief and a flush door", ...sq },
      { file: "bedroom-sage-02", alt: "Taupe wardrobes with long brass handles, a flush door, a sage dresser with quilted pouffe and the end of the bed", ...sq },
    ],
  },
  {
    slug: "onyx-lounge-bar",
    title: "Onyx Lounge & Bar",
    room: "entertainment",
    type: "residential",
    kind: "visualisation",
    summary: "A coffered, glowing ceiling, backlit onyx and a bookmatched marble wall.",
    brief:
      "An evening space for films, music and friends. A deep coffered ceiling glows with hidden light. A bookmatched black marble wall sits between two backlit onyx panels, rust velvet chairs face a low marble table, and a lit bar shelf glows at the side.",
    materials: ["Bookmatched Nero marble", "Backlit onyx panels", "Coffered ceiling with cove lights", "Rust velvet upholstery", "Grey stone flooring"],
    palette: ["#2A2522", "#4E4540", "#8B7E74", "#9A3E1F", "#D8A15C"],
    renders: [
      { file: "lounge-onyx-01", room: "living", alt: "Lounge with a glowing coffered ceiling, a bookmatched black marble wall between backlit onyx panels, a grey sectional sofa and two rust velvet chairs", ...sq },
      { file: "lounge-bar-01", alt: "Entertainment room with a coffered lit ceiling, a TV on a walnut panel, rust velvet chairs, a black marble coffee table and a lit bar with stools", ...sq },
    ],
  },
  {
    slug: "executive-cabin",
    title: "Executive Cabin",
    room: "office",
    type: "commercial",
    kind: "visualisation",
    summary: "Walnut storage, warm strip lighting and a stone-topped desk.",
    brief:
      "A focused cabin for long working days. Walnut overhead storage and lit open shelves keep files close, a stone-topped desk anchors the room, and soft linear and cove lights keep the space warm rather than harsh.",
    materials: ["Walnut veneer storage", "Grey marble desk top", "Tan leather seating", "Bronze metal accents", "Linear and cove lighting"],
    palette: ["#E7E1DA", "#C59A72", "#6B4A30", "#7C7470", "#2E2A27"],
    renders: [
      { file: "office-cabin-01", alt: "Executive cabin with walnut overhead cabinets, lit open shelves, a marble-topped desk, tan leather chairs and curved display shelves", ...sq },
    ],
  },
  {
    slug: "arched-foyer",
    title: "Arched Foyer",
    room: "foyer",
    type: "commercial", // TODO: confirm residential or commercial
    kind: "visualisation",
    summary: "Bronze-framed arches, a crystal chandelier and a statement artwork.",
    brief:
      "A first impression with presence. Two bronze-framed arches flank a large textured artwork over a slim marble console. A crystal chandelier hangs in a dark, layered ceiling, and grey marble runs underfoot.",
    materials: ["Bronze arch frames", "Tinted mirror", "Grey marble flooring", "Crystal chandelier", "Fluted marble console"],
    palette: ["#ECE6DF", "#B3A79C", "#8B6A43", "#A23A1E", "#1B1917"],
    renders: [
      { file: "foyer-arch-01", alt: "Foyer with two bronze-framed arched openings, a large colourful artwork of two faces above a marble console, and a crystal chandelier", width: 1374, height: 1145 },
    ],
  },
];

export const allRenders = projects.flatMap((p) => p.renders.map((r) => ({ ...r, room: r.room ?? p.room, project: p })));

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export const renderSrc = (file: string) => `/renders/${file}.webp`;
export const lineSrc = (file: string) => `/lines/${file}.webp`;

/** Rooms that actually have renders — the explorer only shows these. */
export const roomsWithWork = (Object.keys(roomLabels) as Room[]).filter((r) => allRenders.some((x) => x.room === r));

export const materials = [
  { key: "nero-marble", name: "Nero marble", note: "Bookmatched, with gold-white veining", used: "onyx-lounge-bar" },
  { key: "backlit-onyx", name: "Backlit onyx", note: "Glows amber when lit from behind", used: "onyx-lounge-bar" },
  { key: "walnut", name: "Walnut veneer", note: "Warm, straight-grained, matte finish", used: "executive-cabin" },
  { key: "crema-marble", name: "Diana marble", note: "Soft beige with cloud veining", used: "tree-mural-bedroom" },
  { key: "linen-panel", name: "Linen panels", note: "Fabric-wrapped, soft to the touch", used: "linen-walnut-bedroom" },
  { key: "boucle", name: "Bouclé", note: "Looped, textured upholstery", used: "sage-blush-bedroom" },
  { key: "sage-lacquer", name: "Sage lacquer", note: "Muted green, satin finish", used: "sage-blush-bedroom" },
  { key: "rust-velvet", name: "Rust velvet", note: "Deep channel-tufted velvet", used: "onyx-lounge-bar" },
] as const;
