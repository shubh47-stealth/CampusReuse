import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Lock } from "lucide-react";
import { signUp, friendlyAuthError } from "../services/authService";
import { COLLEGE_DOMAIN, isCollegeEmail } from "../config/college";
import AuthLayout from "../components/auth/AuthLayout";
import AuthInput from "../components/auth/AuthInput";
import { primaryButton, textLink, errorBox } from "../components/auth/authStyles";

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!isCollegeEmail(form.email)) {
      setError(`Sign up with your @${COLLEGE_DOMAIN} email address`);
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      await signUp(form.email.trim(), form.password, {
        fullName: form.fullName.trim(),
      });
      navigate("/");
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Trade, sell and find items around your college"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className={textLink}>
            Log in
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
          id="fullName"
          label="Full name"
          icon={User}
          type="text"
          required
          autoComplete="name"
          value={form.fullName}
          onChange={update("fullName")}
          placeholder="Your name"
        />
        <AuthInput
          id="email"
          label="College email"
          icon={Mail}
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={update("email")}
          placeholder={`you@${COLLEGE_DOMAIN}`}
          hint="We'll send a link to confirm it"
        />
        <AuthInput
          id="password"
          label="Password"
          icon={Lock}
          type="password"
          required
          autoComplete="new-password"
          value={form.password}
          onChange={update("password")}
          placeholder="At least 6 characters"
        />

        <div className="pt-2">
          <button type="submit" disabled={submitting} className={primaryButton}>
            {submitting ? "Creating account…" : "Sign up"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
