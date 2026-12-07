import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, writeBatch, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { isCollegeEmail, COLLEGE_DOMAIN } from "../config/college";

/**
 * Create an auth account, the matching users/{uid} Firestore document, and send the
 * verification email. Only college addresses are accepted.
 * profileData: { fullName }
 */
export async function signUp(email, password, { fullName }) {
  if (!isCollegeEmail(email)) {
    const err = new Error("College email required");
    err.code = "auth/college-email-required";
    throw err;
  }

  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const user = cred.user;

  await updateProfile(user, { displayName: fullName });

  // Write both documents together: the private profile (with the email)
  // and the public profile other students are allowed to see (name only).
  const batch = writeBatch(db);
  batch.set(doc(db, "users", user.uid), {
    uid: user.uid,
    fullName,
    email,
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, "publicProfiles", user.uid), {
    uid: user.uid,
    fullName,
  });
  await batch.commit();

  // The account only works once the student clicks the link in this email
  await sendEmailVerification(user);

  return user;
}

export async function logIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

// Email a password reset link. Firebase sends nothing if no account has this address,
// and the caller shows the same message either way, so nobody can use this
// to find out who has an account.
export function sendPasswordReset(email) {
  return sendPasswordResetEmail(auth, email);
}

export function logOut() {
  return signOut(auth);
}

// Turn Firebase error codes into messages a student can understand
export function friendlyAuthError(err) {
  switch (err?.code) {
    case "auth/college-email-required":
      return `Please sign up with your @${COLLEGE_DOMAIN} email address.`;
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password.";
    case "auth/missing-email":
      return "Please enter your email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again in a few minutes.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}
