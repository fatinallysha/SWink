import { Router } from "express";
import {
  getCurrentUser,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { requireJson } from "../middleware/auth.js";
import { validateLogin, validateRegistration } from "../middleware/validateAuth.js";

const router = Router();

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/me", getCurrentUser);
router.post("/register", requireJson, validateRegistration, register);
router.post("/login", requireJson, validateLogin, login);
router.post("/logout", requireJson, logout);

export default router;
