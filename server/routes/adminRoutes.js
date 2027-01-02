import { Router } from "express";
import {
  createAdmin,
  downloadArtwork,
  listAdmins,
  listQuotations,
  updateQuotationStatus,
  updateQuotationDeliveryFee,
} from "../controllers/adminController.js";
import {
  listChats,
  listChatMessages,
  markChatRead,
  sendChatMessage,
} from "../controllers/chatController.js";
import { requireJson, requireRole } from "../middleware/auth.js";
import { validateNewAdmin } from "../middleware/validateAuth.js";
import { viewPaymentReceipt } from "../controllers/paymentController.js";
import { createSummary } from "../controllers/summaryController.js";
import { summaryLimiter } from "../middleware/rateLimits.js";

const router = Router();

// Every route below is for logged-in admins only.
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
router.use(requireRole("admin"));

router.get("/quotations", listQuotations);
router.patch("/quotations/:quotationId/status", requireJson, updateQuotationStatus);
router.patch("/quotations/:quotationId/price", requireJson, updateQuotationDeliveryFee);
router.get("/quotation-items/:itemId/artwork", downloadArtwork);
router.get("/quotations/:quotationId/payment-receipt", viewPaymentReceipt);
router.post("/summary", summaryLimiter, requireJson, createSummary);
router.get("/admins", listAdmins);
router.post("/admins", requireJson, validateNewAdmin, createAdmin);

router.get("/chats", listChats);
router.get("/chats/:customerId/messages", listChatMessages);
router.post("/chats/:customerId/messages", requireJson, sendChatMessage);
router.post("/chats/:customerId/read", requireJson, markChatRead);

export default router;
