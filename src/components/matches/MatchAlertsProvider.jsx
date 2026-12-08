// In-app match alerts. Watches the student's own open reports and the open reports of the
// other type, scores them with the existing matchService, and counts matches the student
// hasn't looked at yet. Which matches were seen is remembered on this device (localStorage).
// A toast announces a match that appears while the app is open.
// No new database writes: everything here is read-only.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { isCollegeEmail } from "../../config/college";
import { subscribeToReports } from "../../services/lostFoundService";
import { subscribeToMyReports } from "../../services/myReportsService";
import { rankMatches } from "../../services/matchService";
import { useToast } from "../toast/toastContext";
import { MatchAlertsContext } from "./matchAlertsContext";

const storageKey = (uid) => `cr-seen-matches:${uid}`;

function readSeen(uid) {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey(uid)) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function MatchAlertsProvider({ children }) {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  // Only students with full access can read reports; skip everyone else
  const uid =
    currentUser && currentUser.emailVerified && isCollegeEmail(currentUser.email)
      ? currentUser.uid
      : null;

  const [data, setData] = useState({ uid: null, mine: null, lost: null, found: null });
  const [seenState, setSeenState] = useState({ uid: null, seen: {} });

  useEffect(() => {
    if (!uid) return;
    const quiet = (err) => console.warn("Match alerts:", err?.code || err);
    const put = (key) => (list) => setData((d) => ({ ...(d.uid === uid ? d : { uid, mine: null, lost: null, found: null }), [key]: list }));
    const unsubs = [
      subscribeToMyReports(uid, put("mine"), quiet),
      subscribeToReports({ type: "lost" }, put("lost"), quiet),
      subscribeToReports({ type: "found" }, put("found"), quiet),
    ];
    return () => unsubs.forEach((u) => u());
  }, [uid]);

  const current = data.uid === uid ? data : { mine: null, lost: null, found: null };
  const seen = useMemo(
    () => (seenState.uid === uid ? seenState.seen : uid ? readSeen(uid) : {}),
    [seenState, uid]
  );

  const { matchesByReport, ready } = useMemo(() => {
    if (!uid || !current.mine || !current.lost || !current.found) {
      return { matchesByReport: {}, ready: false };
    }
    const byReport = {};
    for (const r of current.mine) {
      if (r.status !== "open") continue;
      byReport[r.id] = rankMatches(r, r.type === "lost" ? current.found : current.lost);
    }
    return { matchesByReport: byReport, ready: true };
  }, [uid, current.mine, current.lost, current.found]);

  const newByReport = useMemo(() => {
    const out = {};
    for (const [reportId, list] of Object.entries(matchesByReport)) {
      const seenIds = new Set(seen[reportId] || []);
      out[reportId] = list.filter((m) => !seenIds.has(m.report.id)).length;
    }
    return out;
  }, [matchesByReport, seen]);

  const totalNew = Object.values(newByReport).reduce((a, b) => a + b, 0);

  const markSeen = useCallback(
    (reportId, matchIds) => {
      if (!uid || matchIds.length === 0) return;
      const base = readSeen(uid);
      const merged = new Set([...(base[reportId] || []), ...matchIds]);
      if (merged.size === (base[reportId] || []).length) return;
      const next = { ...base, [reportId]: [...merged] };
      try {
        localStorage.setItem(storageKey(uid), JSON.stringify(next));
      } catch {
        // storage full or blocked: the badge just won't remember
      }
      setSeenState({ uid, seen: next });
    },
    [uid]
  );

  // Announce matches that turn up while the app is open (not the ones there on load)
  const announced = useRef({ uid: null, ids: null });
  useEffect(() => {
    if (!ready) return;
    const all = [];
    for (const [reportId, list] of Object.entries(matchesByReport)) {
      const seenIds = new Set(seen[reportId] || []);
      for (const m of list) if (!seenIds.has(m.report.id)) all.push({ reportId, m });
    }
    if (announced.current.uid !== uid || !announced.current.ids) {
      announced.current = { uid, ids: new Set(all.map((x) => `${x.reportId}:${x.m.report.id}`)) };
      return;
    }
    const fresh = all.filter((x) => !announced.current.ids.has(`${x.reportId}:${x.m.report.id}`));
    fresh.forEach((x) => announced.current.ids.add(`${x.reportId}:${x.m.report.id}`));
    if (fresh.length > 0) {
      const mine = current.mine.find((r) => r.id === fresh[0].reportId);
      toast({
        tone: "info",
        message:
          fresh.length === 1
            ? `New possible match for "${mine?.title || "your report"}"`
            : `${fresh.length} new possible matches for your reports`,
        duration: 7000,
      });
    }
  }, [ready, matchesByReport, seen, uid, current.mine, toast]);

  const value = useMemo(
    () => ({
      ready,
      myReports: current.mine || [],
      matchesByReport,
      newByReport,
      totalNew,
      markSeen,
    }),
    [ready, current.mine, matchesByReport, newByReport, totalNew, markSeen]
  );

  return <MatchAlertsContext.Provider value={value}>{children}</MatchAlertsContext.Provider>;
}
