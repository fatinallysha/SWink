import { GoogleGenAI } from "@google/genai";

// Only totals are collected here: no names, phone numbers, addresses or
// message text ever reach the AI service.
export async function collectStats(db) {
  const rows = async (sql) => (await db.execute(sql))[0];

  const statuses = await rows(
    "SELECT status, COUNT(*) AS total FROM quotations GROUP BY status",
  );
  const [activity] = await rows(`
    SELECT
      COALESCE(SUM(created_at >= NOW() - INTERVAL 7 DAY), 0) AS last7,
      COALESCE(SUM(created_at >= NOW() - INTERVAL 14 DAY
                   AND created_at < NOW() - INTERVAL 7 DAY), 0) AS previous7,
      COALESCE(SUM(CASE WHEN payment_status = 'Paid' AND status <> 'Cancelled'
                         AND created_at >= NOW() - INTERVAL 30 DAY
                        THEN final_total END), 0) AS paid30,
      MAX(CASE WHEN status = 'Quotation Requested'
               THEN TIMESTAMPDIFF(DAY, created_at, NOW()) END) AS oldestWaiting
    FROM quotations
  `);
  const services = await rows(`
    SELECT service_type AS service, COUNT(*) AS total
    FROM quotation_items
    WHERE created_at >= NOW() - INTERVAL 30 DAY
    GROUP BY service_type
    ORDER BY total DESC
  `);
  const [chat] = await rows(
    "SELECT COUNT(*) AS unread FROM chat_messages WHERE sender_role = 'user' AND is_read = 0",
  );

  return {
    quotationsByStatus: Object.fromEntries(
      statuses.map(({ status, total }) => [status, Number(total)]),
    ),
    newQuotationsLast7Days: Number(activity.last7),
    newQuotationsPrevious7Days: Number(activity.previous7),
    paidSalesRMFromQuotationsOfLast30Days: Number(activity.paid30),
    oldestUnreviewedQuotationDays:
      activity.oldestWaiting === null ? null : Number(activity.oldestWaiting),
    itemsRequestedLast30DaysByService: Object.fromEntries(
      services.map(({ service, total }) => [service, Number(total)]),
    ),
    unreadCustomerMessages: Number(chat.unread),
  };
}

let client;
export async function writeSummary(stats) {
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await client.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-3.1-flash-lite",
    contents: JSON.stringify(stats),
    config: {
      systemInstruction:
        "You brief the admin of a printing shop. Using only the figures given, write plain " +
        "text in simple English, under 120 words: one sentence on how business is going, " +
        "then up to three actions to take today, most urgent first, each on a new line " +
        "starting with '- '. 'Quotation Requested' waits for the admin's review and " +
        "'Pending Payment Verification' waits for the admin to check a receipt. " +
        "Do not invent figures or causes. If there is little data, say so.",
    },
  });
  const text = response.text?.trim();
  if (!text) throw new Error("The AI returned no text.");
  return text;
}
