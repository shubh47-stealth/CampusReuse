import CountUp from "../components/motion/CountUp";
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { loadImpact } from "../services/impactService";
import { Skeleton } from "../components/Skeleton";

// A plain stat: label, number and what it counts. No icon tiles.
function Stat({ label, value, hint }) {
  return (
    <div className="px-5 py-4">
      <p className="text-sm text-gray-600">{label}</p>
      <p className="tabular mt-1 text-3xl font-semibold text-gray-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

// Ranked list with thin bars. Only the leading category gets the accent.
function BarList({ title, rows, empty }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <section className="rounded-2xl border border-gray-200/80 bg-white p-5">
      <h2 className="mb-4 font-semibold text-gray-900">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-500">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li key={r.name} className="text-sm">
              <div className="mb-1.5 flex justify-between gap-3">
                <span className={i === 0 ? "font-medium text-gray-900" : "text-gray-600"}>{r.name}</span>
                <span className="tabular font-medium text-gray-900">{r.value}</span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-100">
                <div
                  className={`h-1.5 rounded-full ${i === 0 ? "bg-emerald-600" : "bg-gray-300"}`}
                  style={{ width: `${Math.max(3, (r.value / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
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
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Campus impact</h1>
          <p className="text-sm text-gray-500">
            What students have kept in use and returned to their owners
          </p>
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 px-3 py-1.5 hover:bg-gray-50 disabled:opacity-60 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2">{error}</p>
      )}

      {!data && loading && (
        <div role="status" aria-label="Loading impact" className="space-y-4">
          <Skeleton className="h-40 rounded-2xl" />
          <div className="grid gap-4 md:grid-cols-2">
            <Skeleton className="h-56 rounded-2xl" />
            <Skeleton className="h-56 rounded-2xl" />
          </div>
        </div>
      )}

      {data && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            {/* The headline figure */}
            <section className="rounded-2xl border border-gray-200/80 bg-white p-6">
              <p className="text-sm text-gray-600">Items kept in use</p>
              <p className="tabular mt-2 text-6xl font-semibold leading-none text-emerald-700">
                <CountUp value={data.itemsReused} />
              </p>
              <p className="mt-3 max-w-xs text-sm text-gray-600">
                Sold, given away or swapped between students instead of being thrown out
              </p>
            </section>

            <section className="grid divide-y divide-gray-100 rounded-2xl border border-gray-200/80 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <Stat label="Free or swapped" value={free + swap} hint={`${free} free, ${swap} swapped`} />
              <Stat label="Returned to owners" value={data.itemsReturned} hint="Lost items found again" />
              <Stat
                label="Available right now"
                value={data.activeItems}
                hint={`${data.openLost} lost, ${data.openFound} found reports open`}
              />
            </section>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <BarList
              title="Reused items by category"
              rows={data.byCategory}
              empty="Nothing marked as sold yet"
            />
            <BarList
              title="Lost items returned, by category"
              rows={data.returnsByCategory}
              empty="Nothing returned yet"
            />
          </div>
        </div>
      )}
    </div>
  );
}
