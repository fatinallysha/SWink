import { useCallback, useState } from "react";
import AdminAdminsTab from "./AdminAdminsTab.jsx";
import AdminHomeTab from "./AdminHomeTab.jsx";
import AdminMessagesTab from "./AdminMessagesTab.jsx";
import { fetchChats } from "./adminApi.js";
import AdminQuotationsTab from "./AdminQuotationsTab.jsx";
import { PageShell, TabBar, UnreadBadge } from "./components.jsx";
import usePolling from "./usePolling.js";

const tabs = [
  { key: "/admin", label: "Home" },
  { key: "/admin/quotations", label: "Quotations" },
  { key: "/admin/messages", label: "Messages" },
  { key: "/admin/admins", label: "Admins" },
];

export default function AdminPage({ user, userMenu, pathname, onNavigate }) {
  // The quotation to highlight after choosing it on the Home tab.
  const [focusId, setFocusId] = useState(null);
  const current = tabs.some((tab) => tab.key === pathname) ? pathname : "/admin";

  // Kept here so the unread count shows on the Messages tab from every admin page.
  const [chats, setChats] = useState(null);
  const [chatError, setChatError] = useState("");
  const loadChats = useCallback(async () => {
    try {
      setChats(await fetchChats());
      setChatError("");
    } catch (loadError) {
      setChatError(loadError.message);
    }
  }, []);
  usePolling(loadChats, 5000);

  const unread = (chats || []).reduce((total, chat) => total + chat.unread, 0);
  const labelledTabs = tabs.map((tab) =>
    tab.key === "/admin/messages"
      ? { ...tab, label: <>{tab.label}<UnreadBadge count={unread} className="ml-2" /></> }
      : tab,
  );

  function openTab(path) {
    setFocusId(null);
    onNavigate(path);
  }

  function openQuotation(id) {
    setFocusId(id);
    onNavigate("/admin/quotations");
  }

  return (
    <PageShell userMenu={userMenu}>
      <TabBar label="Admin sections" tabs={labelledTabs} current={current} onSelect={openTab} />
      <div className="pt-6">
        {current === "/admin" && (
          <AdminHomeTab
            user={user}
            onOpenQuotation={openQuotation}
            onViewAll={() => openTab("/admin/quotations")}
          />
        )}
        {current === "/admin/quotations" && <AdminQuotationsTab focusId={focusId} />}
        {current === "/admin/messages" && (
          <AdminMessagesTab chats={chats} error={chatError} onChanged={loadChats} />
        )}
        {current === "/admin/admins" && <AdminAdminsTab />}
      </div>
    </PageShell>
  );
}
