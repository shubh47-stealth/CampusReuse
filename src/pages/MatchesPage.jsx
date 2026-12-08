import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CircleAlert, ScanSearch } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getReport, subscribeToReports } from "../services/lostFoundService";
import { rankMatches } from "../services/matchService";
import LostFoundCard from "../components/lostfound/LostFoundCard";
import ReportTag from "../components/lostfound/ReportTag";
import { shortDate } from "../components/lostfound/lfMeta";
import { CardSkeleton, Skeleton } from "../components/Skeleton";
import { useMatchAlerts } from "../components/matches/matchAlertsContext";

export default function MatchesPage() {
  const { reportId } = useParams();
  const { currentUser } = useAuth();

  const [report, setReport] = useState(null);
  const [candidates, setCandidates] = useState(null); // null = still loading
  const [error, setError] = useState("");

  // Load the report we are finding matches for
  useEffect(() => {
    let cancelled = false;
    setReport(null);
    setError("");

    getReport(reportId)
      .then((r) => {
        if (cancelled) return;
        if (!r || r.reporterId !== currentUser.uid) {
          setError("Report not found.");
          return;
        }
        setReport(r);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError("Could not load this report.");
      });

    return () => {
      cancelled = true;
    };
  }, [reportId, currentUser.uid]);

  // Live list of open reports of the opposite type, from across the campus
  useEffect(() => {
    if (!report) return;
    setCandidates(null);

    const oppositeType = report.type === "lost" ? "found" : "lost";
    return subscribeToReports(
      { type: oppositeType },
      setCandidates,
      (err) => {
        console.error("Matches listener error:", err);
        setError("Could not load possible matches.");
      }
    );
  }, [report]);

  const matches = report && candidates ? rankMatches(report, candidates) : null;

  // Opening this page counts its matches as seen, which clears the "new match" badge
  const { markSeen } = useMatchAlerts();
  const matchIds = matches ? matches.map((m) => m.report.id).join(",") : "";
  useEffect(() => {
    if (report && matchIds) markSeen(report.id, matchIds.split(","));
  }, [report, matchIds, markSeen]);
  const isLost = report?.type === "lost";

  return (
    <div className="max-w-6xl mx-auto p-6">
      <Link
        to={report ? `/lost-found?tab=${report.type}` : "/lost-found"}
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Lost &amp; Found
      </Link>

      <h1 className="text-2xl font-semibold text-gray-900">Possible matches</h1>

      {report ? (
        <div className="mt-3 mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-gray-200 bg-white px-4 py-3">
          <ReportTag type={report.type} date={shortDate(report.date)} />
          <p className="min-w-0 flex-1 text-sm text-gray-700">
            <span className="font-medium text-gray-900">{report.title}</span>
            <span className="text-gray-500">
              {" "}
              · checked against open {isLost ? "found" : "lost"} reports
            </span>
          </p>
          {report.tags?.length > 0 && (
            <ul className="flex flex-wrap gap-1" aria-label="Your report's tags">
              {report.tags.map((t) => (
                <li key={t} className="rounded-md bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        !error && <Skeleton className="mt-3 mb-6 h-12 rounded-xl" />
      )}

      {error && (
        <div role="alert" className="mt-3 mb-4 flex items-center gap-2 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">
          <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      {!error && matches === null ? (
        <div role="status" aria-label="Looking for matches" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : matches && matches.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
            <ScanSearch className="h-6 w-6 text-emerald-700" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold text-gray-900">No likely matches yet</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            New reports are checked as they come in. You&rsquo;ll see a badge on Lost &amp; Found when one looks like yours.
          </p>
        </div>
      ) : (
        matches && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => (
              <LostFoundCard
                key={m.report.id}
                report={m.report}
                currentUid={currentUser.uid}
                match={{ score: m.score, reasons: m.reasons }}
              />
            ))}
          </div>
        )
      )}
    </div>
  );
}
