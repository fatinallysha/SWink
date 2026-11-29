import { todayText } from "./dates.js";

// Keep in step with server/utils/quotationStatus.js.
export const statusOptions = [
  { value: "Quotation Requested", badge: "pending" },
  { value: "Quoted", badge: "received" },
  { value: "In Production", badge: "in-progress" },
  { value: "Completed", badge: "completed" },
  { value: "Cancelled", badge: "cancelled" },
];

// Quotations with these statuses need no more work.
const closedStatuses = ["Completed", "Cancelled"];

export const isOpen = (quotation) => !closedStatuses.includes(quotation.status);

export const badgeFor = (status) =>
  statusOptions.find((option) => option.value === status)?.badge ?? "pending";

// Negative means overdue. Null means no date was given.
export function daysLeft(neededBy) {
  if (!neededBy) return null;
  return Math.round((Date.parse(neededBy) - Date.parse(todayText())) / 86_400_000);
}

export function dueInfo(neededBy) {
  const days = daysLeft(neededBy);
  if (days === null) return { label: "No date set", tone: "text-text-muted" };
  if (days < 0) {
    return { label: `Overdue by ${-days} ${days === -1 ? "day" : "days"}`, tone: "text-red-300" };
  }
  if (days === 0) return { label: "Due today", tone: "text-red-300" };
  if (days === 1) return { label: "Due tomorrow", tone: "text-amber-300" };
  return { label: `Due in ${days} days`, tone: days <= 7 ? "text-amber-300" : "text-text-secondary" };
}

// Open quotations, soonest needed-by date first. Undated ones go last, oldest first.
export function prioritise(quotations) {
  const dateKey = (quotation) => quotation.neededBy || "9999-12-31";
  return quotations
    .filter(isOpen)
    .sort(
      (a, b) =>
        dateKey(a).localeCompare(dateKey(b)) ||
        String(a.createdAt).localeCompare(String(b.createdAt)) ||
        a.id - b.id,
    );
}

export function summarise(quotation) {
  if (quotation.items.length > 0) {
    return quotation.items
      .map((item) => (item.quantity ? `${item.serviceType} × ${item.quantity}` : item.serviceType))
      .join(", ");
  }
  // Older records were saved without separate items.
  const product = quotation.legacyProduct || quotation.legacyItems;
  if (!product) return "No items listed";
  return quotation.legacyQuantity ? `${product} × ${quotation.legacyQuantity}` : product;
}
