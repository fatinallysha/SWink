import { useState } from "react";
import { ErrorBanner, SecondaryButton } from "./components.jsx";
import { enablePushNotifications } from "./pushNotifications.js";

export default function EnableNotificationsButton() {
  const [loading, setLoading] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState("");

  async function enable() {
    setLoading(true);
    setError("");
    try {
      await enablePushNotifications();
      setEnabled(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      {!enabled && (
        <SecondaryButton type="button" loading={loading} onClick={enable}>
          Enable Notifications
        </SecondaryButton>
      )}
      {enabled && (
        <p role="status" className="inline-flex min-h-10 items-center text-sm font-medium text-green-400">
          Notifications enabled.
        </p>
      )}
      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}
    </div>
  );
}
