import { createHash, randomBytes } from "node:crypto";
import pool from "../config/database.js";
import { isEmailConfigured, sendEmail } from "../utils/email.js";
import { hashPassword } from "../utils/password.js";

const linkMinutes = 30;
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

// Never built from the request's Host header, which a stranger could fake.
function siteUrl() {
  const { APP_URL, RAILWAY_PUBLIC_DOMAIN } = process.env;
  const url = APP_URL || (RAILWAY_PUBLIC_DOMAIN ? `https://${RAILWAY_PUBLIC_DOMAIN}` : "");
  return url.replace(/\/+$/, "");
}

const isLocal = (url) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(url);

async function createAndSendLink(email, baseUrl) {
  const [rows] = await pool.execute(
    "SELECT user_id AS id, name, email FROM users WHERE email = ?",
    [email],
  );
  const account = rows[0];
  if (!account) return;

  // At most one email every two minutes for the same account.
  const [recent] = await pool.execute(
    `SELECT 1 FROM password_resets
     WHERE user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 2 MINUTE)`,
    [account.id],
  );
  if (recent[0]) return;

  const token = randomBytes(32).toString("base64url");
  await pool.execute("DELETE FROM password_resets WHERE user_id = ? OR expires_at <= NOW()", [account.id]);
  await pool.execute(
    `INSERT INTO password_resets (token_hash, user_id, expires_at)
     VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ${linkMinutes} MINUTE))`,
    [hashToken(token), account.id],
  );

  // The part after # stays in the browser, so the token is not written to server logs.
  const link = `${baseUrl}/reset-password#token=${token}`;
  if (!isEmailConfigured()) {
    console.log(`Email is not set up. Local reset link for ${account.email}: ${link}`);
    return;
  }
  await sendEmail({
    to: account.email,
    subject: "Reset your SWink password",
    text:
      `Hello ${account.name},\n\n` +
      `Open this link to choose a new password. It works once, for ${linkMinutes} minutes:\n${link}\n\n` +
      "If you did not ask for this, you can ignore this email.\n\nSWink",
  });
}

export function forgotPassword(req, res) {
  const baseUrl = siteUrl();
  if (!baseUrl || (!isEmailConfigured() && !isLocal(baseUrl))) {
    console.warn("Password reset is off: set MAIL_FROM and the MAILJET keys (and APP_URL).");
    return res.status(503).json({
      message: "Password reset is not available yet. Please contact SWink.",
    });
  }

  // Answer first, so the reply is the same whether or not the account exists.
  createAndSendLink(req.body.email, baseUrl).catch((error) =>
    console.error("Could not send the password reset email:", error),
  );
  return res.json({ message: "If an account uses that email, a reset link is on its way." });
}

export async function resetPassword(req, res) {
  const tokenHash = hashToken(req.body.token);
  const invalid = () =>
    res.status(400).json({ message: "This reset link has expired or was already used." });

  const [rows] = await pool.execute(
    `SELECT u.user_id AS id, u.role
     FROM password_resets r
     INNER JOIN users u ON u.user_id = r.user_id
     WHERE r.token_hash = ? AND r.expires_at > NOW()`,
    [tokenHash],
  );
  const account = rows[0];
  if (!account) return invalid();
  if (account.role === "admin" && req.body.password.length < 12) {
    return res.status(400).json({ message: "Admin passwords need at least 12 characters." });
  }

  const passwordHash = await hashPassword(req.body.password);
  // Deleting the link is what claims it, so two requests cannot both use it.
  const [claimed] = await pool.execute("DELETE FROM password_resets WHERE token_hash = ?", [tokenHash]);
  if (claimed.affectedRows !== 1) return invalid();

  await pool.execute("UPDATE users SET password_hash = ? WHERE user_id = ?", [passwordHash, account.id]);
  // Sign out every device that used the old password.
  await pool.execute("DELETE FROM user_sessions WHERE user_id = ?", [account.id]);
  return res.json({ message: "Your password has been changed." });
}
