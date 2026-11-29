import { findSessionUser } from "../utils/session.js";

// Protects an API route, for example: router.get("/", requireRole("admin"), handler)
// Inside the handler, req.user holds the id, name, email and role.
export function requireRole(...roles) {
  return async (req, res, next) => {
    const user = await findSessionUser(req);
    if (!user) {
      return res.status(401).json({ message: "Please log in." });
    }
    if (roles.length > 0 && !roles.includes(user.role)) {
      return res.status(403).json({ message: "Your account does not have access to this." });
    }

    req.user = user;
    return next();
  };
}

// Any logged-in account.
export const requireAuth = requireRole();

// Other websites cannot send JSON here without permission, which blocks forged requests.
export function requireJson(req, res, next) {
  if (!req.is("application/json")) {
    return res.status(415).json({ message: "Send the request as JSON." });
  }
  return next();
}
