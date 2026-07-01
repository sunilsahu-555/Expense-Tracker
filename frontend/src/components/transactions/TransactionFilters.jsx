import { Search, Download, FileText } from "lucide-react";
import { CATEGORIES } from "../../utils/exportCSV.js";

const TransactionFilters = ({ filters, onChange, onExportCSV, onExportPDF }) => {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="mb-4 flex flex-wrap items-end gap-2">
      <div className="relative flex-1 min-w-[180px]">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={filters.search || ""}
          onChange={(e) => update("search", e.target.value)}
          placeholder="Search transactions..."
          className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
      </div>

      <select
        value={filters.category || ""}
        onChange={(e) => update("category", e.target.value)}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
      >
        <option value="">All Categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <select
        value={filters.type || ""}
        onChange={(e) => update("type", e.target.value)}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
      >
        <option value="">All Types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>

      <div className="flex flex-col">
        <label className="mb-0.5 text-xs text-gray-400">Start Date</label>
        <input
          type="date"
          value={filters.startDate || ""}
          onChange={(e) => update("startDate", e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
      </div>

      <div className="flex flex-col">
        <label className="mb-0.5 text-xs text-gray-400">End Date</label>
        <input
          type="date"
          value={filters.endDate || ""}
          onChange={(e) => update("endDate", e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
        />
      </div>

      <select
        value={`${filters.sortBy || "transactionDate"}-${filters.order || "desc"}`}
        onChange={(e) => {
          const [sortBy, order] = e.target.value.split("-");
          onChange({ ...filters, sortBy, order });
        }}
        className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-white"
      >
        <option value="transactionDate-desc">Newest first</option>
        <option value="transactionDate-asc">Oldest first</option>
        <option value="amount-desc">Amount: High to Low</option>
        <option value="amount-asc">Amount: Low to High</option>
      </select>

      <button
        onClick={onExportCSV}
        className="flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
      >
        <Download size={15} /> CSV
      </button>

      <button
        onClick={onExportPDF}
        className="flex items-center gap-1.5 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-100 dark:border-red-700 dark:bg-red-900/20 dark:text-red-400"
      >
        <FileText size={15} /> PDF
      </button>
    </div>
  );
};

export default TransactionFilters;
