import {
  collection,
  getCountFromServer,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase/config";

// Turn the list of impact events into the numbers shown on the Impact page.
// Each event is { kind: 'item' | 'return', category, hostelBlock, listingType? }.
export function summarizeImpact(events) {
  const count = (map, key) => {
    if (!key) return;
    map[key] = (map[key] || 0) + 1;
  };

  const byCategory = {};
  const byHostel = {};
  const byListingType = { sell: 0, free: 0, swap: 0 };
  let itemsReused = 0;
  let itemsReturned = 0;

  for (const e of events) {
    if (e.kind === "item") {
      itemsReused += 1;
      count(byCategory, e.category);
      if (e.listingType in byListingType) byListingType[e.listingType] += 1;
    } else if (e.kind === "return") {
      itemsReturned += 1;
    } else {
      continue;
    }
    count(byHostel, e.hostelBlock);
  }

  const toSorted = (map) =>
    Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

  return {
    itemsReused,
    itemsReturned,
    byCategory: toSorted(byCategory),
    byHostel: toSorted(byHostel),
    byListingType,
  };
}

// Totals from finished events (kept forever) plus live counts of what is open right now.
export async function loadImpact() {
  const open = (name, ...rules) =>
    getCountFromServer(query(collection(db, name), ...rules));

  const [eventsSnap, activeItems, openLost, openFound] = await Promise.all([
    getDocs(collection(db, "impact")),
    open("items", where("status", "==", "active")),
    open("lostFound", where("status", "==", "open"), where("type", "==", "lost")),
    open("lostFound", where("status", "==", "open"), where("type", "==", "found")),
  ]);

  return {
    ...summarizeImpact(eventsSnap.docs.map((d) => d.data())),
    activeItems: activeItems.data().count,
    openLost: openLost.data().count,
    openFound: openFound.data().count,
  };
}