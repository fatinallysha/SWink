import { useState } from "react";
import { SecondaryButton } from "./components.jsx";

export default function UserMenu({ user, onNavigate, onLogout, showAdminLink }) {
  const [failed, setFailed] = useState(false);

  // Still checking who is logged in.
  if (user === undefined) return null;

  if (!user) {
    return <SecondaryButton onClick={() => onNavigate("/login")}>Log in</SecondaryButton>;
  }

  async function handleLogout() {
    setFailed(false);
    try {
      await onLogout();
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <span className="hidden items-center gap-2.5 pr-1 sm:flex">
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-full border border-border-strong bg-surface text-sm font-semibold text-primary"
        >
          {user.name?.trim().charAt(0).toUpperCase() || "?"}
        </span>
        <span className="max-w-40 truncate text-sm font-medium text-text-primary">
          {user.name}
        </span>
      </span>
      {user.role === "admin" && showAdminLink && (
        <SecondaryButton onClick={() => onNavigate("/admin")}>Admin</SecondaryButton>
      )}
      <SecondaryButton onClick={handleLogout}>
        {failed ? "Retry log out" : "Log out"}
      </SecondaryButton>
    </div>
  );
}
