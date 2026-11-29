import { Card, PageHeader } from "./components.jsx";

export default function AuthLayout({ title, description, onBack, children }) {
  return (
    <main className="min-h-screen bg-background px-4 pb-10 pt-3 text-text-primary sm:px-6 sm:pt-6">
      <div className="mx-auto w-full max-w-[440px]">
        <PageHeader onBack={onBack} />
        <Card className="mt-6 p-5 sm:p-7">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">{description}</p>
          {children}
        </Card>
      </div>
    </main>
  );
}
