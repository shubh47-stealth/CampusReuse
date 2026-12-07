// Filter bar for the marketplace: search box, listing-type switch and category chips.
import { LayoutGrid, Search, X } from "lucide-react";
import { motion } from "motion/react";
import CategoryIcon from "./CategoryIcon";
import { TYPE_FILTERS } from "./marketMeta";

const ease = [0.23, 1, 0.32, 1];

function Chip({ active, onClick, icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-[color,transform] duration-150 ease-out active:scale-[0.97] ${
        active ? "text-white" : "text-gray-600 hover:text-gray-900"
      }`}
    >
      {active && (
        <motion.span
          layoutId="cr-market-chip"
          transition={{ duration: 0.25, ease }}
          className="absolute inset-0 rounded-full bg-emerald-700"
        />
      )}
      {!active && <span className="absolute inset-0 rounded-full border border-gray-200 bg-white" />}
      {icon}
      <span className="relative">{children}</span>
    </button>
  );
}

export default function MarketFilters({
  categories,
  category,
  onCategory,
  type,
  onType,
  search,
  onSearch,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search listings"
            aria-label="Search listings"
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-9 text-sm placeholder:text-gray-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearch("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label="Listing type"
          className="inline-flex shrink-0 self-start rounded-lg border border-gray-200 bg-gray-100/80 p-0.5 sm:self-auto"
        >
          {TYPE_FILTERS.map((t) => {
            const active = type === t.value;
            return (
              <button
                key={t.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onType(t.value)}
                className={`relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                  active ? "text-gray-900" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="cr-market-type"
                    transition={{ duration: 0.22, ease }}
                    className="absolute inset-0 rounded-md bg-white shadow-sm"
                  />
                )}
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="group"
        aria-label="Category"
        className="cr-chip-scroll -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
      >
        <Chip active={category === ""} onClick={() => onCategory("")} icon={<LayoutGrid className="relative h-4 w-4" aria-hidden="true" />}>
          All
        </Chip>
        {categories.map((c) => (
          <Chip key={c} active={category === c} onClick={() => onCategory(c)} icon={<CategoryIcon category={c} className="relative h-4 w-4" aria-hidden="true" />}>
            {c}
          </Chip>
        ))}
      </div>
    </div>
  );
}
