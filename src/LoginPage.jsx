import { useState } from "react";
import AuthLayout from "./AuthLayout.jsx";
import { login } from "./authApi.js";
import { ErrorBanner, PrimaryButton, TextInput } from "./components.jsx";

export default function LoginPage({ onLogin, onNavigate }) {
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    if (!values.email.trim() || !values.password) {
      setError("Enter your email and password.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      onLogin(await login(values));
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Log in"
      onBack={() => onNavigate("/")}
    >
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <ErrorBanner message={error} onDismiss={() => setError("")} />
        <TextInput
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          value={values.email}
          onChange={updateField}
        />
        <TextInput
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={128}
          value={values.password}
          onChange={updateField}
        />
        <div className="text-right">
          <button
            type="button"
            onClick={() => onNavigate("/forgot-password")}
            className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Forgot password?
          </button>
        </div>
        <PrimaryButton type="submit" loading={submitting} className="w-full">
          {submitting ? "Logging in..." : "Log in"}
        </PrimaryButton>
      </form>
      <p className="mt-6 border-t border-border pt-4 text-center text-sm text-text-secondary">
        New customer?{" "}
        <button
          type="button"
          onClick={() => onNavigate("/register")}
          className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          Create an account
        </button>
      </p>
    </AuthLayout>
  );
}
