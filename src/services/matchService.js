// Scores how likely a lost report and a found report describe the same item.
// Plain, explainable points (max 100), so students can see why something was suggested.

import { isValidPin, metresBetween } from "./geo";
import { NEARBY_METRES } from "../config/maps";

export const MATCH_THRESHOLD = 30;

const STOP_WORDS = new Set([
  "the", "and", "with", "for", "from", "that", "this", "was", "has", "have", "near",
  "left", "lost", "found", "some", "its", "are", "has", "our", "your", "one", "who",
]);

function wordSet(text) {
  const words = (text || "").toLowerCase().match(/[a-z0-9]+/g) || [];
  return new Set(words.filter((w) => w.length > 2 && !STOP_WORDS.has(w)));
}

function shared(a, b) {
  return [...a].filter((x) => b.has(x));
}

function daysBetween(dateA, dateB) {
  // dates are YYYY-MM-DD strings
  const a = new Date(`${dateA}T00:00:00`).getTime();
  const b = new Date(`${dateB}T00:00:00`).getTime();
  return Math.round((b - a) / 86400000);
}

/**
 * Compare two reports of opposite types.
 * Returns { score: 0-100, reasons: string[] }
 */
export function scoreMatch(a, b) {
  const lost = a.type === "lost" ? a : b;
  const found = a.type === "lost" ? b : a;
  let score = 0;
  const reasons = [];

  // An item found more than a day before it was lost can't be the same item
  if (lost.date && found.date && daysBetween(lost.date, found.date) < -1) {
    return { score: 0, reasons: [] };
  }

  // Shared AI tags: +15 each, up to 45
  const sharedTags = shared(new Set(a.tags || []), new Set(b.tags || []));
  if (sharedTags.length > 0) {
    score += Math.min(45, sharedTags.length * 15);
    reasons.push(`Shared tags: ${sharedTags.slice(0, 4).join(", ")}`);
  }

  // Shared words in title and details: +8 each, up to 25
  const wordsA = wordSet(`${a.title} ${a.description}`);
  const wordsB = wordSet(`${b.title} ${b.description}`);
  const sharedWords = shared(wordsA, wordsB).filter((w) => !sharedTags.includes(w));
  if (sharedWords.length > 0) {
    score += Math.min(25, sharedWords.length * 8);
    reasons.push(`Similar wording: ${sharedWords.slice(0, 4).join(", ")}`);
  }

  // Same category: +15
  if (a.category && a.category === b.category) {
    score += 15;
    reasons.push("Same category");
  }

  // Found on or shortly after the day it was lost (within 30 days): +10
  if (lost.date && found.date) {
    const gap = daysBetween(lost.date, found.date);
    if (gap >= 0 && gap <= 30) {
      score += 10;
      reasons.push(gap === 0 ? "Found the same day it was lost" : `Found ${gap} day${gap === 1 ? "" : "s"} after it was lost`);
    }
  }


  // Both pinned on the map within about 100 m: +10
  if (isValidPin(lost.pin) && isValidPin(found.pin)) {
    const metres = metresBetween(lost.pin, found.pin);
    if (metres <= NEARBY_METRES) {
      score += 10;
      reasons.push(`Pinned ${metres} m apart`);
    }
  }

  return { score: Math.min(100, score), reasons };
}

/** Best candidates first, hiding weak matches. */
export function rankMatches(report, candidates, limit = 6) {
  return candidates
    .filter((c) => c.id !== report.id && c.type !== report.type)
    .map((c) => ({ report: c, ...scoreMatch(report, c) }))
    .filter((m) => m.score >= MATCH_THRESHOLD)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit);
}
