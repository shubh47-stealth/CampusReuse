// Data for the landing page's 3D campus: which CampusReuse items float where,
// and the "spots" (chips + cards) that group them. Categories mirror
// CATEGORIES in services/itemService.js and LF_CATEGORIES in services/lostFoundService.js.
import { BookOpen, Headphones, IdCard, Backpack, Shirt } from "lucide-react";

// Grid spacing of the campus blocks, in world units
export const CELL = 1.35;

// Each item sits on a rooftop pad at grid cell [i, j] and floats `lift` above it.
export const ITEMS = [
  { id: "books", spot: "books", cell: [-1, 1], lift: 1.25, scale: 1.05 },
  { id: "pencil", spot: "books", cell: [-2, -1], lift: 1.35, scale: 1 },
  { id: "headphones", spot: "electronics", cell: [2, -2], lift: 1.4, scale: 1 },
  { id: "charger", spot: "electronics", cell: [4, -1], lift: 1.2, scale: 1 },
  { id: "idcard", spot: "idkeys", cell: [1, 2], lift: 1.35, scale: 1.05 },
  { id: "keys", spot: "idkeys", cell: [3, 4], lift: 1.15, scale: 1 },
  { id: "bottle", spot: "bags", cell: [5, 1], lift: 1.1, scale: 1 },
  { id: "backpack", spot: "bags", cell: [5, 3], lift: 1.2, scale: 1 },
  { id: "tee", spot: "clothing", cell: [0, -4], lift: 1.3, scale: 1 },
  { id: "watch", spot: "clothing", cell: [2, -5], lift: 1.3, scale: 1 },
];

export const SPOTS = [
  {
    id: "books",
    label: "Textbooks & notes",
    icon: BookOpen,
    where: "Marketplace",
    body: "Last semester's textbooks, lab manuals and notes, passed on by seniors who have finished the course.",
    modes: ["Sell", "Swap", "Free"],
  },
  {
    id: "electronics",
    label: "Electronics",
    icon: Headphones,
    where: "Marketplace and Lost & Found",
    body: "Calculators, headphones, chargers and desk lamps. Buy from someone down the corridor, or get your lost charger back.",
    modes: ["Sell", "Swap", "Report lost"],
  },
  {
    id: "idkeys",
    label: "ID cards & keys",
    icon: IdCard,
    where: "Lost & Found",
    body: "Found an ID card near the canteen? Report it in a minute and CampusReuse suggests whose it might be.",
    modes: ["Report found", "Find matches"],
  },
  {
    id: "bags",
    label: "Bottles & bags",
    icon: Backpack,
    where: "Lost & Found",
    body: "Left your bottle in the lab or your bag in the library? Say where you last saw it, and whoever finds it can message you.",
    modes: ["Report lost", "Message finder"],
  },
  {
    id: "clothing",
    label: "Clothing & accessories",
    icon: Shirt,
    where: "Marketplace and Lost & Found",
    body: "Hoodies, lab coats, sports kit and watches. Pass on what you have outgrown, or find the jacket you left after practice.",
    modes: ["Sell", "Free", "Report lost"],
  },
];

export function cellToWorld([i, j]) {
  return [i * CELL, j * CELL];
}

// Rooftop height of the pad under each item (kept low so items read clearly)
export const PAD_HEIGHT = 1.2;

// Centre point of a spot's items, used as the camera's focus target
export function spotCenter(spotId) {
  const items = ITEMS.filter((it) => it.spot === spotId);
  let x = 0;
  let y = 0;
  let z = 0;
  for (const it of items) {
    const [wx, wz] = cellToWorld(it.cell);
    x += wx;
    z += wz;
    y += PAD_HEIGHT + it.lift;
  }
  return [x / items.length, y / items.length, z / items.length];
}
