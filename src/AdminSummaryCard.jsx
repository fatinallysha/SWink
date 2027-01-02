import { useState } from "react";
import { fetchSummary } from "./adminApi.js";
import { Card, SecondaryButton } from "./components.jsx";

export default function AdminSummaryCard() {
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    setError("");
    try {
      setSummary(await fetchSummary());
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="space-y-3 p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-text-muted">AI summary</h2>
        <SecondaryButton type="button" disabled={busy} onClick={handleClick}>
          {busy ? "Summarising..." : summary ? "Refresh summary" : "Summarise my shop"}
        </SecondaryButton>
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {summary && (
        <>
          <p className="whitespace-pre-line break-words text-sm leading-6 text-text-primary">{summary}</p>
          <p className="text-xs text-text-muted">Written by AI. Check the figures before acting.</p>
        </>
      )}
    </Card>
  );
}
