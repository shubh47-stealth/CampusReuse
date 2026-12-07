// Shown instead of the 3D campus when the browser has no WebGL.
// Same spots, as a quiet arrangement of item icons the chips still control.
import { SPOTS } from "./spots";

const LAYOUT = [
  { left: "58%", top: "20%" },
  { left: "78%", top: "32%" },
  { left: "64%", top: "48%" },
  { left: "84%", top: "60%" },
  { left: "70%", top: "70%" },
];

export default function SceneFallback({ focus, onSelect }) {
  return (
    <div className="absolute inset-0 bg-emerald-50">
      {SPOTS.map((s, i) => {
        const Icon = s.icon;
        const active = focus === s.id;
        return (
          <button
            key={s.id}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onSelect(s.id)}
            style={LAYOUT[i]}
            className={`absolute flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border bg-white shadow-[0_10px_24px_-12px_rgba(6,78,59,0.3)] transition-transform duration-200 max-md:hidden ${
              active ? "scale-110 border-emerald-300 text-emerald-700" : "border-gray-200 text-emerald-600"
            }`}
          >
            <Icon className="h-8 w-8" strokeWidth={1.5} />
          </button>
        );
      })}
    </div>
  );
}
