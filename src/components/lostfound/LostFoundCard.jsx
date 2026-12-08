// Lost & Found report card. Same actions as ReportCard (contact the reporter, find matches,
// mark returned with undo, delete, report abuse), with the place and the tag up front.
// Pass `match` ({ score, reasons }) on the matches page to show why it might match.
import NewBadge from "../motion/NewBadge";
import { Link } from "react-router-dom";
import { CheckCircle, MapPin, MessageCircle, ScanSearch, Trash2 } from "lucide-react";
import FlagButton from "../FlagButton";
import UndoNotice from "../UndoNotice";
import { markReturned, deleteReport } from "../../services/lostFoundService";
import { useUndoable } from "../../hooks/useUndoable";
import { useMatchAlerts } from "../matches/matchAlertsContext";
import { initials } from "../market/marketMeta";
import ReportIcon from "./ReportIcon";
import ReportTag from "./ReportTag";
import MatchEvidence from "./MatchEvidence";
import { shortDate } from "./lfMeta";
import { isValidPin, mapsLink } from "../../services/geo";

const press = "transition-[background-color,color,border-color,transform] duration-150 ease-out active:scale-[0.97]";

export default function LostFoundCard({ report, currentUid, match }) {
  const isOwner = report.reporterId === currentUid;
  const isLost = report.type === "lost";
  const { newByReport } = useMatchAlerts();
  const fresh = isOwner ? newByReport[report.id] || 0 : 0;

  // "Returned" is final in the database, so the save waits a few seconds with an Undo button
  const returned = useUndoable(() => markReturned(report.id), {
    onError: () => alert("Could not update this report."),
  });

  async function handleDelete() {
    if (!window.confirm("Delete this report?")) return;
    try {
      await deleteReport(report.id);
    } catch (err) {
      console.error(err);
      alert("Could not delete this report.");
    }
  }

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      {returned.pending && <UndoNotice label="Marked as returned" onUndo={returned.undo} />}

      {report.imageUrl ? (
        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
          <img src={report.imageUrl} alt={report.title} loading="lazy" className="h-full w-full object-cover" />
          <ReportTag type={report.type} date={shortDate(report.date)} className="absolute left-3 top-3" />
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 px-4 pt-4">
          <ReportTag type={report.type} date={shortDate(report.date)} />
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-50">
            <ReportIcon category={report.category} className="h-[18px] w-[18px] text-gray-400" strokeWidth={1.5} aria-hidden="true" />
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        {match && <MatchEvidence score={match.score} reasons={match.reasons} />}

        <h3 className="line-clamp-2 font-semibold leading-snug text-gray-900">{report.title}</h3>

        {report.location && (
          <p className="mt-1.5 flex items-start gap-1.5 text-sm text-gray-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>{report.location}</span>
          </p>
        )}

        {isValidPin(report.pin) && (
          <a
            href={mapsLink(report.pin)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 self-start text-xs font-medium text-emerald-700 hover:underline"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Open pin on OpenStreetMap
          </a>
        )}

        {report.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-gray-600">{report.description}</p>
        )}

        {report.tags?.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1" aria-label="Tags">
            {report.tags.map((tag) => (
              <li key={tag} className="rounded-md bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <span
            aria-hidden="true"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-semibold text-emerald-800"
          >
            {initials(report.reporterName)}
          </span>
          <span className="truncate">{isOwner ? "Your report" : report.reporterName}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{report.category}</span>
        </div>

        {isOwner && report.status === "open" && !match && (
          <Link
            to={`/lost-found/matches/${report.id}`}
            className="mt-1.5 inline-flex items-center gap-1.5 self-start py-1.5 text-sm font-medium text-emerald-700 hover:underline"
          >
            <ScanSearch className="h-4 w-4" aria-hidden="true" />
            Find possible matches
            <NewBadge count={fresh} />
          </Link>
        )}

        <div className="mt-auto flex gap-2 pt-4">
          {isOwner ? (
            <>
              <button
                onClick={returned.start}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-300 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 ${press}`}
              >
                <CheckCircle className="h-4 w-4" aria-hidden="true" />
                Mark returned
              </button>
              <button
                onClick={handleDelete}
                aria-label="Delete report"
                className={`rounded-lg border border-gray-300 px-3 text-gray-500 hover:bg-red-50 hover:text-red-600 ${press}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to={`/chat/${report.reporterId}?report=${report.id}`}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-50 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100 ${press}`}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {isLost ? "I found this" : "This is mine"}
            </Link>
          )}
        </div>

        {!isOwner && (
          <FlagButton
            targetType="report"
            target={{ id: report.id, title: report.title, ownerId: report.reporterId }}
          />
        )}
      </div>
    </article>
  );
}
