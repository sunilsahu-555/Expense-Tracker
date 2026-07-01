import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTransactions } from "../context/TransactionContext.jsx";
import TransactionList from "../components/transactions/TransactionList.jsx";
import TransactionFilters from "../components/transactions/TransactionFilters.jsx";
import TransactionForm from "../components/transactions/TransactionForm.jsx";
import { downloadTransactionsCSV, downloadTransactionsPDF } from "../utils/exportCSV.js";
import toast from "react-hot-toast";

const Transactions = () => {
  const {
    transactions, pagination, loading,
    fetchTransactions, addTransaction, editTransaction, removeTransaction,
  } = useTransactions();
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const [filters, setFilters] = useState({ page: 1, limit: 20 });
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  useEffect(() => {
    fetchTransactions(filters);
  }, [filters]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    try {
      await removeTransaction(id);
    } catch {
      toast.error("Failed to delete transaction");
    }
  };

  const handleExportCSV = async () => {
    try {
      await downloadTransactionsCSV();
      toast.success("CSV downloaded");
    } catch {
      toast.error("CSV export failed");
    }
  };

  const handleExportPDF = async () => {
    try {
      toast.loading("Generating PDF...");
      await downloadTransactionsPDF();
      toast.dismiss();
      toast.success("PDF downloaded");
    } catch {
      toast.dismiss();
      toast.error("PDF export failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Transactions</h1>
        <button
          onClick={() => { setEditingTransaction(null); setShowForm(true); }}
          className="flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
        >
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
        <TransactionFilters
          filters={filters}
          onChange={setFilters}
          onExportCSV={handleExportCSV}
          onExportPDF={handleExportPDF}
        />

        <TransactionList
          transactions={transactions}
          loading={loading}
          currency={currency}
          onEdit={(t) => { setEditingTransaction(t); setShowForm(true); }}
          onDelete={handleDelete}
        />

        {pagination.pages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            {Array.from({ length: pagination.pages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setFilters((f) => ({ ...f, page: i + 1 }))}
                className={`h-8 w-8 rounded-lg text-sm ${
                  pagination.page === i + 1
                    ? "bg-primary-600 text-white"
                    : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <TransactionForm
          initialData={editingTransaction}
          onSubmit={async (payload) => {
            if (editingTransaction) {
              await editTransaction(editingTransaction._id, payload);
            } else {
              await addTransaction(payload);
            }
            await fetchTransactions(filters);
          }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default Transactions;
