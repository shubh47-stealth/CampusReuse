// Lucide icon for a Lost & Found category; extra props go to the icon
import { createElement } from "react";
import { reportIcon } from "./lfMeta";

export default function ReportIcon({ category, ...props }) {
  return createElement(reportIcon(category), props);
}
