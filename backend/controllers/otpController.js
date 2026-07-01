import crypto from "crypto";
import nodemailer from "nodemailer";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

// Store OTPs in memory: { email: { otp, expiresAt } }
// For production, use Redis instead of in-memory storage
const otpStore = new Map();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Generate 6-digit OTP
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

  // Send email
  await transporter.sendMail({
    from: `"Expense Tracker" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your Password Reset OTP",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #f8fafc; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="background: #2563eb; display: inline-block; padding: 12px 16px; border-radius: 12px;">
            <span style="color: white; font-size: 20px; font-weight: bold;">💰 Expense Tracker</span>
          </div>
        </div>
        <h2 style="color: #1e293b; text-align: center;">Password Reset OTP</h2>
        <p style="color: #64748b; text-align: center;">Use the OTP below to reset your password. It expires in <strong>10 minutes</strong>.</p>
        <div style="background: #1e293b; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0;">
          <span style="color: #3b82f6; font-size: 40px; font-weight: bold; letter-spacing: 12px;">${otp}</span>
        </div>
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">If you did not request this, ignore this email. Your password will not change.</p>
      </div>
    `,
  });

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

  // Mark OTP as verified (keep in store for reset step)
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

  user.password = newPassword; // pre-save hook hashes it
  await user.save();

  otpStore.delete(email); // clean up

  res.json({ success: true, message: "Password reset successfully. Please login." });
});
