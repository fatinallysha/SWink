import { useId, useState } from "react";

const fieldClassName =
  "min-h-11 w-full rounded-md border bg-background px-3 py-2.5 text-sm text-text-primary outline-none transition placeholder:text-neutral-500 hover:border-neutral-400 focus:border-primary focus:ring-2 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-border-strong";

export function FormFieldWrapper({
  label,
  required = false,
  error,
  helperText,
  htmlFor,
  children,
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-sm font-medium text-text-primary"
        >
          {label}
          {required && (
            <span className="ml-1 text-primary" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p
          id={htmlFor ? `${htmlFor}-description` : undefined}
          className="text-sm text-danger"
          role="alert"
        >
          {error}
        </p>
      ) : helperText ? (
        <p
          id={htmlFor ? `${htmlFor}-description` : undefined}
          className="text-xs leading-5 text-text-muted"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export function TextInput({
  label,
  required,
  error,
  helperText,
  className = "",
  as = "input",
  id: providedId,
  ...props
}) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const Element = as;
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = as === "input" && props.type === "password";
  const input = (
    <Element
      {...props}
      type={isPassword && passwordVisible ? "text" : props.type}
      id={id}
      aria-invalid={Boolean(error)}
      aria-describedby={error || helperText ? `${id}-description` : undefined}
      className={`${fieldClassName} ${
        as === "textarea" ? "min-h-28 resize-y" : ""
      } ${isPassword ? "pr-12" : ""} ${
        error ? "border-danger" : "border-border-strong"
      } ${className}`}
    />
  );

  return (
    <FormFieldWrapper
      label={label}
      required={required}
      error={error}
      helperText={helperText}
      htmlFor={id}
    >
      {isPassword ? (
        <div className="relative">
          {input}
          <button
            type="button"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible((visible) => !visible)}
            className="absolute inset-y-0 right-0 flex min-h-11 min-w-11 items-center justify-center rounded-r-md text-text-muted transition hover:text-text-primary focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {!passwordVisible && <path d="m4 4 16 16" />}
            </svg>
          </button>
        </div>
      ) : input}
    </FormFieldWrapper>
  );
}

export function SelectDropdown({
  label,
  required,
  error,
  helperText,
  options = [],
  id: providedId,
  className = "",
  ...props
}) {
  const generatedId = useId();
  const id = providedId || generatedId;

  return (
    <FormFieldWrapper
      label={label}
      required={required}
      error={error}
      helperText={helperText}
      htmlFor={id}
    >
      <select
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error || helperText ? `${id}-description` : undefined}
        className={`${fieldClassName} ${
          error ? "border-danger" : "border-border-strong"
        } ${className}`}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
    </FormFieldWrapper>
  );
}

const buttonStyles = {
  primary:
    "border border-primary bg-primary text-neutral-900 hover:border-primary-hover hover:bg-primary-hover focus-visible:outline-primary",
  secondary:
    "border border-border-strong bg-surface text-text-primary hover:border-neutral-400 hover:bg-neutral-800 focus-visible:outline-primary",
  destructive:
    "border border-red-700 bg-danger text-white hover:bg-red-700 focus-visible:outline-danger",
};

function Button({ variant = "primary", disabled = false, loading, children, ...props }) {
  return (
    <button
      {...props}
      type={props.type || "button"}
      disabled={disabled || loading}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition sm:min-h-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${buttonStyles[variant]} ${
        props.className || ""
      }`}
    >
      {loading && <LoadingSpinner />}
      {children}
    </button>
  );
}

export function PrimaryButton(props) {
  return <Button {...props} variant="primary" />;
}

export function SecondaryButton(props) {
  return <Button {...props} variant="secondary" />;
}

export function DestructiveButton(props) {
  return <Button {...props} variant="destructive" />;
}

export function DisabledButton(props) {
  return <Button {...props} disabled />;
}

// One colour per stage, so a list of quotations can be scanned at a glance.
const toneStyles = {
  amber: "bg-amber-500/10 text-amber-300 ring-amber-400/30",
  sky: "bg-sky-500/10 text-sky-300 ring-sky-400/30",
  violet: "bg-violet-500/10 text-violet-300 ring-violet-400/30",
  blue: "bg-blue-500/10 text-blue-300 ring-blue-400/30",
  cyan: "bg-cyan-500/10 text-cyan-300 ring-cyan-400/30",
  green: "bg-green-500/10 text-green-300 ring-green-400/30",
  red: "bg-red-500/10 text-red-300 ring-red-400/30",
  neutral: "bg-neutral-500/10 text-neutral-300 ring-neutral-400/30",
};
const statusTones = {
  "Quotation Requested": "amber",
  "Approved – Waiting for Payment": "sky",
  "Pending Payment Verification": "violet",
  "Payment Rejected": "red",
  "In Production": "blue",
  "Ready for Pickup": "cyan",
  "Waiting for Delivery": "cyan",
  Completed: "green",
  Rejected: "red",
  Cancelled: "neutral",
  // Older names, kept so existing callers still work.
  pending: "amber",
  "in-progress": "blue",
  completed: "green",
  cancelled: "neutral",
  received: "cyan",
  printing: "violet",
  finishing: "amber",
  delivered: "green",
};

export function StatusBadge({ status, children }) {
  const tone = statusTones[status] || "neutral";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${toneStyles[tone]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children || status}
    </span>
  );
}

// `inset` gives a darker panel, for a card that sits inside another card.
export function Card({ className = "", inset = false, children, ...props }) {
  return (
    <section
      {...props}
      className={`rounded-xl border border-border ${
        inset ? "bg-surface-muted" : "bg-surface"
      } ${className}`}
    >
      {children}
    </section>
  );
}

// Top bar shared by every page: logo on the left, account menu on the right.
function AppHeader({ onBack, userMenu }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border-strong text-text-secondary transition hover:border-neutral-400 hover:bg-neutral-800 hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="m15 18-6-6 6-6" />
                <path d="M20 12H9" />
              </svg>
            </button>
          )}
          <a href="/" aria-label="SWink home" className="inline-flex items-center">
            <img
              src="/logo-header.jpg"
              alt="SWink"
              width="640"
              height="476"
              className="h-14 w-auto"
            />
          </a>
        </div>
        {userMenu}
      </div>
    </header>
  );
}

// Page frame: header bar, then the content in a centred column.
// `width` sets the content column; `bottom` is the padding under it.
export function PageShell({
  children,
  width = "max-w-6xl",
  bottom = "pb-10 sm:pb-12",
  onBack,
  userMenu,
}) {
  return (
    <div className="min-h-screen bg-background text-text-primary">
      <AppHeader onBack={onBack} userMenu={userMenu} />
      <main className={`mx-auto w-full ${width} px-4 pt-6 sm:px-6 sm:pt-8 ${bottom}`}>
        {children}
      </main>
    </div>
  );
}

export function PageTitle({ title, description, actions }) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-sm text-text-secondary">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

// Underlined tabs. `tabs` is [{ key, label }]; `current` is the active key.
export function TabBar({ tabs, current, onSelect, label, className = "" }) {
  return (
    <nav aria-label={label} className={`flex gap-1 overflow-x-auto border-b border-border ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onSelect(tab.key)}
          aria-current={current === tab.key ? "page" : undefined}
          className={`-mb-px min-h-11 cursor-pointer whitespace-nowrap border-b-2 px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
            current === tab.key
              ? "border-primary text-primary"
              : "border-transparent text-text-secondary hover:border-border-strong hover:text-text-primary"
          }`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}

const alertTones = {
  info: "border-border border-l-primary bg-surface",
  danger: "border-danger/40 border-l-danger bg-danger/10",
};

// A bordered notice with a coloured edge, and optional buttons on the right.
export function Alert({ tone = "info", children, actions }) {
  return (
    <div
      role="status"
      className={`flex flex-col gap-3 rounded-lg border border-l-4 px-4 py-3 text-sm text-text-primary sm:flex-row sm:items-center sm:justify-between ${alertTones[tone]}`}
    >
      <div className="min-w-0">{children}</div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, heading, description, action }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      {icon && <div className="text-text-muted">{icon}</div>}
      <h2 className="text-lg font-semibold text-text-primary">{heading}</h2>
      <p className="max-w-sm text-sm text-text-secondary">{description}</p>
      {action}
    </div>
  );
}

export function UnreadBadge({ count, className = "" }) {
  if (!count) return null;
  return (
    <span
      className={`inline-flex min-w-5 items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-xs font-bold leading-none text-white ${className}`}
    >
      {count > 99 ? "99+" : count}
      <span className="sr-only"> unread</span>
    </span>
  );
}

export function LoadingSpinner() {
  return (
    <span
      aria-label="Loading"
      role="status"
      className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  );
}

export function SkeletonLoader({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-neutral-700 ${className}`}
    />
  );
}

export function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-lg border border-danger/40 border-l-4 border-l-danger bg-danger/10 px-4 py-3 text-sm text-red-200"
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="flex size-6 shrink-0 items-center justify-center rounded text-red-200 hover:bg-danger/20"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  );
}

let nextArtworkFileId = 0;

export function FileUploadZone({ onFilesSelected, inputRef, multiple = true }) {
  const [dragging, setDragging] = useState(false);

  function chooseFiles(fileList) {
    const selectedFiles = Array.from(fileList || []);
    const files = (multiple ? selectedFiles : selectedFiles.slice(0, 1)).map((file) => {
      let error;
      if (file.size > 300 * 1024 * 1024) {
        error = "File exceeds 300MB limit. Please upload a smaller file.";
      } else if (!/\.(jpe?g|png|pdf|ai)$/i.test(file.name)) {
        error = "Unsupported format. Please upload JPG, PNG, PDF, or AI.";
      }

      return {
        id: `artwork-${nextArtworkFileId++}`,
        file,
        error,
      };
    });

    if (files.length > 0) {
      onFilesSelected(files);
    }
  }

  function openPicker() {
    inputRef.current?.click();
  }

  return (
    <div
      role="group"
      tabIndex={0}
      onClick={() => openPicker()}
      onKeyDown={(event) => {
        if (
          event.target === event.currentTarget &&
          (event.key === "Enter" || event.key === " ")
        ) {
          event.preventDefault();
          openPicker();
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragEnter={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        chooseFiles(event.dataTransfer.files);
      }}
      className={`flex min-h-64 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        dragging
          ? "border-primary bg-primary/10"
          : "border-border-strong bg-background hover:border-primary/70"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="mb-4 size-10 text-primary"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M12 16V4m0 0L8 8m4-4 4 4" />
        <path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" />
      </svg>
      <p className="text-base font-semibold text-text-primary">
        Drag &amp; drop your file here
      </p>
      <p className="my-2 text-sm text-text-muted">or</p>
      <SecondaryButton
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          openPicker();
        }}
      >
        Browse Files
      </SecondaryButton>
      <p className="mt-5 text-xs text-text-secondary">
        Accepted: JPG, PNG, PDF, AI
      </p>
      <p className="mt-1 text-xs text-text-muted">Maximum file size: 300MB</p>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.pdf,.ai"
        multiple={multiple}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          chooseFiles(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
    </div>
  );
}
