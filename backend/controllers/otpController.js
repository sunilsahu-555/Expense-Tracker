import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendOTPEmail } from "../utils/emailService.js";

// Store OTPs in memory: { email: { otp, expiresAt, verified } }
const otpStore = new Map();

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// @route POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("No account found with this email");
  }

  const otp = generateOTP();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  otpStore.set(email, { otp, expiresAt });

  await sendOTPEmail({ email, otp });

  res.json({ success: true, message: "OTP sent to your email" });
});

// @route POST /api/auth/verify-otp
export const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const record = otpStore.get(email);

  if (!record) {
    res.status(400);
    throw new Error("OTP not found. Please request a new one");
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email);
    res.status(400);
    throw new Error("OTP has expired. Please request a new one");
  }

  if (record.otp !== otp) {
    res.status(400);
    throw new Error("Invalid OTP. Please try again");
  }

  otpStore.set(email, { ...record, verified: true });

  res.json({ success: true, message: "OTP verified successfully" });
});

// @route POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const record = otpStore.get(email);

  if (!record || !record.verified || record.otp !== otp) {
    res.status(400);
    throw new Error("Invalid or unverified OTP");
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(email);
    res.status(400);
    throw new Error("OTP expired. Please start again");
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.password = newPassword;
  await user.save();

  otpStore.delete(email);

  res.json({ success: true, message: "Password reset successfully. Please login." });
});