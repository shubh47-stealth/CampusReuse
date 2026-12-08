import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { isValidPin, roundPin } from "./geo";

export const LF_CATEGORIES = [
  "ID / Cards",
  "Keys",
  "Electronics",
  "Books",
  "Clothing",
  "Bottles & Bags",
  "Other",
];

export const REPORT_TYPES = ["lost", "found"];

/**
 * Create a lost or found report.
 * `user` is the Firebase auth user, `profile` supplies the reporter name.
 * data: { type, title, description, category, location, date, imageUrl?, tags?, pin? }
 * `tags` are the AI-generated descriptive tags (empty if the AI was unavailable).
 */
export function createReport(user, profile, data) {
  return addDoc(collection(db, "lostFound"), {
    reporterId: user.uid,
    reporterName: profile.fullName,
    type: data.type,
    title: data.title.trim(),
    description: (data.description || "").trim(),
    category: data.category,
    location: (data.location || "").trim(),
    date: data.date, // YYYY-MM-DD
    imageUrl: data.imageUrl || null,
    tags: Array.isArray(data.tags) ? data.tags.slice(0, 8) : [],
    // Optional map pin { lat, lng }, only stored when it is a real coordinate
    ...(isValidPin(data.pin) ? { pin: roundPin(data.pin) } : {}),
    status: "open",
    createdAt: serverTimestamp(),
  });
}

/**
 * Live feed of open reports of one type, newest first.
 * filters: { type }
 * The status filter is required by the security rules.
 * Sorting happens here so no composite index is needed.
 */
export function subscribeToReports(filters, onReports, onError) {
  const constraints = [
    where("status", "==", "open"),
    where("type", "==", filters.type),
  ];

  const q = query(collection(db, "lostFound"), ...constraints);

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

// One report by id (the rules allow it if it is open or you are the reporter)
export async function getReport(reportId) {
  const snap = await getDoc(doc(db, "lostFound", reportId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function markReturned(reportId) {
  const reportRef = doc(db, "lostFound", reportId);
  const snap = await getDoc(reportRef);
  if (!snap.exists()) throw new Error("Report not found");
  const report = snap.data();

  // Close the report and record one impact event together (counted once per report)
  const batch = writeBatch(db);
  batch.update(reportRef, { status: "returned" });
  batch.set(doc(db, "impact", `return_${reportId}`), {
    kind: "return",
    refId: reportId,
    userId: report.reporterId,
    category: report.category,
    createdAt: serverTimestamp(),
  });
  return batch.commit();
}

export function deleteReport(reportId) {
  return deleteDoc(doc(db, "lostFound", reportId));
}
