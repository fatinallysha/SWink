import { useState } from "react";
import { useLocation } from "react-router-dom";
import AuthLayout from "./AuthLayout.jsx";
import { resetPassword } from "./authApi.js";
import { ErrorBanner, PrimaryButton, SecondaryButton, TextInput } from "./components.jsx";

export default function ResetPasswordPage({ onReset, onNavigate }) {
  const token = new URLSearchParams(useLocation().hash.slice(1)).get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    if (password.length < 8) return setError("Use a password with at least 8 characters.");
    if (password !== confirm) return setError("The two passwords do not match.");

    setSubmitting(true);
    setError("");
    try {
      await resetPassword(token, password);
      onReset();
      setDone(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Choose a new password">
      {done ? (
        <div className="mt-6 space-y-4">
          <p role="status" className="text-sm text-text-secondary">Your password has been changed.</p>
          <PrimaryButton className="w-full" onClick={() => onNavigate("/login")}>Log in</PrimaryButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <ErrorBanner message={token ? error : "This reset link is not complete. Ask for a new one."} />
          <TextInput
            label="New password"
            type="password"
            autoComplete="new-password"
            helperText="At least 8 characters (12 for admins)."
            required
            maxLength={128}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <TextInput
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            required
            maxLength={128}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
          <PrimaryButton type="submit" loading={submitting} disabled={!token} className="w-full">
            Change password
          </PrimaryButton>
          <SecondaryButton className="w-full" onClick={() => onNavigate("/forgot-password")}>
            Send a new link
          </SecondaryButton>
        </form>
      )}
    </AuthLayout>
  );
}
