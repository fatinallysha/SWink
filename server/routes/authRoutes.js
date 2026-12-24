import { Router } from "express";
import {
  getCurrentUser,
  login,
  logout,
  register,
} from "../controllers/authController.js";
import { forgotPassword, resetPassword } from "../controllers/passwordResetController.js";
import { requireJson } from "../middleware/auth.js";
import { passwordResetLimiter } from "../middleware/rateLimits.js";
import {
  validateForgotPassword,
  validateLogin,
  validateRegistration,
  validateResetPassword,
} from "../middleware/validateAuth.js";

const router = Router();

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/me", getCurrentUser);
router.post("/register", requireJson, validateRegistration, register);
router.post("/login", requireJson, validateLogin, login);
router.post("/logout", requireJson, logout);

router.post("/forgot-password", passwordResetLimiter, requireJson, validateForgotPassword, forgotPassword);
router.post("/reset-password", passwordResetLimiter, requireJson, validateResetPassword, resetPassword);

export default router;
