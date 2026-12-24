import { useCallback, useEffect, useRef, useState } from "react";
import { ErrorBanner, LoadingSpinner, PrimaryButton } from "./components.jsx";
import usePolling from "./usePolling.js";

const timeFormat = new Intl.DateTimeFormat("en-MY", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

function merge(current, incoming) {
  const byId = new Map((current || []).map((message) => [message.id, message]));
  for (const message of incoming) byId.set(message.id, message);
  return [...byId.values()].sort((a, b) => a.id - b.id);
}

// One conversation, used by both sides. `mine` is "user" or "admin".
// `load`, `send` and `markRead` must not change between renders.
export default function ChatThread({ mine, load, send, markRead, emptyText }) {
  const [messages, setMessages] = useState(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [sendError, setSendError] = useState("");
  const listRef = useRef(null);
  const readUpTo = useRef(0);

  const refresh = useCallback(async () => {
    try {
      const incoming = await load();
      setMessages((current) => merge(current, incoming));
      setLoadError("");

      const newest = incoming.filter((message) => message.senderRole !== mine).at(-1);
      if (newest && newest.id > readUpTo.current && !document.hidden) {
        await markRead(newest.id);
        readUpTo.current = newest.id;
      }
    } catch (error) {
      setLoadError(error.message);
    }
  }, [load, markRead, mine]);
  usePolling(refresh, 4000);

  // Jump to the newest message when one arrives.
  const lastId = messages?.at(-1)?.id;
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lastId]);

  async function submit(event) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;

    setSending(true);
    setSendError("");
    try {
      const message = await send(body);
      setMessages((current) => merge(current, [message]));
      setDraft("");
    } catch (error) {
      setSendError(error.message);
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(event) {
    // Enter sends, Shift+Enter starts a new line.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      submit(event);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div ref={listRef} role="log" aria-label="Messages" className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {messages === null && !loadError && (
          <div className="flex justify-center py-6 text-text-muted">
            <LoadingSpinner />
          </div>
        )}
        {messages?.length === 0 && (
          <p className="py-6 text-center text-sm text-text-muted">{emptyText}</p>
        )}
        {messages?.map((message) => {
          const own = message.senderRole === mine;
          // Customers see one "SWink" identity rather than individual admins.
          const sender = own
            ? mine === "admin" ? message.senderName || "Admin" : "You"
            : mine === "admin" ? message.senderName || "Customer" : "SWink";
          return (
            <div key={message.id} className={`flex flex-col ${own ? "items-end" : "items-start"}`}>
              <p
                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm ${
                  own ? "bg-primary text-neutral-900" : "border border-border bg-surface-muted text-text-primary"
                }`}
              >
                {message.body}
              </p>
              <span className="mt-1 text-xs text-text-muted">
                {sender} · {timeFormat.format(new Date(message.createdAt))}
              </span>
            </div>
          );
        })}
      </div>

      <form onSubmit={submit} className="space-y-2 border-t border-border p-3">
        <ErrorBanner message={sendError || loadError} />
        <div className="flex items-end gap-2">
          <textarea
            aria-label="Message"
            placeholder="Type a message"
            rows={2}
            maxLength={1000}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
            className="min-h-11 w-full min-w-0 resize-none rounded-md border border-border-strong bg-background px-3 py-2 text-base text-text-primary outline-none placeholder:text-neutral-500 focus:border-primary focus:ring-2 focus:ring-primary/25 sm:text-sm"
          />
          <PrimaryButton type="submit" loading={sending} disabled={!draft.trim()}>
            Send
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
}
