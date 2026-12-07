// A student's own Lost & Found reports, in any status, newest first.
// Read-only query: the reporterId filter is what the existing security rules
// already allow for reading your own reports (including returned ones).
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../firebase/config";

export function subscribeToMyReports(uid, onReports, onError) {
  const q = query(collection(db, "lostFound"), where("reporterId", "==", uid));

  return onSnapshot(
    q,
    (snap) => {
      const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const time = (r) => (r.createdAt ? r.createdAt.toMillis() : Date.now());
      reports.sort((a, b) => time(b) - time(a));
      onReports(reports);
    },
    onError
  );
}
