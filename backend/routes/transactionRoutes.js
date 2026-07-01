import express from "express";
import { body } from "express-validator";
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  exportTransactionsCSV,
} from "../controllers/transactionController.js";
import { exportTransactionsPDF } from "../controllers/pdfController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateMiddleware.js";
import { CATEGORIES } from "../models/Transaction.js";

const router = express.Router();
router.use(protect);

const transactionValidators = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("amount").isFloat({ gt: 0 }).withMessage("Amount must be greater than 0"),
  body("type").isIn(["income", "expense"]).withMessage("Type must be income or expense"),
  body("category").isIn(CATEGORIES).withMessage("Invalid category"),
];

router.get("/", getTransactions);
router.get("/export/csv", exportTransactionsCSV);
router.get("/export/pdf", exportTransactionsPDF);
router.post("/", transactionValidators, validateRequest, createTransaction);
router.put("/:id", updateTransaction);
router.delete("/:id", deleteTransaction);

export default router;
