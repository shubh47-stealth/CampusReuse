import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/config";

export const FLAG_REASONS = [
  { value: "spam", label: "Spam or fake" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "scam", label: "Scam or suspicious" },
  { value: "prohibited", label: "Prohibited item" },
  { value: "other", label: "Something else" },
];

export const REASON_LABELS = Object.fromEntries(FLAG_REASONS.map((r) => [r.value, r.label]));

// A flag points at either a marketplace item or a lost & found report
const TARGET_COLLECTION = { item: "items", report: "lostFound" };

// ---------- Students ----------

/**
 * Report an item or report to the admins.
 * The id is fixed per student and target, so one student can only flag something once:
 * a second attempt is an update, which the security rules refuse.
 * targetType: 'item' | 'report'; target: { id, title, ownerId }
 */
export function createFlag(user, targetType, target, reason) {
  const flagId = `${targetType}_${target.id}_${user.uid}`;
  return setDoc(doc(db, "flags", flagId), {
    targetType,
    targetId: target.id,
    targetTitle: String(target.title || "").slice(0, 80),
    targetOwnerId: target.ownerId,
    reporterId: user.uid,
    reason,
    status: "open",
    createdAt: serverTimestamp(),
  });
}

// ---------- Admins ----------

// An admin is a user with a document at admins/{uid}. Only the Firebase console can create one.
export async function checkIsAdmin(uid) {
  try {
    const snap = await getDoc(doc(db, "admins", uid));
    return snap.exists();
  } catch (err) {
    console.error("Admin check failed:", err);
    return false;
  }
}

/** Live list of open flags, oldest first (admins only; the rules refuse everyone else). */
export function subscribeToOpenFlags(onFlags, onError) {
  const q = query(collection(db, "flags"), where("status", "==", "open"));
  return onSnapshot(
    q,
    (snap) => {
      const flags = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const time = (f) => (f.createdAt ? f.createdAt.toMillis() : Date.now());
      flags.sort((a, b) => time(a) - time(b));
      onFlags(flags);
    },
    onError
  );
}

/** Group flags by what they point at, so one listing reported by 3 students is one row. */
export function groupFlags(flags) {
  const groups = new Map();
  for (const f of flags) {
    const key = `${f.targetType}_${f.targetId}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        targetType: f.targetType,
        targetId: f.targetId,
        targetTitle: f.targetTitle,
        flags: [],
        reasons: {},
      });
    }
    const g = groups.get(key);
    g.flags.push(f);
    g.reasons[f.reason] = (g.reasons[f.reason] || 0) + 1;
  }
  // Most reported first
  return [...groups.values()].sort((a, b) => b.flags.length - a.flags.length);
}

/** The reported item or report itself, or null if it is already gone. */
export async function getTarget(targetType, targetId) {
  const snap = await getDoc(doc(db, TARGET_COLLECTION[targetType], targetId));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

function resolveFlags(batch, flags, status, adminUid) {
  for (const f of flags) {
    batch.update(doc(db, "flags", f.id), {
      status,
      resolvedBy: adminUid,
      resolvedAt: serverTimestamp(),
    });
  }
}

/** Delete the reported listing or report and close every flag that pointed at it. */
export function removeTarget(group, adminUid) {
  const batch = writeBatch(db);
  batch.delete(doc(db, TARGET_COLLECTION[group.targetType], group.targetId));
  resolveFlags(batch, group.flags, "resolved", adminUid);
  return batch.commit();
}

/** Close the flags without touching the listing (the report was unfounded). */
export function dismissFlags(group, adminUid) {
  const batch = writeBatch(db);
  resolveFlags(batch, group.flags, "dismissed", adminUid);
  return batch.commit();
}