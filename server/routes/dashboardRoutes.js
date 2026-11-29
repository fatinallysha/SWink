import { Router } from "express";
import {
  getCustomerQuotationDetails,
  getCustomerQuotations,
  getProducts,
} from "../controllers/dashboardController.js";

const router = Router();

router.get("/products", getProducts);
router.get("/customer/quotations", getCustomerQuotations);
router.get("/customer/quotations/:id", getCustomerQuotationDetails);

export default router;
