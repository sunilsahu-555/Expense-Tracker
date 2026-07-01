const colorMap = {
  blue: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  green: "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400",
  red: "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  purple: "bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
};

// Reusable stat card used across the dashboard (balance, income, expense...)
const SummaryCard = ({ label, value, icon: Icon, color = "blue", subtext }) => (
  <div className="animate-fade-in rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-theme dark:border-gray-700 dark:bg-gray-800">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-50">{value}</p>
        {subtext && <p className="mt-1 text-xs text-gray-400">{subtext}</p>}
      </div>
      {Icon && (
        <div className={`rounded-xl p-2.5 ${colorMap[color]}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  </div>
);

export default SummaryCard;
