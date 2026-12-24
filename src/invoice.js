// Keep in step with server/controllers/invoiceController.js.
const invoiceStatuses = [
  "Approved – Waiting for Payment",
  "Pending Payment Verification",
  "Payment Rejected",
  "In Production",
  "Ready for Pickup",
  "Waiting for Delivery",
  "Completed",
];

export const hasInvoice = (status) => invoiceStatuses.includes(status);

export const linkButtonClassName =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-text-primary transition hover:border-neutral-400 hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-10";
