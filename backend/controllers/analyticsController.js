import Transaction from "../models/Transaction.js";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendBudgetAlertEmail } from "../utils/emailService.js";
import { getCurrencySymbol } from "../utils/currencySymbols.js";

// @route GET /api/analytics/summary
export const getSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const totals = await Transaction.aggregate([
    { $match: { userId } },
    { $group: { _id: "$type", total: { $sum: "$amount" } } },
  ]);

  const totalIncome = totals.find((t) => t._id === "income")?.total || 0;
  const totalExpense = totals.find((t) => t._id === "expense")?.total || 0;

  const recentTransactions = await Transaction.find({ userId })
    .sort({ transactionDate: -1 })
    .limit(5);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const monthExpenseAgg = await Transaction.aggregate([
    { $match: { userId, type: "expense", transactionDate: { $gte: startOfMonth } } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  const currentMonthExpense = monthExpenseAgg[0]?.total || 0;

  const user = await User.findById(userId);
  const monthlyBudget = user.monthlyBudget || 0;
  const currency = user.currency || "INR";
  const symbol = getCurrencySymbol(currency);

  let budgetAlert = null;

  if (monthlyBudget > 0) {
    const ratio = currentMonthExpense / monthlyBudget;

    if (ratio >= 1) budgetAlert = "exceeded";
    else if (ratio >= 0.9) budgetAlert = "warning";

    // Fix 2: Only send email ONCE per month per alert type
    if (budgetAlert && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const now = new Date();
      const lastAlert = user.lastBudgetAlertSent;
      const lastType = user.lastBudgetAlertType;

      // Check if alert already sent this month for this type
      const alreadySentThisMonth =
        lastAlert &&
        lastAlert.getMonth() === now.getMonth() &&
        lastAlert.getFullYear() === now.getFullYear() &&
        lastType === budgetAlert;

      if (!alreadySentThisMonth) {
        sendBudgetAlertEmail({
          name: user.name,
          email: user.email,
          spent: currentMonthExpense,
          budget: monthlyBudget,
          currency,
          symbol,
        }).catch((err) => console.error("Budget alert email error:", err.message));

        // Update last alert sent
        await User.findByIdAndUpdate(userId, {
          lastBudgetAlertSent: now,
          lastBudgetAlertType: budgetAlert,
        });
      }
    }
  }

  res.json({
    success: true,
    data: {
      totalBalance: totalIncome - totalExpense,
      totalIncome,
      totalExpense,
      recentTransactions,
      currentMonthExpense,
      monthlyBudget,
      budgetAlert,
    },
  });
});

// @route GET /api/analytics/monthly
export const getMonthlyAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const results = await Transaction.aggregate([
    { $match: { userId, transactionDate: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: "$transactionDate" }, month: { $month: "$transactionDate" }, type: "$type" },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }

  const series = months.map(({ year, month }) => {
    const income = results.find(r => r._id.year === year && r._id.month === month && r._id.type === "income")?.total || 0;
    const expense = results.find(r => r._id.year === year && r._id.month === month && r._id.type === "expense")?.total || 0;
    return {
      label: new Date(year, month - 1, 1).toLocaleString("default", { month: "short", year: "2-digit" }),
      income,
      expense,
    };
  });

  res.json({ success: true, data: series });
});

// @route GET /api/analytics/categories
export const getCategoryAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { startDate, endDate } = req.query;

  const match = { userId, type: "expense" };
  if (startDate || endDate) {
    match.transactionDate = {};
    if (startDate) match.transactionDate.$gte = new Date(startDate);
    if (endDate) match.transactionDate.$lte = new Date(endDate);
  }

  const results = await Transaction.aggregate([
    { $match: match },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);

  res.json({
    success: true,
    data: results.map((r) => ({ category: r._id, total: r.total })),
  });
});
