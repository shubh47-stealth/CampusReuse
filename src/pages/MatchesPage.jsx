import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getReport, subscribeToReports } from "../services/lostFoundService";
import { rankMatches } from "../services/matchService";
import ReportCard from "../components/ReportCard";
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

      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="h-6 w-6 text-emerald-600" />
        <h1 className="text-2xl font-bold text-gray-900">Possible matches</h1>
      </div>

      {report && (
        <p className="text-sm text-gray-500 mb-6">
          Open {isLost ? "found" : "lost"} reports that look like your {isLost ? "lost" : "found"} item
          &ldquo;{report.title}&rdquo;
          {report.tags?.length > 0 && <> (tags: {report.tags.join(", ")})</>}.
        </p>
      )}

      {error && (
        <div role="alert" className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {!error && matches === null ? (
        <p className="text-gray-500">Looking for matches...</p>
      ) : matches && matches.length === 0 ? (
        <div className="text-center text-gray-500 py-16">
          <p>No likely matches yet.</p>
          <p className="text-sm mt-1">
            New reports are checked as they come in, so check back later.
          </p>
        </div>
      ) : (
        matches && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => (
              <div key={m.report.id} className="flex flex-col">
                <div className="rounded-t-2xl bg-emerald-50 border border-emerald-100 border-b-0 px-4 py-2">
                  <p className="text-sm font-semibold text-emerald-700">{m.score}% match</p>
                  <p className="text-xs text-emerald-700/80">{m.reasons.join(" · ")}</p>
                </div>
                <div className="flex-1 [&>div]:rounded-t-none [&>div]:h-full">
                  <ReportCard report={m.report} currentUid={currentUser.uid} />
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
