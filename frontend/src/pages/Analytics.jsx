import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { formatAmount } from "../utils/currency.js";
import IncomeExpenseChart from "../components/charts/IncomeExpenseChart.jsx";
import CategoryPieChart from "../components/charts/CategoryPieChart.jsx";
import MonthlyChart from "../components/charts/MonthlyChart.jsx";
import { SkeletonCard } from "../components/common/Skeleton.jsx";

const Analytics = () => {
  const [monthly, setMonthly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const currency = user?.currency || "INR";

  useEffect(() => {
    Promise.all([api.get("/analytics/monthly"), api.get("/analytics/categories")])
      .then(([m, c]) => {
        setMonthly(m.data.data);
        setCategories(c.data.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const topCategory = categories[0];
  const totalExpense = categories.reduce((sum, c) => sum + c.total, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-900 dark:text-white">Analytics</h1>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <IncomeExpenseChart data={monthly} currency={currency} />
            <CategoryPieChart data={categories} currency={currency} />
          </div>
          <MonthlyChart data={monthly} currency={currency} />

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">Financial Insights</h3>
            {topCategory ? (
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li>
                  💡 Your highest spending category is <strong>{topCategory.category}</strong>, accounting
                  for {formatAmount(topCategory.total, currency)} ({Math.round((topCategory.total / totalExpense) * 100)}% of total expenses).
                </li>
                <li>
                  📊 Across the last 6 months, your average monthly expense is{" "}
                  {formatAmount(Math.round(monthly.reduce((s, m) => s + m.expense, 0) / monthly.length), currency)}.
                </li>
              </ul>
            ) : (
              <p className="text-sm text-gray-400">Add some transactions to see personalized insights.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
