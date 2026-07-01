import express from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { forgotPassword, verifyOTP, resetPassword } from "../controllers/otpController.js";
import { validateRequest } from "../middleware/validateMiddleware.js";

const router = express.Router();

// Fix 1: OTP brute force protection
// Max 5 OTP requests per IP per 15 minutes
const otpRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many OTP requests. Please try again after 15 minutes." },
});

// Max 10 OTP verify attempts per IP per 15 minutes
const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many OTP attempts. Please try again after 15 minutes." },
});

router.post(
  "/forgot-password",
  otpRequestLimiter,
  [body("email").isEmail().withMessage("Valid email required")],
  validateRequest,
  forgotPassword
);

router.post(
  "/verify-otp",
  otpVerifyLimiter,
  [
    body("email").isEmail(),
    body("otp").isLength({ min: 6, max: 6 }).withMessage("OTP must be 6 digits"),
  ],
  validateRequest,
  verifyOTP
);

router.post(
  "/reset-password",
  otpVerifyLimiter,
  [
    body("email").isEmail(),
    body("otp").isLength({ min: 6, max: 6 }),
    body("newPassword").isLength({ min: 6, max: 20 }).withMessage("Password must be between 6 and 20 characters"),
  ],
  validateRequest,
  resetPassword
);

export default router;
