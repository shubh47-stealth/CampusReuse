import { useEffect, useState } from "react";
import { Recycle, HandHeart, ShoppingBag, SearchCheck, RefreshCw } from "lucide-react";
import { loadImpact } from "../services/impactService";

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Icon className="h-4 w-4 text-emerald-600" />
        {label}
      </div>
      <div className="mt-2 text-3xl font-bold text-gray-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-gray-400">{hint}</div>}
    </div>
  );
}

function BarList({ title, rows, empty }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="font-semibold text-gray-900 mb-3">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-400">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.name} className="text-sm">
              <div className="flex justify-between text-gray-600 mb-1">
                <span>{r.name}</span>
                <span className="font-medium text-gray-900">{r.value}</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100">
                <div
                  className="h-2 rounded-full bg-emerald-500"
                  style={{ width: `${(r.value / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ImpactPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      setData(await loadImpact());
    } catch (err) {
      console.error("Impact load failed:", err);
      setError("Could not load the impact numbers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  const free = data ? data.byListingType.free : 0;
  const swap = data ? data.byListingType.swap : 0;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campus impact</h1>
          <p className="text-sm text-gray-500">
            What students have kept in use and returned to their owners
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-1 rounded-lg border border-gray-300 text-sm px-3 py-1.5 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2">{error}</p>
      )}

      {!data && loading && <p className="text-gray-500">Loading...</p>}

      {data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Recycle}
              label="Items reused"
              value={data.itemsReused}
              hint="Sold, given away or swapped"
            />
            <StatCard
              icon={HandHeart}
              label="Free or swapped"
              value={free + swap}
              hint={`${free} free, ${swap} swapped`}
            />
            <StatCard
              icon={SearchCheck}
              label="Returned to owners"
              value={data.itemsReturned}
              hint="Lost items found again"
            />
            <StatCard
              icon={ShoppingBag}
              label="Available right now"
              value={data.activeItems}
              hint={`${data.openLost} lost, ${data.openFound} found reports open`}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <BarList
              title="Reused items by category"
              rows={data.byCategory}
              empty="Nothing marked as sold yet."
            />
            <BarList
              title="Lost items returned, by category"
              rows={data.returnsByCategory}
              empty="Nothing returned yet."
            />
          </div>
        </div>
      )}
    </div>
  );
}
