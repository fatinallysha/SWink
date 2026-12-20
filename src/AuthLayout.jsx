import { Card } from "./components.jsx";

export default function AuthLayout({ title, description, onBack, children }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-background px-4 py-8 text-text-primary sm:py-14">
      <a href="/" aria-label="SWink home">
        <img
          src="/logo-header.jpg"
          alt="SWink"
          width="640"
          height="476"
          className="h-28 w-auto sm:h-32"
        />
      </a>
      <Card className="mt-2 w-full max-w-[440px] p-6 sm:p-8">
        <div className="border-b border-border pb-5">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="mt-1.5 text-sm leading-6 text-text-secondary">{description}</p>
          )}
        </div>
        {children}
      </Card>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm text-text-secondary transition hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          <span aria-hidden="true">←</span> Back
        </button>
      )}
    </main>
  );
}
