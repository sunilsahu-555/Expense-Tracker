import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from "recharts";
import { getCurrencySymbol } from "../../utils/currency.js";

const IncomeExpenseChart = ({ data, currency = "INR" }) => {
  const symbol = getCurrencySymbol(currency);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
      <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">
        Income vs Expense (Last 6 Months)
      </h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="label" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }}
            formatter={(value) => `${symbol}${value.toLocaleString()}`}
          />
          <Legend />
          <Bar dataKey="income" fill="#16a34a" radius={[6,6,0,0]} name="Income" />
          <Bar dataKey="expense" fill="#dc2626" radius={[6,6,0,0]} name="Expense" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default IncomeExpenseChart;
