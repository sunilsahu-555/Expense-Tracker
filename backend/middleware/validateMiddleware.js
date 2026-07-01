import { validationResult } from "express-validator";

// Runs after express-validator chains; returns 400 with the first
// validation error if any field failed validation.
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    return res.json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};
