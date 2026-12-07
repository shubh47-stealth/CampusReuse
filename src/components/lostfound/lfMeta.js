// Display helpers for Lost & Found reports: category icons and short dates.
import { Backpack, BookOpen, IdCard, KeyRound, Laptop, Package, Shirt } from "lucide-react";

const ICONS = {
  "ID / Cards": IdCard,
  Keys: KeyRound,
  Electronics: Laptop,
  Books: BookOpen,
  Clothing: Shirt,
  "Bottles & Bags": Backpack,
  Other: Package,
};

export function reportIcon(category) {
  return ICONS[category] || Package;
}

// "2026-12-07" -> "Dec 7"
export function shortDate(dateString) {
  if (!dateString) return "";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}
