// Shared display helpers for marketplace listings: category icons, price labels and times.
import {
  Armchair,
  BookOpen,
  Dumbbell,
  Laptop,
  Package,
  PencilRuler,
  Shirt,
} from "lucide-react";

const CATEGORY_ICONS = {
  Books: BookOpen,
  Electronics: Laptop,
  Furniture: Armchair,
  Clothing: Shirt,
  Stationery: PencilRuler,
  Sports: Dumbbell,
  Other: Package,
};

export function categoryIcon(category) {
  return CATEGORY_ICONS[category] || Package;
}

// Listing-type filter options. "" means every type.
export const TYPE_FILTERS = [
  { value: "", label: "All" },
  { value: "sell", label: "For sale" },
  { value: "free", label: "Free" },
  { value: "swap", label: "Swap" },
];

const rupees = new Intl.NumberFormat("en-IN");

// Same rules as the original card: free and swap listings show a word, others a price.
export function priceInfo(item) {
  if (item.listingType === "free") return { kind: "free", label: "Free" };
  if (item.listingType === "swap") return { kind: "swap", label: "Swap" };
  return { kind: "sell", label: `₹${rupees.format(Number(item.price) || 0)}` };
}

// "just now", "5m ago", "3h ago", "2d ago", then a short date
export function timeAgo(createdAt) {
  if (!createdAt?.toMillis) return "just now";
  const diff = Date.now() - createdAt.toMillis();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(createdAt.toMillis()).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function initials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
