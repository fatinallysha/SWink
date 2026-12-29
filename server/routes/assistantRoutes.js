import { Router } from "express";
import { requireJson, requireRole } from "../middleware/auth.js";
import { assistantLimiter } from "../middleware/rateLimits.js";
import { readRequest } from "../utils/quoteAssistant.js";

const router = Router();

router.post("/quote", assistantLimiter, requireRole("user"), requireJson, async (req, res) => {
  const message = String(req.body?.message ?? "").trim();
  if (!message || message.length > 1000) {
    return res.status(400).json({ message: "Describe your order in up to 1000 characters." });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ message: "The assistant is not set up yet. Please fill in the form." });
  }
  try {
    return res.json(await readRequest(message));
  } catch (error) {
    console.error("Quote assistant failed:", error.message);
    return res.status(502).json({ message: "The assistant is unavailable. Please fill in the form." });
  }
});

export default router;
