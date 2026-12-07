// "My reports": every Lost & Found report this student posted, open and returned,
// with how many possible matches each open report has and how many are new.
import { useState } from "react";
import { Link } from "react-router-dom";
import { LayoutGroup, motion } from "motion/react";
import NewBadge from "../components/motion/NewBadge";
import { CircleAlert, MapPin, Plus, Search, Sparkles, Trash2, Undo2 } from "lucide-react";
import { deleteReport, markReturned } from "../services/lostFoundService";
import { useMatchAlerts } from "../components/matches/matchAlertsContext";
import { useUndoQueue } from "../hooks/useUndoable";
import { Skeleton } from "../components/Skeleton";

const btn =
  "rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-[background-color,transform] duration-150 ease-out hover:bg-gray-50 active:scale-[0.97]";

function formatDate(dateString) {
  if (!dateString) return "";
  return new Date(`${dateString}T00:00:00`).toLocaleDateString([], { day: "numeric", month: "short" });
}

function ReportRow({ report, matches, fresh, pending, onReturned, onUndo, onDelete }) {
  const isLost = report.type === "lost";
  const open = report.status === "open";
  return (
    // layoutId lets the row glide into the Returned group once its undo window ends
    <motion.li
      layout="position"
      layoutId={`my-report-${report.id}`}
      transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
      className="flex flex-wrap items-center gap-4 rounded-2xl border border-gray-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
        {report.imageUrl ? (
          <img src={report.imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Search className="h-6 w-6 text-gray-300" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-[10rem] flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="truncate font-semibold text-gray-900">{report.title}</h2>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              isLost ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {isLost ? "Lost" : "Found"}
          </span>
          {!open && (
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">Returned</span>
          )}
        </div>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
          <span>
            {report.category} · {formatDate(report.date)}
          </span>
          {report.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {report.location}
            </span>
          )}
        </p>
        {open && (
          <Link
            to={`/lost-found/matches/${report.id}`}
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:underline"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {matches === undefined
              ? "Find possible matches"
              : matches === 0
                ? "No matches yet"
                : `${matches} possible match${matches === 1 ? "" : "es"}`}
            <NewBadge count={fresh} />
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2">
        {open &&
          (pending ? (
            <button onClick={onUndo} className={`${btn} inline-flex items-center gap-1 border-emerald-600 text-emerald-800`}>
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              Undo returned
            </button>
          ) : (
            <button onClick={onReturned} className={btn}>
              Mark returned
            </button>
          ))}
        <button
          onClick={onDelete}
          aria-label="Delete report"
          className="rounded-lg border border-gray-300 p-2 text-gray-500 transition-[background-color,color,transform] duration-150 ease-out hover:bg-red-50 hover:text-red-600 active:scale-[0.97]"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </motion.li>
  );
}

export default function MyReportsPage() {
  const { ready, myReports, matchesByReport, newByReport } = useMatchAlerts();
  const [error, setError] = useState("");
  // "Returned" is final in the database, so it waits a few seconds with an Undo button first
  const returnQueue = useUndoQueue({ onError: () => setError("Could not update that report.") });

  async function remove(id) {
    if (!window.confirm("Delete this report?")) return;
    setError("");
    try {
      await deleteReport(id);
    } catch (err) {
      console.error(err);
      setError("Could not delete that report.");
    }
  }

  const open = myReports.filter((r) => r.status === "open");
  const closed = myReports.filter((r) => r.status !== "open");

  const row = (r) => (
    <ReportRow
      key={r.id}
      report={r}
      matches={matchesByReport[r.id]?.length}
      fresh={newByReport[r.id] || 0}
      pending={returnQueue.pendingKeys.has(r.id)}
      onReturned={() => {
        setError("");
        returnQueue.schedule(r.id, () => markReturned(r.id));
      }}
      onUndo={() => returnQueue.cancel(r.id)}
      onDelete={() => remove(r.id)}
    />
  );

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">My reports</h1>
          <p className="text-sm text-gray-500">Things you lost or found, and their possible matches</p>
        </div>
        <Link
          to="/lost-found/new"
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-150 ease-out hover:bg-emerald-800 active:scale-[0.97]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Report an item
        </Link>
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {!ready ? (
        <div role="status" aria-label="Loading your reports" className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : myReports.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <Search className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold text-gray-900">No reports yet</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Lost something, or found something that isn&rsquo;t yours? Post it and we&rsquo;ll look for matches.
          </p>
        </div>
      ) : (
        <LayoutGroup>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="space-y-8">
          {open.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-gray-700">Open ({open.length})</h2>
              <ul className="space-y-3">{open.map(row)}</ul>
            </section>
          )}
          {closed.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm font-semibold text-gray-700">Returned ({closed.length})</h2>
              <ul className="space-y-3">{closed.map(row)}</ul>
            </section>
          )}
        </motion.div>
        </LayoutGroup>
      )}
    </div>
  );
}
