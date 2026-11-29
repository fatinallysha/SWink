import { useState } from "react";
import AdminAdminsTab from "./AdminAdminsTab.jsx";
import AdminHomeTab from "./AdminHomeTab.jsx";
import AdminQuotationsTab from "./AdminQuotationsTab.jsx";
import { PageHeader } from "./components.jsx";

const tabs = [
  { path: "/admin", label: "Home" },
  { path: "/admin/quotations", label: "Quotations" },
  { path: "/admin/admins", label: "Admins" },
];

export default function AdminPage({ user, userMenu, pathname, onNavigate }) {
  // The quotation to highlight after choosing it on the Home tab.
  const [focusId, setFocusId] = useState(null);
  const current = tabs.some((tab) => tab.path === pathname) ? pathname : "/admin";

  function openTab(path) {
    setFocusId(null);
    onNavigate(path);
  }

  function openQuotation(id) {
    setFocusId(id);
    onNavigate("/admin/quotations");
  }

  return (
    <main className="min-h-screen bg-background px-4 pb-10 pt-3 text-text-primary sm:px-6 sm:pt-6">
      <div className="mx-auto w-full max-w-[720px]">
        <PageHeader userMenu={userMenu} />
        <nav aria-label="Admin sections" className="mt-4 grid grid-cols-3 border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.path}
              type="button"
              onClick={() => openTab(tab.path)}
              aria-current={current === tab.path ? "page" : undefined}
              className={`min-h-11 cursor-pointer border-b-2 px-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                current === tab.path
                  ? "border-primary text-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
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
      </div>
    </main>
  );
}
