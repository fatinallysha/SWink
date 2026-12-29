import { useState } from "react";
import { SecondaryButton, TextInput } from "./components.jsx";

// Lets the customer describe an order in their own words and fills in the form.
function QuoteAssistant({ onApply }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleFill() {
    setBusy(true);
    setStatus("Reading your request...");
    try {
      const response = await fetch("/api/assistant/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.message || "Please fill in the form yourself.");
      if (!result?.serviceType) {
        setStatus("I couldn't tell which service you need. Please choose it below.");
      } else {
        onApply(result);
        setStatus("Form filled. Please check every field, add anything missing and upload your artwork.");
      }
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <TextInput
        as="textarea"
        label="Describe your order (optional)"
        rows={3}
        maxLength={1000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="e.g. Cotton T-shirts, sublimation, 20 M and 30 L, with collar"
        helperText="This text is sent to an AI service. Don't include names, phone numbers or addresses."
      />
      <SecondaryButton type="button" disabled={busy || !message.trim()} onClick={handleFill}>
        {busy ? "Filling..." : "Fill form for me"}
      </SecondaryButton>
      <p role="status" className="text-sm text-text-secondary">{status}</p>
    </div>
  );
}

export default QuoteAssistant;
