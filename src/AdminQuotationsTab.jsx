import { useEffect, useRef, useState } from "react";
import { artworkUrl, fetchQuotations, saveQuotationStatus } from "./adminApi.js";
import { Card, EmptyState, SecondaryButton, SelectDropdown, StatusBadge } from "./components.jsx";
import { formatDate } from "./dates.js";
import LoadState from "./LoadState.jsx";
import { badgeFor, dueInfo, isOpen, statusOptions, summarise } from "./quotationPriority.js";
import useLoad from "./useLoad.js";

const label = (name) => name.replace(/([A-Z])/g, " $1");

function QuotationDetails({ quotation }) {
  return (
    <div className="mt-4 space-y-4 border-t border-border pt-4 text-sm">
      <dl className="space-y-2">
        <div>
          <dt className="text-text-muted">Phone</dt>
          <dd>
            <a href={`tel:${quotation.phone}`} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">
              {quotation.phone || "Not given"}
            </a>
          </dd>
        </div>
        <div>
          <dt className="text-text-muted">Address</dt>
          <dd className="whitespace-pre-wrap break-words">{quotation.address || "Not given"}</dd>
        </div>
        {quotation.items.length === 0 && quotation.legacyItems && (
          <div>
            <dt className="text-text-muted">Items</dt>
            <dd className="whitespace-pre-wrap break-words">{quotation.legacyItems}</dd>
          </div>
        )}
        {quotation.remark && (
          <div>
            <dt className="text-text-muted">Remark</dt>
            <dd className="whitespace-pre-wrap break-words">{quotation.remark}</dd>
          </div>
        )}
      </dl>

      {quotation.items.map((item, index) => (
        <div key={item.id} className="rounded-lg border border-border p-3">
          <h4 className="font-semibold">{index + 1}. {item.serviceType}</h4>
          <dl className="mt-2 grid gap-x-4 gap-y-1 text-text-secondary sm:grid-cols-2">
            {Object.entries(item.details).map(([name, value]) => (
              <div key={name} className="flex min-w-0 gap-1">
                <dt className="capitalize">{label(name)}:</dt>
                <dd className="break-words">{String(value)}</dd>
              </div>
            ))}
          </dl>
          <a
            href={artworkUrl(item.id)}
            download
            className="mt-2 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
          >
            Download artwork
          </a>
        </div>
      ))}
    </div>
  );
}

function QuotationCard({ quotation, focused, onStatusSaved }) {
  const [showDetails, setShowDetails] = useState(focused);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const cardRef = useRef(null);
  const due = isOpen(quotation) ? dueInfo(quotation.neededBy) : null;
  const known = statusOptions.some((option) => option.value === quotation.status);

  useEffect(() => {
    if (focused) cardRef.current?.scrollIntoView({ block: "start" });
  }, [focused]);

  async function changeStatus(event) {
    const status = event.target.value;
    setSaving(true);
    setError("");
    try {
      await saveQuotationStatus(quotation.id, status);
      onStatusSaved(quotation.id, status);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card ref={cardRef} className={`p-4 sm:p-5 ${focused ? "border-primary!" : ""}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="break-words font-semibold">
            #{quotation.id} {quotation.name || "Unnamed customer"}
          </h3>
          {quotation.company && (
            <p className="break-words text-sm text-text-secondary">{quotation.company}</p>
          )}
        </div>
        <StatusBadge status={badgeFor(quotation.status)}>{quotation.status}</StatusBadge>
      </div>

      <p className="mt-2 break-words text-sm text-text-secondary">{summarise(quotation)}</p>
      <p className="mt-2 text-sm">
        {quotation.neededBy ? `Needed by ${formatDate(quotation.neededBy)}` : "No needed-by date"}
        {due && quotation.neededBy && <span className={`ml-2 font-semibold ${due.tone}`}>{due.label}</span>}
      </p>
      <p className="mt-1 text-xs text-text-muted">Submitted {formatDate(quotation.createdAt)}</p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="sm:w-60">
          <SelectDropdown
            label="Status"
            aria-label={`Status of quotation ${quotation.id}`}
            value={quotation.status}
            onChange={changeStatus}
            disabled={saving}
            error={error}
            options={[
              ...(known ? [] : [{ value: quotation.status, label: quotation.status, disabled: true }]),
              ...statusOptions.map(({ value }) => ({ value, label: value })),
            ]}
          />
        </div>
        <SecondaryButton aria-expanded={showDetails} onClick={() => setShowDetails((open) => !open)}>
          {showDetails ? "Hide details" : "Show details"}
        </SecondaryButton>
      </div>

      {showDetails && <QuotationDetails quotation={quotation} />}
    </Card>
  );
}

export default function AdminQuotationsTab({ focusId }) {
  const { data: quotations, setData, error, reload } = useLoad(fetchQuotations);
  const [filter, setFilter] = useState("all");
  if (!quotations) return <LoadState error={error} onRetry={reload} />;

  const shown = quotations.filter(
    (quotation) =>
      filter === "all" || (filter === "open" ? isOpen(quotation) : quotation.status === filter),
  );

  function saveStatus(id, status) {
    setData((current) =>
      current.map((quotation) => (quotation.id === id ? { ...quotation, status } : quotation)),
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Quotations</h1>
          <p className="mt-2 text-sm text-text-secondary">
            Newest first. Showing {shown.length} of {quotations.length}.
          </p>
        </div>
        <SecondaryButton onClick={reload}>Refresh</SecondaryButton>
      </div>
      {error && <LoadState error={error} onRetry={reload} />}

      <SelectDropdown
        label="Show"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        options={[
          { value: "all", label: "All quotations" },
          { value: "open", label: "Open only" },
          ...statusOptions.map(({ value }) => ({ value, label: value })),
        ]}
      />

      {shown.length === 0 ? (
        <Card className="px-4">
          <EmptyState heading="No quotations here" description="Nothing matches this view yet." />
        </Card>
      ) : (
        shown.map((quotation) => (
          <QuotationCard
            key={quotation.id}
            quotation={quotation}
            focused={quotation.id === focusId}
            onStatusSaved={saveStatus}
          />
        ))
      )}
    </div>
  );
}
