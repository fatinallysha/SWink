import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import ChatThread from "./ChatThread.jsx";
import { UnreadBadge } from "./components.jsx";
import usePolling from "./usePolling.js";

async function request(path, body) {
  let response;
  try {
    response = await fetch(
      `/api/chat/${path}`,
      body && {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
  } catch {
    throw new Error("Could not reach the server. Please check your connection and try again.");
  }
  const result = await response.json().catch(() => null);
  if (response.status === 401) throw new Error("Your login has expired. Please log in again.");
  if (!response.ok || !result) {
    throw new Error(result?.message || "Could not load the chat. Please try again.");
  }
  return result;
}

const load = async () => (await request("messages")).messages;
const send = async (body) => (await request("messages", { body })).message;
const markRead = (upToId) => request("read", { upToId });

// The customer's floating chatbox.
export default function ChatWidget() {
  const location = useLocation();
  // A push notification opens the site with ?chat=open.
  const [open, setOpen] = useState(
    () => new URLSearchParams(location.search).get("chat") === "open",
  );
  const [unread, setUnread] = useState(0);

  const checkUnread = useCallback(async () => {
    try {
      setUnread((await request("unread")).unread);
    } catch {
      // Keep the last count; the next check tries again.
    }
  }, []);
  usePolling(checkUnread, 10000);

  if (!open) {
    return (
      <button
        type="button"
        data-chat-button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 flex min-h-14 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-neutral-900 shadow-2xl transition hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 5h16v11H9l-5 4V5Z" strokeLinejoin="round" />
        </svg>
        Chat
        <UnreadBadge count={unread} />
      </button>
    );
  }

  return (
    <section
      aria-label="Chat with SWink"
      onKeyDown={(event) => event.key === "Escape" && close()}
      className="fixed inset-x-2 bottom-2 z-40 flex h-[min(32rem,calc(100dvh-1rem))] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface text-text-primary shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-96"
    >
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-2">
        <h2 className="font-semibold">Chat with SWink</h2>
        <button
          type="button"
          onClick={close}
          aria-label="Close chat"
          className="flex size-11 items-center justify-center rounded-md text-xl text-text-muted hover:text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        >
          ×
        </button>
      </header>
      <ChatThread
        mine="user"
        load={load}
        send={send}
        markRead={markRead}
        emptyText="Ask us about your quotation or order. We will reply here."
      />
    </section>
  );

  function close() {
    setOpen(false);
    checkUnread();
  }
}
