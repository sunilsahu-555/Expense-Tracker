const CURRENCY_SYMBOLS = {
  INR: "₹", USD: "$", EUR: "€", GBP: "£",
  JPY: "¥", AED: "د.إ", SGD: "S$", CAD: "CA$", AUD: "A$",
};

export const getCurrencySymbol = (code = "INR") =>
  CURRENCY_SYMBOLS[code] || "₹";
