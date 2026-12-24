import { useState } from "react";
import { addAdmin, fetchAdmins } from "./adminApi.js";
import { Card, ErrorBanner, PageTitle, PrimaryButton, TextInput } from "./components.jsx";
import LoadState from "./LoadState.jsx";
import useLoad from "./useLoad.js";

const emptyForm = { name: "", email: "", password: "", confirm: "" };

function validate({ name, email, password, confirm }) {
  const errors = {};
  if (!name.trim()) errors.name = "Name is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (password.length < 12) errors.password = "Use at least 12 characters";
  if (confirm !== password) errors.confirm = "The two passwords do not match";
  return errors;
}

const fields = [
  { name: "name", label: "Name", autoComplete: "off", maxLength: 80 },
  { name: "email", label: "Email", type: "email", autoComplete: "off", maxLength: 254 },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", maxLength: 128, helperText: "At least 12 characters" },
  { name: "confirm", label: "Confirm Password", type: "password", autoComplete: "new-password", maxLength: 128 },
];

export default function AdminAdminsTab() {
  const { data: admins, error, reload } = useLoad(fetchAdmins);
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [added, setAdded] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setAdded("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError("");
    setAdded("");
    try {
      const { name, email, password } = values;
      const admin = await addAdmin({ name, email, password });
      setAdded(admin.email);
      setValues(emptyForm);
      reload();
    } catch (requestError) {
      setSubmitError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title="Admins"
        description="Admins can see all quotations, change their status and add other admins."
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden" aria-labelledby="add-admin-heading">
          <h2 id="add-admin-heading" className="border-b border-border bg-surface-muted px-5 py-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
            Add new admin
          </h2>
          <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5">
            <ErrorBanner message={submitError} onDismiss={() => setSubmitError("")} />
            {added && (
              <p role="status" className="break-words rounded-lg border border-success/40 border-l-4 border-l-success bg-success/10 px-4 py-3 text-sm text-green-200">
                Admin added: {added}
              </p>
            )}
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
              {submitting ? "Adding admin..." : "Add admin"}
            </PrimaryButton>
          </form>
        </Card>

        <section aria-labelledby="admin-list-heading">
          {!admins || error ? (
            <LoadState error={error} onRetry={reload} />
          ) : (
            <Card className="overflow-hidden">
              <h2 id="admin-list-heading" className="flex items-center justify-between border-b border-border bg-surface-muted px-5 py-3 text-sm font-semibold uppercase tracking-wider text-text-muted">
                Current admins
                <span className="font-normal normal-case tracking-normal">{admins.length}</span>
              </h2>
              <ul className="divide-y divide-border">
                {admins.map((admin) => (
                  <li key={admin.id} className="flex items-center gap-3 px-5 py-3">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border-strong bg-background text-sm font-semibold text-primary"
                    >
                      {admin.name?.trim().charAt(0).toUpperCase() || "?"}
                    </span>
                    <div className="min-w-0">
                      <p className="break-words font-medium">{admin.name}</p>
                      <p className="break-words text-sm text-text-secondary">{admin.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}
