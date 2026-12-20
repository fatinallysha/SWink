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

// Quotation requests and payment receipts carry large file uploads.
export const uploadLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Too many uploads. Please wait a few minutes and try again.",
});
