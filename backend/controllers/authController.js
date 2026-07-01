import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import asyncHandler from "../utils/asyncHandler.js";

// @route POST /api/auth/register
export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
      token: generateToken(user._id),
    },
  });
});

// @route POST /api/auth/login
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
      token: generateToken(user._id),
    },
  });
});

// @route GET /api/auth/profile
export const getProfile = asyncHandler(async (req, res) => {
  // req.user is set by the `protect` middleware
  res.json({ success: true, data: req.user });
});

// @route PUT /api/auth/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  user.name = req.body.name ?? user.name;
  user.currency = req.body.currency ?? user.currency;
  user.monthlyBudget = req.body.monthlyBudget ?? user.monthlyBudget;

  // Fix 5: Validate profile image — only allow base64 image data URLs
  // Allow empty string to remove photo
  if (req.body.profileImage === "") {
    user.profileImage = "";
  } else if (req.body.profileImage) {
    const isValidImage = /^data:image\/(jpeg|jpg|png|gif|webp);base64,/.test(req.body.profileImage);
    if (!isValidImage) {
      res.status(400);
      throw new Error("Invalid image format. Only JPEG, PNG, GIF, WEBP allowed.");
    }
    // Limit image size to 5MB (base64 ~1.37x original size)
    const base64Size = req.body.profileImage.length * 0.75;
    if (base64Size > 5 * 1024 * 1024) {
      res.status(400);
      throw new Error("Image too large. Maximum size is 5MB.");
    }
    user.profileImage = req.body.profileImage;
  }

  const updated = await user.save();
  res.json({ success: true, data: updated });
});

// @route PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  user.password = newPassword; // pre-save hook re-hashes it
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});
