import { ErrorBanner, SecondaryButton, SkeletonLoader } from "./components.jsx";

export default function LoadState({ error, onRetry }) {
  if (error) {
    return (
      <div className="space-y-3">
        <ErrorBanner message={error} />
        <SecondaryButton onClick={onRetry}>Try again</SecondaryButton>
      </div>
    );
  }

  return (
    <div className="space-y-3" role="status">
      <span className="sr-only">Loading</span>
      <SkeletonLoader className="h-28 w-full" />
      <SkeletonLoader className="h-16 w-full" />
    </div>
  );
}
