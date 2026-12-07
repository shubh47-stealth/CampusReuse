import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, Plus, Trash2, Undo2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { deleteItem, setItemStatus, subscribeToMyItems } from "../services/itemService";
import { useUndoQueue } from "../hooks/useUndoable";
import CategoryIcon from "../components/market/CategoryIcon";
import { priceInfo } from "../components/market/marketMeta";
import { Skeleton } from "../components/Skeleton";

const STATUS_STYLES = {
  active: "bg-emerald-50 text-emerald-700",
  reserved: "bg-amber-50 text-amber-700",
  sold: "bg-gray-100 text-gray-600",
};

const STATUS_LABELS = {
  active: "Active",
  reserved: "Reserved",
  sold: "Sold",
};

const priceLabel = (item) => priceInfo(item).label;

export default function MyListingsPage() {
  const { currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    return subscribeToMyItems(
      currentUser.uid,
      (list) => {
        setItems(list);
        setLoading(false);
      },
      (err) => {
        console.error("My items listener error:", err);
        setError("Could not load your listings.");
        setLoading(false);
      }
    );
  }, [currentUser.uid]);

  // "Sold" is final in the database, so it waits a few seconds with an Undo button first
  const soldQueue = useUndoQueue({ onError: () => setError("Could not update that listing.") });

  async function changeStatus(id, status) {
    setError("");
    try {
      await setItemStatus(id, status);
    } catch (err) {
      console.error(err);
      setError("Could not update that listing.");
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this listing?")) return;
    setError("");
    try {
      await deleteItem(id);
    } catch (err) {
      console.error(err);
      setError("Could not delete that listing.");
    }
  }

  const btn =
    "rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 px-3 py-1.5 hover:bg-gray-50 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]";
  const mainBtn =
    "rounded-lg bg-emerald-50 text-sm font-medium text-emerald-800 px-3 py-1.5 hover:bg-emerald-100 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]";

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My listings</h1>
          <p className="text-sm text-gray-500">
            Reserved and sold items are hidden from the marketplace
          </p>
        </div>
        <Link
          to="/sell"
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-700 text-white px-4 py-2 text-sm font-medium hover:bg-emerald-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Sell an item
        </Link>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div role="status" aria-label="Loading your listings" className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <Package className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold text-gray-900">You haven&rsquo;t listed anything yet</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">Sell, swap or give away something you no longer use.</p>
          <Link
            to="/sell"
            className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-emerald-800 active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Sell an item
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="bg-white rounded-2xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-4 flex flex-wrap items-center gap-4"
            >
              {item.imageUrl ? (
                <img src={item.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-50">
                  <CategoryIcon category={item.category} className="h-5 w-5 text-gray-400" strokeWidth={1.5} aria-hidden="true" />
                </span>
              )}

              <div className="min-w-[10rem] flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-semibold text-gray-900 truncate">{item.title}</h2>
                  <span className={`rounded-full text-xs font-medium px-2 py-0.5 ${STATUS_STYLES[item.status]}`}>
                    {STATUS_LABELS[item.status] || item.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">
                  {priceLabel(item)} · {item.category}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {item.status === "active" && (
                  <button onClick={() => changeStatus(item.id, "reserved")} className={btn}>
                    Reserve
                  </button>
                )}
                {item.status === "reserved" && (
                  <button onClick={() => changeStatus(item.id, "active")} className={btn}>
                    Relist
                  </button>
                )}
                {item.status !== "sold" &&
                  (soldQueue.pendingKeys.has(item.id) ? (
                    <button
                      onClick={() => soldQueue.cancel(item.id)}
                      className={`${btn} inline-flex items-center gap-1 border-emerald-600 text-emerald-800`}
                    >
                      <Undo2 className="h-4 w-4" aria-hidden="true" />
                      Undo sold
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setError("");
                        soldQueue.schedule(item.id, () => setItemStatus(item.id, "sold"));
                      }}
                      className={mainBtn}
                    >
                      Mark sold
                    </button>
                  ))}
                <button
                  onClick={() => remove(item.id)}
                  aria-label="Delete listing"
                  className="rounded-lg border border-gray-300 bg-white p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
