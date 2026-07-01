import rateLimit from "express-rate-limit";

/**
 * Fix 4: Account lockout protection
 * Stricter rate limit specifically for login attempts.
 * After 10 failed attempts per IP → locked for 15 minutes.
 * This is separate from the general auth limiter in server.js.
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // max 10 login attempts per IP
  skipSuccessfulRequests: true, // don't count successful logins
  message: {
    success: false,
    message: "Too many failed login attempts. Your account access is temporarily locked for 15 minutes.",
  },
});
