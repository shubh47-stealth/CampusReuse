// "I lost something" / "I found something" choice for the report form.
// A radio group with the same values as before ("lost" / "found").
import { HandHelping, SearchX } from "lucide-react";

const OPTIONS = [
  { value: "lost", label: "I lost something", hint: "Others can tell you if they find it", icon: SearchX },
  { value: "found", label: "I found something", hint: "Help it get back to its owner", icon: HandHelping },
];

export default function ReportTypePicker({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Report type</legend>
      <div className="grid grid-cols-2 gap-2">
        {OPTIONS.map(({ value: v, label, hint, icon: Icon }) => {
          const active = value === v;
          return (
            <label
              key={v}
              className={`flex cursor-pointer flex-col gap-1 rounded-lg border p-3 transition-[border-color,background-color,transform] duration-150 ease-out active:scale-[0.98] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 ${
                active ? "border-emerald-600 bg-emerald-50/70" : "border-gray-300 bg-white hover:border-gray-400"
              }`}
            >
              <input
                type="radio"
                name="reportType"
                value={v}
                checked={active}
                onChange={() => onChange(v)}
                className="sr-only"
              />
              <Icon className={`h-4 w-4 ${active ? "text-emerald-700" : "text-gray-500"}`} aria-hidden="true" />
              <span className={`text-sm font-medium ${active ? "text-emerald-900" : "text-gray-800"}`}>{label}</span>
              <span className="hidden text-xs text-gray-500 sm:block">{hint}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
