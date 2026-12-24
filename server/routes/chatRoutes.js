import { Router } from "express";
import {
  getUnreadCount,
  listChatMessages,
  markChatRead,
  sendChatMessage,
} from "../controllers/chatController.js";
import { requireJson, requireRole } from "../middleware/auth.js";
import { chatLimiter } from "../middleware/rateLimits.js";

const router = Router();

// The customer side of the chat. Admin routes are in adminRoutes.js.
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
router.use(requireRole("user"));

router.get("/messages", listChatMessages);
router.post("/messages", chatLimiter, requireJson, sendChatMessage);
router.post("/read", requireJson, markChatRead);
router.get("/unread", getUnreadCount);

export default router;
