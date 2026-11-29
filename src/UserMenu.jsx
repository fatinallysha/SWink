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
    <div className="flex items-center gap-3">
      <span className="hidden max-w-40 truncate text-sm text-text-secondary sm:block">
        {user.name}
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
