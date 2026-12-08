// Why a report might match: the score as a thin bar and the reasons as a short checklist.
// Reasons come from matchService ("Shared tags: id card, library", "Same category", ...).
import { Check } from "lucide-react";

export default function MatchEvidence({ score, reasons }) {
  const strong = score >= 60;
  return (
    <div className="mb-4 rounded-xl border border-gray-200 bg-gray-50/70 p-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-gray-900">
          <span className="tabular">{score}%</span> match
        </p>
        <p className="text-xs text-gray-500">{strong ? "Likely the same item" : "Worth a look"}</p>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-label="Match score"
      >
        <div
          className={`h-full rounded-full ${strong ? "bg-emerald-600" : "bg-emerald-400"}`}
          style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
        />
      </div>
      {reasons.length > 0 && (
        <ul className="mt-3 space-y-1">
          {reasons.map((r) => (
            <li key={r} className="flex items-start gap-1.5 text-xs text-gray-700">
              <Check className="mt-px h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
