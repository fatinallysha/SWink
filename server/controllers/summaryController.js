import pool from "../config/database.js";
import { collectStats, writeSummary } from "../utils/adminSummary.js";

export async function createSummary(req, res) {
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ message: "The AI summary is not set up yet." });
  }
  const stats = await collectStats(pool);
  try {
    return res.json({ summary: await writeSummary(stats) });
  } catch (error) {
    console.error("AI summary failed:", error.message);
    return res.status(502).json({ message: "The AI summary is unavailable." });
  }
}
