import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CircleAlert, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES, subscribeToItems } from "../services/itemService";
import MarketItemCard from "../components/market/MarketItemCard";
import MarketFilters from "../components/market/MarketFilters";
import MarketEmptyState from "../components/market/MarketEmptyState";
import { CardSkeleton } from "../components/Skeleton";

export default function MarketplacePage() {
  const { currentUser } = useAuth();
  const [category, setCategory] = useState("");
  // Type and search filter the live list on this device; category still filters the query
  const [type, setType] = useState("");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    const unsubscribe = subscribeToItems(
      {
        category: category || undefined,
      },
      (list) => {
        setItems(list);
        setLoading(false);
      },
      (err) => {
        console.error("Items listener error:", err);
        setError("Could not load listings.");
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [category]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (item) =>
        (!type || item.listingType === type) &&
        (!q || `${item.title} ${item.description || ""}`.toLowerCase().includes(q))
    );
  }, [items, type, search]);

  const filtered = Boolean(category || type || search.trim());

  function clearFilters() {
    setCategory("");
    setType("");
    setSearch("");
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Marketplace</h1>
          <p className="text-sm text-gray-500">
            Buy, sell and swap items around campus
          </p>
        </div>
        <Link
          to="/sell"
          className="flex items-center gap-1.5 rounded-lg bg-emerald-700 text-white px-4 py-2 text-sm font-medium hover:bg-emerald-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Sell an item
        </Link>
      </div>

      <div className="mb-6">
        <MarketFilters
          categories={CATEGORIES}
          category={category}
          onCategory={setCategory}
          type={type}
          onType={setType}
          search={search}
          onSearch={setSearch}
        />
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">
          <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" aria-label="Loading listings" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : visible.length === 0 ? (
        !error && <MarketEmptyState filtered={filtered} onClear={clearFilters} />
      ) : (
        <>
          <p className="tabular mb-3 text-sm text-gray-500" aria-live="polite">
            {visible.length} {visible.length === 1 ? "listing" : "listings"}
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((item) => (
                <motion.div
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                >
                  <MarketItemCard item={item} currentUid={currentUser.uid} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
