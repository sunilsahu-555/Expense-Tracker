import express from "express";
import { body } from "express-validator";
import { getBudgets, setBudget, deleteBudget } from "../controllers/budgetController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import { CATEGORIES } from "../models/Transaction.js";

const router = express.Router();
router.use(protect);

router.get("/", getBudgets);
router.post(
  "/",
  [
    body("category").isIn(CATEGORIES),
    body("monthlyLimit").isFloat({ min: 0 }),
  ],
  validateRequest,
  setBudget
);
router.delete("/:id", deleteBudget);

export default router;
