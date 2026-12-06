import { useEffect, useState } from "react";
import { ShieldCheck, Trash2, Check, Package, Search } from "lucide-react";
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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex gap-4">
      <div className="h-20 w-20 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
        {target?.imageUrl ? (
          <img src={target.imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Icon className="h-6 w-6 text-gray-300" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 break-words">{group.targetTitle}</h3>
          <span className="shrink-0 rounded-full bg-red-50 text-red-700 text-xs font-medium px-2 py-1">
            {group.flags.length} {group.flags.length === 1 ? "report" : "reports"}
          </span>
        </div>

        <p className="text-xs text-gray-400 mt-1">
          {kindLabel}
          {owner ? ` · posted by ${owner}` : ""}
          {target?.hostelBlock ? ` · ${target.hostelBlock}` : ""}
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
            <span key={reason} className="rounded-full bg-gray-100 text-gray-600 text-[11px] px-2 py-0.5">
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
              className="flex items-center gap-1 rounded-lg bg-red-600 text-white text-sm px-3 py-1.5 hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Remove
            </button>
          )}
          <button
            onClick={() => run(dismissFlags)}
            disabled={busy || target === undefined}
            className="flex items-center gap-1 rounded-lg border border-gray-300 text-sm px-3 py-1.5 hover:bg-gray-50 disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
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
        <p className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2">{error}</p>
      )}
      {loading && <p className="text-gray-500">Loading...</p>}
      {!loading && groups.length === 0 && !error && (
        <p className="text-gray-500">Nothing to review. All reports are handled.</p>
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

  if (loading) return <p className="max-w-3xl mx-auto p-6 text-gray-500">Loading...</p>;

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-gray-900">Not authorised</h1>
        <p className="text-gray-500 mt-1">This page is for moderators only.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
          <ShieldCheck className="h-6 w-6 text-emerald-600" />
          Moderation
        </h1>
        <p className="text-sm text-gray-500">
          Listings and reports that students have flagged, most reported first
        </p>
      </div>
      <FlagQueue adminUid={currentUser.uid} />
    </div>
  );
}