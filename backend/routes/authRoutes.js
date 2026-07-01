import express from "express";
import { body } from "express-validator";
import {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import { blacklistToken } from "../middleware/tokenBlacklist.js";
import { loginLimiter } from "../middleware/accountLockout.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6, max: 20 })
      .withMessage("Password must be between 6 and 20 characters"),
  ],
  validateRequest,
  registerUser
);

// Fix 4: loginLimiter applied only to login route
router.post(
  "/login",
  loginLimiter,
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validateRequest,
  loginUser
);

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put(
  "/change-password",
  protect,
  [
    body("currentPassword").notEmpty(),
    body("newPassword").isLength({ min: 6, max: 20 }),
  ],
  validateRequest,
  changePassword
);

// Secure logout — blacklists the token so it cannot be replayed
router.post(
  "/logout",
  protect,
  asyncHandler(async (req, res) => {
    blacklistToken(req.token, req.tokenExp);
    res.json({ success: true, message: "Logged out successfully" });
  })
);

export default router;
