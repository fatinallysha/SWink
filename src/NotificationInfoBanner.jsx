export default function NotificationInfoBanner() {
  return (
    <aside
      role="note"
      className="rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-left"
    >
      <p className="text-sm font-semibold text-primary">Notifications:</p>
      <div className="mt-1 space-y-1 text-sm leading-5 text-text-secondary">
        <p>iPhone: Tap Share → Add to Home Screen, then open SWink from the Home Screen icon.</p>
        <p>Android: Tap Enable Notifications below and allow permission.</p>
      </div>
    </aside>
  );
}
