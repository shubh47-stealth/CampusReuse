import { useState } from "react";
import { Flag } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createFlag, FLAG_REASONS } from "../services/flagService";

// "Report" link for a listing or report someone else posted.
// targetType: 'item' | 'report'; target: { id, title, ownerId }
export default function FlagButton({ targetType, target }) {
  const { currentUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function submit() {
    if (!reason) return;
    setBusy(true);
    setMessage("");
    try {
      await createFlag(currentUser, targetType, target, reason);
      setDone(true);
      setOpen(false);
      setMessage("Thanks, an admin will take a look.");
    } catch (err) {
      if (err.code === "permission-denied") {
        // The id is fixed per student and target, so this means they already reported it
        setDone(true);
        setOpen(false);
        setMessage("You have already reported this.");
      } else {
        console.error(err);
        setMessage("Could not send the report. Try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return <p className="mt-2 text-xs text-gray-500">{message}</p>;
  }

  return (
    <div className="mt-2">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="-my-2 flex items-center gap-1 py-2 text-xs text-gray-400 hover:text-red-600"
        >
          <Flag className="h-3 w-3" />
          Report
        </button>
      ) : (
        <div className="rounded-lg border border-gray-200 p-3 text-sm">
          <p className="font-medium text-gray-700 mb-2">Why are you reporting this?</p>
          <div className="space-y-1">
            {FLAG_REASONS.map((r) => (
              <label key={r.value} className="flex items-center gap-2 text-gray-600">
                <input
                  type="radio"
                  name={`flag-${targetType}-${target.id}`}
                  value={r.value}
                  checked={reason === r.value}
                  onChange={() => setReason(r.value)}
                />
                {r.label}
              </label>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              onClick={submit}
              disabled={!reason || busy}
              className="rounded-lg bg-red-600 text-white text-xs px-3 py-1.5 hover:bg-red-700 disabled:opacity-50"
            >
              {busy ? "Sending..." : "Send report"}
            </button>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg border border-gray-300 text-xs px-3 py-1.5 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
          {message && <p className="mt-2 text-xs text-red-600">{message}</p>}
        </div>
      )}
    </div>
  );
}