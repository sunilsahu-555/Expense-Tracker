import { Pencil, Trash2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { SkeletonRow } from "../common/Skeleton.jsx";
import { formatAmount } from "../../utils/currency.js";

const categoryEmoji = {
  Food: "🍔", Transport: "🚗", Shopping: "🛍️", Bills: "🧾",
  Education: "📚", Health: "💊", Entertainment: "🎬", Salary: "💰", Other: "📦",
};

const TransactionList = ({ transactions, loading, onEdit, onDelete, currency = "INR" }) => {
  if (loading) {
    return (
      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}
      </div>
    );
  }

  if (!transactions.length) {
    return (
      <p className="py-10 text-center text-sm text-gray-400">
        No transactions found. Try adjusting your filters or add a new one.
      </p>
    );
  }

  return (
    <div className="divide-y divide-gray-100 dark:divide-gray-700">
      {transactions.map((t) => (
        <div key={t._id} className="flex items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-lg dark:bg-gray-700">
              {categoryEmoji[t.category] || "📦"}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-medium text-gray-900 dark:text-white">{t.title}</p>
                {t.recurrence?.isRecurring && (
                  <span title="Recurring" className="text-xs">🔄</span>
                )}
              </div>
              <p className="text-xs text-gray-400">
                {t.category} • {new Date(t.transactionDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className={`flex items-center gap-1 text-sm font-semibold ${
              t.type === "income" ? "text-green-600" : "text-red-600"
            }`}>
              {t.type === "income" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
              {formatAmount(t.amount, currency)}
            </span>
            <button onClick={() => onEdit(t)} className="text-gray-400 hover:text-primary-600">
              <Pencil size={15} />
            </button>
            <button onClick={() => onDelete(t._id)} className="text-gray-400 hover:text-red-600">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TransactionList;
