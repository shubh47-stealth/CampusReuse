import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Send } from "lucide-react";
import { sendPasswordReset, friendlyAuthError } from "../services/authService";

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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900">Reset your password</h1>

        {sent ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-gray-600">
              If an account exists for <span className="font-medium">{email.trim()}</span>, we
              have sent a link to reset the password. Check your inbox and spam folder.
            </p>
            <Link
              to="/login"
              className="inline-block text-sm text-emerald-600 font-medium hover:underline"
            >
              Back to log in
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mt-1 mb-6">
              Enter your email and we will send you a link to choose a new password.
            </p>

            {error && (
              <div role="alert" className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-4 py-3">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="you@bmsce.ac.in"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 text-white font-medium py-2.5 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                <Send className="h-5 w-5" />
                {submitting ? "Sending..." : "Send reset link"}
              </button>
            </form>

            <p className="text-sm text-gray-500 text-center mt-6">
              <Link to="/login" className="text-emerald-600 font-medium hover:underline">
                Back to log in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
