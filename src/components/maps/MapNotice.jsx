// Shown in place of a map while it loads, or when it can't be shown.
import { MapPinOff, Map as MapIcon } from "lucide-react";

const TEXT = {
  loading: "Loading map…",
  error: "The map couldn't load. Check your connection and try again.",
};

export default function MapNotice({ status, className = "" }) {
  const Icon = status === "loading" ? MapIcon : MapPinOff;
  return (
    <div
      role={status === "loading" ? "status" : undefined}
      className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-gray-100 px-6 text-center text-sm text-gray-500 ${className}`}
    >
      <Icon className={`h-5 w-5 ${status === "loading" ? "animate-pulse" : ""}`} aria-hidden="true" />
      {TEXT[status]}
    </div>
  );
}
