import { useCallback, useState } from "react";
import { fetchChatMessages, markChatRead, sendChatMessage } from "./adminApi.js";
import ChatThread from "./ChatThread.jsx";
import { Card, EmptyState, ErrorBanner, SecondaryButton, UnreadBadge } from "./components.jsx";
import LoadState from "./LoadState.jsx";

function Conversation({ chat, onBack, onChanged }) {
  const { customerId } = chat;
  const load = useCallback(() => fetchChatMessages(customerId), [customerId]);
  const send = useCallback(
    async (body) => {
      const message = await sendChatMessage(customerId, body);
      onChanged();
      return message;
    },
    [customerId, onChanged],
  );
  const markRead = useCallback(
    async (upToId) => {
      await markChatRead(customerId, upToId);
      onChanged();
    },
    [customerId, onChanged],
  );

  return (
    <Card className="flex h-[70vh] min-h-96 flex-col overflow-hidden">
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <SecondaryButton className="md:hidden" onClick={onBack}>Back</SecondaryButton>
        <div className="min-w-0">
          <h2 className="truncate font-semibold">{chat.name}</h2>
          <p className="truncate text-xs text-text-muted">{chat.email}</p>
        </div>
      </header>
      <ChatThread
        mine="admin"
        load={load}
        send={send}
        markRead={markRead}
        emptyText="No messages yet."
      />
    </Card>
  );
}

export default function AdminMessagesTab({ chats, error, onChanged }) {
  const [selectedId, setSelectedId] = useState(null);

  if (!chats) return <LoadState error={error} onRetry={onChanged} />;
  if (chats.length === 0) {
    return (
      <Card>
        <EmptyState
          heading="No messages yet"
          description="Chats appear here when a customer sends a message."
        />
      </Card>
    );
  }

  const selected = chats.find((chat) => chat.customerId === selectedId);

  return (
    <div className="space-y-3">
      <ErrorBanner message={error} />
      <div className="grid gap-4 md:grid-cols-[280px_minmax(0,1fr)]">
        <ul className={`space-y-2 md:max-h-[70vh] md:overflow-y-auto ${selected ? "hidden md:block" : ""}`}>
          {chats.map((chat) => (
            <li key={chat.customerId}>
              <button
                type="button"
                onClick={() => setSelectedId(chat.customerId)}
                aria-current={chat.customerId === selectedId ? "true" : undefined}
                className={`w-full rounded-lg border px-4 py-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                  chat.customerId === selectedId
                    ? "border-primary bg-primary/10"
                    : "border-border bg-surface hover:border-border-strong"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold">{chat.name}</span>
                  <UnreadBadge count={chat.unread} />
                </span>
                <span className="block truncate text-xs text-text-muted">
                  {chat.lastSender === "admin" ? "SWink: " : ""}
                  {chat.lastMessage}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {selected ? (
          <Conversation
            key={selected.customerId}
            chat={selected}
            onBack={() => setSelectedId(null)}
            onChanged={onChanged}
          />
        ) : (
          <p className="hidden rounded-xl border border-dashed border-border-strong p-10 text-center text-sm text-text-muted md:block">
            Choose a customer to read and reply.
          </p>
        )}
      </div>
    </div>
  );
}
