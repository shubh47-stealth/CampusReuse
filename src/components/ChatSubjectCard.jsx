// Pinned card at the top of a chat showing the listing or report it's about,
// plus a suggested first message when the conversation is empty.
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, MapPin, Package, Search } from "lucide-react";
import { getChatSubject } from "../services/chatContextService";

const rupees = new Intl.NumberFormat("en-IN");

function describe(kind, s) {
  if (kind === "item") {
    const price =
      s.listingType === "free" ? "Free" : s.listingType === "swap" ? "Swap" : `₹${rupees.format(Number(s.price) || 0)}`;
    return {
      badge: price,
      meta: `${s.category} · listed by ${s.ownerName}`,
      suggestion: `Hi! Is your "${s.title}" still available?`,
      live: s.status === "active",
      closedText: s.status === "sold" ? "Sold" : "Not available",
    };
  }
  const lost = s.type === "lost";
  return {
    badge: lost ? "Lost" : "Found",
    meta: s.location ? s.location : s.category,
    suggestion: lost
      ? `Hi! I think I found the "${s.title}" you reported lost.`
      : `Hi! I think the "${s.title}" you found is mine.`,
    live: s.status === "open",
    closedText: "Returned",
  };
}

export default function ChatSubjectCard({ kind, id, showSuggestion, onSuggest, onLoaded }) {
  const [state, setState] = useState({ key: null, subject: null, missing: false });
  const key = `${kind}:${id}`;

  // Tell the page the title once loaded, so the inbox can show what the chat is about
  const onLoadedRef = useRef(onLoaded);
  useEffect(() => {
    onLoadedRef.current = onLoaded;
  });

  useEffect(() => {
    let cancelled = false;
    getChatSubject(kind, id)
      .then((s) => {
        if (cancelled) return;
        setState({ key, subject: s, missing: !s });
        if (s?.title) onLoadedRef.current?.(s.title);
      })
      .catch(() => !cancelled && setState({ key, subject: null, missing: true }));
    return () => {
      cancelled = true;
    };
  }, [kind, id, key]);

  if (state.key !== key) {
    return <div aria-hidden="true" className="cr-skeleton mx-4 mt-3 h-[60px] rounded-xl" />;
  }
  if (state.missing) {
    return (
      <p className="mx-4 mt-3 rounded-xl bg-gray-50 px-3 py-2.5 text-sm text-gray-500">
        The {kind === "item" ? "listing" : "report"} this chat started from is no longer available.
      </p>
    );
  }

  const s = state.subject;
  const d = describe(kind, s);
  const Fallback = kind === "item" ? Package : Search;

  return (
    <div className="mx-4 mt-3">
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50/70 p-2.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white">
          {s.imageUrl ? (
            <img src={s.imageUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <Fallback className="h-5 w-5 text-gray-300" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-gray-500">{kind === "item" ? "About this listing" : "About this report"}</p>
          <p className="truncate text-sm font-semibold text-gray-900">{s.title}</p>
          <p className="flex items-center gap-1 truncate text-xs text-gray-500">
            {kind === "report" && s.location && <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />}
            <span className="truncate">{d.meta}</span>
          </p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
            !d.live
              ? "bg-gray-200 text-gray-600"
              : kind === "report" && s.type === "lost"
                ? "bg-red-50 text-red-700"
                : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {d.live && kind === "item" && s.listingType === "swap" && <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />}
          {d.live ? d.badge : d.closedText}
        </span>
      </div>

      {showSuggestion && d.live && (
        <button
          type="button"
          onClick={() => onSuggest(d.suggestion)}
          className="mt-2 w-full rounded-xl border border-dashed border-emerald-300 bg-white px-3 py-2 text-left text-sm text-emerald-800 transition-[background-color,transform] duration-150 ease-out hover:bg-emerald-50 active:scale-[0.99]"
        >
          <span className="text-xs text-gray-500">Tap to use: </span>
          {d.suggestion}
        </button>
      )}
    </div>
  );
}
