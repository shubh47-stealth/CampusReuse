import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MailCheck, ShieldAlert } from "lucide-react";
import { sendEmailVerification } from "firebase/auth";
import { logOut } from "../services/authService";
import { COLLEGE_DOMAIN } from "../config/college";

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
      setMessage("Verification email sent. Check your inbox and spam folder.");
    } catch (err) {
      setMessage(
        err.code === "auth/too-many-requests"
          ? "Please wait a minute before asking again."
          : "Could not send the email. Try again."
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
      setMessage("Not verified yet. Open the link in the email first, then try again.");
    } catch (err) {
      console.error(err);
      setMessage("Could not check. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const button = "rounded-lg text-sm font-medium px-4 py-2 disabled:opacity-60";

  return (
    <div className="max-w-md mx-auto p-6 mt-10">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        {collegeEmail ? (
          <>
            <MailCheck className="h-8 w-8 text-emerald-600" />
            <h1 className="mt-3 text-xl font-bold text-gray-900">Verify your email</h1>
            <p className="mt-2 text-sm text-gray-600">
              We sent a link to <span className="font-medium">{user.email}</span>. Open it,
              then come back and press the button below.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                onClick={check}
                disabled={busy}
                className={`${button} bg-emerald-600 text-white hover:bg-emerald-700`}
              >
                I have verified
              </button>
              <button
                onClick={resend}
                disabled={busy}
                className={`${button} border border-gray-300 hover:bg-gray-50`}
              >
                Resend email
              </button>
            </div>
          </>
        ) : (
          <>
            <ShieldAlert className="h-8 w-8 text-red-600" />
            <h1 className="mt-3 text-xl font-bold text-gray-900">College accounts only</h1>
            <p className="mt-2 text-sm text-gray-600">
              CampusReuse is only for students with an @{COLLEGE_DOMAIN} email address.
              You are signed in as {user.email}.
            </p>
          </>
        )}

        {message && <p className="mt-4 text-sm text-gray-600">{message}</p>}

        <button
          onClick={handleLogout}
          className="mt-5 text-sm text-gray-500 hover:text-red-600"
        >
          Log out
        </button>
      </div>
    </div>
  );
}
