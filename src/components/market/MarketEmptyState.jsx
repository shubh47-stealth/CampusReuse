// Empty states for the marketplace: nothing listed yet, or nothing matching the filters.
import { Link } from "react-router-dom";
import { Plus, SearchX, Store } from "lucide-react";

export default function MarketEmptyState({ filtered, onClear }) {
  const Icon = filtered ? SearchX : Store;
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
        <Icon className="h-6 w-6 text-emerald-700" aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-semibold text-gray-900">
        {filtered ? "No listings match" : "No items here yet"}
      </h2>
      <p className="mt-1 max-w-sm text-sm text-gray-500">
        {filtered
          ? "Try another category or a shorter search."
          : "Books, gadgets, furniture: anything you no longer need can help someone else on campus."}
      </p>
      {filtered ? (
        <button
          type="button"
          onClick={onClear}
          className="mt-5 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-[background-color,transform] duration-150 ease-out hover:bg-gray-50 active:scale-[0.97]"
        >
          Clear filters
        </button>
      ) : (
        <Link
          to="/sell"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-emerald-800 active:scale-[0.97]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Be the first to list something
        </Link>
      )}
    </div>
  );
}
