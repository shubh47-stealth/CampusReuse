// Renders the lucide icon for a listing category; extra props go to the icon
import { createElement } from "react";
import { categoryIcon } from "./marketMeta";

export default function CategoryIcon({ category, ...props }) {
  return createElement(categoryIcon(category), props);
}
