import Transaction from "../models/Transaction.js";
import asyncHandler from "../utils/asyncHandler.js";
import { Parser as Json2csvParser } from "json2csv";

// @route GET /api/transactions
// Supports filtering, search, sort and pagination via query params:
// ?category=Food&type=expense&startDate=...&endDate=...&search=...&sortBy=amount&order=desc&page=1&limit=20
export const getTransactions = asyncHandler(async (req, res) => {
  const {
    category,
    type,
    startDate,
    endDate,
    search,
    sortBy = "transactionDate",
    order = "desc",
    page = 1,
    limit = 20,
  } = req.query;

  const filter = { userId: req.user._id };

  if (category) filter.category = category;
  if (type) filter.type = type;
  if (startDate || endDate) {
    filter.transactionDate = {};
    if (startDate) filter.transactionDate.$gte = new Date(startDate);
    if (endDate) filter.transactionDate.$lte = new Date(endDate);
  }
  if (search) {
    // Limit search length to prevent ReDoS attacks via long regex strings
    const safeSearch = String(search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
    ];
  }

  const allowedSortFields = ["amount", "transactionDate", "createdAt", "title"];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "transactionDate";
  const sortOrder = order === "asc" ? 1 : -1;

  const skip = (Number(page) - 1) * Number(limit);

  const [transactions, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(Number(limit)),
    Transaction.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: transactions,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

// @route POST /api/transactions
export const createTransaction = asyncHandler(async (req, res) => {
  const { title, amount, type, category, description, transactionDate } = req.body;

  const transaction = await Transaction.create({
    userId: req.user._id,
    title,
    amount,
    type,
    category,
    description,
    transactionDate: transactionDate || Date.now(),
  });

  res.status(201).json({ success: true, data: transaction });
});

// @route PUT /api/transactions/:id
export const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    userId: req.user._id, // ensures users can only edit their own data
  });

  if (!transaction) {
    res.status(404);
    throw new Error("Transaction not found");
  }

  const fields = ["title", "amount", "type", "category", "description", "transactionDate"];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) transaction[field] = req.body[field];
  });

  const updated = await transaction.save();
  res.json({ success: true, data: updated });
});

// @route DELETE /api/transactions/:id
export const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!transaction) {
    res.status(404);
    throw new Error("Transaction not found");
  }

  res.json({ success: true, message: "Transaction deleted" });
});

// @route GET /api/transactions/export/csv
export const exportTransactionsCSV = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ userId: req.user._id })
    .sort({ transactionDate: -1 })
    .lean();

  const fields = ["title", "amount", "type", "category", "description", "transactionDate"];
  const parser = new Json2csvParser({ fields });
  const csv = parser.parse(transactions);

  res.header("Content-Type", "text/csv");
  res.attachment("transactions.csv");
  res.send(csv);
});
