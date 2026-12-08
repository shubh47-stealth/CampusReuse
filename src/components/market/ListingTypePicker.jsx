// Three-way choice for a new listing: sell, give away free or swap.
// A radio group, so it keeps keyboard support (arrow keys) and the same values as the old select.
import { ArrowLeftRight, Gift, Tag } from "lucide-react";

const OPTIONS = [
  { value: "sell", label: "Sell", hint: "Set a price", icon: Tag },
  { value: "free", label: "Give away", hint: "Free to a good home", icon: Gift },
  { value: "swap", label: "Swap", hint: "Trade for something", icon: ArrowLeftRight },
];

export default function ListingTypePicker({ value, onChange }) {
  return (
    <fieldset>
      <legend className="block text-sm font-medium text-gray-700 mb-1">Type</legend>
      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map(({ value: v, label, hint, icon: Icon }) => {
          const active = value === v;
          return (
            <label
              key={v}
              className={`relative flex cursor-pointer flex-col gap-1 rounded-lg border p-3 transition-[border-color,background-color,transform] duration-150 ease-out active:scale-[0.98] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 ${
                active
                  ? "border-emerald-600 bg-emerald-50/70"
                  : "border-gray-300 bg-white hover:border-gray-400"
              }`}
            >
              <input
                type="radio"
                name="listingType"
                value={v}
                checked={active}
                onChange={() => onChange(v)}
                className="sr-only"
              />
              <Icon className={`h-4 w-4 ${active ? "text-emerald-700" : "text-gray-500"}`} aria-hidden="true" />
              <span className={`text-sm font-medium ${active ? "text-emerald-900" : "text-gray-800"}`}>
                {label}
              </span>
              <span className="hidden text-xs text-gray-500 sm:block">{hint}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
