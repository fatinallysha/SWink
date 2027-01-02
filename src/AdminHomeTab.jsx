import { fetchQuotations } from "./adminApi.js";
import AdminSummaryCard from "./AdminSummaryCard.jsx";
import { Card, EmptyState, PageTitle, PrimaryButton, SecondaryButton, StatusBadge } from "./components.jsx";
import { formatDate } from "./dates.js";
import LoadState from "./LoadState.jsx";
import { summarise } from "./quotationPriority.js";
import useLoad from "./useLoad.js";

const customerName = ({ name, company }) =>
  [name || "Unnamed customer", company].filter(Boolean).join(", ");

const daysSince = (date) => {
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp)
    ? Math.max(0, Math.floor((Date.now() - timestamp) / 86_400_000))
    : 0;
};

const waitingLabel = (quotation) =>
  quotation.status === "Pending Payment Verification"
    ? `Payment receipt waiting ${daysSince(quotation.receiptUploadedAt || quotation.createdAt)} days`
    : `Waiting for review for ${daysSince(quotation.createdAt)} days`;

export default function AdminHomeTab({ user, onOpenQuotation, onViewAll }) {
  const { data: quotations, error, reload } = useLoad(fetchQuotations);
  if (!quotations) return <LoadState error={error} onRetry={reload} />;

  const pendingQuotations = quotations.filter(
    (quotation) => quotation.status === "Quotation Requested",
  );
  const pendingPayment = quotations.filter(
    (quotation) => quotation.status === "Pending Payment Verification",
  );
  const oldestQuotationFirst = (left, right) =>
    String(left.createdAt).localeCompare(String(right.createdAt)) || left.id - right.id;
  const oldestReceiptFirst = (left, right) =>
    String(left.receiptUploadedAt || left.createdAt).localeCompare(
      String(right.receiptUploadedAt || right.createdAt),
    ) || left.id - right.id;
  const queue = [...pendingPayment].sort(oldestReceiptFirst).concat(
    [...pendingQuotations].sort(oldestQuotationFirst),
  );
  const [first, ...rest] = queue;

  return (
    <div className="space-y-6">
      <PageTitle
        title={`Welcome, ${user.name}`}
        description="Quotations and payments waiting for your attention."
      />

      <section aria-label="Quotation summary" className="grid gap-4 sm:grid-cols-2">
        <Card className="border-l-4 border-l-blue-400 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Pending Quotations
          </div>
          <p className="mt-2 text-4xl font-semibold tabular-nums text-text-primary">{pendingQuotations.length}</p>
        </Card>
        <Card className="border-l-4 border-l-amber-400 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            Pending Payment Verification
          </div>
          <p className="mt-2 text-4xl font-semibold tabular-nums text-text-primary">{pendingPayment.length}</p>
        </Card>
      </section>

      <AdminSummaryCard />

      {!first ? (
        <Card className="px-4">
          <EmptyState
            heading="Nothing to prioritise"
            description="New quotation requests and payment verifications will show up here."
          />
        </Card>
      ) : (
        <Card className="overflow-hidden border-primary/60!" aria-labelledby="first-heading">
          <div className="flex flex-col gap-1 border-b border-border bg-surface-muted px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <h2 id="first-heading" className="text-sm font-semibold uppercase tracking-wider text-text-muted">
              Prioritise this quotation
            </h2>
            <p className="min-w-0 break-words text-sm font-semibold text-primary">
              #{first.id} {customerName(first)}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xl font-semibold text-text-primary">{waitingLabel(first)}</p>
            <p className="mt-2 break-words text-sm text-text-secondary">{summarise(first)}</p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 text-sm text-text-secondary">
              <span>Submitted: {formatDate(first.createdAt)}</span>
              {first.deliveryMethod && (
                <span>
                  Delivery: {first.deliveryMethod}
                  {first.deliveryMethod === "Courier"
                    ? ` — ${first.deliveryAddress || "Not provided"}`
                    : first.deliveryMethod === "Bus"
                      ? ` — ${first.busTerminal || "Not provided"}`
                    : ""}
                </span>
              )}
            </div>
            <PrimaryButton className="mt-5 w-full sm:w-auto" onClick={() => onOpenQuotation(first.id)}>
              View quotation
            </PrimaryButton>
          </div>
        </Card>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="next-heading">
          <h2 id="next-heading" className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">Up next</h2>
          <Card className="overflow-hidden">
            <ol className="divide-y divide-border">
              {rest.slice(0, 5).map((quotation) => (
                <li key={quotation.id}>
                  <button
                    type="button"
                    onClick={() => onOpenQuotation(quotation.id)}
                    className="flex min-h-11 w-full cursor-pointer flex-col gap-2 px-4 py-3 text-left transition hover:bg-neutral-800/50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span className="min-w-0">
                      <span className="block break-words font-medium">
                        #{quotation.id} {customerName(quotation)}
                      </span>
                      <span className="block break-words text-sm text-text-secondary">
                        {summarise(quotation)}
                      </span>
                    </span>
                    <StatusBadge status={quotation.status}>{quotation.status}</StatusBadge>
                  </button>
                </li>
              ))}
            </ol>
          </Card>
          {rest.length > 5 && (
            <SecondaryButton className="mt-3 w-full" onClick={onViewAll}>
              View all quotations
            </SecondaryButton>
          )}
        </section>
      )}
    </div>
  );
}
