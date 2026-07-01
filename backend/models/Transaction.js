import mongoose from "mongoose";

export const CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Education",
  "Health",
  "Entertainment",
  "Salary",
  "Other",
];

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    amount: {
      type: Number,
      required: true,
      min: [0.01, "Amount must be greater than 0"],
    },
    type: { type: String, enum: ["income", "expense"], required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    transactionDate: { type: Date, required: true, default: Date.now },
    // Extension point for "Recurring Expenses": a scheduled job (e.g.
    // node-cron) can scan for isRecurring docs and spawn new transactions
    // on the given cadence.
    recurrence: {
      isRecurring: { type: Boolean, default: false },
      frequency: {
        type: String,
        enum: ["daily", "weekly", "monthly", null],
        default: null,
      },
    },
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, transactionDate: -1 });
transactionSchema.index({ userId: 1, category: 1 });

export default mongoose.model("Transaction", transactionSchema);
