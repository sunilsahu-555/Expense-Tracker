import Budget from "../models/Budget.js";
import Transaction from "../models/Transaction.js";
import asyncHandler from "../utils/asyncHandler.js";

// @route GET /api/budgets
// Returns each category budget alongside current-month spend so the
// frontend can render progress bars / alerts per category.
export const getBudgets = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const budgets = await Budget.find({ userId });

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const spendByCategory = await Transaction.aggregate([
    {
      $match: {
        userId,
        type: "expense",
        transactionDate: { $gte: startOfMonth },
      },
    },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
  ]);

  const data = budgets.map((b) => {
    const spent = spendByCategory.find((s) => s._id === b.category)?.total || 0;
    return {
      _id: b._id,
      category: b.category,
      monthlyLimit: b.monthlyLimit,
      spent,
      percentUsed: b.monthlyLimit > 0 ? Math.round((spent / b.monthlyLimit) * 100) : 0,
    };
  });

  res.json({ success: true, data });
});

// @route POST /api/budgets  (upsert by category)
export const setBudget = asyncHandler(async (req, res) => {
  const { category, monthlyLimit } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { userId: req.user._id, category },
    { monthlyLimit },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(201).json({ success: true, data: budget });
});

// @route DELETE /api/budgets/:id
export const deleteBudget = asyncHandler(async (req, res) => {
  const budget = await Budget.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!budget) {
    res.status(404);
    throw new Error("Budget not found");
  }
  res.json({ success: true, message: "Budget deleted" });
});
