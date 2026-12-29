import { rateLimit } from "express-rate-limit";

// Counts are kept per IP address in memory, so they reset when the server restarts.
function limiter({ windowMs, limit, message }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message },
  });
}

// Anyone can create a customer account, so slow down bulk sign-ups.
export const registerLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: "Too many sign-ups from this address. Please try again later.",
});

export const chatLimiter = limiter({
  windowMs: 60 * 1000,
  limit: 30,
  message: "You are sending messages too quickly. Please wait a moment.",
});

// Each assistant request uses the AI service's quota.
export const assistantLimiter = limiter({
  windowMs: 60 * 1000,
  limit: 5,
  message: "Please wait a minute before using the assistant again.",
});

// Quotation requests and payment receipts carry large file uploads.
export const uploadLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Too many uploads. Please wait a few minutes and try again.",
});

export const passwordResetLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many password reset attempts. Please wait 15 minutes.",
});
