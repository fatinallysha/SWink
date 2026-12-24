import pool from "../config/database.js";
import { sendPushNotification } from "../utils/pushNotifications.js";

const maxLength = 1000;

const parseId = (value) => (/^[1-9]\d{0,9}$/.test(String(value)) ? Number(value) : null);

// Customers can only ever reach their own thread. Admins choose one in the address.
async function findThread(req, res) {
  if (req.user.role === "user") return req.user.id;

  const customerId = parseId(req.params.customerId);
  if (customerId) {
    const [rows] = await pool.execute(
      "SELECT user_id FROM users WHERE user_id = ? AND role = 'user'",
      [customerId],
    );
    if (rows[0]) return customerId;
  }
  res.status(404).json({ message: "Customer not found." });
  return null;
}

const otherSide = (role) => (role === "admin" ? "user" : "admin");

const messageColumns = `
  m.message_id AS id, m.sender_role AS senderRole, u.name AS senderName,
  m.body, m.created_at AS createdAt
`;

export async function listChatMessages(req, res) {
  const customerId = await findThread(req, res);
  if (!customerId) return;

  // The newest 200, returned oldest first.
  const [rows] = await pool.execute(
    `SELECT ${messageColumns}
     FROM chat_messages m
     LEFT JOIN users u ON u.user_id = m.sender_id
     WHERE m.customer_id = ?
     ORDER BY m.message_id DESC
     LIMIT 200`,
    [customerId],
  );
  return res.json({ messages: rows.reverse() });
}

export async function sendChatMessage(req, res) {
  const customerId = await findThread(req, res);
  if (!customerId) return;

  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";
  if (!body || body.length > maxLength) {
    return res
      .status(400)
      .json({ message: `Write a message of up to ${maxLength} characters.` });
  }

  const [result] = await pool.execute(
    `INSERT INTO chat_messages (customer_id, sender_id, sender_role, body)
     VALUES (?, ?, ?, ?)`,
    [customerId, req.user.id, req.user.role, body],
  );
  const [rows] = await pool.execute(
    `SELECT ${messageColumns}
     FROM chat_messages m
     LEFT JOIN users u ON u.user_id = m.sender_id
     WHERE m.message_id = ?`,
    [result.insertId],
  );

  if (req.user.role === "admin") {
    // Not awaited: a slow push service should not delay the reply.
    sendPushNotification(customerId, "New message from SWink", body.slice(0, 120), "/?chat=open")
      .catch((error) => console.error("Could not send chat push notification:", error));
  }

  return res.status(201).json({ message: rows[0] });
}

// Marks the other side's messages as read, up to the newest one actually shown.
export async function markChatRead(req, res) {
  const customerId = await findThread(req, res);
  if (!customerId) return;

  const upToId = parseId(req.body?.upToId);
  if (!upToId) return res.status(400).json({ message: "Invalid message ID." });

  await pool.execute(
    `UPDATE chat_messages SET is_read = 1
     WHERE customer_id = ? AND sender_role = ? AND is_read = 0 AND message_id <= ?`,
    [customerId, otherSide(req.user.role), upToId],
  );
  return res.json({ ok: true });
}

export async function getUnreadCount(req, res) {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS unread FROM chat_messages
     WHERE customer_id = ? AND sender_role = 'admin' AND is_read = 0`,
    [req.user.id],
  );
  return res.json({ unread: Number(rows[0].unread) });
}

// Admin inbox: every customer who has a thread, newest activity first.
export async function listChats(req, res) {
  const [rows] = await pool.execute(
    `SELECT u.user_id AS customerId, u.name, u.email,
            m.body AS lastMessage, m.sender_role AS lastSender, m.created_at AS lastAt,
            t.unread
     FROM (
       SELECT customer_id, MAX(message_id) AS last_id,
              SUM(sender_role = 'user' AND is_read = 0) AS unread
       FROM chat_messages
       GROUP BY customer_id
     ) t
     INNER JOIN chat_messages m ON m.message_id = t.last_id
     INNER JOIN users u ON u.user_id = t.customer_id
     ORDER BY t.last_id DESC`,
  );
  return res.json({ chats: rows.map((row) => ({ ...row, unread: Number(row.unread) })) });
}
