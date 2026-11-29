// Today's date on this device, as YYYY-MM-DD.
export function todayText() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export function formatDate(value) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return date.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
}
