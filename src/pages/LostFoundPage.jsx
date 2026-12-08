import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleAlert, List, Map as MapIcon, Plus, Search, SearchX, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { subscribeToReports } from "../services/lostFoundService";
import LostFoundCard from "../components/lostfound/LostFoundCard";
import { CardSkeleton } from "../components/Skeleton";
import ReportsMap from "../components/maps/ReportsMap";

// Every word typed must appear somewhere in the report (case-insensitive)
function makeMatcher(queryText) {
  const terms = queryText.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return () => true;
  return (report) => {
    const haystack = [report.title, report.description, report.category, report.location]
      .join(" ")
      .toLowerCase();
    return terms.every((t) => haystack.includes(t));
  };
}

export default function LostFoundPage() {
  const { currentUser } = useAuth();
  // ?tab=found opens the Found tab (used after posting a found report)
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("tab") === "found" ? "found" : "lost"); // "lost" | "found"
  const [search, setSearch] = useState("");
  const [view, setView] = useState(searchParams.get("view") === "map" ? "map" : "list"); // "list" | "map"
  const [lost, setLost] = useState(null); // null = still loading
  const [found, setFound] = useState(null);
  const [error, setError] = useState("");

  // Listen to both sections so a search can look in the other one too
  useEffect(() => {
    setLost(null);
    setFound(null);
    setError("");

    const onError = (err) => {
      console.error("Reports listener error:", err);
      setError("Could not load reports.");
    };

    const unsubLost = subscribeToReports({ type: "lost" }, setLost, onError);
    const unsubFound = subscribeToReports({ type: "found" }, setFound, onError);

    return () => {
      unsubLost();
      unsubFound();
    };
  }, []);

  const matches = makeMatcher(search);
  const searching = search.trim().length > 0;

  const filteredLost = lost ? lost.filter(matches) : null;
  const filteredFound = found ? found.filter(matches) : null;

  const current = tab === "lost" ? filteredLost : filteredFound;
  const otherTab = tab === "lost" ? "found" : "lost";
  const otherList = tab === "lost" ? filteredFound : filteredLost;
  const otherCount = otherList ? otherList.length : 0;

  const tabButton = (value, label, list) => {
    const active = tab === value;
    return (
      <button
        type="button"
        role="tab"
        aria-selected={active}
        onClick={() => setTab(value)}
        className={`relative rounded-md px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
          active ? "text-gray-900" : "text-gray-500 hover:text-gray-800"
        }`}
      >
        {active && (
          <motion.span
            layoutId="cr-lf-tab"
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            className="absolute inset-0 rounded-md bg-white shadow-sm"
          />
        )}
        <span className="relative">
          {label}
          {list && <span className="tabular ml-1.5 text-gray-400">{list.length}</span>}
        </span>
      </button>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Lost &amp; Found</h1>
          <p className="text-sm text-gray-500">Help items find their way back to their owners</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-gray-200 bg-gray-100/80 p-0.5" role="group" aria-label="View">
            {[
              ["list", "List", List],
              ["map", "Map", MapIcon],
            ].map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-150 ${
                  view === value ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <Link
            to="/lost-found/new"
            className="flex items-center gap-1.5 rounded-lg bg-emerald-700 text-white px-4 py-2 text-sm font-medium hover:bg-emerald-800 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Report an item
          </Link>
        </div>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div
        role="tablist"
        aria-label="Report type"
        hidden={view === "map"}
        className="inline-flex shrink-0 self-start rounded-lg border border-gray-200 bg-gray-100/80 p-0.5 sm:order-2 sm:self-auto"
      >
        {tabButton("lost", "Lost", filteredLost)}
        {tabButton("found", "Found", filteredFound)}
      </div>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" aria-hidden="true" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by item, colour or place"
          aria-label="Search lost and found reports"
          className="w-full rounded-lg border border-gray-300 bg-white pl-9 pr-9 py-2 text-sm placeholder:text-gray-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        {searching && (
          <button
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">
          <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {view === "map" ? (
        <ReportsMap lost={filteredLost} found={filteredFound} currentUid={currentUser.uid} />
      ) : current === null ? (
        <div role="status" aria-label="Loading reports" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : current.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            {searching ? (
              <SearchX className="h-6 w-6 text-emerald-700" aria-hidden="true" />
            ) : (
              <Search className="h-6 w-6 text-emerald-700" aria-hidden="true" />
            )}
          </span>
          {searching ? (
            <>
              <h2 className="mt-4 font-semibold text-gray-900">
                No {tab} reports match &ldquo;{search.trim()}&rdquo;
              </h2>
              {otherCount > 0 ? (
                <button
                  onClick={() => setTab(otherTab)}
                  className="mt-4 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-[background-color,transform] duration-150 ease-out hover:bg-gray-50 active:scale-[0.97]"
                >
                  See {otherCount} match{otherCount === 1 ? "" : "es"} in {otherTab === "found" ? "Found" : "Lost"}
                </button>
              ) : (
                <p className="mt-1 text-sm text-gray-500">Try a colour, a brand or the place it was</p>
              )}
            </>
          ) : (
            <>
              <h2 className="mt-4 font-semibold text-gray-900">
                {tab === "lost" ? "Nothing reported lost right now" : "Nothing reported found right now"}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-gray-500">
                {tab === "lost"
                  ? "If you lose something on campus, post it here so whoever finds it can reach you."
                  : "Found something that isn't yours? Post it here and the owner can claim it."}
              </p>
              <Link
                to="/lost-found/new"
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-emerald-800 active:scale-[0.97]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Report an item
              </Link>
            </>
          )}
        </div>
      ) : (
        // keyed by tab so switching Lost/Found crossfades the list; a card that's marked
        // returned shrinks away and the rest close the gap
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {current.map((report) => (
              <motion.div
                key={report.id}
                layout
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18, ease: "easeIn" } }}
                transition={{ layout: { duration: 0.3, ease: [0.23, 1, 0.32, 1] } }}
              >
                <LostFoundCard report={report} currentUid={currentUser.uid} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
