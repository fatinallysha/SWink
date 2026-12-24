import { useState } from "react";
import AuthLayout from "./AuthLayout.jsx";
import { requestPasswordReset } from "./authApi.js";
import { ErrorBanner, PrimaryButton, TextInput } from "./components.jsx";

export default function ForgotPasswordPage({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    if (!email.trim()) {
      setError("Enter your email address.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      setSent((await requestPasswordReset(email)).message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Forgot password"
      description="Enter your account email and we will send you a link to choose a new password."
      onBack={() => onNavigate("/login")}
    >
      {sent ? (
        <p role="status" className="mt-6 text-sm leading-6 text-text-secondary">
          {sent} It works for 30 minutes. Check your spam folder too.
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <ErrorBanner message={error} onDismiss={() => setError("")} />
          <TextInput
            label="Email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <PrimaryButton type="submit" loading={submitting} className="w-full">
            Send reset link
          </PrimaryButton>
        </form>
      )}
    </AuthLayout>
  );
}
