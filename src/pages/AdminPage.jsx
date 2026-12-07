import { useEffect, useState } from "react";
import { Trash2, Check, Package, Search, ShieldCheck } from "lucide-react";
import { Skeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useIsAdmin } from "../hooks/useIsAdmin";
import {
  dismissFlags,
  getTarget,
  groupFlags,
  REASON_LABELS,
  removeTarget,
  subscribeToOpenFlags,
} from "../services/flagService";

function FlagGroupCard({ group, adminUid, onError }) {
  const [target, setTarget] = useState(undefined); // undefined = loading, null = already gone
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getTarget(group.targetType, group.targetId)
      .then((t) => !cancelled && setTarget(t))
      .catch((err) => {
        console.error(err);
        if (!cancelled) setTarget(null);
      });
    return () => {
      cancelled = true;
    };
  }, [group.targetType, group.targetId]);

  async function run(action) {
    setBusy(true);
    onError("");
    try {
      await action(group, adminUid);
    } catch (err) {
      console.error(err);
      onError("That did not work. Check your connection and the security rules.");
      setBusy(false);
    }
    // On success the live list drops this group, so there is nothing to reset
  }

  function handleRemove() {
    const kind = group.targetType === "item" ? "listing" : "report";
    if (!window.confirm(`Remove this ${kind} permanently?`)) return;
    run(removeTarget);
  }

  const kindLabel = group.targetType === "item" ? "Listing" : "Lost & Found report";
  const Icon = group.targetType === "item" ? Package : Search;
  const owner = target ? target.ownerName || target.reporterName : null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-4 flex gap-4">
      {target?.imageUrl ? (
        <img src={target.imageUrl} alt="" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-50">
          <Icon className="h-5 w-5 text-gray-400" strokeWidth={1.5} aria-hidden="true" />
        </span>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 break-words">{group.targetTitle}</h3>
          <span className="shrink-0 rounded-full bg-red-50 text-red-700 text-xs font-medium px-2 py-1">
            {group.flags.length} {group.flags.length === 1 ? "report" : "reports"}
          </span>
        </div>

        <p className="text-sm text-gray-500 mt-1">
          {kindLabel}
          {owner ? ` · posted by ${owner}` : ""}
        </p>

        {target?.description && (
          <p className="text-sm text-gray-600 mt-2 line-clamp-3">{target.description}</p>
        )}
        {target === null && (
          <p className="text-sm text-amber-700 mt-2">
            This was already deleted by its owner. You can just clear the reports.
          </p>
        )}

        <div className="flex flex-wrap gap-1 mt-2">
          {Object.entries(group.reasons).map(([reason, n]) => (
            <span key={reason} className="rounded-md bg-gray-100 text-gray-700 text-xs px-1.5 py-0.5">
              {REASON_LABELS[reason] || reason}
              {n > 1 ? ` ×${n}` : ""}
            </span>
          ))}
        </div>

        <div className="flex gap-2 mt-3">
          {target && (
            <button
              onClick={handleRemove}
              disabled={busy}
              className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-white text-sm font-medium text-red-700 px-3 py-1.5 hover:bg-red-50 disabled:opacity-50 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          )}
          <button
            onClick={() => run(dismissFlags)}
            disabled={busy || target === undefined}
            className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 px-3 py-1.5 hover:bg-gray-50 disabled:opacity-50 transition-[background-color,transform] duration-150 ease-out active:scale-[0.97]"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {target === null ? "Clear reports" : "Dismiss reports"}
          </button>
        </div>
      </div>
    </div>
  );
}

function FlagQueue({ adminUid }) {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    return subscribeToOpenFlags(
      (list) => {
        setFlags(list);
        setLoading(false);
      },
      (err) => {
        console.error("Flags listener error:", err);
        setError("Could not load reports.");
        setLoading(false);
      }
    );
  }, []);

  const groups = groupFlags(flags);

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2">{error}</p>
      )}
      {loading && (
        <div role="status" aria-label="Loading flagged items" className="space-y-4">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      )}
      {!loading && groups.length === 0 && !error && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <ShieldCheck className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold text-gray-900">Nothing to review</h2>
          <p className="mt-1 text-sm text-gray-500">All reports are handled</p>
        </div>
      )}
      <div className="space-y-4">
        {groups.map((g) => (
          <FlagGroupCard key={g.key} group={g} adminUid={adminUid} onError={setError} />
        ))}
      </div>
    </>
  );
}

export default function AdminPage() {
  const { currentUser } = useAuth();
  const { isAdmin, loading } = useIsAdmin(currentUser.uid);

  if (loading) {
    return (
      <div role="status" aria-label="Loading" className="max-w-3xl mx-auto p-6 space-y-4">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-semibold text-gray-900">Not authorised</h1>
        <p className="text-gray-500 mt-1">This page is for moderators only.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Moderation</h1>
        <p className="text-sm text-gray-500">
          Listings and reports that students have flagged, most reported first
        </p>
      </div>
      <FlagQueue adminUid={currentUser.uid} />
    </div>
  );
}
