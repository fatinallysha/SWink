import { createHash, randomBytes } from "node:crypto";
import pool from "../config/database.js";

// A session is how the server remembers who is logged in.
const cookieName = "swink_session";
const sessionDays = 7;

const hashToken = (token) => createHash("sha256").update(token).digest("hex");

function readToken(req) {
  const prefix = `${cookieName}=`;
  const cookie = (req.headers.cookie || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix));
  return cookie ? cookie.slice(prefix.length) : null;
}

function cookieOptions(req) {
  return { httpOnly: true, sameSite: "lax", secure: req.secure, path: "/" };
}

async function deleteCurrentSession(req) {
  const token = readToken(req);
  if (token) {
    await pool.execute("DELETE FROM user_sessions WHERE token_hash = ?", [hashToken(token)]);
  }
}

export async function startSession(req, res, userId) {
  await deleteCurrentSession(req);
  await pool.execute("DELETE FROM user_sessions WHERE expires_at <= NOW()");

  const token = randomBytes(32).toString("base64url");
  await pool.execute(
    `
      INSERT INTO user_sessions (token_hash, user_id, expires_at)
      VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ${sessionDays} DAY))
    `,
    [hashToken(token), userId],
  );
  res.cookie(cookieName, token, {
    ...cookieOptions(req),
    maxAge: sessionDays * 24 * 60 * 60 * 1000,
  });
}

export async function endSession(req, res) {
  await deleteCurrentSession(req);
  res.clearCookie(cookieName, cookieOptions(req));
}

export async function findSessionUser(req) {
  const token = readToken(req);
  if (!token) return null;

  const [rows] = await pool.execute(
    `
      SELECT u.user_id AS id, u.name, u.email, u.role
      FROM user_sessions s
      INNER JOIN users u ON u.user_id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > NOW()
    `,
    [hashToken(token)],
  );
  return rows[0] || null;
}
