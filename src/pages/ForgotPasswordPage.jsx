import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { sendPasswordReset, friendlyAuthError } from "../services/authService";
import AuthLayout from "../components/auth/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import { primaryButton, textLink, errorBox } from "../components/auth/authStyles";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await sendPasswordReset(email.trim());
      setSent(true);
    } catch (err) {
      // An unknown address is not reported, so only real problems show up here
      if (err?.code === "auth/user-not-found") {
        setSent(true);
      } else {
        setError(friendlyAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle={sent ? null : "We'll email you a link to choose a new password"}
      footer={
        <Link to="/login" className={textLink}>
          Back to log in
        </Link>
      }
    >
      {sent ? (
        <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          If an account exists for <span className="font-medium">{email.trim()}</span>, a reset
          link is on its way, so check your inbox and spam folder
        </p>
      ) : (
        <>
          {error && (
            <div role="alert" className={errorBox}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <AuthInput
              id="email"
              label="Email"
              icon={Mail}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@bmsce.ac.in"
            />

            <div className="pt-2">
              <button type="submit" disabled={submitting} className={primaryButton}>
                {submitting ? "Sending…" : "Send reset link"}
              </button>
            </div>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
