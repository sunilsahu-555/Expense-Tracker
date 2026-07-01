import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { getCurrencySymbol } from "../../utils/currency.js";

const MonthlyChart = ({ data, currency = "INR" }) => {
  const symbol = getCurrencySymbol(currency);
  const trendData = data.map((d) => ({ label: d.label, net: d.income - d.expense }));

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
      <h3 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Spending Trend</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={trendData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="label" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} />
          <Tooltip
            contentStyle={{ borderRadius: 12, border: "1px solid #e5e7eb" }}
            formatter={(value) => `${symbol}${value.toLocaleString()}`}
          />
          <Line type="monotone" dataKey="net" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} name="Net" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MonthlyChart;
