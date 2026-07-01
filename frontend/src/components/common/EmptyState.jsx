import { Plus } from "lucide-react";

const EmptyState = ({ onAddTransaction }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-800">
    <div className="mb-4 text-5xl">💸</div>
    <h3 className="mb-2 text-lg font-bold text-gray-900 dark:text-white">
      No transactions yet
    </h3>
    <p className="mb-6 max-w-sm text-sm text-gray-400">
      Start tracking your finances by adding your first transaction. 
      Record your income, expenses, and set a monthly budget to get insights.
    </p>
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        onClick={onAddTransaction}
        className="flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
      >
        <Plus size={16} /> Add First Transaction
      </button>
    </div>
    <div className="mt-8 grid grid-cols-3 gap-4 text-center">
      {[
        { emoji: "📊", text: "View analytics after adding transactions" },
        { emoji: "🔔", text: "Set budget to get spending alerts" },
        { emoji: "📥", text: "Export data as CSV or PDF anytime" },
      ].map(({ emoji, text }) => (
        <div key={text} className="rounded-xl bg-gray-50 p-3 dark:bg-gray-700">
          <div className="mb-1 text-2xl">{emoji}</div>
          <p className="text-xs text-gray-400">{text}</p>
        </div>
      ))}
    </div>
  </div>
);

export default EmptyState;
