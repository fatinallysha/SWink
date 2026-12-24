import { useState } from "react";
import AuthLayout from "./AuthLayout.jsx";
import { register } from "./authApi.js";
import { ErrorBanner, PrimaryButton, TextInput } from "./components.jsx";

function validate({ name, email, password, confirm }) {
  const errors = {};
  if (!name.trim()) errors.name = "Name is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 8) errors.password = "Use at least 8 characters";
  if (confirm !== password) errors.confirm = "The two passwords do not match";
  return errors;
}

export default function RegisterPage({ onLogin, onNavigate }) {
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const { name, email, password } = values;
      onLogin(await register({ name, email, password }));
    } catch (error) {
      setSubmitError(error.message);
      setSubmitting(false);
    }
  }

  const fields = [
    { name: "name", label: "Name", autoComplete: "name", maxLength: 80 },
    { name: "email", label: "Email", type: "email", autoComplete: "username", maxLength: 254 },
    { name: "password", label: "Password", type: "password", autoComplete: "new-password", maxLength: 128, helperText: "At least 8 characters" },
    { name: "confirm", label: "Confirm Password", type: "password", autoComplete: "new-password", maxLength: 128 },
  ];

  return (
    <AuthLayout
      title="Create account"
      description="For customers requesting printing quotations."
      onBack={() => onNavigate("/login")}
    >
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <ErrorBanner message={submitError} onDismiss={() => setSubmitError("")} />
        {fields.map((field) => (
          <TextInput
            key={field.name}
            {...field}
            required
            value={values[field.name]}
            onChange={updateField}
            error={errors[field.name]}
          />
        ))}
        <PrimaryButton type="submit" loading={submitting} className="w-full">
          {submitting ? "Creating account..." : "Create account"}
        </PrimaryButton>
      </form>
      <p className="mt-6 border-t border-border pt-4 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => onNavigate("/login")}
          className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          Log in
        </button>
      </p>
    </AuthLayout>
  );
}
