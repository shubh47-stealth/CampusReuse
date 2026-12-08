// Read-only lookups for the "this chat is about…" card on the chat page.
// The existing security rules decide what can be read (active items, open reports, or your own).
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { getReport } from "./lostFoundService";

export async function getChatSubject(kind, id) {
  if (kind === "report") return getReport(id);
  const snap = await getDoc(doc(db, "items", id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Which listing or report a chat was opened from, remembered on this device
const key = (myUid, otherUid) => `cr-chat-about:${myUid}:${otherUid}`;

export function readChatSubject(myUid, otherUid) {
  try {
    const v = JSON.parse(localStorage.getItem(key(myUid, otherUid)) || "null");
    if (!v || (v.kind !== "item" && v.kind !== "report") || typeof v.id !== "string") return null;
    return { kind: v.kind, id: v.id, title: typeof v.title === "string" ? v.title.slice(0, 80) : undefined };
  } catch {
    return null;
  }
}

export function saveChatSubject(myUid, otherUid, subject) {
  try {
    localStorage.setItem(key(myUid, otherUid), JSON.stringify(subject));
  } catch {
    // storage blocked: the card just won't be remembered
  }
}
