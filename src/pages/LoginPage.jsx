import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import { logIn, friendlyAuthError } from "../services/authService";
import AuthLayout from "../components/auth/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import { primaryButton, textLink, errorBox } from "../components/auth/authStyles";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await logIn(email.trim(), password);
      // Go back to the page that sent them here (ProtectedRoute passes it), else home
      const from = location.state?.from;
      const target = from?.pathname ? `${from.pathname}${from.search || ""}${from.hash || ""}` : "/";
      navigate(target.startsWith("/") && !target.startsWith("//") ? target : "/", { replace: true });
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Log in"
      footer={
        <>
          New here?{" "}
          <Link to="/signup" className={textLink}>
            Create an account
          </Link>
        </>
      }
    >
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
        <AuthInput
          id="password"
          label="Password"
          icon={Lock}
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          labelAside={
            <Link to="/forgot-password" className={`text-sm ${textLink}`}>
              Forgot password?
            </Link>
          }
        />

        <div className="pt-2">
          <button type="submit" disabled={submitting} className={primaryButton}>
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
