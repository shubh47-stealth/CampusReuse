import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase/config";

const cache = new Map();

// Name of any student (never their email)
export async function getPublicProfile(uid) {
  if (cache.has(uid)) return cache.get(uid);
  try {
    const snap = await getDoc(doc(db, "publicProfiles", uid));
    if (!snap.exists()) return null;
    cache.set(uid, snap.data());
    return snap.data();
  } catch (err) {
    console.error("Could not load public profile:", err);
    return null;
  }
}

// Accounts created before public profiles existed get one the next time they log in
export async function ensurePublicProfile(uid, { fullName }) {
  const ref = doc(db, "publicProfiles", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { uid, fullName });
  }
}
