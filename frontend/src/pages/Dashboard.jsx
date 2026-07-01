import { useEffect, useState } from "react";
import { Wallet, TrendingUp, TrendingDown, AlertTriangle, Plus } from "lucide-react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatAmount } from "../utils/currency.js";
import SummaryCard from "../components/common/SummaryCard.jsx";
import { SkeletonCard, SkeletonRow } from "../components/common/Skeleton.jsx";
import IncomeExpenseChart from "../components/charts/IncomeExpenseChart.jsx";
import MonthlyChart from "../components/charts/MonthlyChart.jsx";
import TransactionList from "../components/transactions/TransactionList.jsx";
import TransactionForm from "../components/transactions/TransactionForm.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import { useTransactions } from "../context/TransactionContext.jsx";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { addTransaction } = useTransactions();
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [summaryRes, monthlyRes] = await Promise.all([
        api.get("/analytics/summary"),
        api.get("/analytics/monthly"),
      ]);
      setSummary(summaryRes.data.data);
      setMonthly(monthlyRes.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDashboard(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
        >
          <Plus size={16} /> Add Transaction
        </button>
      </div>

      {summary?.budgetAlert && (
        <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
          summary.budgetAlert === "exceeded"
            ? "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400"
            : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
        }`}>
          <AlertTriangle size={16} />
          {summary.budgetAlert === "exceeded"
            ? `You've exceeded your monthly budget of ${formatAmount(summary.monthlyBudget, currency)}.`
            : `You're approaching your monthly budget (${formatAmount(summary.currentMonthExpense, currency)} of ${formatAmount(summary.monthlyBudget, currency)} spent).`}
        </div>
      )}

      {/* Empty state for new users */}
      {!loading && summary?.totalIncome === 0 && summary?.totalExpense === 0 ? (
        <EmptyState onAddTransaction={() => setShowForm(true)} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {loading ? (
              <><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
            ) : (
              <>
                <SummaryCard label="Total Balance" value={formatAmount(summary.totalBalance, currency)} icon={Wallet} color="blue" />
                <SummaryCard label="Total Income" value={formatAmount(summary.totalIncome, currency)} icon={TrendingUp} color="green" />
                <SummaryCard label="Total Expenses" value={formatAmount(summary.totalExpense, currency)} icon={TrendingDown} color="red" />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {loading ? <SkeletonCard /> : <IncomeExpenseChart data={monthly} currency={currency} />}
            {loading ? <SkeletonCard /> : <MonthlyChart data={monthly} currency={currency} />}
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-2 text-base font-semibold text-gray-900 dark:text-white">Recent Transactions</h3>
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
            ) : (
              <TransactionList
                transactions={summary.recentTransactions}
                loading={false}
                currency={currency}
                onEdit={() => {}}
                onDelete={() => {}}
              />
            )}
          </div>
        </>
      )}

      {showForm && (
        <TransactionForm
          onSubmit={async (payload) => {
            await addTransaction(payload);
            await loadDashboard();
          }}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
