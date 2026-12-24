import { Router } from "express";
import { getInvoice } from "../controllers/invoiceController.js";
import { requireRole } from "../middleware/auth.js";

const router = Router();

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
router.get("/:id", requireRole("user", "admin"), getInvoice);

export default router;
