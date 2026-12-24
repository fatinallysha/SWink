import { useState } from "react";
import AdminAdminsTab from "./AdminAdminsTab.jsx";
import AdminHomeTab from "./AdminHomeTab.jsx";
import AdminQuotationsTab from "./AdminQuotationsTab.jsx";
import { PageShell, TabBar } from "./components.jsx";

const tabs = [
  { key: "/admin", label: "Home" },
  { key: "/admin/quotations", label: "Quotations" },
  { key: "/admin/admins", label: "Admins" },
];

export default function AdminPage({ user, userMenu, pathname, onNavigate }) {
  // The quotation to highlight after choosing it on the Home tab.
  const [focusId, setFocusId] = useState(null);
  const current = tabs.some((tab) => tab.key === pathname) ? pathname : "/admin";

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
      <TabBar label="Admin sections" tabs={tabs} current={current} onSelect={openTab} />
      <div className="pt-6">
        {current === "/admin" && (
          <AdminHomeTab
            user={user}
            onOpenQuotation={openQuotation}
            onViewAll={() => openTab("/admin/quotations")}
          />
        )}
        {current === "/admin/quotations" && <AdminQuotationsTab focusId={focusId} />}
        {current === "/admin/admins" && <AdminAdminsTab />}
      </div>
    </PageShell>
  );
}
