import express from "express";
import {
  getSummary,
  getMonthlyAnalytics,
  getCategoryAnalytics,
} from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
router.use(protect);

router.get("/summary", getSummary);
router.get("/monthly", getMonthlyAnalytics);
router.get("/categories", getCategoryAnalytics);

export default router;
