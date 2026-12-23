/**
 * ─────────────────────────────────────────────────────────────
 *  WALK-IN TOUR — the rooms you can "walk" between.
 *  Each stop is one render (a real camera view). Hotspots are placed in
 *  % of the image (x from the left, y from the top) and lead to another stop.
 *  To add a room: add a stop with its render and link to it from a hotspot.
 *
 *  Stops come from different projects; each one is labelled with its own
 *  project name and "3D visualisation".
 * ─────────────────────────────────────────────────────────────
 */

export type Hotspot = { x: number; y: number; to: string; label: string };
/** yaw: degrees around (0 = the panorama's centre, positive = to the right); pitch: degrees up/down. */
export type PanoHotspot = { yaw: number; pitch: number; to: string; label: string };
export type Stop = {
  id: string;
  file: string;
  room: string;
  project: string;
  w: number;
  h: number;
  hotspots: Hotspot[];
  /**
   * Optional 360° panorama for this room. Export an equirectangular (2:1) panorama
   * from your render software, save it as /public/pano/<name>.webp (or .jpg) and set:
   *   pano: { src: "/pano/<name>.webp", startYaw: 0, hotspots: [{ yaw: 90, pitch: -5, to: "lounge", label: "Lounge" }] }
   * The tour then shows this room in full 360°; without it, the flat render is used.
   */
  pano?: { src: string; startYaw?: number; hotspots: PanoHotspot[] };
};

const SQ = { w: 1254, h: 1254 };
const L = { w: 1375, h: 1144 };
const M = { w: 1315, h: 1197 };

export const START = "foyer";

export const stops: Stop[] = [
  {
    id: "foyer", file: "foyer-arch-01", room: "Entrance foyer", project: "arched-foyer", w: 1374, h: 1145,
    hotspots: [
      { x: 21, y: 52, to: "lounge", label: "Lounge" },
      { x: 79, y: 52, to: "master", label: "Master bedroom" },
      { x: 94, y: 46, to: "cabin", label: "Executive cabin" },
    ],
  },
  {
    id: "lounge", file: "lounge-onyx-01", room: "Lounge", project: "onyx-lounge-bar", ...SQ,
    hotspots: [
      { x: 90, y: 46, to: "bar", label: "Bar" },
      { x: 7, y: 56, to: "foyer", label: "Back to the foyer" },
    ],
  },
  {
    id: "bar", file: "lounge-bar-01", room: "Bar & media wall", project: "onyx-lounge-bar", ...SQ,
    hotspots: [
      { x: 8, y: 66, to: "lounge", label: "Lounge" },
      { x: 50, y: 92, to: "foyer", label: "Back to the foyer" },
    ],
  },
  {
    id: "master", file: "bedroom-mural-01", room: "Master bedroom", project: "tree-mural-bedroom", ...M,
    hotspots: [
      { x: 90, y: 42, to: "master-window", label: "Window side" },
      { x: 5, y: 32, to: "master-dresser", label: "Dresser & mirror" },
      { x: 50, y: 93, to: "foyer", label: "Back to the foyer" },
    ],
  },
  {
    id: "master-window", file: "bedroom-mural-04", room: "Master bedroom — window", project: "tree-mural-bedroom", ...M,
    hotspots: [
      { x: 92, y: 42, to: "master-wardrobe", label: "Wardrobe" },
      { x: 24, y: 64, to: "master", label: "Bed wall" },
    ],
  },
  {
    id: "master-wardrobe", file: "bedroom-mural-05", room: "Master bedroom — wardrobe", project: "tree-mural-bedroom", ...M,
    hotspots: [
      { x: 92, y: 46, to: "master-tv", label: "TV wall" },
      { x: 13, y: 64, to: "master-window", label: "Window side" },
    ],
  },
  {
    id: "master-tv", file: "bedroom-mural-03", room: "Master bedroom — TV wall", project: "tree-mural-bedroom", ...M,
    hotspots: [
      { x: 88, y: 32, to: "master-dresser", label: "Dresser & mirror" },
      { x: 50, y: 92, to: "master", label: "Bed wall" },
    ],
  },
  {
    id: "master-dresser", file: "bedroom-mural-02", room: "Master bedroom — dresser", project: "tree-mural-bedroom", w: 1314, h: 1197,
    hotspots: [
      { x: 76, y: 72, to: "master", label: "Bed wall" },
      { x: 6, y: 46, to: "master-tv", label: "TV wall" },
    ],
  },
  {
    id: "linen", file: "bedroom-linen-01", room: "Linen & walnut bedroom", project: "linen-walnut-bedroom", ...L,
    hotspots: [
      { x: 17, y: 46, to: "linen-wardrobe", label: "Wardrobe" },
      { x: 90, y: 46, to: "linen-corner", label: "Reading corner" },
      { x: 50, y: 93, to: "foyer", label: "Back to the foyer" },
    ],
  },
  {
    id: "linen-wardrobe", file: "bedroom-linen-02", room: "Linen bedroom — wardrobe", project: "linen-walnut-bedroom", ...L,
    hotspots: [
      { x: 12, y: 74, to: "linen-corner", label: "Reading corner" },
      { x: 76, y: 70, to: "linen", label: "Bed wall" },
    ],
  },
  {
    id: "linen-corner", file: "bedroom-linen-03", room: "Linen bedroom — reading corner", project: "linen-walnut-bedroom", ...L,
    hotspots: [
      { x: 80, y: 86, to: "linen", label: "Bed wall" },
      { x: 90, y: 44, to: "linen-wardrobe", label: "Wardrobe" },
    ],
  },
  {
    id: "sage", file: "bedroom-sage-03", room: "Sage & blush bedroom", project: "sage-blush-bedroom", ...SQ,
    hotspots: [
      { x: 22, y: 62, to: "sage-wardrobe", label: "Vanity & wardrobe" },
      { x: 91, y: 56, to: "sage-study", label: "Study corner" },
      { x: 50, y: 93, to: "foyer", label: "Back to the foyer" },
    ],
  },
  {
    id: "sage-study", file: "bedroom-sage-01", room: "Sage bedroom — study", project: "sage-blush-bedroom", ...SQ,
    hotspots: [
      { x: 88, y: 46, to: "sage-wardrobe", label: "Wardrobe" },
      { x: 50, y: 90, to: "sage", label: "Bed wall" },
    ],
  },
  {
    id: "sage-wardrobe", file: "bedroom-sage-02", room: "Sage bedroom — wardrobe", project: "sage-blush-bedroom", ...SQ,
    hotspots: [
      { x: 5, y: 60, to: "sage-study", label: "Study corner" },
      { x: 76, y: 74, to: "sage", label: "Bed wall" },
    ],
  },
  {
    id: "cabin", file: "office-cabin-01", room: "Executive cabin", project: "executive-cabin", ...SQ,
    hotspots: [{ x: 50, y: 93, to: "foyer", label: "Back to the foyer" }],
  },
];

/** Quick "jump to" list shown under the tour. */
export const tourRooms = [
  { id: "foyer", label: "Foyer" },
  { id: "lounge", label: "Lounge" },
  { id: "bar", label: "Bar" },
  { id: "master", label: "Master bedroom" },
  { id: "linen", label: "Linen bedroom" },
  { id: "sage", label: "Sage bedroom" },
  { id: "cabin", label: "Cabin" },
];

export const getStop = (id: string) => stops.find((s) => s.id === id) ?? stops[0];
