// Supported currencies with their symbols
export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "CAD", symbol: "CA$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
];

// Get symbol from currency code
export const getCurrencySymbol = (code = "INR") => {
  const found = CURRENCIES.find((c) => c.code === code);
  return found ? found.symbol : "₹";
};

// Format amount with currency symbol
export const formatAmount = (amount, code = "INR") => {
  const symbol = getCurrencySymbol(code);
  return `${symbol}${Number(amount).toLocaleString()}`;
};
