import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendEmailVerification } from "firebase/auth";
import { logOut } from "../services/authService";
import { COLLEGE_DOMAIN } from "../config/college";
import AuthLayout from "./auth/AuthLayout";
import { primaryButton, secondaryButton } from "./auth/authStyles";

// Shown instead of the app until the account is a verified college address
export default function VerifyEmailNotice({ user, collegeEmail }) {
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    await logOut();
    navigate("/login");
  }

  async function resend() {
    setBusy(true);
    setMessage("");
    try {
      await sendEmailVerification(user);
      setMessage("Email sent, check your inbox and spam folder");
    } catch (err) {
      setMessage(
        err.code === "auth/too-many-requests"
          ? "Wait a minute before asking again"
          : "Couldn't send the email, try again"
      );
    } finally {
      setBusy(false);
    }
  }

  async function check() {
    setBusy(true);
    setMessage("");
    try {
      await user.reload();
      await user.getIdToken(true); // pick up the "verified" flag the security rules read
      if (user.emailVerified) {
        window.location.reload();
        return;
      }
      setMessage("Not verified yet, open the link in the email first");
    } catch (err) {
      console.error(err);
      setMessage("Couldn't check, try again");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={collegeEmail ? "Verify your email" : "College accounts only"}>
      {collegeEmail ? (
        <>
          <p className="text-sm text-gray-600">
            Open the link we sent to <span className="font-medium text-gray-900">{user.email}</span>,
            then come back here
          </p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button onClick={check} disabled={busy} className={primaryButton}>
              I have verified
            </button>
            <button onClick={resend} disabled={busy} className={secondaryButton}>
              Resend email
            </button>
          </div>
        </>
      ) : (
        <p className="text-sm text-gray-600">
          You&apos;re signed in as <span className="font-medium text-gray-900">{user.email}</span>,
          which isn&apos;t an @{COLLEGE_DOMAIN} address
        </p>
      )}

      <p role="status" aria-live="polite" className={message ? "mt-4 text-sm text-gray-600" : "sr-only"}>
        {message}
      </p>

      <button
        onClick={handleLogout}
        className="mt-4 rounded-sm text-sm text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        Log out
      </button>
    </AuthLayout>
  );
}
