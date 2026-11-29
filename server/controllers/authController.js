import pool from "../config/database.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { endSession, findSessionUser, startSession } from "../utils/session.js";

const maxAttempts = 5;
const attemptWindowMs = 15 * 60 * 1000;
const loginAttempts = new Map();

// Slows down password guessing. Counts are kept in memory and reset on restart.
function takeLoginAttempt(key) {
  const now = Date.now();
  for (const [savedKey, entry] of loginAttempts) {
    if (entry.resetAt <= now) loginAttempts.delete(savedKey);
  }

  const entry = loginAttempts.get(key) || { count: 0, resetAt: now + attemptWindowMs };
  entry.count += 1;
  loginAttempts.set(key, entry);
  return entry.count <= maxAttempts;
}

async function findAccountByEmail(email) {
  const [rows] = await pool.execute(
    "SELECT user_id AS id, name, email, password_hash, role FROM users WHERE email = ?",
    [email],
  );
  return rows[0] || null;
}

// Returns null if the email is already registered.
export async function insertAccount({ name, email, password, role }) {
  try {
    const [result] = await pool.execute(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
      [name, email, await hashPassword(password), role],
    );
    return { id: result.insertId, name, email, role };
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return null;
    throw error;
  }
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  // Sign-up always creates a customer. The role is never taken from the request.
  const user = await insertAccount({ name, email, password, role: "user" });
  if (!user) {
    return res.status(409).json({
      message: "An account with this email already exists. Log in instead.",
    });
  }

  await startSession(req, res, user.id);
  return res.status(201).json({ user });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const attemptKey = `${req.ip}|${email}`;
  if (!takeLoginAttempt(attemptKey)) {
    return res.status(429).json({
      message: "Too many attempts. Wait 15 minutes, then try again.",
    });
  }

  const account = await findAccountByEmail(email);
  const correct = await verifyPassword(password, account?.password_hash);
  if (!correct) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }

  loginAttempts.delete(attemptKey);
  await startSession(req, res, account.id);
  const { id, name, role } = account;
  return res.json({ user: { id, name, email: account.email, role } });
}

export async function logout(req, res) {
  await endSession(req, res);
  return res.status(204).end();
}

export async function getCurrentUser(req, res) {
  return res.json({ user: await findSessionUser(req) });
}

// Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD in the environment.
export async function ensureAdminAccount() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) return;

  const existing = await findAccountByEmail(email);
  if (existing) {
    if (existing.role !== "admin") {
      console.warn(`${email} is already a customer account, so it was not made an admin.`);
    }
    return;
  }

  if (password.length < 12 || password.length > 128) {
    console.warn("Admin account not created: ADMIN_PASSWORD needs 12 to 128 characters.");
    return;
  }

  await insertAccount({ name: "Admin", email, password, role: "admin" });
  console.log(`Admin account created for ${email}`);
}
